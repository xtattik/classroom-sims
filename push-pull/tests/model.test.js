// node push-pull/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
const state = o => Object.assign({ x: 0, v: 0, push: 0, surf: 'tiles', load: 1 }, o);

test('friction matches a push on a still crate, up to the limit', () => {
  assert.strictEqual(M.friction(100, 0, 'carpet'), -100); assert.strictEqual(M.friction(200, 0, 'carpet'), -200); assert.strictEqual(M.friction(300, 0, 'carpet'), -200); assert.strictEqual(M.friction(-100, 0, 'tiles'), 100);
});
test('people needed to start and to keep it steady', () => [['tiles', 2, 1], ['carpet', 3, 2], ['rubber', 4, 3]].forEach(([surf, start, keep]) => {
  assert.strictEqual(M.net((start - 1) * 100, 0, surf), 0); assert(M.net(start * 100, 0, surf) > 0); assert.strictEqual(M.net(keep * 100, 1, surf), 0); assert.strictEqual(M.motion(state({ v: 1, push: keep * 100, surf })), 'steady');
}));
test('friction stops a crate and never pushes it backwards', () => ['ice', 'tiles', 'carpet', 'rubber'].forEach(surf => { const s = M.advance(state({ v: 3, surf }), 40); assert.strictEqual(s.v, 0); near(s.x, 9 / 2 / (M.SURF[surf].slide / M.MASS), 0.05); }));
test('no friction: speed never changes', () => near(M.advance(state({ v: 3, surf: 'air' }), 60).x, 180, 1e-6));
test('twice the load, twice the friction', () => assert.strictEqual(M.measure({ surf: 'tiles', load: 2 }).slide, 200));
test('what the page says about the ice is true', () => near(M.advance(state({ v: 3, surf: 'ice' }), 60).x, 36, 0.2));
test('predict rounds do what the page says', () => {
  const join = M.run({ surf: 'carpet', time: 7, script: [[0, 1, 0], [3, 2, 0]] }); assert(join.list.every(q => q.v === 0)); assert.strictEqual(join.at(1).friction, -100); assert.strictEqual(join.at(6).friction, -200);
  const eq = M.run({ surf: 'air', time: 8, script: [[0, 1, 0], [2.4, 1, 1]] }); near(eq.at(3).v, 3, 0.05); near(eq.at(8).v, eq.at(3).v, 1e-9);
  const t = M.run({ surf: 'air', v: 3, time: 6.5, script: [[0, 0, 0], [1, 0, 1]] }); assert(t.at(3).v > 0 && t.at(6).v < 0);
  const a = M.run({ surf: 'air', time: 4, script: [[0, 1, 0]] }), b = M.run({ surf: 'air', time: 4, script: [[0, 3, 2]] }); near(a.at(4).x, b.at(4).x, 1e-9);
});
test('net force questions: 500 of each, sizes and motions agree', () => M.QUESTIONS.forEach((make, i) => { for (let k = 0; k < 500; k++) { const q = make(Math.random), s = M.solve(q); assert.strictEqual(s.does, ['goright', 'goleft', 'still', 'speeds', 'steady', 'slows'][i], q.title); assert(Number.isInteger(s.size)); } }));
test('missions can be done', () => {
  // Drives each mission with a short plan: [seconds, push].
  const go = (surf, plan) => { const s = state({ surf }); let top = 0; plan.forEach(([t, push]) => { s.push = push; for (let i = 0; i < t * 60; i++) { M.advance(s, 1 / 60); top = Math.max(top, Math.abs(s.v)); } }); return { s, top }; };
  let r = go('tiles', [[2.8, 200], [20, 0]]); assert(M.parked(M.MISSIONS[0], r.s, 0), r.s.x);
  r = go('ice', [[2.1, 200], [1.9, -200], [30, 0]]); assert(M.parked(M.MISSIONS[1], r.s, 0), `${r.s.x} ${r.s.v}`);
  r = go('carpet', [[1, 300], [5, 200], [5, 0]]); assert(r.top < 2 && M.parked(M.MISSIONS[2], r.s, 0), `${r.s.x} ${r.top}`);
});
test('each real problem has one right answer, and it moves friction the right way', () => M.REAL.forEach(q => { const ok = q.options.filter(o => o[2]); assert.strictEqual(ok.length, 1); assert(q.need === 'less' ? ok[0][3] < q.now : ok[0][3] > q.now); }));
test('crates in a row: shares, pushes and net forces fit together', () => [[[1, 1, 1], 300, 0], [[1, 2], 300, 0], [[2, 1], 300, 0], [[1, 2, 1], 240, 0], [[1, 1, 1, 1], 200, 0], [[1, 1, 1], 300, 100], [[1, 1, 1], 390, 100]].forEach(([l, p, f]) => {
  const r = M.line(l, p, f); near(r.hit[0], p, 1e-9); l.forEach((_, i) => near(r.hit[i] - (r.hit[i + 1] || 0) - r.friction[i], r.each[i], 1e-9)); near(r.each.reduce((a, b) => a + b, 0), r.net, 1e-9);
}));
test('what the page says about rows is true', () => { assert.deepStrictEqual(M.line([1, 1, 1], 300).hit, [300, 200, 100]); assert.strictEqual(M.line([1, 2], 300).hit[1], 200); assert.strictEqual(M.line([2, 1], 300).hit[1], 100); const s = M.line([1, 1, 1], 300, 100); assert.deepStrictEqual(s.hit, [300, 200, 100]); assert.deepStrictEqual(s.each, [0, 0, 0]); });
test('skydiver: levels off, never goes up, lands gently', () => {
  const d = M.skyRun({}, [], 22); near(d.at(15).v, 55, 2); near(d.at(22).air, 800, 12); d.list.slice(1).forEach((q, i) => assert(q.v >= d.list[i].v - 1e-9));
  const o = M.skyRun({ v: 55, h: 1500 }, [[1, q => { q.open = q.t; }]], 9); assert(o.list.every(q => q.v > 0)); assert(Math.max(...o.list.map(q => q.air)) > 1600); near(o.at(9).v, 6, 0.3);
  const h = M.skyRun({ v: 55, h: 1500, weight: 1200 }, [[0.5, q => { q.open = q.t; }]], 12); near(h.at(12).v, 7.35, 0.2); near(h.at(12).air, 1200, 15);
  const a = M.diver({}); while (!a.landed) M.fall(a, 0.5); assert(a.auto && a.last < 7);
});
console.log(`${n} tests passed`);
