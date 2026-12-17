// Geodesign UX card game – HTML5 edition (built on the DTNET+ card game engine).
// With the bundled server (server.js) players join a named table and share it live.
// Without a server (plain static hosting) it falls back to a single-player game saved in the browser.
{
const $ = s => document.querySelector(s);
const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------------------------------------------------------------- constants (board units = A3 layout, 1684 x 1190)
const BW = 1684, BH = 1190, CW = 154.2, CH = 215.4, NS = 150;
const VPT = 116, VPW = 1490, VPH = 1080 - VPT;      // board viewport (below the top bar and the board bar)
// post-its come in the five Geodesign stage colours (Stage 1 Baseline … Stage 5 Scenarios); darker ones take white ink
const NOTE_COLS = ["#F1972C", "#5EDFE8", "#B423A5", "#F4DD0D", "#375BB7"];
const NOTE_INK = ["#0e261b", "#0e261b", "#ffffff", "#0e261b", "#ffffff"];
const NOTE_NAME = ["Stage 1 · Baseline", "Stage 2 · Geodesign", "Stage 3 · Methods", "Stage 4 · Outcomes", "Stage 5 · Scenarios"];
const DEC_COL = { Maybe: ["#ffa532", "#153741"], Yes: ["#e44040", "#ffffff"], No: ["#7aec7b", "#153741"] };
/** Review-decision diamond for a gameboard (centre measured on each board; Stage 2 has none). */
function decOf(kind) {
  const k = KINDS[kind], c = k && k.dec; if (!c) return null;
  const [x, y] = c, r = 86;
  return {
    Maybe: { pts: `${x - r},${y} ${x},${y - r} ${x},${y + r}`, col: DEC_COL.Maybe[0], ink: DEC_COL.Maybe[1], lab: [x - 40, y] },
    Yes:   { pts: `${x},${y - r} ${x + r},${y} ${x},${y}`,     col: DEC_COL.Yes[0],   ink: DEC_COL.Yes[1],   lab: [x + 30, y - 22] },
    No:    { pts: `${x},${y} ${x + r},${y} ${x},${y + r}`,     col: DEC_COL.No[0],    ink: DEC_COL.No[1],    lab: [x + 30, y + 22] }
  };
}
/** Conflict? / Resolution? labels sit at the same place relative to the diamond on every board. */
const togRects = kind => { const c = KINDS[kind] && KINDS[kind].dec; return c ? { conflict: [c[0] + 72, c[1] + 86, 74, 24], resolution: [c[0] + 72, c[1] + 120, 95, 24] } : null; };
const SAVE_KEY = "geodesign-ux-session-v1", PREF_KEY = "geodesign-ux-player";
const CARD = {}; DECK.forEach(c => CARD[c.key] = c);
const SET = {}; SETS.forEach(t => SET[t.id] = t);
const cardWH = k => (CARD[k] && CARD[k].land ? [CH, CW] : [CW, CH]);
const IS = 48;                                   // icon size (board units)
const size = it => it.type === "card" ? cardWH(it.key) : it.type === "icon" ? [IS, IS] : [NS, NS];
// icon stickers (thumbs-up glyph: Material Icons, Apache 2.0)
const ICON_SVG = {
  star: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 5.5L44.5 41H3.5z" fill="#F1972C" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`,
  thumb: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#2e9e5b" stroke="#fff" stroke-width="2.5"/><g transform="translate(11 11) scale(1.08)"><path fill="#fff" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></g></svg>`,
  question: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#2e86ab" stroke="#fff" stroke-width="2.5"/><path d="M17.5 18.5c0-4 3-6.6 6.8-6.6 3.9 0 6.7 2.5 6.7 5.9 0 2.6-1.4 4-3.5 5.3-1.9 1.2-2.6 2-2.6 4v1" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><circle cx="24.8" cy="35" r="2.7" fill="#fff"/></svg>`,
  conflict: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="#DD7C6F"/><path d="M31.5 16.2a10.6 10.6 0 1 0 0 15.6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  resolution: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="#DD7C6F"/><path d="M18 35V13h7.5a6.3 6.3 0 0 1 0 12.6H18M25.5 25.6L32 35" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};
const ICON_URL = {}; for (const k in ICON_SVG) ICON_URL[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(ICON_SVG[k]);
const ICON_NAME = { star: "Triangle", thumb: "Thumbs up", question: "Question mark", conflict: "Conflict", resolution: "Resolution" };
const SIDE_PT = { t: [0.5, 0, 0, -1], r: [1, 0.5, 1, 0], b: [0.5, 1, 0, 1], l: [0, 0.5, -1, 0] };
const NODES_HTML = '<i class="node t" data-s="t"></i><i class="node r" data-s="r"></i><i class="node b" data-s="b"></i><i class="node l" data-s="l"></i>';
// the post-it whose area (plus a margin) contains a board point: dots show as the pointer gets near, and drops count
function noteNear(bx, by, m = 18) {
  const a = B().items;
  for (let i = a.length - 1; i >= 0; i--) { const n = a[i]; if (n.type === "note" && bx >= n.x - m && bx <= n.x + NS + m && by >= n.y - m && by <= n.y + NS + m) return n; }
  return null;
}
let nearId = null;
function markNear(n) {
  const id = n ? n.id : null; if (id === nearId) return;
  const old = nearId && nodes.get(nearId); if (old) old.classList.remove("near");
  nearId = id; const nn = id && nodes.get(id); if (nn) nn.classList.add("near");
}
function sidePoint(n, s) { const p = SIDE_PT[s]; return [n.x + NS * p[0], n.y + NS * p[1], p[2], p[3]]; }
function linkPath(a, b) {        // smooth curve leaving and entering each post-it at right angles
  const k = Math.max(40, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35);
  return `M${a[0]} ${a[1]} C${a[0] + a[2] * k} ${a[1] + a[3] * k} ${b[0] + b[2] * k} ${b[1] + b[3] * k} ${b[0]} ${b[1]}`;
}
const imgKey = k => (CARD[k] && CARD[k].blank ? "n00" : k);          // all six blank cards share one design
const front = k => `cards/${imgKey(k)}_front.webp`, reverse = k => `cards/${imgKey(k)}_reverse.webp`;
const isBlank = k => !!(CARD[k] && CARD[k].blank);
// ---------------------------------------------------------------- blank cards (players write their own)
// Layout on the white (reverse) side, as fractions of the 1436 x 1028 card artwork.
const BL = { tx: 173 / 1436, tw: 1124 / 1436, ty: 287 / 1028, lh: 76 / 1028, by: 470 / 1028, bh: 462 / 1028,
  dots: [539, 622, 701, 780, 860, 942].map(x => x / 1436), dy: 252 / 1028, dr: 31 / 1028, tab: [972 / 1436, 1176 / 1436, 185 / 1028] };
const BSTAGES = ["base", "geo", "meth", "scen", "out", "cr"];         // the six coloured dots, left to right
const stageName = i => i >= 0 ? `${SET[BSTAGES[i]].stage} · ${SET[BSTAGES[i]].name}` : "No stage chosen";
/** The players' content drawn over the white side of a blank card (board, viewer and editor share it). */
function blankLayerHTML(it) {
  const ring = it.cstage >= 0 ? `<b class="ring" style="left:${BL.dots[it.cstage] * 100}%"></b>` : "";
  return `${ring}<span class="ctab">${it.done ? "✓" : "Draft"}</span><div class="ctitle"></div><div class="ctext"></div>`;
}
function fillBlankLayer(layer, it) {
  layer.innerHTML = blankLayerHTML(it);
  layer.querySelector(".ctitle").textContent = it.ctitle || "";
  layer.querySelector(".ctext").textContent = it.ctext || "";
  layer.classList.toggle("done", !!it.done);
}
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const throttle = (fn, ms) => { let t = 0, timer = 0, last; return (...a) => { last = a; const now = Date.now(); if (now - t >= ms) { t = now; fn(...a); } else { clearTimeout(timer); timer = setTimeout(() => { t = Date.now(); fn(...last); }, ms - (now - t)); } }; };

// ---------------------------------------------------------------- stage scaling (fixed 1920x1080, letterboxed)
const stage = $("#stage");
let SC = 1;
function fit() { SC = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(${(innerWidth - 1920 * SC) / 2}px,${(innerHeight - 1080 * SC) / 2}px) scale(${SC})`; }
addEventListener("resize", fit); fit();
const sp = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / SC, (e.clientY - r.top) / SC]; };

// ---------------------------------------------------------------- sounds (Web Audio, subtle, random variation)
const SFX = ["card_pick", "card_place", "card_flip", "card_deal", "note_place"];
let actx = null, soundOn = true; const buf = {};
function audioInit() {
  if (actx) return;
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  for (const n of SFX) for (let v = 1; v <= 3; v++)
    fetch(`sounds/${n}_${v}.mp3`).then(r => r.arrayBuffer()).then(a => actx.decodeAudioData(a)).then(b => (buf[n] ||= []).push(b)).catch(() => {});
}
function sfx(n, g = 1) {
  if (!soundOn || !actx || !buf[n] || !buf[n].length) return;
  try {
    if (actx.state === "suspended") actx.resume();
    const s = actx.createBufferSource(), gn = actx.createGain();
    s.buffer = buf[n][Math.floor(Math.random() * buf[n].length)];
    s.playbackRate.value = 0.94 + Math.random() * 0.12;
    gn.gain.value = 0.45 * g; s.connect(gn).connect(actx.destination); s.start();
  } catch (e) {}
}
addEventListener("pointerdown", audioInit, { once: true });
addEventListener("keydown", audioInit, { once: true });

// ---------------------------------------------------------------- table state
let S = DTOps.newTable(), bid = S.boards[0].id, sel = null, editing = null, selLink = null;
const B = () => S.boards.find(b => b.id === bid) || S.boards[0];
let online = false;          // true once joined to a table on the server
function loadSolo() {
  const d = store.get(SAVE_KEY);
  if (d) S = DTOps.cleanTable(d);
  // boards 4 and 5 were swapped (Stage 4 is now Change Models, Stage 5 Scenarios): keep older saves on the board they used
  for (const b of S.boards) {
    if (b.kind === 4 && b.name.startsWith("Stage 4 · Scenarios")) { b.kind = 5; b.name = b.name.replace("Stage 4 · Scenarios", "Stage 5 · Scenarios"); }
    else if (b.kind === 5 && b.name.startsWith("Stage 5 · Change Models")) { b.kind = 4; b.name = b.name.replace("Stage 5 · Change Models", "Stage 4 · Change Models"); }
  }
  S.boards.sort((a, c) => a.kind - c.kind);
  bid = S.boards[0].id;
}
let soloT = 0;
const saveSolo = () => { if (online) return; clearTimeout(soloT); soloT = setTimeout(() => store.set(SAVE_KEY, S), 300); };
const hasContent = () => S.boards.length > 5 || S.boards.some(b => b.items.length || b.project || b.iteration || b.date || b.notes || (b.cells || []).some(Boolean) || (b.helper || "").includes("1"));

/** Make a change: apply it here at once, then share it (or save it when playing alone). */
function act(op) {
  const done = DTOps.apply(S, op);
  if (!done) return null;
  if (online) net.send({ t: "op", op: done }); else saveSolo();
  return done;
}
// streamed changes (dragging, typing) are applied locally straight away and shared a few times a second
const shareFns = new Map();
function shareItem(it) {
  let f = shareFns.get(it.id);
  if (!f) { f = throttle(x => act({ t: "up", b: bid, it: x }), 70); shareFns.set(it.id, f); }
  f(it);
}
const shareMeta = throttle(p => act({ t: "meta", b: bid, p }), 150);

// ---------------------------------------------------------------- toast
let toastT = 0;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 3800); }

// ---------------------------------------------------------------- network
const net = {
  ws: null, me: null, peers: new Map(), table: "", name: "", code: "", wanted: false, retry: 0, available: false,
  url() { return `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`; },
  probe() {                // is there a game server behind this page?
    if (window.DTNET_STATIC || !/^https?:$/.test(location.protocol)) return Promise.resolve(false);   // the static build sets DTNET_STATIC
    return new Promise(res => {
      let w; const done = ok => { clearTimeout(t); try { w && w.close(); } catch (e) {} res(ok); };
      const t = setTimeout(() => done(false), 3500);
      try { w = new WebSocket(this.url()); w.onopen = () => done(true); w.onerror = () => done(false); } catch (e) { done(false); }
    });
  },
  connect() {
    this.wanted = true;
    try { this.ws = new WebSocket(this.url()); } catch (e) { return this.lost(); }
    this.ws.onopen = () => this.ws.send(JSON.stringify({ t: "hello", table: this.table, name: this.name, code: this.code }));
    this.ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } this.on(m); };
    this.ws.onclose = () => this.lost();
  },
  lost() {
    const wasOnline = online;
    this.ws = null;
    if (!this.wanted) return;
    $("#net").hidden = !wasOnline;
    if (!wasOnline) $("#jerr").textContent = "Can't reach the table yet – trying again…";
    this.peers.clear(); renderPeople(); renderCursors();
    setTimeout(() => { if (this.wanted) this.connect(); }, Math.min(8000, 1000 * ++this.retry));
  },
  leave() { this.wanted = false; online = false; try { this.ws && this.ws.close(); } catch (e) {} this.ws = null; this.peers.clear(); },
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); },
  on(m) {
    switch (m.t) {
      case "denied":
        this.wanted = false; try { this.ws.close(); } catch (e) {}
        $("#jcodel").hidden = false; $("#jerr").textContent = this.code ? "That access code isn't right." : "This server needs an access code.";
        $("#jcode").focus(); return;
      case "welcome": {
        const first = !online;
        online = true; this.retry = 0; this.me = { id: m.id, colour: m.colour };
        this.table = m.table; S = DTOps.cleanTable(m.state);
        if (!S.boards.some(b => b.id === bid)) bid = S.boards[0].id;
        this.peers = new Map(m.peers.map(p => [p.id, p]));
        $("#net").hidden = true;
        store.set(PREF_KEY, { name: this.name, table: this.table });
        try { history.replaceState(null, "", "#" + this.table); } catch (e) {}
        if (first) enterBoard(); else { validateRefs(); renderAll(); }
        renderPeople();
        if (!first) toast("Reconnected");
        return;
      }
      case "join": this.peers.set(m.peer.id, m.peer); renderPeople(); toast(`${m.peer.name} joined the table`); return;
      case "leave": { const p = this.peers.get(m.id); this.peers.delete(m.id); renderPeople(); renderCursors(); if (p) toast(`${p.name} left the table`); return; }
      case "cursor": { const p = this.peers.get(m.id); if (p) { p.b = m.b; p.x = m.x; p.y = m.y; renderCursors(); } return; }
      case "sync": S = DTOps.cleanTable(m.state); validateRefs(); renderAll(); return;
      case "op": remoteOp(m.op); return;
    }
  }
};
const sendCursor = throttle((x, y) => { if (online) net.send({ t: "cursor", b: bid, x: Math.round(x), y: Math.round(y) }); }, 50);

function remoteOp(op) {
  DTOps.apply(S, op);
  if (op.t === "reset") bid = S.boards[0].id;
  if (!S.boards.some(b => b.id === bid)) bid = S.boards[0].id;
  validateRefs();
  if (op.t === "up" || op.t === "del" || op.t === "front" || op.t === "clear") {
    if (op.b === bid) renderItems();
    renderDeck();
    if (op.t === "up" && op.b === bid && !dragging(op.it.id)) {
      const it = B().items.find(x => x.id === op.it.id);
      if (it && it.type === "card") sfx("card_place", 0.35);       // a soft tap when someone else moves a card
    }
  } else if (op.t === "meta") { if (op.b === bid) renderFields(); }
  else if (op.t === "link" || op.t === "unlink") { if (op.b === bid) renderLinks(); }
  else renderAll();
}
function validateRefs() {
  const items = B().items;
  if (sel && !items.includes(sel)) sel = null;
  if (editing && !items.includes(editing)) editing = null;
  if (drag && !items.includes(drag.it)) drag = null;
  if (selLink && !B().links.some(l => l.id === selLink)) selLink = null;
}

// ---------------------------------------------------------------- MENU (instructions from the card pack)
let page = 0;
function renderMenu() {
  $("#tabs").innerHTML = PAGES.map((p, i) => `<button class="${i === page ? "pri" : ""}" data-i="${i}">${esc(p.tab)}</button>`).join("");
  const p = PAGES[page], box = $("#page");
  if (p.book) {
    box.innerHTML = `<div class="tcard book"><img src="ui/book_cover.webp" alt="Cover of ${esc(p.title)} by ${esc(p.authors)}"><h2 class="head"></h2><p class="by"></p><p class="desc"></p><a class="booklink" target="_blank" rel="noopener">View the book at ${esc(p.publisher)} ›</a></div>`;
    box.querySelector("h2").textContent = p.title; box.querySelector(".by").textContent = `${p.authors} · ${p.publisher}`;
    box.querySelector(".desc").textContent = p.body; box.querySelector(".booklink").href = p.url;
  } else if (p.image) box.innerHTML = `<img src="${p.image}" alt="${esc(p.title)} card">`;
  else {
    box.innerHTML = `<div class="tcard"><i></i><h2 class="head">${esc(p.title)}</h2><p></p></div>`;
    const t = box.querySelector("p"); t.textContent = p.body;
    let fs = 24.5; while (t.offsetTop + t.offsetHeight > 800 - 46 - 26 && fs > 15) { fs -= 0.5; t.style.fontSize = fs + "px"; }
  }
  $("#art").hidden = !p.art; if (p.art) $("#art").src = p.art;
  $("#teamlink").hidden = !p.link;
  $("#prev").disabled = page === 0; $("#next").disabled = page === PAGES.length - 1;
  $("#bcont").disabled = !hasContent();
  // online: the join panel replaces the solo buttons
  $("#menubtns").hidden = net.available; $("#join").hidden = !net.available;
  if (net.available) {
    $("#jtitle").textContent = online ? `You're at table “${net.table}”` : "Join a table";
    $("#jsub").textContent = online ? "Go back to the table, or join a different one." : "Everyone who joins the same table shares the gameboards live.";
    $("#jgo").textContent = online ? "Switch to this table" : "Join table";
    $("#jback").hidden = !online; $("#jreset").hidden = !online;
    $("#jback").className = "pri";
    joinChanged();
    $("#invite").hidden = !online;
    if (online) $("#ilink").textContent = `${location.origin}${location.pathname}#${net.table}`;
  }
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { page = +b.dataset.i; renderMenu(); } });
$("#prev").onclick = () => { page = Math.max(0, page - 1); renderMenu(); };
$("#next").onclick = () => { page = Math.min(PAGES.length - 1, page + 1); renderMenu(); };
$("#teamlink").onclick = () => { const a = el("a"); a.href = "https://imagination.lancaster.ac.uk/"; a.target = "_blank"; a.rel = "noopener"; a.click(); };
$("#bnew").onclick = () => hasContent()
  ? confirmBox("Start a new session? Your current boards will be cleared.", () => { act({ t: "reset", board: { id: DTOps.newId() } }); bid = S.boards[0].id; enterBoard(); })
  : (act({ t: "reset", board: { id: DTOps.newId() } }), bid = S.boards[0].id, enterBoard());
$("#bcont").onclick = () => enterBoard();
$("#bmenu").onclick = () => { stopEdit(); sel = null; $("#game").hidden = true; $("#menu").hidden = false; renderMenu(); };
function enterBoard() { $("#menu").hidden = true; $("#game").hidden = false; sel = null; viewFit(); renderAll(); }

// join form
$("#join").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("#jname").value.trim(), table = $("#jtable").value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
  if (!name || !table) { $("#jerr").textContent = "Please enter your name and a table name."; return; }
  $("#jerr").textContent = "";
  if (online && table === net.table && name === net.name) { enterBoard(); return; }
  net.leave(); net.name = name; net.table = table; net.code = $("#jcode").value.trim(); net.connect();
});
$("#jback").onclick = () => enterBoard();
// when already at a table, "Switch" only appears once a different name or table is typed
function joinChanged() {
  if (!online) { $("#jgo").hidden = false; return; }
  const t = $("#jtable").value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
  $("#jgo").hidden = t === net.table && $("#jname").value.trim() === net.name;
}
$("#jname").addEventListener("input", joinChanged); $("#jtable").addEventListener("input", joinChanged);
$("#jreset").onclick = () => confirmBox(`Start a new session for table “${net.table}”? This clears every board for everyone at the table.`, () => { act({ t: "reset", board: { id: DTOps.newId() } }); bid = S.boards[0].id; enterBoard(); });
$("#icopy").onclick = async () => { try { await navigator.clipboard.writeText($("#ilink").textContent); toast("Link copied"); } catch (e) { toast("Select the link and copy it"); } };

