const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const at = o => M.rate({ ...M.BASE, ...o }), series = k => M.VARS[k].values.map(v => at({ [k]: v }));
const plans = Array.from({ length: 729 }, (_, i) => Array.from({ length: 6 }, (_, j) => Math.floor(i / 3 ** j) % 3));
test('each condition gives the shape the page describes', () => {
  for (const k of ['light', 'wind', 'temp']) series(k).reduce((a, b) => { assert.ok(b > a, k); return b; });
  series('humid').reduce((a, b) => { assert.ok(b < a); return b; });
  for (const k of ['light', 'wind']) { const s = series(k); assert.ok(s[5] - s[4] < 0.25 * (s[1] - s[0]), k); }
  const t = series('temp'); assert.ok(t[5] - t[4] > t[1] - t[0]);
});
test('bubbles stay on the 100 mm scale', () => { for (const k in M.VARS) series(k).forEach(r => assert.ok(r * 5 * 1.04 < 80)); });
test('a hot day can be won, but not by staying open through the middle of the day', () => {
  const won = plans.filter(p => M.dayWin(M.DAYS.hot, p)); assert.ok(won.length > 10 && won.length < 200);
  assert.ok(won.every(p => p[2] + p[3] + p[4] < 5)); assert.ok(!M.dayWin(M.DAYS.hot, [2, 2, 2, 2, 2, 2])); assert.ok(!M.dayWin(M.DAYS.hot, [0, 0, 0, 0, 0, 0]));
  assert.ok(won.every(p => p[2] + p[3] + p[4] < p[0] + p[1] + p[5] + 3));
});
test('a mild day lets the leaf stay open', () => { assert.ok(M.dayWin(M.DAYS.mild, [2, 2, 2, 2, 2, 2])); assert.ok(!M.dayWin(M.DAYS.mild, [1, 1, 1, 1, 1, 1])); });
test('each place needs a different leaf', () => {
  assert.ok(M.leaf('forest', []).ok); assert.ok(!M.leaf('woodland', []).ok); assert.ok(!M.leaf('desert', []).ok);
  assert.ok(M.leaf('woodland', ['wax', 'hang']).ok); assert.ok(M.leaf('desert', ['wax', 'sunken', 'needle']).ok); assert.ok(M.leaf('desert', ['wax', 'sunken', 'roll', 'hairs']).ok);
  assert.ok(!M.leaf('forest', ['wax', 'needle']).ok); assert.ok(!M.leaf('desert', Object.keys(M.FEATURES)).ok);
});
