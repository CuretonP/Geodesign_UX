// Smoke test for GameServer: starts it and requests the game's files.
using System;
using System.Net;
using System.Net.Http;
using System.Net.Sockets;
using System.Text;
using System.Threading.Tasks;
using GeodesignUX;

class Program
{
  static int failures = 0;
  static void Check(bool ok, string what) { Console.WriteLine((ok ? "PASS " : "FAIL ") + what); if (!ok) failures++; }

  static async Task<int> Main()
  {
    var address = GameServer.Start();
    Console.WriteLine("Serving " + address);
    using var http = new HttpClient();

    var index = await http.GetAsync(address);
    string html = await index.Content.ReadAsStringAsync();
    Check(index.StatusCode == HttpStatusCode.OK, "index.html 200");
    Check(html.Contains("window.DTNET_STATIC = true"), "single-player switch added");
    Check(index.Content.Headers.ContentType.MediaType == "text/html", "index.html is text/html");

    foreach (var (path, type) in new[] {
      ("game.js", "text/javascript"), ("data.js", "text/javascript"), ("ops.js", "text/javascript"),
      ("lib/jspdf.umd.min.js", "text/javascript"), ("cards/b01_front.webp", "image/webp"),
      ("ui/board1.webp", "image/webp"), ("fonts/jaldi-latin-700-normal.woff2", "font/woff2"), ("sounds/card_deal_1.mp3", "audio/mpeg") })
    {
      var r = await http.GetAsync(new Uri(address, path));
      Check(r.StatusCode == HttpStatusCode.OK && r.Content.Headers.ContentType?.MediaType == type, $"{path} 200 {type}");
    }
    var mp3 = await http.GetAsync(new Uri(address, "sounds/"));
    Check(mp3.StatusCode == HttpStatusCode.NotFound, "folder request 404");
    var q = await http.GetAsync(new Uri(address, "index.html?pane=3"));
    Check(q.StatusCode == HttpStatusCode.OK, "query string ignored");
    var missing = await http.GetAsync(new Uri(address, "nothing-here.js"));
    Check(missing.StatusCode == HttpStatusCode.NotFound, "missing file 404");

    // raw requests: path traversal and a foreign Host header
    Check(Raw(address, "GET /..%2f..%2fwindows%2fwin.ini HTTP/1.1", address.Authority).StartsWith("HTTP/1.1 404"), "path traversal refused");
    Check(Raw(address, "GET /index.html HTTP/1.1", "evil.example:" + address.Port).StartsWith("HTTP/1.1 403"), "foreign Host refused");
    Check(Raw(address, "POST /index.html HTTP/1.1", address.Authority).StartsWith("HTTP/1.1 405"), "POST refused");

    GameServer.Stop();
    Console.WriteLine(failures == 0 ? "ALL PASSED" : failures + " FAILED");
    return failures == 0 ? 0 : 1;
  }

  static string Raw(Uri address, string requestLine, string host)
  {
    using var c = new TcpClient("127.0.0.1", address.Port);
    using var s = c.GetStream();
    var req = Encoding.ASCII.GetBytes(requestLine + "\r\nHost: " + host + "\r\nConnection: close\r\n\r\n");
    s.Write(req);
    var buf = new byte[256];
    int n = s.Read(buf);
    return Encoding.ASCII.GetString(buf, 0, n);
  }
}