// ---------------------------------------------------------------- view (zoom + pan)
let vs = 1, vx = 0, vy = 0;
const boardEl = $("#board"), vp = $("#vp");
function applyView() { boardEl.style.transform = `translate(${vx}px,${vy}px) scale(${vs})`; renderCursors(); }
function viewFit() { const aw = VPW - 40, ah = VPH - 76; vs = Math.min(aw / BW, ah / BH); vx = 20 + (aw - BW * vs) / 2; vy = 16 + (ah - BH * vs) / 2; applyView(); }
function zoomAt(px, py, ns) { ns = Math.max(0.35, Math.min(3, ns)); const bx = (px - vx) / vs, by = (py - vy) / vs; vs = ns; vx = px - bx * vs; vy = py - by * vs; applyView(); }
const toBoard = e => { const [x, y] = sp(e); return [(x - vx) / vs, (y - VPT - vy) / vs]; };
vp.addEventListener("wheel", e => { e.preventDefault(); const [x, y] = sp(e); zoomAt(x, y - VPT, vs * (e.deltaY < 0 ? 1.12 : 1 / 1.12)); }, { passive: false });
$("#zout").onclick = () => zoomAt(VPW / 2, VPH / 2, vs / 1.2);
$("#zin").onclick = () => zoomAt(VPW / 2, VPH / 2, vs * 1.2);
$("#zfit").onclick = viewFit;

