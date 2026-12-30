const test = require('node:test'), assert = require('node:assert');
const E = require('../../shared/equilibrium.js');
const near = (a, b, rel) => assert.ok(Math.abs(a - b) <= Math.abs(b) * rel, `${a} is not within ${rel * 100}% of ${b}`);

test('K matches the values used on the Stage 6 page', () => {
  near(E.K(E.SYS.hi, 450), 55, 1e-9);
  near(E.K(E.SYS.n2o4, 80), 0.21, 0.08);
  for (const [k, v] of [['hi', 49], ['hi', 64], ['co', 4], ['co', 9], ['so3', 180], ['pcl5', 0.09]]) {
    const s = E.SYS[k], T = E.tempFor(s, v); near(E.K(s, T), v, 1e-9);
    assert.ok(T >= s.T[0] && T <= s.T[1], `${k} K=${v} needs ${T} °C`);
  }
});
test('heating raises K only for endothermic forward reactions', () => {
  Object.values(E.SYS).forEach(s => assert.equal(E.K(s, s.T[1]) > E.K(s, s.T[0]), s.dH > 0, s.key));
});
test('settling gives Q = K from either side, and the same mixture', () => {
  near(E.settle(E.SYS.hi, [1, 1, 0], 49)[2], 1.556, 0.001);
  Object.values(E.SYS).forEach(s => {
    const k = E.K(s, s.Tstart), a = s.start, x = E.limits(s, a)[1], b = E.shift(s, a, x);
    const A = E.settle(s, a, k), B = E.settle(s, b, k);
    near(E.Q(s, A), k, 1e-6); A.forEach((v, i) => near(v, B[i], 1e-6));
  });
});
test('every reactor settles in a sensible time and stays there', () => {
  Object.keys(E.SYS).forEach(k => {
    const r = E.reactor(k); r.run(2); assert.ok(!r.settled(), k + ' too fast'); r.run(18); assert.ok(r.settled(), k + ' too slow');
    const [f, b] = r.rates(); near(f, b, 0.02); assert.ok(r.fwd > 0 && r.rev > 0);
  });
});
test('disturbances shift the way Le Chatelier says, and are only partly undone', () => {
  const settled = k => { const r = E.reactor(k); r.run(40); return r; };
  let r = settled('n2o4'), before = r.conc()[1], n;
  r.add(1, 0.04); const spike = r.conc()[1]; r.run(40); assert.ok(r.conc()[1] > before * 1.02 && r.conc()[1] < spike * 0.98);
  r = settled('n2o4'); n = r.n[1]; r.volume(0.5); r.run(40); assert.ok(r.n[1] < n * 0.95);
  r = settled('hi'); n = r.n[2]; r.volume(0.5); r.run(40); near(r.n[2], n, 1e-3);
  r = settled('nh3'); n = r.n[2]; r.temp(500); r.run(40); assert.ok(r.n[2] < n * 0.8);
  r = settled('so3'); n = r.n[2]; r.catalyst(true); r.run(20); near(r.n[2], n, 1e-3);
  r = settled('fescn'); const c = r.conc()[2]; r.volume(0.2); r.run(40); assert.ok(r.conc()[2] < c / 2 * 0.97);
});
test('heating speeds up both directions, the endothermic one more', () => {
  Object.keys(E.SYS).forEach(k => {
    const r = E.reactor(k); r.run(30); const [f, b] = r.rates(); r.temp(E.SYS[k].T[1]); const [F, B] = r.rates();
    assert.ok(F > f && B > b, k); assert.equal(F / f > B / b, E.SYS[k].dH > 0, k);
  });
});
test('extreme settings never give negative or lost atoms', () => {
  const r = E.reactor('nh3'), N = () => 2 * r.n[0] + r.n[2]; const n0 = N();
  r.temp(600); r.volume(2); r.run(1); r.volume(0.5); r.temp(300); r.catalyst(true); r.run(5);
  near(N(), n0, 1e-9); assert.ok(r.n.every(v => v >= 0 && Number.isFinite(v)));
});
test('numbers read the way students write them', () => {
  assert.equal(E.sf(55, 2), '55'); assert.equal(E.sf(0.0752, 2), '0.075'); assert.equal(E.sf(1.5556, 3), '1.56'); assert.equal(E.sf(0.00012, 2), '1.2 × 10⁻⁴'); assert.equal(E.sf(180, 2), '180'); assert.equal(E.sf(9, 2), '9.0');
});
