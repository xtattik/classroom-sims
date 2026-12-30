const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
test('only the guilty microbe is in every sick plant and no healthy one', () => {
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    const o = M.outbreak(); seen.add(o.guilty);
    assert.equal(M.count(o, o.guilty, true), 6); assert.equal(M.count(o, o.guilty, false), 0);
    assert.equal(M.count(o, o.everywhere, true), 6); assert.equal(M.count(o, o.everywhere, false), 6);
    assert.equal(M.count(o, o.follower, true), 4); assert.equal(M.count(o, o.follower, false), 0);
  }
  assert.equal(seen.size, 3);
});
test('only a pure dose, enough plants and a water control make a fair test', () => {
  const ok = []; for (const dose of ['pure', 'sap']) for (const n of [1, 6]) for (const control of ['none', 'left', 'water']) if (M.design({ dose, n, control }) === 'ok') ok.push([dose, n, control].join());
  assert.deepEqual(ok, ['pure,6,water']);
});
test('rates', () => { assert.equal(M.percent(12, 240), 5); assert.equal(M.per100k(3, 60000), 5); assert.ok(Math.abs(M.risk(4, 200, 30, 300) - 0.2) < 1e-9); });
