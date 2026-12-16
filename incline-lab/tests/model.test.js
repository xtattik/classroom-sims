// Run with: node incline-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) < tol, `${msg}: ${a} != ${b}`);
let n = 0;
function t(name, fn) { fn(); n++; console.log('ok', name); }

t('components: F_par = mg sin, F_perp = mg cos, N = F_perp', () => {
  const f = M.forces({ angle: 30, mass: 2, mus: 0.5, muk: 0.3 }, 0);
  close(f.par, 9.8, 1e-9, 'par'); close(f.perp, 2 * 9.8 * Math.cos(Math.PI / 6), 1e-9, 'perp'); close(f.N, f.perp, 1e-12, 'N');
});
t('static friction holds below the slip angle and matches mg sin(theta)', () => {
  const f = M.forces({ angle: 20, mass: 5, mus: 0.5, muk: 0.3 }, 0);
  assert.strictEqual(f.state, 'static'); close(f.net, 0, 1e-9, 'net'); close(-f.friction, f.par, 1e-9, 'friction');
});
t('slip angle is atan(mu_s)', () => {
  close(M.slipAngle(0.5), 26.565, 1e-3, 'angle');
  const just = M.slipAngle(0.5);
  assert.strictEqual(M.forces({ angle: just - 0.01, mass: 1, mus: 0.5, muk: 0.3 }, 0).state, 'static');
  assert.strictEqual(M.forces({ angle: just + 0.01, mass: 1, mus: 0.5, muk: 0.3 }, 0).state, 'down');
});
t('sliding: a = g sin - mu_k g cos (worked example 3.20 m/s^2), mass cancels', () => {
  for (const m of [1, 7, 20]) close(M.forces({ angle: 30, mass: m, mus: 0.1, muk: 0.2 }, 0).a, 3.20, 0.01, 'a');
  close(M.slideAcceleration(25, 0.15), 2.81, 0.01, 'check yourself 2');
});
t('numerical motion matches s = 1/2 a t^2', () => {
  const o = { angle: 35, mass: 3, mus: 0.4, muk: 0.25 };
  let s = { x: 0, v: 0, t: 0 };
  while (s.t < 0.6 - 1e-9) s = M.step(o, s, 0.001, 10);
  close(s.x, 0.5 * M.slideAcceleration(35, 0.25) * 0.36, 1e-6, 'x');
});
t('pushed up at constant velocity: F = mg sin + mu_k mg cos (122 N example)', () => {
  const F = 20 * 9.8 * (Math.sin(20 * Math.PI / 180) + 0.3 * Math.cos(20 * Math.PI / 180));
  close(F, 122, 0.5, 'F');
  const f = M.forces({ angle: 20, mass: 20, mus: 0.4, muk: 0.3, applied: F }, -0.5);
  close(f.net, 0, 1e-9, 'net');
});
t('kinetic friction brings a block moving up the slope to rest, then it sticks', () => {
  const o = { angle: 10, mass: 1, mus: 0.5, muk: 0.4 };
  let s = { x: 1, v: -2, t: 0 };
  for (let i = 0; i < 2000; i++) s = M.step(o, s, 0.002, 10);
  assert.strictEqual(s.v, 0);
});
t('block stops at the bottom of the ramp', () => {
  const o = { angle: 45, mass: 1, mus: 0, muk: 0 };
  let s = { x: 0, v: 0, t: 0 };
  for (let i = 0; i < 2000; i++) s = M.step(o, s, 0.005, 2);
  assert.strictEqual(s.x, 2); assert.strictEqual(s.v, 0);
});
console.log(`${n} tests passed`);
