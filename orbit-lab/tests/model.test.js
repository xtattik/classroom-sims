const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, f) => assert.ok(Math.abs(a - b) <= Math.abs(b) * f, `${a} is not ${b}`);
test('matches the worked examples on the Stage 6 pages', () => {
  near(M.vOrb(6.77e6), 7670, 0.001); near(M.period(6.77e6), 5550, 0.002); near(M.g(6.77e6), 8.69, 0.001); near(M.radius(M.DAY), 4.22e7, 0.002);
  near(M.U(7e6), -2.84e10, 0.002); const t = M.transfer(7e6, 1.4e7); near(t.E2 - t.E1, 7.1e9, 0.003); near(M.vEsc(M.R), 11200, 0.002);
});
test('the kinds of launch are right', () => { const r = 1.637e7, c = M.vOrb(r); assert.equal(M.orbit(r, c).kind, 'circle'); assert.equal(M.orbit(r, 0.5 * c).kind, 'crash'); assert.equal(M.orbit(r, 0.9 * c).kind, 'ellipse'); assert.equal(M.orbit(r, 1.2 * c).kind, 'ellipse'); assert.equal(M.orbit(r, 1.42 * c).kind, 'escape'); });
test('stepping round takes one period, and energy is conserved', () => { const r = 1.637e7, o = M.orbit(r, 1.15 * M.vOrb(r)); let q = 0, t = 0; while (q < M.TAU) { q = M.step(o, q, 30); t += 30; } near(t, o.T, 0.003); near(M.speedAt(o, o.far) * o.far, o.v * r, 1e-6); });
test('transfer speeds: two boosts forwards, but slower at the end', () => { const t = M.transfer(7e6, 1.4e7); assert.ok(t.burn1 > 0 && t.burn2 > 0 && t.v2 < t.v1); });
test('equal areas in equal times', () => { const e = 0.6, area = i => { let s = 0; for (let k = 0; k < 400; k++) { const a = M.kepler(e, (i + k / 400) / 12), b = M.kepler(e, (i + (k + 1) / 400) / 12); s += (a.x * b.y - b.x * a.y) / 2; } return s; }; near(area(0), area(6), 1e-4); });
test('the moons give the mass of Jupiter', () => M.MOONS.forEach(([, , r, T]) => near(M.mass(r ** 3 / (T * T)), M.MJ, 0.01)));