// ---------------------------------------------------------------- rendering
function renderTabs() {
  // the open board shows its full name, the others a short one, so every board fits in the bar
  const short = b => b.name.replace(/^Stage (\d) · /, "$1 ").split(" ").slice(0, 2).join(" ");
  $("#btabs").innerHTML = S.boards.map((b, i) => `<button class="${b.id === bid ? "pri" : ""}" data-b="${esc(b.id)}" title="${esc(b.name)}  (key ${i + 1})"><i style="background:${SET[KINDS[b.kind].deck].colour}"></i>${esc(b.id === bid ? b.name : short(b))}</button>`).join("");
  $("#badd").disabled = S.boards.length >= DTOps.MAX_BOARDS; $("#badd").title = S.boards.length >= DTOps.MAX_BOARDS ? `Up to ${DTOps.MAX_BOARDS} boards - delete one to iterate again` : "Start a new iteration of a gameboard";
  $("#bdel").hidden = S.boards.length < 2;
  $("#gsel").value = String(B().kind);
  $("#bhelp").hidden = B().kind !== 3;
  $("#bhelp2").hidden = B().kind !== 3;
  const i = S.boards.findIndex(b => b.id === bid);
  $("#bprev").disabled = i <= 0; $("#bnext").disabled = i >= S.boards.length - 1;
}
function switchBoard(id) {
  stopEdit(); bid = id; sel = null; selLink = null; itemsEl.innerHTML = ""; nodes.clear();
  tab = KINDS[B().kind].deck;                   // show the deck that matches this gameboard
  renderAll(); $("#list").scrollTop = 0;
  const t = $("#btabs").querySelector(".pri"); if (t) t.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function stepBoard(d) { const i = S.boards.findIndex(b => b.id === bid), n = S.boards[i + d]; if (n) { switchBoard(n.id); sfx("card_deal", 0.4); } }
$("#btabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) switchBoard(b.dataset.b); });
$("#bprev").onclick = () => stepBoard(-1); $("#bnext").onclick = () => stepBoard(1);
$("#badd").onclick = e => {
  const [x, y] = sp(e);
  // a new iteration of a gameboard: carries the project over and numbers the iteration
  ctxMenu(x, y + 24, Object.keys(KINDS).map(k => [`Iterate ${KINDS[k].stage} · ${KINDS[k].name}`, () => {
    const id = DTOps.newId(), prev = S.boards.filter(b => b.kind === +k), n = prev.length + 1;
    const name = DTOps.KIND_NAMES[k] + (prev.length ? " " + n : "");
    if (act({ t: "addB", board: { id, name, kind: +k } })) {
      const last = prev[prev.length - 1];
      act({ t: "meta", b: id, p: { iteration: String(n), project: last ? last.project : B().project } });
      switchBoard(id); toast(`Iteration ${n} of ${KINDS[k].stage} · ${KINDS[k].name}`);
    }
  }]));
};
for (const k of Object.keys(KINDS)) { const o = el("option"); o.value = k; o.textContent = `${KINDS[k].stage} · ${KINDS[k].name}`; $("#gsel").append(o); }
$("#gsel").addEventListener("change", e => {
  const k = +e.target.value, b = B(), autoName = Object.values(DTOps.KIND_NAMES).some(n => b.name.startsWith(n));
  const p = { kind: k }; if (autoName) p.name = DTOps.KIND_NAMES[k];
  act({ t: "meta", b: bid, p }); e.target.blur(); switchBoard(bid); toast(`Gameboard changed to ${KINDS[k].stage} · ${KINDS[k].name}`);
});
$("#bclear").onclick = () => confirmBox(`Remove every card and post-it from ${B().name}${online ? " for everyone at the table" : ""}?`, () => { act({ t: "clear", b: bid }); sel = null; editing = null; renderAll(); });
$("#bdel").onclick = () => confirmBox(`Delete ${B().name} and everything on it${online ? " for everyone at the table" : ""}?`, () => { act({ t: "delB", b: bid }); switchBoard(S.boards[0].id); });

const FIELDS = { project: "#fproj", date: "#fdate", iteration: "#fiter", notes: "#fnotes" };
function renderFields() {
  const b = B();
  $("#bimg").src = KINDS[b.kind].img; $("#bimg").alt = `Geodesign UX gameboard: ${KINDS[b.kind].stage} · ${KINDS[b.kind].name}`;
  for (const [k, sel] of Object.entries(FIELDS)) if (document.activeElement !== $(sel)) $(sel).value = b[k] || "";
  const tr = togRects(b.kind);
  for (const [k, sel] of [["conflict", "#tconf"], ["resolution", "#tres"]]) {
    const t = $(sel); t.hidden = !tr;
    if (tr) { const [x, y, w, h] = tr[k]; Object.assign(t.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" }); t.classList.toggle("on", !!b[k]); }
  }
  let svg = ""; const dec = decOf(b.kind);
  if (dec) for (const [k, d] of Object.entries(dec)) {
    const on = b.decision === k;
    svg += `<polygon data-d="${k}" points="${d.pts}" style="fill:${on ? d.col : "transparent"};fill-opacity:${on ? .92 : 0}"></polygon>`;
    if (on) svg += `<text x="${d.lab[0]}" y="${d.lab[1]}" fill="${d.ink}">${k}</text>`;
  }
  $("#dec").innerHTML = svg;
  renderCells();
}
/** Writable table cells printed on some gameboards (the Stage 1 wicked-problems table). */
const shareCellFns = new Map();
function renderCells() {
  const box = $("#cells"), b = B(), list = KINDS[b.kind].cells || [];
  if (box.dataset.k !== b.id + ":" + b.kind) {
    box.dataset.k = b.id + ":" + b.kind;
    box.innerHTML = list.map(([x, y, w, h], i) => `<textarea class="cell" data-i="${i}" maxlength="160" rows="2" spellcheck="true" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" aria-label="Table cell ${i + 1}" placeholder="type"></textarea>`).join("");
  }
  for (const t of box.children) if (document.activeElement !== t) t.value = (b.cells || [])[+t.dataset.i] || "";
}
$("#cells").addEventListener("input", e => {
  const t = e.target.closest(".cell"); if (!t) return;
  const i = +t.dataset.i, b = B(); b.cells = b.cells || []; while (b.cells.length <= i) b.cells.push(""); b.cells[i] = t.value;
  let f = shareCellFns.get(i); if (!f) { f = throttle((bb, ii, v) => act({ t: "cell", b: bb, i: ii, v }), 150); shareCellFns.set(i, f); }
  f(bid, i, t.value);
});
$("#cells").addEventListener("pointerdown", e => e.stopPropagation());
$("#cells").addEventListener("keydown", e => {
  const t = e.target.closest(".cell"); if (!t) return;
  e.stopPropagation();
  if (e.key === "Escape") t.blur();
  if (e.key === "Tab") {             // Tab / Shift+Tab move between cells
    const all = [...$("#cells").children], n = all[all.indexOf(t) + (e.shiftKey ? -1 : 1)];
    if (n) { e.preventDefault(); n.focus(); }
  }
});
$("#dec").addEventListener("pointerdown", e => { const p = e.target.closest("polygon"); if (!p) return; e.stopPropagation(); act({ t: "meta", b: bid, p: { decision: B().decision === p.dataset.d ? "" : p.dataset.d } }); renderFields(); });
for (const [k, sel] of Object.entries(FIELDS)) {
  $(sel).addEventListener("input", e => { B()[k] = e.target.value; shareMeta({ [k]: e.target.value }); });
  $(sel).addEventListener("pointerdown", e => e.stopPropagation());
  $(sel).addEventListener("keydown", e => { if (e.key === "Escape" || (e.key === "Enter" && k !== "notes")) e.target.blur(); e.stopPropagation(); });
}
$("#tconf").addEventListener("pointerdown", e => { e.stopPropagation(); act({ t: "meta", b: bid, p: { conflict: !B().conflict } }); renderFields(); });
$("#tres").addEventListener("pointerdown", e => { e.stopPropagation(); act({ t: "meta", b: bid, p: { resolution: !B().resolution } }); renderFields(); });

// items are kept as DOM nodes keyed by id and updated in place, so live changes don't disturb typing
const itemsEl = $("#items"), nodes = new Map();
function fitText(d, minus) { let f = 22; d.style.fontSize = f + "px"; while (d.scrollHeight > NS - minus && f > 9) { f -= 1; d.style.fontSize = f + "px"; } }
function renderItems() {
  const items = B().items, keep = new Set(items.map(i => i.id));
  for (const [id, n] of nodes) if (!keep.has(id)) { n.remove(); nodes.delete(id); }
  for (const it of items) {
    let n = nodes.get(it.id);
    if (!n || n.dataset.type !== it.type) {
      if (n) n.remove();
      n = el("div", "item " + it.type); n.dataset.type = it.type; n.dataset.id = it.id;
      if (it.type === "card" || it.type === "icon") n.innerHTML = `<img alt="" draggable="false">`; else n.innerHTML = '<div class="nt"></div>' + NODES_HTML;
      nodes.set(it.id, n); itemsEl.append(n);
    }
    n.style.left = it.x + "px"; n.style.top = it.y + "px";
    n.classList.toggle("sel", it === sel);
    if (it.type === "card") { const [w, h] = cardWH(it.key); n.style.width = w + "px"; n.style.height = h + "px"; }
    if (it.type === "card") {
      const src = it.flipped ? reverse(it.key) : front(it.key), img = n.querySelector("img");
      if (img.getAttribute("src") !== src) { img.src = src; img.alt = CARD[it.key] ? CARD[it.key].title : ""; }
      if (isBlank(it.key)) {
        let layer = n.querySelector(".cx");
        if (!layer) { layer = el("div", "cx"); n.append(layer); }
        layer.hidden = !it.flipped;
        layer.style.setProperty("--h", cardWH(it.key)[1] + "px");
        const sig = JSON.stringify([it.ctitle, it.ctext, it.cstage, it.done]);
        if (layer.dataset.sig !== sig) { layer.dataset.sig = sig; fillBlankLayer(layer, it); }
        n.classList.toggle("draft", !it.done);
      }
    } else if (it.type === "icon") {
      const img = n.querySelector("img");
      if (img.getAttribute("src") !== ICON_URL[it.kind]) { img.src = ICON_URL[it.kind]; img.alt = ICON_NAME[it.kind]; }
    } else {
      n.style.background = NOTE_COLS[it.col % NOTE_COLS.length]; n.style.color = NOTE_INK[it.col % NOTE_INK.length];
      if (it !== editing) {
        let t = n.querySelector(".nt");
        if (!t) { n.innerHTML = '<div class="nt"></div>' + NODES_HTML; n.classList.remove("editing"); t = n.querySelector(".nt"); }
        if (t.textContent !== it.text || !t.style.fontSize) { t.textContent = it.text; fitText(t, 24); }
      }
    }
  }
  // stacking order follows the item list (last = on top), with icons always above cards and post-its
  const order = stacked(), cur = itemsEl.children;
  if (cur.length !== order.length || order.some((it, i) => cur[i] !== nodes.get(it.id))) {
    const focused = document.activeElement;
    for (const it of order) itemsEl.append(nodes.get(it.id));
    if (focused && focused.tagName === "TEXTAREA" && itemsEl.contains(focused)) focused.focus();
  }
  renderLinks();
}
const stacked = () => { const a = B().items; return [...a.filter(i => i.type !== "icon"), ...a.filter(i => i.type === "icon")]; };
function renderLinks() {
  const g = $("#lg"); if (!g) return;
  const notes = new Map(B().items.filter(i => i.type === "note").map(i => [i.id, i]));
  let h = "";
  for (const l of B().links) {
    const a = notes.get(l.from), b = notes.get(l.to); if (!a || !b) continue;
    const d = linkPath(sidePoint(a, l.fs), sidePoint(b, l.ts)), on = l.id === selLink;
    h += `<path class="hitp" data-l="${esc(l.id)}" d="${d}"/><path class="ln${on ? " sel" : ""}" d="${d}" marker-end="url(#${on ? "arws" : "arw"})"/>`;
  }
  if (linkDrag) h += `<path class="tmp" d="${linkDrag.d || ""}"/>`;
  g.innerHTML = h;
}
function renderAll() { renderTabs(); renderFields(); renderItems(); renderDeck(); renderCursors(); }
const hit = (bx, by) => { const a = stacked(); for (let i = a.length - 1; i >= 0; i--) { const it = a[i], [w, h] = size(it); if (bx >= it.x && by >= it.y && bx <= it.x + w && by <= it.y + h) return it; } return null; };

// other players: names in the top bar, pointers on the board
function renderPeople() {
  const box = $("#people"); box.hidden = !online;
  if (!online) return;
  const list = [{ name: net.name + " (you)", colour: net.me.colour }, ...net.peers.values()];
  box.innerHTML = list.slice(0, 5).map(p => `<span title="${esc(p.name)}"><i style="background:${p.colour}"></i>${esc(p.name)}</span>`).join("")
    + (list.length > 5 ? `+${list.length - 5}` : "");
}
function renderCursors() {
  const box = $("#cursors"); if (!box) return;
  if (!online) { box.innerHTML = ""; return; }
  const seen = new Set();
  for (const p of net.peers.values()) {
    if (p.b !== bid || p.x == null || p.x < -500) continue;
    seen.add(String(p.id));
    let c = box.querySelector(`[data-p="${p.id}"]`);
    if (!c) {
      c = el("div", "cur"); c.dataset.p = p.id;
      c.innerHTML = `<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2 L2 21 L7.5 16 L11 24 L14.5 22.5 L11 15 L18 15 Z" fill="${p.colour}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><b style="background:${p.colour}"></b>`;
      c.querySelector("b").textContent = p.name; box.append(c);
    }
    c.style.transform = `translate(${p.x}px,${p.y}px) scale(${1 / vs})`;
  }
  for (const c of [...box.children]) if (!seen.has(c.dataset.p)) c.remove();
}

// ---------------------------------------------------------------- post-it editing
function beginEdit(it) {
  if (editing && editing !== it) stopEdit();
  editing = it; sel = it; renderItems();
  const n = nodes.get(it.id); if (!n) return;
  n.classList.add("editing"); n.innerHTML = NODES_HTML;
  const ta = el("textarea"); ta.maxLength = 400; ta.value = it.text; ta.setAttribute("aria-label", "Post-it text");
  n.prepend(ta); fitText(ta, 22);
  ta.addEventListener("input", () => { it.text = ta.value; fitText(ta, 22); shareItem(it); });
  ta.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); stopEdit(); } e.stopPropagation(); });
  ta.addEventListener("pointerdown", e => e.stopPropagation());
  ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
}
function stopEdit() {
  if (!editing) return;
  const it = editing; editing = null;
  act({ t: "up", b: bid, it });              // make sure the final text is shared
  const n = nodes.get(it.id); if (n) { n.innerHTML = '<div class="nt"></div>' + NODES_HTML; n.classList.remove("editing"); }
  renderItems();
}

