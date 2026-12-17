// Shared game rules: every change to a table is an "op" applied by this one function,
// in the browser (instantly, for the player who made it) and on the server (which then
// sends it to everyone else at the table). The server only accepts what this allows.
(function (root) {
  "use strict";
  const BW = 1684, BH = 1190, MAX_BOARDS = 10, MAX_CELLS = 60, MAX_ITEMS = 400, MAX_LINKS = 300;
  const ICONS = ["star", "thumb", "question", "conflict", "resolution"], SIDES = ["t", "r", "b", "l"];
  const DECISIONS = ["", "Yes", "No", "Maybe"];
  const str = (v, n) => (typeof v === "string" ? v : "").slice(0, n);
  const num = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
  const id = v => (typeof v === "string" && /^[A-Za-z0-9_-]{1,24}$/.test(v) ? v : null);

  function newId() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  const KIND_NAMES = { 1: "Stage 1 · Wicked Problems", 2: "Stage 2 · Data Needs", 3: "Stage 3 · Methods", 4: "Stage 4 · Change Models", 5: "Stage 5 · Scenarios" };
  const kindOf = v => Math.round(num(v, 1, 5)) || 1;
  function newBoard(name, bid, kind) {
    kind = kindOf(kind);
    return { id: bid || newId(), name: str(name, 30) || KIND_NAMES[kind], kind, items: [], links: [], project: "", date: "", iteration: "", notes: "", cells: [], helper: "", decision: "", conflict: false, resolution: false };
  }
  /** A new session has one board for each stage's gameboard. */
  function stageBoards(base) { base = (id(base) || newId()).slice(0, 20); return [1, 2, 3, 4, 5].map(k => newBoard(KIND_NAMES[k], base + "k" + k, k)); }
  function newTable() { return { boards: stageBoards() }; }

  function cleanItem(it) {
    if (!it || !id(it.id)) return null;
    if (it.type === "card") {
      if (typeof it.key !== "string" || !/^[ibgmsocn]\d{2}$/.test(it.key)) return null;
      const c = { id: it.id, type: "card", key: it.key, x: num(it.x, -200, BW), y: num(it.y, -200, BH), flipped: !!it.flipped };
      // blank cards carry the players' own content: context title, chosen stage, notes, committed or still a draft
      if (it.key[0] === "n") Object.assign(c, { ctitle: str(it.ctitle, 90), ctext: str(it.ctext, 600), cstage: Math.round(num(it.cstage, -1, 5)), done: !!it.done });
      return c;
    }
    if (it.type === "note") {
      return { id: it.id, type: "note", x: num(it.x, -200, BW), y: num(it.y, -200, BH), text: str(it.text, 400), col: Math.round(num(it.col, 0, 4)) };
    }
    if (it.type === "icon") {
      if (!ICONS.includes(it.kind)) return null;
      return { id: it.id, type: "icon", kind: it.kind, x: num(it.x, -100, BW), y: num(it.y, -100, BH) };
    }
    return null;
  }
  /** A connector joins one side of a post-it to one side of another. */
  function cleanLink(l, board) {
    if (!l || !id(l.id) || !SIDES.includes(l.fs) || !SIDES.includes(l.ts) || l.from === l.to) return null;
    const isNote = nid => board.items.some(it => it.id === nid && it.type === "note");
    if (!isNote(l.from) || !isNote(l.to)) return null;
    return { id: l.id, from: l.from, fs: l.fs, to: l.to, ts: l.ts };
  }
  function cleanBoard(b) {
    if (!b) return null;
    const n = newBoard(b.name, id(b.id) || newId(), b.kind);
    n.project = str(b.project, 60); n.iteration = str(b.iteration, 14); n.date = str(b.date, 20); n.notes = str(b.notes, 600);
    n.helper = str(b.helper, 66).replace(/[^01]/g, "0");
    n.cells = (Array.isArray(b.cells) ? b.cells : []).slice(0, MAX_CELLS).map(v => str(v, 160));
    n.decision = DECISIONS.includes(b.decision) ? b.decision : "";
    n.conflict = !!b.conflict; n.resolution = !!b.resolution;
    const seen = new Set();
    n.items = (Array.isArray(b.items) ? b.items : []).map(cleanItem).filter(it => it && !seen.has(it.id) && seen.add(it.id)).slice(0, MAX_ITEMS);
    n.links = (Array.isArray(b.links) ? b.links : []).map(l => cleanLink(l, n)).filter(Boolean).slice(0, MAX_LINKS);
    return n;
  }
  function cleanTable(t) {
    const boards = (t && Array.isArray(t.boards) ? t.boards : []).map(cleanBoard).filter(Boolean).slice(0, MAX_BOARDS);
    return { boards: boards.length ? boards : stageBoards() };
  }

  /** Apply one op to a table. Returns the cleaned op if it changed something, otherwise null. */
  function apply(table, op) {
    if (!op || typeof op.t !== "string") return null;
    const board = op.b ? table.boards.find(b => b.id === op.b) : null;
    switch (op.t) {
      case "up": {                       // add or update a card / post-it
        if (!board) return null;
        const it = cleanItem(op.it); if (!it) return null;
        const i = board.items.findIndex(x => x.id === it.id);
        if (i >= 0) Object.assign(board.items[i], it);   // keep the same object so local drags/edits stay attached
        else { if (board.items.length >= MAX_ITEMS) return null; board.items.push(it); }
        return { t: "up", b: board.id, it };
      }
      case "del": {
        if (!board) return null;
        const i = board.items.findIndex(x => x.id === op.id); if (i < 0) return null;
        board.items.splice(i, 1);
        board.links = board.links.filter(l => l.from !== op.id && l.to !== op.id);
        return { t: "del", b: board.id, id: op.id };
      }
      case "front": {                    // bring to the top of the pile
        if (!board) return null;
        const i = board.items.findIndex(x => x.id === op.id); if (i < 0) return null;
        const [it] = board.items.splice(i, 1); board.items.push(it);
        return { t: "front", b: board.id, id: op.id };
      }
      case "meta": {                     // project, iteration, decision, conflict, resolution
        if (!board || !op.p) return null;
        const p = {};
        if ("project" in op.p) p.project = str(op.p.project, 60);
        if ("iteration" in op.p) p.iteration = str(op.p.iteration, 14);
        if ("date" in op.p) p.date = str(op.p.date, 20);
        if ("notes" in op.p) p.notes = str(op.p.notes, 600);
        if ("kind" in op.p) p.kind = kindOf(op.p.kind);
        if ("helper" in op.p) p.helper = str(op.p.helper, 66).replace(/[^01]/g, "0");
        if ("name" in op.p) p.name = str(op.p.name, 30) || board.name;
        if ("decision" in op.p && DECISIONS.includes(op.p.decision)) p.decision = op.p.decision;
        if ("conflict" in op.p) p.conflict = !!op.p.conflict;
        if ("resolution" in op.p) p.resolution = !!op.p.resolution;
        Object.assign(board, p); return { t: "meta", b: board.id, p };
      }
      case "cell": {                     // writing in a gameboard's table cell
        if (!board) return null;
        const i = Math.round(num(op.i, -1, MAX_CELLS - 1)); if (i < 0) return null;
        const v = str(op.v, 160);
        while (board.cells.length <= i) board.cells.push("");
        board.cells[i] = v; return { t: "cell", b: board.id, i, v };
      }
      case "link": {                     // connect two post-its
        if (!board || board.links.length >= MAX_LINKS) return null;
        const l = cleanLink(op.l, board); if (!l) return null;
        const same = x => (x.from === l.from && x.to === l.to) || (x.from === l.to && x.to === l.from);
        if (board.links.some(x => x.id === l.id || same(x))) return null;
        board.links.push(l); return { t: "link", b: board.id, l };
      }
      case "unlink": {
        if (!board) return null;
        const i = board.links.findIndex(x => x.id === op.id); if (i < 0) return null;
        board.links.splice(i, 1); return { t: "unlink", b: board.id, id: op.id };
      }
      case "addB": {
        if (table.boards.length >= MAX_BOARDS || !op.board || !id(op.board.id)) return null;
        if (table.boards.some(b => b.id === op.board.id)) return null;
        const nb = newBoard(op.board.name, op.board.id, op.board.kind); table.boards.push(nb);
        return { t: "addB", board: { id: nb.id, name: nb.name, kind: nb.kind } };
      }
      case "delB": {
        if (!board || table.boards.length < 2) return null;
        table.boards.splice(table.boards.indexOf(board), 1); return { t: "delB", b: board.id };
      }
      case "clear": {
        if (!board) return null;
        board.items = []; board.links = []; return { t: "clear", b: board.id };
      }
      case "reset": {                    // start a new session for the whole table
        if (!op.board || !id(op.board.id)) return null;
        table.boards = stageBoards(op.board.id);
        return { t: "reset", board: { id: op.board.id } };
      }
    }
    return null;
  }

  const api = { apply, newId, newBoard, newTable, KIND_NAMES, cleanTable, cleanItem, BW, BH, MAX_BOARDS, ICONS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.DTOps = api;
})(typeof self !== "undefined" ? self : this);
