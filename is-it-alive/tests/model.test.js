const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const wrong = e => e.in.length + e.out.length;

test('every item has evidence and a reason for all seven tests, and sits in one level', () => {
  M.IDS.forEach(id => { const it = M.ITEMS[id]; M.KEYS.forEach(k => { const [v, see, why] = it.t[k]; assert([0, 1, 2].includes(v), id + k); assert(see && why, id + k); }); assert(it.end && it.about && it.zoom.length === 2); assert(it.need <= 7); });
  assert.deepStrictEqual(M.LEVELS.flatMap(l => l.items).sort(), [...M.IDS].sort());
});
test('the numbers quoted in the text match the results', () => {
  const passes = id => M.count(id).yes + M.count(id).sort;
  assert.strictEqual(passes('dog'), 7); assert.strictEqual(passes('fire'), 7); assert.strictEqual(passes('light'), 5); assert.strictEqual(passes('car'), 5); assert.strictEqual(passes('cloud'), 6); assert.strictEqual(passes('seed'), 3);
  ['bear', 'rock', 'leaf', 'chair'].forEach(id => assert.strictEqual(M.score(id), 0)); assert.strictEqual(passes('bee'), 6);
  assert(M.score('light') > M.score('seed'));
});
test('no pass mark sorts everything, and the best one still gets three wrong', () => {
  const all = []; for (let m = 0; m <= 7; m += 0.5) all.push(wrong(M.passMark(m)));
  assert.strictEqual(Math.min(...all), 3); assert.deepStrictEqual(M.passMark(6).out.sort(), ['bear', 'seed', 'yeast']);
});
test('out of all 511 possible rules, only cells + kind can reproduce gets everything right', () => {
  const keys = [...M.KEYS, 'cells', 'kind'], good = [];
  for (let b = 1; b < 512; b++) { const r = keys.filter((_, i) => b >> i & 1); if (!wrong(M.rule(r))) good.push(r.join()); }
  assert.deepStrictEqual(good, ['cells,kind']);
});
test('each half of the rule fails on its own, for a reason', () => {
  assert.deepStrictEqual(M.rule(['cells']).in.sort(), ['chair', 'leaf']); assert(M.rule(['kind']).in.includes('fire')); assert(M.rule(['cells', 'P']).out.includes('bee'));
});
test('dead things were made of cells, and non-living things never were', () => M.IDS.forEach(id => assert.strictEqual(M.ITEMS[id].cells > 0, M.ITEMS[id].truth !== 'non', id)));
console.log(`${n} tests passed`);
