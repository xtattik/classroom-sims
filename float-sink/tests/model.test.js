const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('float and sink follow density', () => {
  assert.ok(M.floats('pine', 'water'));
  assert.ok(!M.floats('grape', 'water'));
  assert.ok(!M.floats('egg', 'water'));
  assert.ok(M.floats('egg', 'salt'));
  assert.ok(!M.floats('ice', 'ethanol'));
  assert.ok(!M.floats('ice', 'oil'), 'ice sinks in oil');
  assert.ok(M.floats('iron', 'mercury'));
  assert.ok(!M.floats('gold', 'mercury'));
});
test('ice floats mostly under water', () => {
  assert.ok(M.under('ice', 'water') > 0.9);
});
test('no object matches a liquid exactly', () => {
  for (const o of Object.values(M.OBJECTS)) for (const l of Object.values(M.LIQUIDS)) assert.ok(Math.abs(o.rho - l.rho) > 0.005);
});
test('every ordering level can be solved from its own tests', () => {
  for (const L of M.LEVELS) {
    const order = M.orderOf(L.items);
    for (let i = 0; i + 1 < order.length; i++) {
      assert.ok(M.canCompare(order[i], order[i + 1], L), L.title + ': ' + order[i] + ' vs ' + order[i + 1]);
      const a = order[i], b = order[i + 1];
      if (!M.isLiquid(a) && !M.isLiquid(b)) {
        // needs a liquid that separates them, or one they both float in (compare depth)
        assert.ok(L.liquids.some(l => M.floats(b, l)), L.title + ': no liquid tells ' + a + ' from ' + b);
      }
    }
  }
});
