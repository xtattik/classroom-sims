// node digestion-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const NUTS = ['starch', 'protein', 'fat', 'fibre', 'water', 'glucose', 'lactose'];

test('nothing is lost: big + small + blood is always 100', () => NUTS.forEach(k => [{}, ...M.PATIENTS.map(p => p.cond)].forEach(c => M.follow(k, c).forEach(s => assert(Math.abs(s.big + s.small + s.blood - 100) < 1e-9)))));
test('a healthy gut takes in nearly all of the food, and none of the fibre', () => {
  ['starch', 'protein', 'fat', 'glucose', 'water', 'lactose'].forEach(k => assert(M.absorbed(k) > 90, k + M.absorbed(k)));
  assert.strictEqual(M.absorbed('fibre'), 0);
});
test('food is first cut up, and taken in, where the text says', () => {
  const cut = { starch: 'mouth', protein: 'stomach', fat: 'small', fibre: 'none', water: 'none', glucose: 'none' };
  M.FOODS.forEach(f => { assert.strictEqual(M.firstCut(f.k), cut[f.k]); assert.strictEqual(M.mainSoak(f.k), f.k === 'fibre' ? 'none' : 'small'); });
});
test('the large intestine takes back most of the water that is left', () => {
  const r = M.follow('water'), si = r[4], li = r[5]; assert(si.blood > 80 && si.blood < 92); assert(li.soak > si.small * 0.8); assert(li.small < 3);
});
test('villi numbers match the published area of about 30 square metres', () => {
  assert(Math.abs(M.wallArea(0) - 0.23) < 0.01); assert(Math.abs(M.wallArea(3) - 30.3) < 0.5);
  assert.deepStrictEqual([0, 1, 2, 3].map(M.caught), [2, 3, 20, 95]);
});
test('each patient loses the nutrient that the evidence says, and not the others', () => {
  const a = (k, nut) => M.absorbed(nut, M.PATIENTS.find(p => p.k === k).cond);
  assert(a('villi', 'starch') < 60 && a('villi', 'protein') < 60 && a('villi', 'fat') < 60);
  assert(a('lactase', 'lactose') < 15 && a('lactase', 'starch') > 95);
  assert(a('bile', 'fat') < 60 && a('bile', 'starch') > 95 && a('bile', 'protein') > 90);
  assert(a('pancreas', 'fat') < 30 && a('pancreas', 'starch') < 75 && a('pancreas', 'protein') < 75);
  assert(a('watery', 'water') < 85); assert(a('slow', 'starch') > 95);
});
test('patients: one right cause, one right answer, a hint for every wrong cause', () => M.PATIENTS.forEach(p => {
  assert(M.CAUSES.some(c => c[0] === p.k)); assert.strictEqual(p.opts.filter(o => o[1]).length, 1); assert(p.wrong.other); assert.strictEqual(Object.keys(p.tests).length, 3);
}));
test('organs: letters are all different, and the path is in order', () => {
  assert.strictEqual(new Set(M.ORGANS.map(o => o.letter)).size, 10);
  assert.deepStrictEqual(M.PATH, ['mouth', 'oeso', 'stomach', 'small', 'large', 'rectum', 'anus']);
  assert.notDeepStrictEqual(M.ORGANS.map(o => o.letter), M.ORGANS.map(o => o.letter).sort());
});
test('each part of the classroom model has exactly one good choice', () => { M.PARTS.forEach(p => assert.strictEqual(p.opts.filter(o => o[3]).length, 1)); assert.strictEqual(M.JUDGE.filter(j => j[1] === 'well').length, 4); });
console.log(`${n} tests passed`);
