// Geodesign UX card game - ArcGIS Pro add-in.
// A tiny web server, on this computer only, that serves the browser game to the pane.
// Serving from http://127.0.0.1 (not file://) lets the game play sounds, save the
// session and download the PDF, just as it does on a website.
using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace GeodesignUX
{
  internal static class GameServer
  {
    // A fixed port keeps the address the same between sessions, so the browser
    // keeps the saved game (browsers store saves per address).
    private const int PreferredPort = 48731;
    private const string ResourceName = "GeodesignUX.game.zip";

    private static readonly object _lock = new object();
    private static TcpListener _listener;
    private static string _root;
    private static byte[] _indexHtml;

    public static Uri Address { get; private set; }

    /// <summary>Starts the server (once) and returns the game's address.</summary>
    public static Uri Start()
    {
      lock (_lock)
      {
        if (Address != null) return Address;

        _root = ExtractGame();
        _indexHtml = Encoding.UTF8.GetBytes(SinglePlayerIndex(Path.Combine(_root, "index.html")));

        for (int port = PreferredPort; port < PreferredPort + 10 && _listener == null; port++)
        {
          try
          {
            var l = new TcpListener(IPAddress.Loopback, port);
            l.Start();
            _listener = l;
          }
          catch (SocketException) { /* port in use: try the next one */ }
        }
        if (_listener == null)
        {
          _listener = new TcpListener(IPAddress.Loopback, 0);
          _listener.Start();
        }

        int p = ((IPEndPoint)_listener.LocalEndpoint).Port;
        Address = new Uri($"http://127.0.0.1:{p}/");
        _ = Task.Run(AcceptLoop);
        return Address;
      }
    }

    public static void Stop()
    {
      lock (_lock)
      {
        try { _listener?.Stop(); } catch { }
        _listener = null;
        Address = null;
      }
    }

    // ---------------------------------------------------------------- game files

    /// <summary>Unzips the embedded game into the user's local app data (once per version).</summary>
    private static string ExtractGame()
    {
      var asm = Assembly.GetExecutingAssembly();
      byte[] zip;
      using (var rs = asm.GetManifestResourceStream(ResourceName))
      {
        if (rs == null) throw new InvalidOperationException("The game files are missing from the add-in.");
        using var ms = new MemoryStream();
        rs.CopyTo(ms);
        zip = ms.ToArray();
      }
      string stamp = Convert.ToHexString(SHA256.HashData(zip)).Substring(0, 12).ToLowerInvariant();

      string baseDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                                    "FutureEnvironmentsLab", "GeodesignUX");
      string dir = Path.Combine(baseDir, "game-" + stamp);
      string done = Path.Combine(dir, ".complete");
      if (File.Exists(done)) return Path.GetFullPath(dir);

      Directory.CreateDirectory(baseDir);
      string tmp = Path.Combine(baseDir, "tmp-" + Guid.NewGuid().ToString("N"));
      using (var ms = new MemoryStream(zip))
      using (var archive = new ZipArchive(ms, ZipArchiveMode.Read))
      {
        archive.ExtractToDirectory(tmp, true);
      }
      File.WriteAllText(Path.Combine(tmp, ".complete"), stamp);
      try
      {
        if (Directory.Exists(dir)) Directory.Delete(dir, true);
        Directory.Move(tmp, dir);
      }
      catch (IOException)
      {
        // another ArcGIS Pro window may have unpacked it at the same moment
        if (!File.Exists(done)) throw;
        try { Directory.Delete(tmp, true); } catch { }
      }

      // tidy up older versions of the game
      foreach (var old in Directory.GetDirectories(baseDir).Where(d => !string.Equals(d, dir, StringComparison.OrdinalIgnoreCase)))
      {
        try { Directory.Delete(old, true); } catch { }
      }
      return Path.GetFullPath(dir);
    }

    /// <summary>Adds the single-player switch, so the game doesn't look for a multiplayer server.</summary>
    private static string SinglePlayerIndex(string path)
    {
      string html = File.ReadAllText(path, Encoding.UTF8);
      const string marker = "<script src=\"ops.js\"></script>";
      if (html.Contains("DTNET_STATIC")) return html;
      return html.Replace(marker, "<script>window.DTNET_STATIC = true;</script>\n" + marker);
    }

    // ---------------------------------------------------------------- HTTP

    private static async Task AcceptLoop()
    {
      while (true)
      {
        TcpClient client;
        try
        {
          var l = _listener;
          if (l == null) return;
          client = await l.AcceptTcpClientAsync().ConfigureAwait(false);
        }
        catch { return; } // stopped
        _ = Task.Run(() => Handle(client));
      }
    }

    private static readonly Dictionary<string, string> Types = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
      [".html"] = "text/html; charset=utf-8",
      [".js"] = "text/javascript; charset=utf-8",
      [".css"] = "text/css; charset=utf-8",
      [".json"] = "application/json",
      [".txt"] = "text/plain; charset=utf-8",
      [".webp"] = "image/webp",
      [".png"] = "image/png",
      [".jpg"] = "image/jpeg",
      [".jpeg"] = "image/jpeg",
      [".svg"] = "image/svg+xml",
      [".ico"] = "image/x-icon",
      [".mp3"] = "audio/mpeg",
      [".woff2"] = "font/woff2",
      [".woff"] = "font/woff",
      [".ttf"] = "font/ttf",
    };

    private static async Task Handle(TcpClient client)
    {
      using (client)
      {
        try
        {
          client.ReceiveTimeout = 10000;
          client.SendTimeout = 10000;
          using var stream = client.GetStream();
          string head = await ReadHead(stream).ConfigureAwait(false);
          if (head == null) return;

          string[] lines = head.Split("\r\n");
          string[] request = lines[0].Split(' ');
          if (request.Length < 3) return;
          string method = request[0];
          bool headOnly = method == "HEAD";

          if (method != "GET" && !headOnly)
          {
            await Send(stream, 405, "Method Not Allowed", "text/plain", Encoding.ASCII.GetBytes("Method not allowed"), false);
            return;
          }

          // Only answer requests addressed to this server (guards against DNS rebinding).
          string host = lines.Skip(1).FirstOrDefault(h => h.StartsWith("Host:", StringComparison.OrdinalIgnoreCase))?.Substring(5).Trim() ?? "";
          int port = ((IPEndPoint)client.Client.LocalEndPoint).Port;
          if (host != $"127.0.0.1:{port}" && host != $"localhost:{port}")
          {
            await Send(stream, 403, "Forbidden", "text/plain", Encoding.ASCII.GetBytes("Forbidden"), headOnly);
            return;
          }

          string path = request[1];
          int q = path.IndexOfAny(new[] { '?', '#' });
          if (q >= 0) path = path.Substring(0, q);
          path = Uri.UnescapeDataString(path);
          if (path == "/" || path == "") path = "/index.html";

          if (path.Equals("/index.html", StringComparison.OrdinalIgnoreCase))
          {
            await Send(stream, 200, "OK", Types[".html"], _indexHtml, headOnly);
            return;
          }

          string rel = path.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
          string full = Path.GetFullPath(Path.Combine(_root, rel));
          bool inside = full.StartsWith(_root + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase);
          if (!inside || !File.Exists(full) || Path.GetFileName(full).StartsWith("."))
          {
            await Send(stream, 404, "Not Found", "text/plain", Encoding.ASCII.GetBytes("Not found"), headOnly);
            return;
          }

          string type = Types.TryGetValue(Path.GetExtension(full), out var t) ? t : "application/octet-stream";
          byte[] body = await File.ReadAllBytesAsync(full).ConfigureAwait(false);
          await Send(stream, 200, "OK", type, body, headOnly);
        }
        catch
        {
          // a dropped connection is not worth reporting
        }
      }
    }

    private static async Task<string> ReadHead(NetworkStream stream)
    {
      var buf = new byte[16384];
      int n = 0;
      while (n < buf.Length)
      {
        int r = await stream.ReadAsync(buf.AsMemory(n, buf.Length - n)).ConfigureAwait(false);
        if (r <= 0) return null;
        n += r;
        string s = Encoding.ASCII.GetString(buf, 0, n);
        int end = s.IndexOf("\r\n\r\n", StringComparison.Ordinal);
        if (end >= 0) return s.Substring(0, end);
      }
      return null;
    }

    private static async Task Send(NetworkStream stream, int code, string reason, string type, byte[] body, bool headOnly)
    {
      string header =
        $"HTTP/1.1 {code} {reason}\r\n" +
        $"Content-Type: {type}\r\n" +
        $"Content-Length: {body.Length}\r\n" +
        "Cache-Control: no-cache\r\n" +
        "X-Content-Type-Options: nosniff\r\n" +
        "Connection: close\r\n\r\n";
      byte[] h = Encoding.ASCII.GetBytes(header);
      await stream.WriteAsync(h).ConfigureAwait(false);
      if (!headOnly) await stream.WriteAsync(body).ConfigureAwait(false);
      await stream.FlushAsync().ConfigureAwait(false);
    }
  }
}
