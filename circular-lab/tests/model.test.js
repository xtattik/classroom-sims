const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} is not ${b}`);
test('matches the worked examples on the Stage 6 page', () => {
  near(M.speed(0.8, 1.2), 4.19, 0.01); near(M.force(0.5, 4.19, 0.8), 11, 0.05);
  near(M.fastest(50, 0.8, 0), 19.8, 0.01); near(M.fastest(80, 0.4, 0), 17.7, 0.02);
  const f = Math.sqrt(9.8 / (0.5 * Math.cos(M.rad(30)))) / M.TAU, c = M.cone(f, 0.5, 0.2); near(c.theta, 30, 1e-6); near(c.T, 2.26, 0.01); near(c.v, 1.19, 0.01); near(c.period, 1.32, 0.01);
});
test('a drooping string gives the same period as a flat one', () => { const w = M.whirl(0.15, 0.02, 0.6), Fin = w.pull * Math.sin(w.theta), v = M.speed(w.r, w.T); near(Fin, M.force(0.02, v, w.r), 1e-9); near(M.force(0.02, M.speed(0.6, w.T), 0.6), w.pull, 1e-9); near(w.pull * Math.cos(w.theta), 0.02 * M.g, 1e-9); });
test('bank friction is zero at the design speed and reaches its limits at the fastest and slowest speeds', () => {
  const r = 100, b = 25; near(M.bankFriction(M.design(r, b), r, b), 0, 1e-9);
  const N = v => M.g * Math.cos(M.rad(b)) + v * v / r * Math.sin(M.rad(b)), hi = M.fastest(r, 0.3, b), lo = M.slowest(r, 0.3, b); near(M.bankFriction(hi, r, b) / N(hi), 0.3, 1e-9); near(M.bankFriction(lo, r, b) / N(lo), -0.3, 1e-9); near(M.fastest(r, 0, b), M.design(r, b), 1e-9);
});
test('a slow spin leaves the mass hanging, and the string never gets level', () => { near(M.cone(0.3, 0.5, 0.2).theta, 0, 1e-9); assert.ok(M.cone(5, 1, 0.2).theta < 90); });
