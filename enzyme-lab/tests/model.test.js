const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const at = o => M.rate({ ...M.BASE, ...o });
const best = (key, f) => M.VARS[key].values.reduce((a, b) => (at({ [key]: b }) > at({ [key]: a }) ? b : a));

test('temperature rises to a peak near 40 and then collapses', () => {
  assert.strictEqual(best('temp'), 40);
  assert.ok(at({ temp: 20 }) > 1.8 * at({ temp: 10 }));
  assert.ok(at({ temp: 60 }) < 0.02 * at({ temp: 40 }));
});
test('pH peaks at 7', () => {
  assert.strictEqual(best('pH'), 7);
  assert.ok(at({ pH: 3 }) < 0.1 * at({ pH: 7 }));
});
test('substrate levels off and enzyme amount is proportional', () => {
  assert.strictEqual(at({ sub: 0 }), 0);
  assert.ok(at({ sub: 12 }) < 1.15 * at({ sub: 8 }));
  assert.ok(Math.abs(at({ liver: 2 }) - 2 * at({ liver: 1 })) < 1e-9);
});
test('a standard test gives a readable volume', () => {
  const v = M.run(M.BASE, () => 0.5);
  assert.ok(v > 20 && v < 30, String(v));
  assert.strictEqual(M.run({ ...M.BASE, liver: 0 }), 0);
});
