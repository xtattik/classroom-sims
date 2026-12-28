// Kirchhoff Checker: circuits and their solution. Plan positions are on an 800 x 400 sheet.
(function (root) {
  'use strict';
  // elements: [id, kind, from, to, value]. A cell runs from its negative to its positive end.
  const build = o => Object.assign(o, { els: o.els.map(([id, kind, from, to, value]) => ({ id, kind, from, to, value: value || 0 })) });
  const CIRCUITS = {
    series: () => build({ name: 'Series', nodes: { a: [80, 340], b: [80, 60], c: [400, 60], d: [720, 60], e: [720, 340] },
      els: [['E', 'cell', 'a', 'b', 12], ['R1', 'res', 'b', 'c', 2], ['R2', 'res', 'c', 'd', 4], ['R3', 'res', 'd', 'e', 6], ['w', 'wire', 'e', 'a']],
      loops: [{ name: 'The only loop', path: ['a', 'b', 'c', 'd', 'e', 'a'] }] }),
    parallel: () => build({ name: 'Parallel', nodes: { a: [80, 340], b: [80, 60], j: [300, 60], k: [300, 340], m: [500, 60], n: [500, 340], p: [720, 60], q: [720, 340] },
      els: [['E', 'cell', 'a', 'b', 12], ['w1', 'wire', 'b', 'j'], ['R1', 'res', 'j', 'k', 4], ['w2', 'wire', 'j', 'm'], ['R2', 'res', 'm', 'n', 6], ['w3', 'wire', 'm', 'p'], ['R3', 'res', 'p', 'q', 12], ['w4', 'wire', 'q', 'n'], ['w5', 'wire', 'n', 'k'], ['w6', 'wire', 'k', 'a']],
      loops: [{ name: 'Battery and R1', path: ['a', 'b', 'j', 'k', 'a'] }, { name: 'Battery and R3', path: ['a', 'b', 'j', 'm', 'p', 'q', 'n', 'k', 'a'] }, { name: 'R1 and R2 (no battery)', path: ['k', 'j', 'm', 'n', 'k'] }] }),
    combo: () => build({ name: 'Combination', nodes: { a: [80, 340], b: [80, 60], j: [440, 60], k: [440, 340], m: [720, 60], n: [720, 340] },
      els: [['E', 'cell', 'a', 'b', 24], ['R1', 'res', 'b', 'j', 4], ['R2', 'res', 'j', 'k', 6], ['w1', 'wire', 'j', 'm'], ['R3', 'res', 'm', 'n', 12], ['w2', 'wire', 'n', 'k'], ['w3', 'wire', 'k', 'a']],
      loops: [{ name: 'Battery, R1, R2', path: ['a', 'b', 'j', 'k', 'a'] }, { name: 'Battery, R1, R3', path: ['a', 'b', 'j', 'm', 'n', 'k', 'a'] }, { name: 'R2 and R3 (no battery)', path: ['k', 'j', 'm', 'n', 'k'] }] }),
    ladder: () => build({ name: 'Two stage', nodes: { a: [80, 340], b: [80, 60], j: [380, 60], k: [380, 340], m: [720, 60], h: [720, 200], n: [720, 340] },
      els: [['E', 'cell', 'a', 'b', 14], ['R1', 'res', 'b', 'j', 4], ['R2', 'res', 'j', 'k', 6], ['w1', 'wire', 'j', 'm'], ['R3', 'res', 'm', 'h', 2], ['R4', 'res', 'h', 'n', 4], ['w2', 'wire', 'n', 'k'], ['w3', 'wire', 'k', 'a']],
      loops: [{ name: 'Battery, R1, R2', path: ['a', 'b', 'j', 'k', 'a'] }, { name: 'Battery, R1, R3, R4', path: ['a', 'b', 'j', 'm', 'h', 'n', 'k', 'a'] }, { name: 'R2, R3, R4', path: ['k', 'j', 'm', 'h', 'n', 'k'] }] }),
    twocell: () => build({ name: 'Two batteries (beyond the course)', nodes: { a: [80, 340], b: [80, 60], j: [400, 60], k: [400, 340], m: [720, 60], n: [720, 340] },
      els: [['E', 'cell', 'a', 'b', 12], ['R1', 'res', 'b', 'j', 2], ['R2', 'res', 'j', 'k', 4], ['R3', 'res', 'm', 'j', 2], ['E2', 'cell', 'n', 'm', 6], ['w1', 'wire', 'n', 'k'], ['w2', 'wire', 'k', 'a']],
      loops: [{ name: 'Left loop', path: ['a', 'b', 'j', 'k', 'a'] }, { name: 'Right loop', path: ['n', 'm', 'j', 'k', 'n'] }, { name: 'Outside loop', path: ['a', 'b', 'j', 'm', 'n', 'k', 'a'] }] }),
  };

  // Node voltages and element currents (positive from `from` to `to`). The first node is taken as 0 V.
  function solve(c) {
    const names = Object.keys(c.nodes), ground = names[0];
    const nodes = names.slice(1), sources = c.els.filter(e => e.kind !== 'res');
    const n = nodes.length + sources.length, A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
    const ix = name => (name === ground ? -1 : nodes.indexOf(name));
    for (const e of c.els) {
      const i = ix(e.from), j = ix(e.to);
      if (e.kind === 'res') {
        const g = 1 / e.value;
        if (i >= 0) A[i][i] += g; if (j >= 0) A[j][j] += g; if (i >= 0 && j >= 0) { A[i][j] -= g; A[j][i] -= g; }
      } else {
        const s = nodes.length + sources.indexOf(e);
        if (i >= 0) { A[i][s] += 1; A[s][i] -= 1; }
        if (j >= 0) { A[j][s] -= 1; A[s][j] += 1; }
        A[s][n] = e.kind === 'cell' ? e.value : 0;
      }
    }
    for (let col = 0; col < n; col++) {
      let best = col;
      for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[best][col])) best = r;
      [A[col], A[best]] = [A[best], A[col]];
      for (let r = 0; r < n; r++) if (r !== col && A[r][col]) { const k = A[r][col] / A[col][col]; for (let m = col; m <= n; m++) A[r][m] -= k * A[col][m]; }
    }
    const x = A.map((r, i) => r[n] / r[i]), clean = v => (Math.abs(v) < 1e-9 ? 0 : v);
    const V = { [ground]: 0 }, I = {};
    nodes.forEach((name, i) => { V[name] = clean(x[i]); });
    sources.forEach((e, k) => { I[e.id] = clean(x[nodes.length + k]); });
    c.els.filter(e => e.kind === 'res').forEach(e => { I[e.id] = clean((V[e.from] - V[e.to]) / e.value); });
    return { V, I };
  }
  const touching = (c, node) => c.els.filter(e => e.from === node || e.to === node);
  const junctions = c => Object.keys(c.nodes).filter(n => touching(c, n).length > 2);
  // what flows in and out at a node
  function atNode(c, s, node) {
    const list = touching(c, node).map(e => ({ el: e, into: (e.to === node ? 1 : -1) * s.I[e.id] }));
    const sum = way => list.reduce((t, x) => t + (x.into * way > 0 ? Math.abs(x.into) : 0), 0);
    return { list, into: sum(1), out: sum(-1) };
  }
  // the changes in voltage met while walking a loop
  function walk(c, s, path) {
    const steps = [];
    for (let i = 0; i + 1 < path.length; i++) {
      const from = path[i], to = path[i + 1];
      const el = c.els.find(e => (e.from === from && e.to === to) || (e.from === to && e.to === from));
      steps.push({ el, from, to, forward: el.from === from, delta: s.V[to] - s.V[from] });
    }
    return steps;
  }

  // ---- the real bench: nominal parts and what is actually on the table ------------------------------
  function bench(seedRand) {
    const r = seedRand || Math.random;
    const off = nom => Math.round(nom * (1 + (r() < 0.5 ? -1 : 1) * (0.02 + 0.03 * r())));
    return { nominal: { V: 6, R1: 100, R2: 220, R3: 330 }, actual: { V: 6.2, inner: 4, R1: off(100), R2: off(220), R3: off(330) } };
  }
  function combo(V, R1, R2, R3, inner) {
    const pair = R2 * R3 / (R2 + R3), I = V / (R1 + pair + (inner || 0));
    return { supply: V - I * (inner || 0), I, V1: I * R1, V23: I * pair, I2: I * pair / R2, I3: I * pair / R3 };
  }

  const api = { CIRCUITS, solve, touching, junctions, atNode, walk, bench, combo };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.KirchhoffModel = api;
})(this);