// ---------------------------------------------------------------- placing
function placeCard(key, x, y, snd = "card_place", flipped = false) {
  const done = act({ t: "up", b: bid, it: { id: DTOps.newId(), type: "card", key, x, y, flipped } });
  if (!done) return null;
  sel = B().items.find(i => i.id === done.it.id); if (snd) sfx(snd);
  renderItems(); renderDeck(); return sel;
}
/** Deal a card into the middle of the current view, fanned so a run of dealt cards stays readable. */
function placeInView(key, flipped = false) {
  const [w, h] = cardWH(key);
  const cx = Math.max(w / 2 + 20, Math.min(BW - w / 2 - 20, (VPW / 2 - vx) / vs)), cy = Math.max(h / 2 + 20, Math.min(BH - h / 2 - 20, (VPH / 2 - vy) / vs));
  const n = B().items.filter(it => it.type === "card" && Math.hypot(it.x - (cx - w / 2), it.y - (cy - h / 2)) < 140).length;
  return placeCard(key, cx - w / 2 + (n % 6) * 26, cy - h / 2 + (n % 6) * 14, "card_deal", flipped);
}
function spotFree(x, y, gap, S2 = NS) {
  if (x < 20 || y < 20 || x + S2 > BW - 20 || y + S2 > BH - 20) return false;
  return !B().items.some(it => { const [w, h] = size(it); return x < it.x + w + gap && x + S2 + gap > it.x && y < it.y + h + gap && y + S2 + gap > it.y; });
}
function addNote(col) {
  const gap = 24, step = NS + gap;
  let cx = (VPW / 2 - vx) / vs - NS / 2, cy = (VPH / 2 - vy) / vs - NS / 2;
  cx = Math.max(20, Math.min(BW - NS - 20, cx)); cy = Math.max(20, Math.min(BH - NS - 20, cy));
  let pos = spotFree(cx, cy, gap) ? [cx, cy] : null;
  for (let r = 1; r <= 8 && !pos; r++) for (let gy = -r; gy <= r && !pos; gy++) for (let gx = -r; gx <= r && !pos; gx++) {
    if (Math.max(Math.abs(gx), Math.abs(gy)) !== r) continue;
    if (spotFree(cx + gx * step, cy + gy * step, gap)) pos = [cx + gx * step, cy + gy * step];
  }
  if (!pos) { const n = B().items.length % 10; pos = [Math.min(BW - NS - 20, cx + n * 18), Math.min(BH - NS - 20, cy + n * 18)]; }
  const done = act({ t: "up", b: bid, it: { id: DTOps.newId(), type: "note", x: pos[0], y: pos[1], text: "", col } });
  if (!done) return;
  sfx("note_place"); beginEdit(B().items.find(i => i.id === done.it.id));
}
/** Icons stick to the selected card or post-it (top-right corner); otherwise they go in the middle of the view. */
function addIcon(kind) {
  let x, y;
  if (sel && sel.type !== "icon") {
    const [w] = size(sel), on = B().items.filter(i => i.type === "icon" && insideOf(i, sel)).length;
    x = sel.x + w - IS + 10 - on * (IS - 8); y = sel.y - 14;
  } else {
    const cx = (VPW / 2 - vx) / vs - IS / 2, cy = (VPH / 2 - vy) / vs - IS / 2;
    x = cx; y = cy;
    for (let r = 1; r <= 10 && !spotFree(x, y, 10, IS); r++) { x = cx + (r % 2 ? r : -r) * 30; y = cy + Math.floor(r / 2) * 30; }
  }
  const done = act({ t: "up", b: bid, it: { id: DTOps.newId(), type: "icon", kind, x, y } });
  if (!done) return;
  sfx("note_place", 0.7); renderItems();
}
const insideOf = (ic, it) => { const [w, h] = size(it), cx = ic.x + IS / 2, cy = ic.y + IS / 2; return cx >= it.x - 4 && cx <= it.x + w + 4 && cy >= it.y - 30 && cy <= it.y + h + 4; };
for (const k of DTOps.ICONS) { const b = el("button"); b.title = "Add " + ICON_NAME[k].toLowerCase() + (k === "star" ? "" : "") ; b.setAttribute("aria-label", b.title); b.innerHTML = `<img src="${ICON_URL[k]}" alt="">`; b.onclick = () => addIcon(k); $("#icons").append(b); }
NOTE_COLS.forEach((c, i) => { const b = el("button", "sw"); b.style.background = c; b.title = `Add a ${NOTE_NAME[i]} post-it`; b.setAttribute("aria-label", b.title); b.onclick = () => addNote(i); $("#notes").append(b); });
function delLink(id) { act({ t: "unlink", b: bid, id }); if (selLink === id) selLink = null; renderLinks(); }
function del(it) { if (editing === it) editing = null; act({ t: "del", b: bid, id: it.id }); if (sel === it) sel = null; renderItems(); renderDeck(); }
function flip(it) { act({ t: "up", b: bid, it: Object.assign({}, it, { flipped: !it.flipped }) }); sfx("card_flip"); renderItems(); }
function toFront(it) { const a = B().items; if (a[a.length - 1] !== it) act({ t: "front", b: bid, id: it.id }); }

