// Run with: node --test black-box/tests/model.test.js
const test = require('node:test'), assert = require('node:assert');
require('../model.js');
const M = globalThis.BoxModel, close = (a, b) => assert.ok(Math.abs(a - b) < 1e-3, `${a} is not ${b}`);
const R = (t) => M.solve(M.fromTree(t), 0, 1).R;

test('series and parallel give textbook values', () => {
  close(R(['s', 12, 12]), 24); close(R(['p', 12, 12]), 6); close(R(['s', ['p', 6, 12], 4]), 8); close(R(['p', ['s', 12, 12], 12]), 8);
  assert.equal(R(['gap']), Infinity);
});
test('a star, a triangle and a dead end', () => {
  const r = (a, b, x) => ({ k: 'r', r: x, a, b });
  const star = { n: 3, parts: [r(0, 3, 6), r(1, 3, 6), r(2, 3, 6)] }, tri = { n: 3, parts: [r(0, 1, 18), r(1, 2, 18), r(2, 0, 18)] };
  [[0, 1], [1, 2], [0, 2]].forEach(([p, q]) => { close(M.solve(star, p, q).R, 12); close(M.solve(tri, p, q).R, 12); });
  assert.ok(M.explain(star, 0, 1).join(' ').includes('dead end'));
});
test('a balanced bridge carries no current in the middle', () => {
  const r = (a, b, x) => ({ k: 'r', r: x, a, b }), c = { n: 2, parts: [r(0, 3, 10), r(3, 1, 20), r(0, 4, 5), r(4, 1, 10), r(3, 4, 7)] }, s = M.solve(c, 0, 1);
  close(s.I[4], 0); close(s.R, 10);
});
test('diodes pass one way only, and in the right direction', () => {
  const c = { n: 3, parts: [{ k: 'd', a: 0, b: 3 }, { k: 'r', r: 12, a: 3, b: 1 }, { k: 'r', r: 24, a: 0, b: 1 }] };
  close(M.solve(c, 0, 1).R, 8); close(M.solve(c, 1, 0).R, 24); assert.equal(M.solve(c, 0, 2).R, Infinity);
  assert.match(M.explain(c, 1, 0)[0], /backwards/); assert.match(M.explain(c, 0, 1)[0], /right way/);
});
test('current is conserved at every hidden joint, for every master box layout', () => {
  M.universe(4, [6, 12, 12, 24]).filter((_, i) => i % 7 === 0).forEach(c => { const s = M.solve(c, 0, 2); let t = 0; c.parts.forEach((p, i) => { if (p.a === 4) t -= s.I[i]; if (p.b === 4) t += s.I[i]; }); close(t, 0); });
});
test('the written working always ends at the meter reading', () => {
  const check = c => M.pairs(c.n, M.oneWay(c)).forEach(([p, q]) => {
    const s = M.solve(c, p, q), w = M.explain(c, p, q), last = w[w.length - 1];
    if (s.R === Infinity) assert.match(last, /no path/); else if (s.R < 0.01) assert.match(last, /0 Ω/);
    else assert.ok(last.includes(`${String(Math.round(s.R * 10) / 10)} Ω`), `${JSON.stringify(c.parts)} ${p}${q} ${s.R}: ${w.join(' / ')}`);
  });
  M.BUILD.forEach((L, i) => L.sets.forEach(set => { const u = M.universe(i, set); u.filter((_, j) => j % Math.ceil(u.length / 150) === 0).forEach(check); }));
  [1, 2].forEach(l => M.lineup(l, 1).suspects.forEach(check));
});
test('every line-up is fair: all suspects differ on both meters, and the expert can finish', () => {
  M.LINEUP.forEach((L, level) => { for (let s = 1; s <= 60; s++) {
    const g = M.lineup(level, s), meters = level === 0 ? ['lamp'] : level === 5 ? ['amps'] : ['ohms', 'amps'];
    meters.forEach(m => {
      assert.equal(M.behaviours(g.suspects, m), g.suspects.length, `level ${level} box ${s} ${m}`);
      const e = M.expert(g.suspects, m, g.suspects[g.answer]); assert.ok(e.length >= 1 && e.length <= 4); assert.equal(e[e.length - 1].left, 1);
    });
    assert.deepEqual(M.lineup(level, s), g);
  } });
});
test('build boxes can be solved, and the expert is certain at the end', () => {
  M.BUILD.forEach((L, level) => { for (let s = 1; s <= 15; s++) {
    const b = M.build(level, s), u = M.universe(level, b.set);
    (L.meter ? [L.meter] : ['ohms', 'amps']).forEach(m => {
      const e = M.expert(u, m, b.circuit), left = M.stillFit(u, m, e);
      assert.equal(M.behaviours(left, m), 1); assert.ok(left.some(c => M.signature(c, m) === M.signature(b.circuit, m)));
      const all = M.pairs(L.n, M.oneWay(b.circuit)); assert.ok(e.length <= all.length);
    });
  } });
});
test('a friend’s box survives being turned into a code', () => {
  M.BUILD.forEach((L, level) => L.sets.forEach((set, si) => M.universe(level, set).filter((_, i) => i % 97 === 0).forEach(c => assert.deepEqual(M.unpack(M.pack(level, si, c.parts)).circuit, c))));
  ['', 'zzzzz', '00000', 'abc', '<b>'].forEach(x => { const u = M.unpack(x); assert.ok(u === null || u.circuit); });
});
