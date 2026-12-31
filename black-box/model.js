// Black Box Circuits: the physics, the puzzles and the expert tester. No screen code in here.
// A circuit is { n, parts }. Nodes 0 to n-1 are the terminals A, B, C, D. Node n is the hidden joint, and nodes after it are joins inside a two-terminal box.
// A part is { k: 'r' (resistor, r ohms), 'd' (diode, current only goes a to b) or 'w' (wire), a, b }.
(function (root) {
  'use strict';
  const VOLTS = 12, TINY = 1e-6, NAMES = ['A', 'B', 'C', 'D'];
  const ohm = p => (p.k === 'r' ? p.r : TINY);

  // ---- physics -----------------------------------------------------------------------------------------------------------------
  // Voltages with 12 V on node p and 0 V on node q, using only the parts in list. Returns null if there is no path from p to q.
  function volts(list, p, q) {
    const near = {}, add = (a, b, g) => { (near[a] = near[a] || []).push([b, g]); };
    list.forEach(e => { if (e.a !== e.b) { add(e.a, e.b, 1 / ohm(e)); add(e.b, e.a, 1 / ohm(e)); } });
    const seen = new Set([p]), todo = [p];
    while (todo.length) (near[todo.pop()] || []).forEach(([b]) => { if (!seen.has(b)) { seen.add(b); todo.push(b); } });
    if (!seen.has(q)) return null;
    const free = [...seen].filter(x => x !== p && x !== q), at = new Map(free.map((x, i) => [x, i])), N = free.length;
    const M = free.map(x => { const row = Array(N + 1).fill(0); near[x].forEach(([b, g]) => { row[at.get(x)] += g; if (b === p) row[N] += g * VOLTS; else if (b !== q) row[at.get(b)] -= g; }); return row; });
    for (let i = 0; i < N; i++) {
      let k = i; for (let j = i + 1; j < N; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j;
      [M[i], M[k]] = [M[k], M[i]];
      for (let j = 0; j < N; j++) if (j !== i) { const f = M[j][i] / M[i][i]; if (f) for (let m = i; m <= N; m++) M[j][m] -= f * M[i][m]; }
    }
    const v = { [p]: VOLTS, [q]: 0 }; free.forEach((x, i) => { v[x] = M[i][N] / M[i][i]; }); return v;
  }
  // Puts the red lead (+) on p and the black lead on q. R is the resistance between them, I the current in each part (a to b),
  // blocked the diodes that stop current. A diode is on or off, so try each possibility and keep the one that makes sense.
  function solve(c, p, q) {
    const d = c.parts.map((x, i) => i).filter(i => c.parts[i].k === 'd');
    for (let s = (1 << d.length) - 1; s >= 0; s--) {
      const off = d.filter((_, j) => !(s >> j & 1)), list = c.parts.filter((_, i) => !off.includes(i)), v = volts(list, p, q);
      const I = c.parts.map((x, i) => (off.includes(i) || !v || v[x.a] === undefined ? 0 : (v[x.a] - v[x.b]) / ohm(x)));
      if (d.some(i => !off.includes(i) && I[i] < -1e-6)) continue;
      // With no path at all, a blocked diode must be the reason, so check the other states first.
      if (v && off.some(i => { const x = c.parts[i]; return v[x.a] !== undefined && v[x.b] !== undefined && v[x.a] - v[x.b] > 1e-5; })) continue;
      if (!v && s === (1 << d.length) - 1 && d.length) return { R: Infinity, I, blocked: [] };
      const total = v ? c.parts.reduce((t, x, i) => t + (x.a === p ? I[i] : x.b === p ? -I[i] : 0), 0) : 0;
      return { R: total > 1e-7 ? VOLTS / total : Infinity, I, blocked: off };
    }
    return { R: Infinity, I: c.parts.map(() => 0), blocked: d };
  }

  // What the meter shows. Two circuits that show the same thing can't be told apart by that reading.
  const METERS = {
    ohms: R => (R === Infinity ? 'OL' : R.toFixed(1)),
    amps: R => (R === Infinity ? '0.00' : R < 0.5 ? 'HI' : (VOLTS / R).toFixed(2)),
    lamp: R => (R === Infinity ? 'off' : 'on'),
  };
  const pairs = (n, oneWay) => { const l = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { l.push([a, b]); if (oneWay) l.push([b, a]); } return l; };
  const oneWay = c => c.parts.some(p => p.k === 'd');
  const show = (c, m, p, q) => METERS[m](solve(c, p, q).R);
  const table = (c, m, tests) => tests.map(([p, q]) => show(c, m, p, q));
  const signature = (c, m) => table(c, m, pairs(c.n, oneWay(c))).join('|');
  const fits = (c, m, readings) => readings.every(r => show(c, m, r.p, r.q) === r.show);

  // ---- explaining a reading ------------------------------------------------------------------------------------------------------
  const num = x => String(Math.round(x * 10) / 10), whole = x => Math.abs(x * 10 - Math.round(x * 10)) < 1e-6, near = x => (whole(x) ? num(x) : 'about ' + num(x));
  // Simplifies the circuit between p and q one step at a time, in the order a student would.
  function explain(c, p, q) {
    const s = solve(c, p, q), out = [], T = x => NAMES[x];
    let e = c.parts.filter((x, i) => !s.blocked.includes(i)).map(x => ({ a: x.a, b: x.b, r: x.k === 'r' ? x.r : 0, w: x.k !== 'r', d: x.k === 'd' }));
    if (s.blocked.length) out.push('Current can’t go backwards through the diode, so that path is a gap.');
    else if (e.some((x, i) => x.d && Math.abs(s.I[c.parts.findIndex(y => y.k === 'd')]) > 1e-7)) out.push('The diode points the right way, so it lets current through.');
    if (s.R === Infinity) { out.push(`There is no path from ${T(p)} to ${T(q)}, so no current flows.`); return out; }
    // Leave out parts with no current in them. They are dead ends.
    // A resistor with a plain path around it gets no current either.
    const root = {}, top = x => (root[x] === undefined ? x : top(root[x])); e.filter(x => x.w).forEach(x => { const u = top(x.a), v = top(x.b); if (u !== v) root[u] = v; });
    const res = c.parts.map((x, i) => i).filter(i => c.parts[i].k === 'r'), skip = res.filter(i => top(c.parts[i].a) === top(c.parts[i].b)), dead = res.filter(i => !skip.includes(i) && Math.abs(s.I[i]) <= 1e-7), alive = res.length - skip.length - dead.length;
    const those = l => l.map((i, k) => `${k ? 'the' : 'The'} ${c.parts[i].r} Ω resistor`).join(' and ');
    if (dead.length) out.push(`${those(dead)} ${dead.length > 1 ? 'aren’t' : 'isn’t'} on a path from ${T(p)} to ${T(q)} (a dead end), so no current goes through ${dead.length > 1 ? 'them' : 'it'}.`);
    if (skip.length) out.push(`${those(skip)} ${skip.length > 1 ? 'have' : 'has'} a path with no resistance beside ${skip.length > 1 ? 'them' : 'it'}, so the current goes around.`);
    const used = new Set(c.parts.map((x, i) => i).filter(i => !skip.includes(i) && Math.abs(s.I[i]) > 1e-7));
    e = c.parts.map((x, i) => ({ a: x.a, b: x.b, r: x.k === 'r' ? x.r : 0, i })).filter(x => used.has(x.i));
    if (s.R < 0.01) { out.push('There is a path with no resistor in it, so the resistance is 0 Ω.'); return out; }
    const join = (from, to) => e.forEach(x => { if (x.a === from) x.a = to; if (x.b === from) x.b = to; });
    for (;;) { const w = e.find(x => x.r === 0); if (!w) break; e.splice(e.indexOf(w), 1); const drop = w.a === p || w.a === q ? w.b : w.a; join(drop, drop === w.a ? w.b : w.a); }
    if (alive === 1) out.push(`All of the current goes through one ${num(e[0].r)} Ω resistor.`);
    for (let guard = 0; e.length > 1 && guard < 20; guard++) {
      const same = (x, y) => (x.a === y.a && x.b === y.b) || (x.a === y.b && x.b === y.a);
      const par = e.find((x, i) => e.some((y, j) => j > i && same(x, y)));
      if (par) {
        const g = e.filter(x => same(x, par)), r = 1 / g.reduce((t, x) => t + 1 / x.r, 0), l = g.map(x => near(x.r) + ' Ω');
        out.push(`${l.slice(0, -1).join(', ')} and ${l[l.length - 1]} are in parallel: 1 ÷ (${g.map(x => '1/' + num(x.r)).join(' + ')}) = ${near(r)} Ω.`);
        e = e.filter(x => !g.includes(x)); e.push({ a: par.a, b: par.b, r }); continue;
      }
      const deg = {}; e.forEach(x => { deg[x.a] = (deg[x.a] || 0) + 1; deg[x.b] = (deg[x.b] || 0) + 1; });
      const mid = Object.keys(deg).map(Number).find(x => x !== p && x !== q && deg[x] === 2); if (mid === undefined) break;
      const [x, y] = e.filter(z => z.a === mid || z.b === mid), r = x.r + y.r;
      out.push(`${near(x.r)} Ω and ${near(y.r)} Ω are in series: ${num(x.r)} + ${num(y.r)} = ${near(r)} Ω.`);
      e = e.filter(z => z !== x && z !== y); e.push({ a: x.a === mid ? x.b : x.a, b: y.a === mid ? y.b : y.a, r });
    }
    return out;
  }

  // ---- the lines parts can sit on --------------------------------------------------------------------------------------------------
  // sides only, sides and diagonals, or sides and a hidden joint in the middle
  function lines(n, kind) {
    const side = n === 3 ? [[0, 1], [1, 2], [2, 0]] : [[0, 1], [1, 2], [2, 3], [3, 0]];
    return side.concat(kind === 'cross' ? [[0, 2], [1, 3]] : kind === 'joint' ? side.map((_, i) => [i, n]) : []);
  }
  // Every way to put the parts on the lines. If the joint is used, it must link at least two terminals.
  function everyWay(n, kind, set) {
    const L = lines(n, kind), out = [];
    const go = (i, parts) => {
      if (i === set.length) { if (legal(n, parts)) out.push({ n, kind, parts }); return; }
      L.forEach(([a, b]) => { go(i + 1, parts.concat(set[i] === 'd' ? { k: 'd', a, b } : { k: 'r', r: set[i], a, b })); if (set[i] === 'd') go(i + 1, parts.concat({ k: 'd', a: b, b: a })); });
    };
    go(0, []); return out;
  }
  const legal = (n, parts) => new Set(parts.filter(p => p.a === n || p.b === n).map(p => (p.a === n ? p.b : p.a))).size !== 1;
  // One circuit for each different behaviour, judged by both meters so that switching meters never makes a puzzle unfair.
  const distinct = list => ['ohms', 'amps'].reduce((l, m) => { const seen = new Set(); return l.filter(c => { const s = signature(c, m); return !seen.has(s) && seen.add(s); }); }, list);

  // Two-terminal circuits are written as trees: a number, ['s', ...] in series or ['p', ...] in parallel.
  function fromTree(tree) {
    const parts = []; let next = 3;
    const go = (t, a, b) => {
      if (typeof t === 'number') { parts.push({ k: 'r', r: t, a, b }); return; }
      if (t[0] === 'gap') return;
      if (t[0] === 'p') { t.slice(1).forEach(x => go(x, a, b)); return; }
      let from = a; t.slice(1).forEach((x, i, l) => { const to = i === l.length - 1 ? b : next++; go(x, from, to); from = to; });
    };
    go(tree, 0, 1); return { n: 2, tree, parts };
  }
  // Wires that join the terminals into groups, such as [[0, 1], [2, 3]].
  function wired(groups) {
    const parts = []; groups.forEach(g => {
      const l = g.slice().sort(); if (l.length === 2) parts.push([l[0], l[1]]);
      if (l.length === 3) { const gap = [0, 1, 2, 3].find(x => !l.includes(x)); parts.push([(gap + 1) % 4, (gap + 2) % 4], [(gap + 2) % 4, (gap + 3) % 4]); }
      if (l.length === 4) parts.push([0, 1], [1, 2], [2, 3]);
    });
    return { n: 4, kind: 'cross', parts: parts.map(([a, b]) => ({ k: 'w', a, b })) };
  }
  const GROUPS = [[], [[0, 1]], [[1, 2]], [[2, 3]], [[0, 3]], [[0, 2]], [[1, 3]], [[0, 1], [2, 3]], [[1, 2], [0, 3]], [[0, 2], [1, 3]], [[0, 1, 2]], [[1, 2, 3]], [[0, 2, 3]], [[0, 1, 3]], [[0, 1, 2, 3]]];

  // ---- the puzzles -------------------------------------------------------------------------------------------------------------------
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const pick = (l, r) => l[Math.floor(r() * l.length)];
  const shuffle = (l, r) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const says = set => { // [12, 12, 'd'] is "two 12 Ω resistors and a diode"
    const count = new Map(); set.forEach(x => count.set(x, (count.get(x) || 0) + 1));
    const l = [...count].map(([x, k]) => (x === 'd' ? 'a diode' : k === 1 ? `${[8, 11, 18].includes(x) ? 'an' : 'a'} ${x} Ω resistor` : `${['', '', 'two', 'three', 'four'][k]} ${x} Ω resistors`));
    return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0];
  };
  const LINEUP = [
    { name: 'Joined or not?', meter: 'lamp', about: 'Only wires inside. A test lamp shows if there is a path.' },
    { name: 'Same resistors', about: 'Two terminals. Up to three resistors, all the same.' },
    { name: 'Different resistors', about: 'Two terminals. Three different resistors, every way they can be joined.' },
    { name: 'Three terminals', about: 'Now where you put the leads matters.', n: 3, kind: 'joint', count: 9, sets: [[12, 12, 12], [6, 6, 12], [6, 12, 12], [10, 10, 20], [6, 12, 24]] },
    { name: 'Four terminals', about: 'Six pairs to choose from. Pick your readings carefully.', n: 4, count: 12, sets: [[12, 12, 12], [6, 12, 12], [10, 10, 20], [10, 20, 30], [6, 12, 24]] },
    { name: 'One-way parts', meter: 'amps', about: 'One part is a diode. Swapping the leads can change the reading.', n: 3, kind: 'joint', count: 9, sets: [[12, 12, 'd'], [6, 12, 'd'], [10, 20, 'd'], [12, 24, 'd']] },
  ];
  const BUILD = [
    { name: 'Triangle', about: 'Three terminals and three resistors.', n: 3, kind: 'side', sets: [[6, 12, 24], [10, 20, 30], [12, 12, 24], [6, 6, 12]] },
    { name: 'Crossroads', about: 'Four terminals and three resistors. Parts can go corner to corner.', n: 4, kind: 'cross', sets: [[6, 12, 24], [10, 20, 30], [12, 12, 24], [10, 10, 20]] },
    { name: 'Hidden joint', about: 'Three terminals, and there may be a joint in the middle that you can’t reach.', n: 3, kind: 'joint', sets: [[6, 12, 24], [10, 20, 30], [12, 12, 12], [6, 6, 12]] },
    { name: 'One-way parts', meter: 'amps', about: 'Two resistors, a diode and maybe a hidden joint.', n: 3, kind: 'joint', sets: [[12, 24, 'd'], [10, 20, 'd'], [6, 12, 'd'], [12, 12, 'd']] },
    { name: 'Master box', about: 'Four terminals, four resistors and maybe a hidden joint.', n: 4, kind: 'joint', sets: [[6, 12, 12, 24], [10, 10, 20, 30], [12, 12, 12, 24], [6, 6, 12, 12]] },
  ];
  const three = (a, b, c) => [['s', a, b, c], ['p', a, b, c], ['s', ['p', a, b], c], ['s', ['p', a, c], b], ['s', ['p', b, c], a], ['p', ['s', a, b], c], ['p', ['s', a, c], b], ['p', ['s', b, c], a]];

  // Box number `seed` of a line-up level: { suspects, answer, inside }. The same number always gives the same box.
  function lineup(level, seed) {
    const L = LINEUP[level], r = rng(seed * 7 + level * 1000 + 3);
    let suspects, inside;
    if (level === 0) { inside = 'nothing but wires, or nothing at all'; for (;;) { suspects = shuffle(GROUPS, r).slice(0, 8).map(wired); if (hard(suspects, 'lamp') <= 4) break; } }
    else if (level === 1) { const a = pick([6, 12, 20, 24, 30, 60], r); inside = `one, two or three ${a} Ω resistors, or a broken wire`; suspects = shuffle([a, ['s', a, a], ['p', a, a], ['s', a, a, a], ['p', a, a, a], ['s', ['p', a, a], a], ['p', ['s', a, a], a], ['gap']], r).map(fromTree); }
    else if (level === 2) { const s = shuffle(pick([[4, 6, 12], [10, 15, 30], [20, 30, 60], [3, 6, 12]], r), r); inside = says(s.slice().sort((x, y) => x - y)); suspects = shuffle(three(...s), r).map(fromTree); }
    else {
      const set = pick(L.sets, r), kind = L.kind || pick(['cross', 'joint'], r); inside = says(set);
      const all = pool(L.n, kind, set).filter(c => !set.includes('d') || !signature(c, 'amps').includes('HI'));
      for (;;) { suspects = shuffle(all, r).slice(0, L.count); const h = hard(suspects, L.meter || 'ohms'); if (h >= 2 && h <= 3) break; }
    }
    // From level 4 on, the box must need more than one reading.
    let answer = Math.floor(r() * suspects.length); if (level > 2) while (expert(suspects, L.meter || 'ohms', suspects[answer]).length < 2) answer = (answer + 1) % suspects.length;
    return { suspects, answer, inside };
  }
  const pools = {}, pool = (n, kind, set) => { const k = [n, kind, set].join(); return pools[k] || (pools[k] = distinct(everyWay(n, kind, set))); };
  // The most readings the expert would need for any suspect in the line-up.
  const hard = (list, m) => Math.max(...list.map(c => expert(list, m, c).length));

  function build(level, seed) {
    const L = BUILD[level], r = rng(seed * 11 + level * 1000 + 5), set = pick(L.sets, r), all = universe(level, set);
    for (;;) {
      const c = pick(all, r), s = signature(c, L.meter || 'ohms'), joint = c.parts.some(p => p.a === L.n || p.b === L.n);
      if (s.includes('HI') || (L.kind === 'joint' && !joint && r() < 0.6)) continue;
      if (expert(all, L.meter || 'ohms', c).length >= 2) return { level, set, circuit: c, inside: says(set) };
    }
  }
  const unis = {}, universe = (level, set) => { const k = level + ':' + set; return unis[k] || (unis[k] = everyWay(BUILD[level].n, BUILD[level].kind, set)); };

  // ---- the expert tester -------------------------------------------------------------------------------------------------------------
  // Always takes the reading that splits the circuits that still fit into the smallest groups, until only one behaviour is left.
  // Returns [{ p, q, show, before, left, groups }].
  const memo = new Map();
  function sigs(list, m) { let a = memo.get(list); if (!a) memo.set(list, a = {}); if (!a[m]) { const tests = pairs(list[0].n, list.some(oneWay)); a[m] = { tests, rows: list.map(c => table(c, m, tests)) }; } return a[m]; }
  function expert(list, m, truth) {
    const { tests, rows } = sigs(list, m), real = table(truth, m, tests), out = [];
    let alive = rows; const kinds = l => new Set(l.map(r => r.join('|'))).size;
    while (kinds(alive) > 1) {
      let best = null;
      tests.forEach((t, i) => { const g = {}; alive.forEach(r => { g[r[i]] = (g[r[i]] || 0) + 1; }); const n = Object.values(g), cost = n.reduce((x, y) => x + y * y, 0); if (n.length > 1 && (!best || cost < best.cost)) best = { cost, i, t, groups: n.sort((x, y) => y - x) }; });
      const before = alive.length; alive = alive.filter(r => r[best.i] === real[best.i]);
      out.push({ p: best.t[0], q: best.t[1], show: real[best.i], before, left: alive.length, groups: best.groups });
    }
    return out;
  }
  const stillFit = (list, m, readings) => list.filter(c => fits(c, m, readings));
  const behaviours = (list, m) => new Set(list.map(c => signature(c, m))).size;

  // Parts from the builder: placed[i] is { line, flip } for part i, or null while it is still in the tray (then so is its entry here).
  const placedParts = (n, kind, set, placed) => set.map((x, i) => { const z = placed[i]; if (!z) return null; const [a, b] = lines(n, kind)[z.line]; return x === 'd' ? { k: 'd', a: z.flip ? b : a, b: z.flip ? a : b } : { k: 'r', r: x, a, b }; });
  const same = (c, d) => { const key = x => x.parts.map(p => p.k + (p.r || '') + (p.k === 'd' ? [p.a, p.b] : [p.a, p.b].sort())).sort().join(' '); return key(c) === key(d); };

  // ---- a box made by a friend: level, set and lines, lightly scrambled so the answer isn't readable in the link ------------------------
  const mix = (s, dir) => [...s].map((ch, i) => ((parseInt(ch, 36) + dir * (7 * i + 11)) % 36 + 36) % 36).map(x => x.toString(36)).join('');
  function pack(level, si, parts) { const L = lines(BUILD[level].n, BUILD[level].kind); return mix([level, si, ...parts.map(p => { const i = L.findIndex(([a, b]) => a === p.a && b === p.b); return (i >= 0 ? i : L.findIndex(([a, b]) => a === p.b && b === p.a) + 10).toString(36); })].join(''), 1); }
  function unpack(code) {
    if (!/^[0-9a-z]{5,6}$/.test(code || '')) return null;
    const v = [...mix(code, -1)].map(x => parseInt(x, 36)), level = v[0], L = BUILD[level], set = L && L.sets[v[1]]; if (!set || v.length !== set.length + 2) return null;
    const ls = lines(L.n, L.kind), parts = set.map((x, i) => { const at = v[i + 2], flip = at >= 10, l = ls[flip ? at - 10 : at]; if (!l || (flip && x !== 'd')) return null; const [a, b] = flip ? [l[1], l[0]] : l; return x === 'd' ? { k: 'd', a, b } : { k: 'r', r: x, a, b }; });
    if (parts.includes(null) || !legal(L.n, parts)) return null;
    return { level, set, circuit: { n: L.n, kind: L.kind, parts }, inside: says(set) };
  }

  root.BoxModel = { VOLTS, NAMES, METERS, solve, show, signature, fits, explain, pairs, oneWay, lines, everyWay, legal, fromTree, wired, GROUPS, LINEUP, BUILD, lineup, build, universe, expert, stillFit, behaviours, placedParts, same, says, pack, unpack };
})(typeof window !== 'undefined' ? window : globalThis);