// ---------------------------------------------------------------- board pointer interaction
let drag = null, pan = null, lastT = 0, lastIt = null, linkDrag = null;
const dragging = id => drag && drag.it.id === id;
vp.addEventListener("pointerdown", e => {
  if (e.button === 2) return;
  // start a connector from one of a post-it's side dots
  const nd = e.target.closest(".node");
  if (nd) {
    const n = nd.closest(".note"), from = B().items.find(i => i.id === n.dataset.id);
    if (from) {
      if (editing) stopEdit();
      linkDrag = { from, fs: nd.dataset.s, d: "" }; boardEl.classList.add("linking");
      vp.setPointerCapture(e.pointerId); return;
    }
  }
  // select a connector
  const hp = e.target.closest(".hitp");
  if (hp) { if (editing) stopEdit(); selLink = hp.dataset.l; sel = null; renderItems(); return; }
  if (selLink) { selLink = null; renderLinks(); }
  const [bx, by] = toBoard(e), it = hit(bx, by);
  if (editing && it !== editing) stopEdit();
  if (it) {
    toFront(it); sel = it;
    const dbl = performance.now() - lastT < 380 && lastIt === it; lastT = performance.now(); lastIt = it;
    renderItems();
    if (dbl) { if (it.type === "card") viewer({ key: it.key, item: it }); else beginEdit(it); return; }
    if (editing === it) return;
    // icons stuck on this card / post-it travel with it
    const riders = it.type === "icon" ? [] : B().items.filter(i => i.type === "icon" && insideOf(i, it)).map(i => ({ it: i, dx: i.x - it.x, dy: i.y - it.y }));
    drag = { it, dx: bx - it.x, dy: by - it.y, moved: false, riders };
    if (it.type === "card") sfx("card_pick", 0.7);
  } else {
    sel = null; lastIt = null; renderItems();
    pan = { x: e.clientX, y: e.clientY, vx, vy }; vp.classList.add("panning");
  }
  vp.setPointerCapture(e.pointerId);
});
vp.addEventListener("pointermove", e => {
  const [bx, by] = toBoard(e);
  sendCursor(bx, by);
  if (!drag && !pan) markNear(noteNear(bx, by));
  if (linkDrag) {
    const a = sidePoint(linkDrag.from, linkDrag.fs), k = Math.max(40, Math.hypot(bx - a[0], by - a[1]) * 0.35);
    linkDrag.d = `M${a[0]} ${a[1]} C${a[0] + a[2] * k} ${a[1] + a[3] * k} ${bx} ${by} ${bx} ${by}`;
    const tgt = document.elementFromPoint(e.clientX, e.clientY);
    for (const h of document.querySelectorAll(".node.hot")) h.classList.remove("hot");
    if (tgt && tgt.classList.contains("node")) tgt.classList.add("hot");
    renderLinks(); return;
  }
  if (drag) {
    const [w, h] = size(drag.it);
    const nx = Math.max(-w / 2, Math.min(BW - w / 2, bx - drag.dx)), ny = Math.max(-h / 2, Math.min(BH - h / 2, by - drag.dy));
    if (nx !== drag.it.x || ny !== drag.it.y) {
      drag.it.x = nx; drag.it.y = ny; drag.moved = true;
      const n = nodes.get(drag.it.id); if (n) { n.style.left = nx + "px"; n.style.top = ny + "px"; }
      shareItem(drag.it);
      for (const r of drag.riders) {
        r.it.x = nx + r.dx; r.it.y = ny + r.dy;
        const rn = nodes.get(r.it.id); if (rn) { rn.style.left = r.it.x + "px"; rn.style.top = r.it.y + "px"; }
        shareItem(r.it);
      }
      if (drag.it.type === "note") renderLinks();
    }
  } else if (pan) { vx = pan.vx + (e.clientX - pan.x) / SC; vy = pan.vy + (e.clientY - pan.y) / SC; applyView(); }
});
vp.addEventListener("pointerleave", () => { if (online) net.send({ t: "cursor", b: bid, x: -9999, y: -9999 }); });
const endPtr = e => {
  if (linkDrag) {
    // finish on a dot, or anywhere on a post-it (the nearest side is used)
    const tgt = e && document.elementFromPoint(e.clientX, e.clientY), from = linkDrag.from, fs = linkDrag.fs;
    linkDrag = null; boardEl.classList.remove("linking");
    for (const h of document.querySelectorAll(".node.hot")) h.classList.remove("hot");
    const nEl = tgt && tgt.closest(".note"), [ex, ey] = toBoard(e);
    const to = (nEl && B().items.find(i => i.id === nEl.dataset.id)) || noteNear(ex, ey, 24);
    if (to && to !== from) {
      let ts = tgt && tgt.classList.contains("node") && tgt.closest(".note") === nodes.get(to.id) ? tgt.dataset.s : null;
      if (!ts) { const [bx, by] = toBoard(e); ts = Object.keys(SIDE_PT).reduce((best, s) => { const p = sidePoint(to, s); const d = Math.hypot(p[0] - bx, p[1] - by); return d < best[1] ? [s, d] : best; }, ["t", 1e9])[0]; }
      if (act({ t: "link", b: bid, l: { id: DTOps.newId(), from: from.id, fs, to: to.id, ts } })) sfx("note_place", 0.6);
      else toast("Those post-its are already connected");
    }
    renderLinks(); return;
  }
  if (drag) {
    if (drag.moved) {
      act({ t: "up", b: bid, it: drag.it });
      for (const r of drag.riders) act({ t: "up", b: bid, it: r.it });
      sfx(drag.it.type === "card" ? "card_place" : "note_place", drag.it.type === "card" ? 1 : drag.it.type === "icon" ? 0.5 : 0.8);
    }
    drag = null;
  }
  if (pan) { pan = null; vp.classList.remove("panning"); }
};
vp.addEventListener("pointerup", endPtr); vp.addEventListener("pointercancel", endPtr);
vp.addEventListener("contextmenu", e => {
  e.preventDefault();
  const hp = e.target.closest(".hitp");
  if (hp) { selLink = hp.dataset.l; renderLinks(); const [x, y] = sp(e); ctxMenu(x, y, [["Delete connector", () => delLink(hp.dataset.l), "d"]]); return; }
  const [bx, by] = toBoard(e), it = hit(bx, by); if (!it) return;
  stopEdit(); toFront(it); sel = it; renderItems();
  const [x, y] = sp(e);
  if (it.type === "icon") { ctxMenu(x, y, [["Delete icon", () => del(it), "d"]]); return; }
  if (it.type === "card" && isBlank(it.key)) {
    ctxMenu(x, y, [[it.done ? "Edit card (unlock)" : "Write on card", () => { if (it.done) setBlank(it, { done: false }); blankEditor(it); }],
      ...(it.done ? [] : [["Commit card", () => { setBlank(it, { done: true, flipped: true }); toast("Card committed"); }]]),
      ["Flip card", () => flip(it)], ["Delete", () => del(it), "d"]]);
    return;
  }
  ctxMenu(x, y, it.type === "card"
    ? [["Inspect card", () => viewer({ key: it.key, item: it })], ["Flip card", () => flip(it)], ["Delete", () => del(it), "d"]]
    : [["Edit text", () => beginEdit(it)], [`Colour: ${NOTE_NAME[(it.col + 1) % NOTE_COLS.length]}`, () => { act({ t: "up", b: bid, it: Object.assign({}, it, { col: (it.col + 1) % NOTE_COLS.length }) }); renderItems(); }], ["Delete", () => del(it), "d"]]);
});
addEventListener("keydown", e => {
  if (e.target.matches("input,textarea")) return;
  if (e.key === "Escape" && !$("#ov").hidden) { closeOv(); return; }
  if ($("#game").hidden || !$("#ov").hidden) return;
  if (e.key === "Delete" && selLink) { delLink(selLink); e.preventDefault(); }
  else if (e.key === "Delete" && sel) { del(sel); e.preventDefault(); }
  else if ((e.key === "f" || e.key === "F") && sel && sel.type === "card") flip(sel);
  else if (e.key === "PageUp" || e.key === "[") stepBoard(-1);
  else if (e.key === "PageDown" || e.key === "]") stepBoard(1);
  else if (/^[1-9]$/.test(e.key) && S.boards[+e.key - 1]) switchBoard(S.boards[+e.key - 1].id);
  else if (e.key === "m" || e.key === "M") { soundOn = !soundOn; toast(soundOn ? "Sound on" : "Sound off (press M to turn it back on)"); }
});

