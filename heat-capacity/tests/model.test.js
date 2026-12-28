const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, e) => assert.ok(Math.abs(a - b) < (e || 1e-6), `${a} is not ${b}`);

test('heat lost by the hot object equals heat gained by the cold one', () => {
  const T = M.final(0.2, 385, 100, 0.3, 4180, 20);
  near(M.heat(0.2, 385, 100 - T), M.heat(0.3, 4180, T - 20));
});
test('equal masses of water meet halfway', () => near(M.final(1, 4180, 80, 1, 4180, 20), 50));
test('an insulated mix gives back the true specific heat capacity, a leaky one reads low', () => {
  const run = cup => M.unknownC(0.2, 100, 0.2, 20, M.mixing(0.2, 900, 100, 0.2, 4180, 20, 60, cup).cold);
  near(run('ideal'), 900, 2);
  assert.ok(run('can') < 700 && run('foam') < 900);
});
test('a heater raises water far more slowly than copper', () => assert.ok(M.warm(1, 385, 100, 60) - 20 > 10 * (M.warm(1, 4180, 100, 60) - 20)));
