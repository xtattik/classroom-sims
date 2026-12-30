const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
let s = 11; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const res = Object.fromEntries(['none', 'big', 'patch'].map(k => [k, M.runs(k, 40, R)]));
test('patch burning gives smaller wildfires and more homes than no planned burning', () => { assert.ok(res.patch.biggest < res.none.biggest * 0.6, JSON.stringify(res)); assert.ok(res.patch.homes > res.none.homes * 1.4, JSON.stringify(res)); assert.ok(res.patch.hot < res.none.hot * 0.6); });
test('large burns cut wildfire but leave fewer homes than patches', () => { assert.ok(res.big.biggest < res.none.biggest, JSON.stringify(res)); assert.ok(res.patch.homes > res.big.homes * 1.4, JSON.stringify(res)); });
test('plants: too often loses the seeder, too rare loses the flowers and seeder, between keeps all', () => {
  const a = T => M.plants(T).alive; assert.equal(a(4).shrub, false); assert.equal(a(4).flower, true); assert.equal(a(2).sprout, false); assert.equal(a(60).shrub, false); assert.equal(a(60).flower, false); assert.equal(a(60).sprout, true);
  for (const T of [10, 15, 20, 30]) assert.deepEqual(a(T), { shrub: true, sprout: true, flower: true }, T);
});