// ---------------------------------------------------------------- deck panel
let tab = "instr";
const STAGE_SETS = ["base", "geo", "meth", "scen", "out"];
/** The cards shown under a deck tab: each stage also carries the Conflict and Resolution cards. */
const tabCards = t => DECK.filter(c => c.set === t || (STAGE_SETS.includes(t) && c.set === "cr"));
for (const t of SETS) { const b = el("button"); b.dataset.t = t.id; b.innerHTML = `<i style="background:${t.colour}"></i>${esc(t.tab)}`; b.title = `${t.stage}: ${t.name}`; $("#dtabs").append(b); }
$("#dtabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { tab = b.dataset.t; renderDeck(); $("#list").scrollTop = 0; } });
function renderDeck() {
  for (const b of $("#dtabs").children) b.className = b.dataset.t === tab ? "pri" : "";
  const st = SET[tab];
  $("#dset").innerHTML = `<i style="background:${st.colour}"></i>${esc(st.stage)} · ${esc(st.name)}`;
  const cards = tabCards(tab), used = new Set(B().items.filter(i => i.type === "card").map(i => i.key));
  const left = cards.filter(c => !used.has(c.key)).length;
  $("#draw").textContent = left ? `Deal the next ${st.name} card (${left} left)` : `All ${st.name} cards are on this board`;
  $("#draw").disabled = !left;
  const list = $("#list"), top = list.scrollTop;
  list.innerHTML = cards.map(c =>
    `<div class="th${used.has(c.key) ? " used" : ""}${c.land ? " land" : ""}" data-k="${c.key}"><img src="${c.blank ? reverse(c.key) : front(c.key)}" alt="" loading="lazy">${used.has(c.key) ? '<span class="badge">On board</span>' : ""}<div class="tt"><i style="background:${SET[c.set].colour}"></i><span>${esc(c.title)}</span></div></div>`).join("");
  list.scrollTop = top;
}
$("#draw").onclick = () => {
  const used = new Set(B().items.filter(i => i.type === "card").map(i => i.key));
  const next = tabCards(tab).find(c => !used.has(c.key)); if (!next) return;
  const it = placeInView(next.key, true);          // dealt reverse (art) side up, like the physical pack
  if (it) viewer({ key: next.key, item: it, drawn: true });
};
const ghost = $("#ghost"); let dnew = null;
$("#list").addEventListener("pointerdown", e => {
  const t = e.target.closest(".th"); if (!t || e.button !== 0) return;
  e.preventDefault(); const [x, y] = sp(e);
  dnew = { key: t.dataset.k, x, y, moved: false }; sfx("card_pick", 0.6);
  const [gw, gh] = cardWH(dnew.key); dnew.w = gw; dnew.h = gh;
  ghost.src = isBlank(dnew.key) ? reverse(dnew.key) : front(dnew.key); ghost.style.width = gw * vs + "px"; ghost.style.height = gh * vs + "px";
  document.addEventListener("pointermove", dmove); document.addEventListener("pointerup", dup, { once: true });
});
function dmove(e) {
  const [x, y] = sp(e); if (Math.hypot(x - dnew.x, y - dnew.y) > 8) dnew.moved = true;
  if (dnew.moved) { ghost.style.display = "block"; ghost.style.left = x - dnew.w * vs / 2 + "px"; ghost.style.top = y - dnew.h * vs / 2 + "px"; }
}
function dup(e) {
  document.removeEventListener("pointermove", dmove); ghost.style.display = "none";
  const [x, y] = sp(e);
  if (dnew.moved && x < VPW && y > VPT) {
    const [bx, by] = toBoard(e), b = isBlank(dnew.key), it = placeCard(dnew.key, bx - dnew.w / 2, by - dnew.h / 2, "card_place", b);
    if (b && it) blankEditor(it);                       // a blank card goes straight to the writing view
  }
  else if (!dnew.moved) viewer({ key: dnew.key, fromPanel: true });
  dnew = null;
}

// ---------------------------------------------------------------- overlays
const ov = $("#ov");
function openOv(html, cls, closeOnBack = true) {
  ov.innerHTML = `<div class="back"></div><div class="panel ${cls}">${html}</div>`; ov.hidden = false;
  if (closeOnBack) ov.querySelector(".back").addEventListener("pointerdown", closeOv);
  return ov.querySelector(".panel");
}
function closeOv() { ov.hidden = true; ov.innerHTML = ""; }
function confirmBox(text, yes) {
  const p = openOv(`<h3 class="head">Are you sure?</h3><p></p><div class="acts"><button id="cno">Cancel</button><button class="dan" id="cyes">Yes</button></div>`, "confirm");
  p.querySelector("p").textContent = text;
  p.querySelector("#cno").onclick = closeOv; p.querySelector("#cyes").onclick = () => { closeOv(); yes(); };
}
function ctxMenu(x, y, opts) {
  const p = openOv("", "ctx"); ov.querySelector(".back").style.background = "transparent";
  p.style.left = Math.min(x, 1920 - 220) + "px"; p.style.top = Math.min(y, 1080 - opts.length * 42 - 20) + "px";
  opts.forEach(([label, fn, c]) => { const b = el("button", c || ""); b.textContent = label; b.onclick = () => { closeOv(); fn(); }; p.append(b); });
}
function viewer(o) {
  if (isBlank(o.key)) {
    if (o.item) return blankEditor(o.item);
    if (o.fromPanel) { const it = placeInView(o.key, true); if (it) blankEditor(it); return; }
  }
  const c = CARD[o.key], st = SET[c.set]; let up = o.item ? !!o.item.flipped : false;
  const L = c.land ? { w: 470, h: 337, a: 40, b: 530, info: 1040 } : { w: 372.6, h: 520.6, a: 40, b: 436, info: 860 };
  const p = openOv(`<span class="side" style="left:${L.a}px"></span><span class="side" style="left:${L.b}px"></span>
    <img style="left:${L.a}px;width:${L.w}px;height:${L.h}px" src="${front(o.key)}" alt="Front of the card"><img style="left:${L.b}px;width:${L.w}px;height:${L.h}px" src="${reverse(o.key)}" alt="Reverse of the card">
    <div class="info" style="left:${L.info}px">${o.drawn ? '<p class="kind" style="color:var(--muted);font-size:20px">You dealt…</p>' : ""}
      <p class="kind">${esc(st.stage.toUpperCase())}</p>
      <span class="chip" style="background:${st.colour};color:${["meth", "scen"].includes(c.set) ? "#fff" : "#0e261b"}">${esc(st.name)}${c.set === "cr" ? "" : " " + c.num}</span><h3 class="head">${esc(c.title)}</h3>
      <p>${c.set === "cr" ? "Play this card at any stage of the Geodesign process." : `Read the front for the questions and activity, then place it on the ${esc(st.stage)} gameboard.`}</p></div>
    <div class="acts"><button id="vflip"></button>${o.fromPanel ? '<button class="pri" id="vplace" style="width:260px">Place on board</button>' : ""}<button class="close ${o.fromPanel ? "" : "pri"}" id="vclose">Close</button></div>`, "viewer");
  const sides = p.querySelectorAll(".side");
  const draw = () => {
    if (o.item) up = !!o.item.flipped;
    const tag = o.item ? "  (face up on board)" : "  (face up when placed)";
    sides[0].textContent = "Front" + (!up ? tag : ""); sides[1].textContent = "Reverse" + (up ? tag : "");
    p.querySelector("#vflip").textContent = up ? "Front up" : "Reverse up";
  };
  draw();
  p.querySelector("#vflip").onclick = () => { if (o.item) flip(o.item); else { up = !up; sfx("card_flip"); } draw(); };
  p.querySelector("#vclose").onclick = closeOv;
  if (o.fromPanel) p.querySelector("#vplace").onclick = () => { closeOv(); placeInView(o.key, up); };
}

/** Change a blank card's content and share it. */
function setBlank(it, p) { const done = act({ t: "up", b: bid, it: Object.assign({}, it, p) }); renderItems(); renderDeck(); return done; }
/** Write on a blank card: context, stage and notes go straight onto the card; Commit locks it, Edit unlocks it. */
function blankEditor(it) {
  stopEdit(); sel = it;
  const W = 880, H = Math.round(W * 1028 / 1436);
  const p = openOv(`<div class="bwrap" style="--h:${H}px;width:${W}px;height:${H}px"><img src="${reverse(it.key)}" alt="Blank card, white side">
      <div class="cx edit"><b class="ring" hidden></b><span class="ctab"></span>${BL.dots.map((d, i) => `<button class="dot" data-i="${i}" style="left:${d * 100}%" title="${esc(stageName(i))}" aria-label="Stage: ${esc(stageName(i))}"></button>`).join("")}
        <textarea class="ctitle" maxlength="90" rows="2" placeholder="Context: write the consideration here" aria-label="Context"></textarea>
        <textarea class="ctext" maxlength="600" placeholder="Notes, questions, activity or requirements…" aria-label="Notes"></textarea>
        <div class="ctitle ro"></div><div class="ctext ro"></div></div></div>
    <div class="binfo"><p class="kind">YOUR OWN CARD · ${esc(CARD[it.key].title.toUpperCase())}</p>
      <h3 class="head" id="bstat"></h3><p id="bhelp"></p><p id="bstage"></p></div>
    <div class="acts"><button id="bflip">Show the reverse</button><button class="dan" id="bclearc">Clear card</button>
      <button class="pri" id="bcommit"></button><button class="close" id="bclose">Close</button></div>`, "viewer blanked");
  const ta = p.querySelector("textarea.ctitle"), tb = p.querySelector("textarea.ctext");
  ta.value = it.ctitle || ""; tb.value = it.ctext || "";
  const live = throttle(() => setBlank(it, { ctitle: ta.value, ctext: tb.value }), 200);
  const draw = () => {
    const cur = B().items.find(x => x.id === it.id) || it, locked = !!cur.done;
    p.querySelector(".cx").classList.toggle("done", locked);
    for (const e of p.querySelectorAll("textarea")) e.hidden = locked;
    for (const e of p.querySelectorAll(".ro")) e.hidden = !locked;
    p.querySelector(".ro.ctitle").textContent = cur.ctitle || ""; p.querySelector(".ro.ctext").textContent = cur.ctext || "";
    const ring = p.querySelector(".ring"); ring.hidden = cur.cstage < 0; if (cur.cstage >= 0) ring.style.left = BL.dots[cur.cstage] * 100 + "%";
    for (const d of p.querySelectorAll(".dot")) d.disabled = locked;
    p.querySelector(".ctab").textContent = locked ? "✓" : "Draft";
    p.querySelector("#bstat").textContent = locked ? "Committed" : "Draft – write on the card";
    p.querySelector("#bhelp").textContent = locked
      ? "This card is locked and shows on the board and in the PDF as written. Choose Edit card to make changes."
      : "Type the context on the lines and your notes below. Click a coloured dot to choose the Geodesign stage. Commit the card when the group agrees.";
    p.querySelector("#bstage").innerHTML = `<b>Stage:</b> ${esc(stageName(cur.cstage))}`;
    p.querySelector("#bcommit").textContent = locked ? "Edit card" : "Commit card";
    p.querySelector("#bclearc").hidden = locked;
    p.querySelector("#bflip").textContent = cur.flipped ? "Show the reverse on the board" : "Show this side on the board";
  };
  ta.addEventListener("input", () => { it.ctitle = ta.value; live(); });
  tb.addEventListener("input", () => { it.ctext = tb.value; live(); });
  for (const e of [ta, tb]) e.addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); closeBlank(); } ev.stopPropagation(); });
  p.querySelectorAll(".dot").forEach(d => d.onclick = () => { const i = +d.dataset.i; setBlank(it, { ctitle: ta.value, ctext: tb.value, cstage: it.cstage === i ? -1 : i }); it.cstage = B().items.find(x => x.id === it.id).cstage; sfx("note_place", 0.5); draw(); });
  p.querySelector("#bcommit").onclick = () => {
    const cur = B().items.find(x => x.id === it.id) || it;
    if (cur.done) { setBlank(cur, { done: false }); draw(); ta.focus(); return; }
    if (!ta.value.trim() && !tb.value.trim()) { toast("Write something on the card before committing it"); ta.focus(); return; }
    setBlank(cur, { ctitle: ta.value, ctext: tb.value, done: true, flipped: true }); sfx("card_place"); toast("Card committed"); draw();
  };
  p.querySelector("#bclearc").onclick = () => { ta.value = ""; tb.value = ""; setBlank(it, { ctitle: "", ctext: "", cstage: -1 }); it.cstage = -1; draw(); };
  p.querySelector("#bflip").onclick = () => { const cur = B().items.find(x => x.id === it.id) || it; flip(cur); draw(); };
  const closeBlank = () => { setBlank(B().items.find(x => x.id === it.id) || it, { ctitle: ta.value, ctext: tb.value }); closeOv(); };
  p.querySelector("#bclose").onclick = closeBlank;
  ov.querySelector(".back").removeEventListener("pointerdown", closeOv); ov.querySelector(".back").addEventListener("pointerdown", closeBlank);
  draw(); if (!it.done) setTimeout(() => ta.focus(), 30);
}

