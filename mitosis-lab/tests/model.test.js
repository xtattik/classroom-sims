const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const times = Array.from({ length: 601 }, (_, i) => i / 100);
const key = u => M.STAGES[M.stageAt(u)].key;

test('there are six stages, in the right order, one unit of time each', () => {
  assert.deepStrictEqual(M.STAGES.map(s => s.key), ['inter', 'pro', 'meta', 'ana', 'telo', 'two']);
  assert.deepStrictEqual([0, 1, 2, 3, 4, 5, 6].map(key), ['inter', 'pro', 'meta', 'ana', 'telo', 'two', 'two']);
});
test('every stage says what happens, why it helps and what to look for', () => M.STAGES.forEach(s => ['name', 'hook', 'look', 'what', 'why', 'extra'].forEach(k => assert(s[k].length > 3, s.key + ' ' + k))));
test('the DNA is copied before anything else starts', () => {
  assert.strictEqual(M.state(1).copy, 1); assert.strictEqual(M.state(1).coil, 0); assert.strictEqual(M.state(1).nucleus, 1);
});
test('chromosomes are lined up before the copies come apart, and apart before the cell splits', () => times.forEach(u => {
  const s = M.state(u, 'animal'); if (s.sep > 0) assert.strictEqual(s.line, 1); if (s.split > 0) { assert.strictEqual(s.sep, 1); assert.strictEqual(s.newNucleus, 1); }
}));
test('the clear part of each stage shows that stage', () => M.CLEAR.forEach(([a, b], i) => {
  assert.strictEqual(M.stageAt(a), i); assert.strictEqual(M.stageAt(b), i);
  [a, b].forEach(u => { const s = M.state(u, 'animal'); assert([s.nucleus === 1 && s.coil === 0, s.coil > 0.9 && s.line === 0, s.line === 1 && s.sep === 0, s.sep > 0.4 && s.newNucleus === 0, s.newNucleus === 1 && s.split < 0.05, s.split === 1 && s.coil === 0][i], `stage ${i} at ${u}`); });
}));
test('the outline of the animal cell is always a real shape', () => times.forEach(u => {
  const s = M.state(u, 'animal'); if (s.split > 0 && s.split < 1) assert(s.d * s.d + s.neck * s.neck > s.R * s.R, 'waist at ' + u);
}));
test('the finished cells are separate and fit on the stage', () => {
  const a = M.state(6, 'animal'), p = M.state(6, 'plant'); assert(a.d > a.R && a.d + a.R < 480); assert(p.hw < 480); assert(a.nucR < a.R);
});
test('chromosomes fit across the middle without touching', () => {
  for (let k = 1; k < M.N; k++) assert(M.PLATE[k] - M.PLATE[k - 1] > (M.LEN[k] + M.LEN[k - 1]) / 2 + 15);
  assert(M.PLATE[M.N - 1] + M.LEN[M.N - 1] / 2 < 180);
});
test('a normal division gives two cells with a full set each', () => assert.deepStrictEqual(M.outcome(), { cells: 2, nuclei: [4, 4] }));
test('each fault gives the result that the page describes', () => {
  assert.deepStrictEqual(M.outcome('nocopy'), { cells: 2, nuclei: [2, 2] });
  assert.deepStrictEqual(M.outcome('nofibres'), { cells: 1, nuclei: [4] });
  assert.deepStrictEqual(M.outcome('lopsided'), { cells: 2, nuclei: [3, 5] });
  assert.deepStrictEqual(M.outcome('nosplit'), { cells: 1, nuclei: [4, 4] });
  assert.strictEqual(M.state(6, 'animal', 'nocopy').copy, 0); assert.strictEqual(M.state(6, 'animal', 'nofibres').sep, 0); assert.strictEqual(M.state(6, 'animal', 'nosplit').split, 0);
});
test('the slide has 30 cells, mostly in interphase, and each stage to find', () => {
  const f = M.field(Math.random); assert.strictEqual(f.length, 30);
  const count = i => f.filter(c => c.stage === i).length; assert(count(0) > 15); [1, 2, 3, 4].forEach(i => assert(count(i) >= 2));
  f.forEach(c => assert.strictEqual(M.stageAt(c.u), c.stage));
});
test('rightSoFar counts the cards that are right from the start', () => {
  assert.strictEqual(M.rightSoFar([0, 1, 2, 3, 4, 5]), 6); assert.strictEqual(M.rightSoFar([0, 2, 1]), 1); assert.strictEqual(M.rightSoFar([1, 0]), 0);
});
console.log(`${n} tests passed`);
