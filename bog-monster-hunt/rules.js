// Bog Monster Hunt: the rules. No drawing here, so the tests can run it in Node.
// Ported from the original Visual Basic game (MAIN.FRM). Squares are numbered along each row from the top left.
(function (root) {
  'use strict';
  const COVERED = 0, MONSTER = 1, FOUND = 2, OPEN = -1;
  const MIN = 5, MAX = 30, MAX_MONSTERS = 9;
  const WORDS = { N: 'North', NE: 'North East', E: 'East', SE: 'South East', S: 'South', SW: 'South West', W: 'West', NW: 'North West', X: 'Found!' };
  const ANGLE = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };
  const MOVES = { locked: 'Locked in place', free: 'Free to move', classic: 'Free, original game’s way' };

  // The way to go from one square to another. N, E, S and W mean exactly the same column or row.
  function direction(n, from, to) {
    const dx = to % n - from % n, dy = Math.floor(to / n) - Math.floor(from / n);
    return (dy < 0 ? 'N' : dy > 0 ? 'S' : '') + (dx < 0 ? 'W' : dx > 0 ? 'E' : '') || 'X';
  }

  // The squares touching a square, in the order the original game checked them (down each column, left to right).
  function around(n, i) {
    const x = i % n, y = Math.floor(i / n), list = [];
    for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) {
      if ((p || q) && x + p >= 0 && x + p < n && y + q >= 0 && y + q < n) list.push((y + q) * n + x + p);
    }
    return list;
  }

  function create(o) {
    const n = Math.max(MIN, Math.min(MAX, o.n)), count = Math.max(1, Math.min(MAX_MONSTERS, o.monsters)), rng = o.rng || Math.random;
    const g = { n, count, move: MOVES[o.move] ? o.move : 'locked', cells: new Int8Array(n * n), at: [], found: [], opened: 0, left: count, log: [], could: [], rng };
    for (let k = 0; k < count; k++) {
      let i; do { i = Math.floor(rng() * n * n); } while (g.cells[i]);
      g.cells[i] = MONSTER; g.at.push(i); g.found.push(false); g.could.push(new Uint8Array(n * n).fill(1));
    }
    return g;
  }

  // Open a square. Returns null if it can't be opened, or { at, clues, hit, over }.
  // The clues are worked out first and the monsters move afterwards, as in the original.
  function open(g, i) {
    if (!g.left || i < 0 || i >= g.cells.length || g.cells[i] === OPEN || g.cells[i] === FOUND) return null;
    g.opened++;
    let hit = -1;
    const clues = g.at.map((at, k) => {
      if (g.found[k]) return null;
      const d = direction(g.n, i, at);
      if (d === 'X') { g.found[k] = true; g.left--; hit = k; }
      return d;
    });
    g.cells[i] = hit < 0 ? OPEN : FOUND;
    const turn = { at: i, clues, hit, over: !g.left };
    g.log.push(turn);
    // What a careful player could know: keep only the squares that fit the clue.
    clues.forEach((d, k) => { if (d) g.could[k].forEach((v, j) => { if (v && direction(g.n, i, j) !== d) g.could[k][j] = 0; }); });
    if (g.move !== 'locked' && g.left) { moveAll(g); spread(g); }
    return turn;
  }

  // Monsters can only step onto covered, empty squares. Opened squares and found monsters block them.
  function moveAll(g) {
    g.at.forEach((at, k) => {
      if (g.found[k]) return;
      const spots = [at, ...around(g.n, at).filter(j => g.cells[j] === COVERED)];
      // The original never picked the last spot on its list, so with room all round a monster never stepped south east.
      const choices = g.move === 'classic' ? Math.max(1, spots.length - 1) : spots.length;
      const to = spots[Math.floor(g.rng() * choices)];
      g.cells[at] = COVERED; g.cells[to] = MONSTER; g.at[k] = to;
    });
  }
  function spread(g) {
    g.could = g.could.map((old, k) => {
      if (g.found[k]) return old;
      const now = new Uint8Array(old.length);
      old.forEach((v, i) => { if (v) { now[i] = 1; around(g.n, i).forEach(j => { if (g.cells[j] === COVERED || g.cells[j] === MONSTER) now[j] = 1; }); } });
      return now;
    });
  }

  // ---- Stats. A game record is { t, n, b, m, s, c, h, q }: time, size, monsters, movement, strategy, squares opened, shading used, quit early.
  function summary(list) {
    const c = list.filter(r => !r.q).map(r => r.c);
    return { games: c.length, quit: list.length - c.length, mean: c.length ? c.reduce((a, b) => a + b, 0) / c.length : NaN, min: Math.min(...c), max: Math.max(...c) };
  }
  // One row for each strategy and grid size.
  function table(list) {
    const rows = new Map();
    list.forEach(r => { const k = JSON.stringify([r.s, r.n]); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(r); });
    return [...rows.values()].map(l => ({ s: l[0].s, n: l[0].n, ...summary(l) })).sort((a, b) => a.n - b.n || (a.games ? a.mean : 1e9) - (b.games ? b.mean : 1e9));
  }
  function csv(list) {
    // A leading =, +, - or @ would run as a formula in a spreadsheet.
    const safe = v => { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    return [['Date', 'Strategy', 'Grid width', 'Monsters', 'Movement', 'Squares opened', 'Shading used', 'Finished'],
      ...list.map(r => [new Date(r.t).toISOString(), r.s, r.n, r.b, MOVES[r.m], r.c, r.h ? 'yes' : 'no', r.q ? 'no' : 'yes'])].map(l => l.map(safe).join(',')).join('\r\n');
  }
  // Keep only records that make sense, in case the saved data is old or damaged.
  const clean = list => (Array.isArray(list) ? list : []).filter(r => r && Number.isInteger(r.n) && r.n >= MIN && r.n <= MAX && Number.isInteger(r.b) && r.b >= 1 && r.b <= MAX_MONSTERS && Object.prototype.hasOwnProperty.call(MOVES, r.m) && Number.isInteger(r.c) && r.c >= 1 && typeof r.s === 'string' && Number.isFinite(r.t));

  root.BogRules = { COVERED, MONSTER, FOUND, OPEN, MIN, MAX, MAX_MONSTERS, WORDS, ANGLE, MOVES, direction, around, create, open, summary, table, csv, clean };
  if (typeof module !== 'undefined') module.exports = root.BogRules;
})(typeof window !== 'undefined' ? window : globalThis);