// ---------------------------------------------------------------- Stage 3 Methods Helper
const helperOn = (b, r, c) => (b.helper || "")[r * HELPER.cols.length + c] === "1";
function helperSet(b, r, c, on) {
  const n = HELPER.rows.length * HELPER.cols.length, s = (b.helper || "").padEnd(n, "0").split("");
  s[r * HELPER.cols.length + c] = on ? "1" : "0";
  act({ t: "meta", b: b.id, p: { helper: s.join("") } });
}
/** Checklist of methods against the six geodesign models; the shading is the card pack's suggested fit. */
function methodsHelper() {
  stopEdit();
  const W = 1300, H = Math.round(W * HELPER.H / HELPER.W), pc = (v, t) => (v / t * 100) + "%";
  const cells = HELPER.ys.map((y, r) => HELPER.xs.map((x, c) =>
    `<button class="hcell" data-r="${r}" data-c="${c}" style="left:${pc(x, HELPER.W)};top:${pc(y, HELPER.H)};width:${pc(HELPER.cw, HELPER.W)};height:${pc(HELPER.ch, HELPER.H)}" aria-label="${esc(HELPER.rows[r])}: ${esc(HELPER.cols[c][0])}"></button>`).join("")).join("");
  const p = openOv(`<div class="hwrap" style="width:${W}px;height:${H}px"><img src="${HELPER.img}" alt="Methods helper: methods matched to the six geodesign models">${cells}</div>
    <div class="hside"><p class="kind">STAGE 3 · METHODS HELPER</p><h3 class="head">Which methods will you use?</h3>
      <p class="hint">The shading suggests how well each method supports each model: bright magenta fits best. Click the squares to tick the methods your group will use for each model.</p>
      <div id="hlist"></div></div>
    <div class="acts"><button class="pri" id="hplace"></button><button class="dan" id="hclear">Clear ticks</button><button class="close" id="hclose">Close</button></div>`, "viewer helper");
  const draw = () => {
    const b = B();
    for (const btn of p.querySelectorAll(".hcell")) { const on = helperOn(b, +btn.dataset.r, +btn.dataset.c); btn.classList.toggle("on", on); btn.setAttribute("aria-pressed", on); }
    p.querySelector("#hlist").innerHTML = HELPER.rows.map((m, r) => {
      const chosen = HELPER.cols.filter((c, ci) => helperOn(b, r, ci)).map(c => c[0]);
      return `<div class="hrow${chosen.length ? "" : " none"}"><b>${r + 1}. ${esc(m)}</b><span>${chosen.length ? esc(chosen.join(", ")) : "nothing ticked yet"}</span></div>`;
    }).join("");
    const used = new Set(b.items.filter(i => i.type === "card").map(i => i.key));
    const todo = HELPER.cols.filter((c, ci) => HELPER.rows.some((m, r) => helperOn(b, r, ci)) && !used.has(c[1]));
    const pl = p.querySelector("#hplace"); pl.disabled = !todo.length;
    pl.textContent = todo.length ? `Place ${todo.length} chosen method card${todo.length > 1 ? "s" : ""} on the board` : "Chosen method cards are on the board";
  };
  p.querySelector(".hwrap").addEventListener("click", e => {
    const btn = e.target.closest(".hcell"); if (!btn) return;
    const r = +btn.dataset.r, c = +btn.dataset.c; helperSet(B(), r, c, !helperOn(B(), r, c)); sfx("note_place", 0.5); draw();
  });
  p.querySelector("#hplace").onclick = () => {
    const b = B(), used = new Set(b.items.filter(i => i.type === "card").map(i => i.key));
    const keys = HELPER.cols.filter((c, ci) => HELPER.rows.some((m, r) => helperOn(b, r, ci)) && !used.has(c[1])).map(c => c[1]);
    keys.forEach(k => placeInView(k, false)); toast(`${keys.length} method card${keys.length > 1 ? "s" : ""} placed, front side up`); closeOv();
  };
  p.querySelector("#hclear").onclick = () => confirmBox("Clear every tick in the Methods Helper for this board?", () => { act({ t: "meta", b: bid, p: { helper: "" } }); methodsHelper(); });
  p.querySelector("#hclose").onclick = closeOv;
  draw();
}
$("#bhelp").onclick = methodsHelper;
$("#bhelp2").onclick = methodsHelper;
$("#bhelp2").addEventListener("pointerdown", e => e.stopPropagation());

