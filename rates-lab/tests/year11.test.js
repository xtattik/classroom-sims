const test = require('node:test'), assert = require('node:assert');
const M = require('../year11/model.js');
const near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} is not within ${t} of ${b}`);
const area = (temp, from, amount) => { let s = 0; const h = 0.002; for (let e = from + h / 2; e < 40; e += h) s += M.height(e, temp, amount) * h; return s; };

test('the area under the curve is the number of particles, whatever the temperature', () => {
  for (const t of [0, 20, 60]) near(area(t, 0, 1), 1, 0.003);
  near(area(20, 0, 2), 2, 0.006);
});
test('the shaded area matches the share, and heating or a catalyst makes it bigger', () => {
  near(area(20, M.EA.none, 1), M.share(20, M.EA.none), 0.003);
  assert.ok(M.share(40, M.EA.none) > 1.8 * M.share(20, M.EA.none));
  assert.ok(M.share(20, M.EA.catalyst) > M.share(20, M.EA.none));
  near(M.successes(20, M.EA.none, 2), 2 * M.successes(20, M.EA.none, 1), 1e-9);
});
test('a collision needs enough energy and the right way round', () => {
  assert.strictEqual(M.collide(1, 3.2, 'B'), 'slow');
  assert.strictEqual(M.collide(4, 3.2, 'A'), 'wrong');
  assert.strictEqual(M.collide(1, 3.2, 'A'), 'both');
  assert.strictEqual(M.collide(4, 3.2, 'B'), 'react');
});
