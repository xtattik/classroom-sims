const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('momentum is conserved at every bounciness, and energy only when elastic', () => {
  for (let e = 0; e <= 1.0001; e += 0.1) {
    const r = M.collide(3, 4, 2, -5, e);
    near(M.momentum(3, r.v1, 2, r.v2), M.momentum(3, 4, 2, -5));
    const lost = M.kinetic(3, 4, 2, -5) - M.kinetic(3, r.v1, 2, r.v2);
    assert.ok(e > 0.999 ? Math.abs(lost) < 1e-6 : lost > 0);
  }
});
test('worked examples from the Year 11 page', () => {
  near(M.collide(2, 3, 1, 0, 0).v1, 2);
  near(M.collide(2, 3, 1, 0, 1).v1, 1);
  near(M.collide(2, 3, 1, 0, 1).v2, 4);
  assert.strictEqual(M.classify(1, 4, 2, 0, 1, 1.5), 'inelastic');
  assert.strictEqual(M.classify(2, 3, 1, 0, 2, 2), 'stick');
  assert.strictEqual(M.classify(2, 3, 1, 0, 1, 4), 'elastic');
});
test('carts that never meet do not collide', () => {
  assert.strictEqual(M.collide(1, 1, 1, 2, 1).hit, false);
});
test('an explosion from rest has zero total momentum and the released energy', () => {
  const r = M.explode(2, 3, 30);
  near(M.momentum(2, r.v1, 3, r.v2), 0);
  near(M.kinetic(2, r.v1, 3, r.v2), 30);
  assert.ok(r.v1 < 0 && r.v2 > 0);
});