// ---------------------------------------------------------------- PDF export (each player can export the shared table)
let downloads = null;
try { if (window.claude && claude.use) claude.use("downloads").then(d => { downloads = d; }).catch(() => {}); } catch (e) {}
const imgCache = {};
const getImg = src => imgCache[src] ||= new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
function wrapLines(ctx, text, maxw) {
  const out = [];
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const w of para.split(" ")) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxw && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}
async function renderBoardCanvas(b) {
  const K = 2380 / BW, cv = document.createElement("canvas"); cv.width = 2380; cv.height = 1680;
  const g = cv.getContext("2d"); g.scale(K, K); g.fillStyle = "#fff"; g.fillRect(0, 0, BW, BH);
  g.drawImage(await getImg(KINDS[b.kind].img), 0, 0, BW, BH);
  g.textBaseline = "middle"; g.fillStyle = "#1c262b"; g.font = '700 19px "Jaldi"';
  if (b.project) g.fillText(b.project, 104, 1100, 186);
  if (b.date) g.fillText(b.date, 84, 1146, 62);
  if (b.iteration) g.fillText(b.iteration, 240, 1146, 54);
  if (b.notes) {
    g.font = '400 15px "Jaldi"'; g.textBaseline = "top";
    wrapLines(g, b.notes, 448).slice(0, 4).forEach((l, i) => g.fillText(l, 384, 1088 + i * 18));
    g.textBaseline = "middle";
  }
  const CELLS = KINDS[b.kind].cells || [];
  g.textBaseline = "top"; g.fillStyle = "#0e261b";
  CELLS.forEach(([x, y, w, h], i) => {
    const v = (b.cells || [])[i]; if (!v) return;
    let f = 14, lines;
    do { g.font = `400 ${f}px "Jaldi"`; lines = wrapLines(g, v, w - 10); f -= 0.5; } while (lines.length * (f + 0.5) * 1.05 > h - 2 && f > 7);
    f += 0.5; lines.slice(0, Math.floor((h - 2) / (f * 1.05))).forEach((l, k) => g.fillText(l, x + 5, y + 2 + k * f * 1.05, w - 10));
  });
  g.textBaseline = "middle";
  const DECB = decOf(b.kind);
  if (DECB && b.decision && DECB[b.decision]) {
    const d = DECB[b.decision], p = d.pts.split(" ").map(s => s.split(",").map(Number));
    g.globalAlpha = 0.92; g.fillStyle = d.col; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.globalAlpha = 1;
    g.fillStyle = d.ink; g.font = '700 17px "Jaldi"'; g.textAlign = "center"; g.fillText(b.decision, d.lab[0], d.lab[1]); g.textAlign = "left";
  }
  g.fillStyle = "rgba(94,223,232,.55)"; const TR = togRects(b.kind);
  if (TR && b.conflict) g.fillRect(...TR.conflict);
  if (TR && b.resolution) g.fillRect(...TR.resolution);
  // connectors (under the post-its, with an arrowhead at the far end)
  const notesById = new Map(b.items.filter(i => i.type === "note").map(i => [i.id, i]));
  g.strokeStyle = "#0e261b"; g.fillStyle = "#0e261b"; g.lineWidth = 3;
  for (const l of b.links || []) {
    const na = notesById.get(l.from), nb = notesById.get(l.to); if (!na || !nb) continue;
    const a = sidePoint(na, l.fs), c = sidePoint(nb, l.ts), k = Math.max(40, Math.hypot(c[0] - a[0], c[1] - a[1]) * 0.35);
    const c2 = [c[0] + c[2] * k, c[1] + c[3] * k];
    g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(a[0] + a[2] * k, a[1] + a[3] * k, c2[0], c2[1], c[0], c[1]); g.stroke();
    const ang = Math.atan2(c[1] - c2[1], c[0] - c2[0]);
    g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[0] - 14 * Math.cos(ang - 0.45), c[1] - 14 * Math.sin(ang - 0.45)); g.lineTo(c[0] - 14 * Math.cos(ang + 0.45), c[1] - 14 * Math.sin(ang + 0.45)); g.closePath(); g.fill();
  }
  const ordered = [...b.items.filter(i => i.type !== "icon"), ...b.items.filter(i => i.type === "icon")];
  for (const it of ordered) {
    const [w, h] = size(it);
    if (it.type === "icon") { g.save(); g.shadowColor = "rgba(0,0,0,.25)"; g.shadowBlur = 4; g.shadowOffsetX = 2; g.shadowOffsetY = 3; g.drawImage(await getImg(ICON_URL[it.kind]), it.x, it.y, w, h); g.restore(); continue; }
    g.save(); g.shadowColor = "rgba(0,0,0,.18)"; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 6;
    if (it.type === "card") g.drawImage(await getImg(it.flipped ? reverse(it.key) : front(it.key)), it.x, it.y, w, h);
    if (it.type === "card" && isBlank(it.key) && it.flipped) { g.restore(); g.save(); drawBlankCanvas(g, it, w, h); }
    else { g.fillStyle = NOTE_COLS[it.col % NOTE_COLS.length]; g.fillRect(it.x, it.y, w, h); }
    g.restore();
    if (it.type === "note") {
      g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(it.x, it.y, w, 12);
      let f = 22, lines; g.textBaseline = "top";
      do { g.font = `400 ${f}px "Jaldi"`; lines = wrapLines(g, it.text, w - 20); f--; } while (lines.length * (f + 1) * 1.2 > h - 24 && f >= 9);
      f++; g.fillStyle = NOTE_INK[it.col % NOTE_INK.length]; lines.forEach((l, i) => g.fillText(l, it.x + 10, it.y + 18 + i * f * 1.2));
      g.textBaseline = "middle";
    }
  }
  return cv;
}
function drawBlankCanvas(g, it, w, h) {
  g.fillStyle = "#0e261b"; g.textBaseline = "alphabetic";
  if (it.cstage >= 0) { g.strokeStyle = "#0e261b"; g.lineWidth = Math.max(1, h * 0.008); g.beginPath(); g.arc(it.x + BL.dots[it.cstage] * w, it.y + BL.dy * h, BL.dr * h * 1.35, 0, Math.PI * 2); g.stroke(); }
  g.font = `700 ${h * 0.055}px "Jaldi"`;
  wrapLines(g, it.ctitle || "", BL.tw * w).slice(0, 2).forEach((l, i) => g.fillText(l, it.x + BL.tx * w, it.y + (BL.ty + BL.lh * (i + 0.78)) * h, BL.tw * w));
  let f = h * 0.05, lines;
  do { g.font = `400 ${f}px "Jaldi"`; lines = wrapLines(g, it.ctext || "", BL.tw * w); f *= 0.92; } while (lines.length * f * 1.3 > BL.bh * h && f > h * 0.02);
  f /= 0.92; lines.forEach((l, i) => g.fillText(l, it.x + BL.tx * w, it.y + BL.by * h + (i + 1) * f * 1.2));
  g.font = `700 ${h * 0.05}px "Jaldi"`; g.textAlign = "center"; g.fillStyle = it.done ? "#2e8b47" : "#8c8b8b";
  g.fillText(it.done ? "✓" : "Draft", it.x + (BL.tab[0] + BL.tab[1]) / 2 * w, it.y + BL.tab[2] * h * 0.62); g.textAlign = "left"; g.textBaseline = "middle";
}
const pdfSafe = s => String(s).replace(/ · /g, " - ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...").replace(/•/g, "-").replace(/[^\x20-\xff\n]/g, "?");
async function exportPdf() {
  stopEdit(); $("#busy").style.display = "block";
  try {
    await document.fonts.load('400 22px "Jaldi"'); await document.fonts.load('700 19px "Jaldi"');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a3", compress: true });
    const stamp = new Date().toLocaleString("en-GB");
    for (let i = 0; i < S.boards.length; i++) {
      const b = S.boards[i];
      if (i > 0) doc.addPage("a3", "landscape");
      doc.addImage((await renderBoardCanvas(b)).toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 1190.55, 841.89);
      if ((b.helper || "").includes("1")) {         // the Methods Helper checklist, drawn with its ticks
        const hc = document.createElement("canvas"); hc.width = HELPER.W; hc.height = HELPER.H;
        const hg = hc.getContext("2d"); hg.drawImage(await getImg(HELPER.img), 0, 0);
        HELPER.ys.forEach((yy, r) => HELPER.xs.forEach((xx, c) => {
          if (!helperOn(b, r, c)) return;
          const cx = xx + HELPER.cw / 2, cy = yy + HELPER.ch / 2;
          hg.fillStyle = "#fff"; hg.beginPath(); hg.arc(cx, cy, 30, 0, Math.PI * 2); hg.fill();
          hg.strokeStyle = "#0e261b"; hg.lineWidth = 9; hg.lineCap = "round"; hg.lineJoin = "round";
          hg.beginPath(); hg.moveTo(cx - 14, cy + 1); hg.lineTo(cx - 3, cy + 12); hg.lineTo(cx + 16, cy - 11); hg.stroke();
        }));
        doc.addPage("a3", "landscape");
        doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(14, 38, 27); doc.text(pdfSafe(b.name + " - Methods Helper"), 40, 46);
        const iw = 1110, ih = iw * HELPER.H / HELPER.W; doc.addImage(hc.toDataURL("image/jpeg", 0.9), "JPEG", 40, 66, iw, ih);
      }
      doc.addPage("a4", "portrait");
      let y = 60; const W = 595.28, M = 50;
      const line = (t, sz, bold, rgb, ind = 0, after = 0) => {
        doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(sz); doc.setTextColor(...rgb);
        for (const l of doc.splitTextToSize(pdfSafe(t), W - 2 * M - ind)) {
          if (y > 800) { doc.addPage("a4", "portrait"); y = 60; doc.setFontSize(10); doc.setTextColor(104, 114, 120); doc.text(pdfSafe(b.name + " (continued)"), M, 40); doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(sz); doc.setTextColor(...rgb); }
          doc.text(l, M + ind, y); y += sz * 1.32;
        }
        y += after;
      };
      const teal = [14, 38, 27], ink = [14, 38, 27], mut = [96, 96, 96];
      line("Geodesign UX - Processes for Climate Futuring - session results", 18, 1, teal, 0, 4);
      line(`${b.name}${online ? "   |   table " + net.table : ""}   |   exported ${stamp}`, 11, 0, mut, 0, online ? 2 : 14);
      if (online) line("Players: " + [net.name, ...[...net.peers.values()].map(p => p.name)].join(", "), 11, 0, mut, 0, 14);
      line(`Gameboard: ${KINDS[b.kind].stage} - ${KINDS[b.kind].name}`, 12, 0, ink);
      line("Project: " + (b.project || "-"), 12, 0, ink); line("Date: " + (b.date || "-"), 12, 0, ink); line("Iteration: " + (b.iteration || "-"), 12, 0, ink);
      if (decOf(b.kind)) {
        line("Review decision: " + (b.decision || "not set"), 12, 0, ink);
        line(`Conflict: ${b.conflict ? "yes" : "no"}      Resolution: ${b.resolution ? "yes" : "no"}`, 12, 0, ink, 0, 0);
      }
      line("Notes: " + (b.notes.trim() ? b.notes.trim().replace(/\n/g, " / ") : "-"), 12, 0, ink, 0, 6);
      const cards = b.items.filter(t => t.type === "card" && CARD[t.key]);
      const icons = b.items.filter(t => t.type === "icon"), notesN = b.items.filter(t => t.type === "note").length;
      line(`On the board: ${cards.length} cards, ${notesN} post-its, ${(b.links || []).length} connectors, ${icons.length} icons`, 12, 1, ink, 0, 16);
      // which icons are stuck to which card or post-it
      const marks = new Map(), loose = [];
      for (const ic of icons) {
        const under = b.items.filter(t => t.type !== "icon" && insideOf(ic, t)).pop();
        if (under) (marks.get(under) || marks.set(under, []).get(under)).push(ICON_NAME[ic.kind].toLowerCase()); else loose.push(ic);
      }
      const tag = t => marks.has(t) ? "  [" + marks.get(t).join(", ") + "]" : "";
      const byPos = (a, c) => a.y - c.y || a.x - c.x;
      if (!b.items.length) line("Nothing has been placed on this board yet.", 12, 0, mut);
      for (const st of SETS) {
        const list = cards.filter(t => CARD[t.key].set === st.id).sort(byPos); if (!list.length) continue;
        line(`${st.stage}: ${st.name} cards`, 14, 1, teal, 0, 4);
        for (const t of list) {
          if (isBlank(t.key)) {
            line(`- ${t.ctitle.trim() || "(no context written)"}   [${t.done ? "committed" : "draft"}]${tag(t)}`, 11, 1, ink, 10, 1);
            line(`Stage: ${stageName(t.cstage)}`, 10, 0, mut, 22, 1);
            if (t.ctext.trim()) line(t.ctext.trim().replace(/\n/g, " / "), 10, 0, mut, 22, 4); else y += 4;
          } else line(`- ${CARD[t.key].title}${t.flipped ? " (reverse up)" : ""}${tag(t)}`, 11, 0, ink, 10, 4);
        }
        y += 8;
      }
      const notes = b.items.filter(t => t.type === "note" && (t.text.trim() || marks.has(t))).sort(byPos);
      if (notes.length) { line("Post-its", 14, 1, teal, 0, 4); for (const t of notes) line("- " + (t.text.trim().replace(/\n/g, " / ") || "(blank)") + tag(t), 11, 0, ink, 10, 4); y += 8; }
      if (loose.length) { line("Icons", 14, 1, teal, 0, 4); for (const t of loose) line(`- ${ICON_NAME[t.kind]} icon`, 11, 0, ink, 10, 4); y += 8; }
      if ((b.helper || "").includes("1")) {
        line("Methods Helper", 14, 1, teal, 0, 4);
        HELPER.rows.forEach((m, r) => { const ch = HELPER.cols.filter((c, ci) => helperOn(b, r, ci)).map(c => c[0]); if (ch.length) line(`- ${m}: ${ch.join(", ")}`, 11, 0, ink, 10, 4); });
        y += 8;
      }
      const CL = KINDS[b.kind].cells || [], CC = KINDS[b.kind].cellCols || [];
      if (CL.some((c, i) => (b.cells || [])[i])) {
        line("Wicked problems table", 14, 1, teal, 0, 4);
        const rows = new Map();
        CL.forEach((c, i) => { const v = ((b.cells || [])[i] || "").trim(); if (!v) return; (rows.get(c[4]) || rows.set(c[4], []).get(c[4])).push(`${CC[c[5]]}: ${v}`); });
        for (const [r, parts] of [...rows].sort((a, c) => a[0] - c[0])) line(`- ${r === 0 ? "Propositions" : "Row " + (r + 1)}:  ` + parts.join("   |   "), 11, 0, ink, 10, 4);
        y += 8;
      }
      const noteTxt = nid => { const n = b.items.find(t => t.id === nid); return n ? "\"" + (n.text.trim().replace(/\n/g, " / ") || "blank post-it") + "\"" : "?"; };
      if ((b.links || []).length) {
        line("Connections", 14, 1, teal, 0, 4);
        for (const l of b.links) line(`- ${noteTxt(l.from)}  ->  ${noteTxt(l.to)}`, 11, 0, ink, 10, 4);
      }
    }
    const blob = doc.output("blob");
    const name = "GeodesignUX_results" + (online ? "_" + net.table : "") + (B().project ? "_" + B().project.replace(/[^\w-]+/g, "_") : "") + ".pdf";
    if (downloads) {
      try { const r = await downloads.save({ filename: name, data: blob }); if (r && r.status === "saved") toast("PDF saved: " + name); }
      catch (err) { toast(err && err.code === "declined" ? "PDF not saved" : "This view can't save files. Open the game in a browser to export."); }
    } else {
      const a = el("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("PDF saved: " + name);
    }
  } catch (err) { console.error(err); toast("Could not create the PDF"); }
  $("#busy").style.display = "none";
}
$("#bpdf").onclick = exportPdf;
window.__geo = { get S() { return S; }, renderAll, get online() { return online; }, get peers() { return net.peers; }, exportPdf };   // used by automated checks

// ---------------------------------------------------------------- start
loadSolo();
const pref = store.get(PREF_KEY) || {};
$("#jname").value = pref.name || "";
$("#jtable").value = decodeURIComponent(location.hash.slice(1)) || pref.table || "";
renderMenu();
Promise.all([document.fonts.ready, getImg("ui/cover.webp").catch(() => {})]).then(() => { const l = $("#loading"); if (l) l.remove(); renderMenu(); });
setTimeout(() => { const l = $("#loading"); if (l) l.remove(); }, 4000);
net.probe().then(ok => {
  net.available = ok;
  if (ok) { S = DTOps.newTable(); bid = S.boards[0].id; }      // tables live on the server
  renderMenu();
  if (ok) (($("#jname").value ? $("#jtable") : $("#jname"))).focus();
});
}
