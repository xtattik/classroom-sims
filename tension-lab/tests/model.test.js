const test = require('node:test'), assert = require('node:assert'), T = require('../model.js');
const near = (a, b, e) => assert.ok(Math.abs(a - b) < (e || 1e-6), `${a} is not ${b}`);
test('the knot settles where the forces balance', () => {
  for (let m1 = 1; m1 <= 10; m1++) for (let m2 = 1; m2 <= 10; m2++) for (let m3 = 1; m3 <= 10; m3++) {
    const k = T.knot(m1, m2, m3); if (k.state !== 'ok') continue;
    near(m2 * Math.sin(k.a * T.RAD), m3 * Math.sin(k.b * T.RAD));
    near(m2 * Math.cos(k.a * T.RAD) + m3 * Math.cos(k.b * T.RAD), m1);
    assert.ok(k.a < 90 && k.b < 90);
  }
  assert.equal(T.knot(10, 5, 5).state, 'falls');
  assert.equal(T.knot(2, 3, 9).state, 'right');
  near(T.knot(5, 3, 4).a, 53.13, 0.01);
});
test('rope tensions at 50 and 35 degrees', () => {
  const r = T.ropes(98, 50, 35);
  near(r.left * Math.cos(50 * T.RAD) + r.right * Math.cos(35 * T.RAD), 98);
  near(r.left * Math.sin(50 * T.RAD), r.right * Math.sin(35 * T.RAD));
});
test('moving systems', () => {
  near(T.atwood(3, 2).T, 23.52); near(T.atwood(3, 2).a, 1.96);
  near(T.table(3, 2).T, 11.76); near(T.lift(10, -9.8), 0);
});
