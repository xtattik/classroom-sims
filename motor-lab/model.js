// DC Motor Lab model. SI units. q is the angle between the field and the normal to the coil, in radians.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.MotorModel = m; })(this, function () {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, G0 = 9.8;
  const force = (l, I, B, deg) => l * I * B * Math.sin((deg === undefined ? 90 : deg) * PI / 180), torque = (n, I, A, B, deg) => n * I * A * B * Math.sin(deg * PI / 180);
  // Which way the current goes round the coil at angle q, for each kind of connection. Positive torque turns q upwards.
  // The model measures turn angle a from "coil flat along the field", so sin(q) = cos(a).
  const sense = (kind, a, t, f) => (kind === 'split' ? (Math.cos(a) >= 0 ? 1 : -1) : kind === 'ac' ? (Math.sin(TAU * f * t + PI / 2) >= 0 ? 1 : -1) : 1);
  // Twist as a fraction of nIAB. curved pole pieces hold the field straight across the coil except near face-on. coils share the turn between them.
  function twist(kind, a, o) {
    o = o || {}; const c = Math.cos(a), one = x => (o.curved ? Math.max(-1, Math.min(1, Math.cos(x) * 4)) : Math.cos(x));
    if (kind === 'split' && o.coils > 1) { let best = 0; for (let i = 0; i < o.coils; i++) best = Math.max(best, Math.abs(one(a + i * PI / o.coils))); return best; }
    return one(a) * sense(kind, a, o.t || 0, o.f || 0) * (c === 0 ? 0 : 1);
  }
  // One step of a spinning coil: a is the turn angle, w its speed.
  function step(s, dt, kind, k, drag, o) { const n = 8, d = dt / n; for (let i = 0; i < n; i++) { s.w += (k * twist(kind, s.a, Object.assign({ t: s.t }, o)) - drag * s.w - (o && o.load ? o.load * Math.sign(s.w || 1) : 0)) * d; s.a += s.w * d; s.t += d; } return s; }
  // Virtual prac: 5.0 cm of wire across the field of a magnet sitting on a balance.
  const PRAC = { l: 0.050, B: 0.086 }, reading = (I, r) => Math.round((PRAC.l * I * PRAC.B / G0 * 1000 + (r === undefined ? 0 : (r - 0.5) * 0.02)) * 100) / 100;
  return { PI, TAU, G0, force, torque, sense, twist, step, PRAC, reading };
});
