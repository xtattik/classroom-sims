// Orbit Lab model. SI units. G, Earth's mass and radius are the values used on the Stage 6 pages.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.OrbitModel = m; })(this, function () {
  'use strict';
  const Gc = 6.67e-11, ME = 5.97e24, R = 6.37e6, GM = Gc * ME, TAU = 2 * Math.PI, SAT = 500, DAY = 86400;
  const g = (r, M) => Gc * (M || ME) / (r * r), vOrb = (r, M) => Math.sqrt(Gc * (M || ME) / r), vEsc = (r, M) => Math.SQRT2 * vOrb(r, M), period = (r, M) => TAU * r / vOrb(r, M), radius = (T, M) => Math.cbrt(Gc * (M || ME) * T * T / (4 * Math.PI * Math.PI));
  const U = (r, m) => -GM * (m || SAT) / r, KE = (v, m) => (m || SAT) * v * v / 2;
  // An orbit launched sideways at r0 with speed v. Angle q is measured from the launch point. e is negative when the launch point is the highest point.
  function orbit(r0, v) {
    const e = r0 * v * v / GM - 1, p = r0 * (1 + e), h = r0 * v, a = Math.abs(1 - e * e) < 1e-12 ? Infinity : p / (1 - e * e), at = q => p / (1 + e * Math.cos(q)), far = e < 1 ? at(Math.PI) : Infinity;
    const kind = e >= 1 - 1e-9 ? 'escape' : Math.min(r0, far) <= R ? 'crash' : Math.abs(e) < 0.012 ? 'circle' : 'ellipse';
    return { r0, v, e, p, h, a, at, far, near: Math.min(r0, far), kind, T: e < 1 ? TAU * Math.sqrt(a * a * a / GM) : Infinity, E: KE(v) + U(r0) };
  }
  // Moves q on by dt seconds along the orbit.
  function step(o, q, dt) { const n = Math.max(1, Math.ceil(dt / 20)), d = dt / n; for (let i = 0; i < n; i++) { const k = o.h / o.at(q) ** 2, k2 = o.h / o.at(q + k * d / 2) ** 2; q += k2 * d; if (o.e >= 1 && 1 + o.e * Math.cos(q) < 0.02) break; } return q; }
  const speedAt = (o, r) => Math.sqrt(Math.max(0, 2 * (o.E - U(r)) / SAT));
  // Kepler's equation: the angle from the nearest point after a fraction t of the period.
  function kepler(e, t) { const Mn = TAU * t; let E = Mn; for (let i = 0; i < 40; i++) E -= (E - e * Math.sin(E) - Mn) / (1 - e * Math.cos(E)); return { E, x: Math.cos(E) - e, y: Math.sqrt(1 - e * e) * Math.sin(E), r: 1 - e * Math.cos(E) }; }
  // Moving from one circular orbit to a bigger one: speeds before and after each burn.
  function transfer(r1, r2) { const a = (r1 + r2) / 2, v1 = vOrb(r1), v2 = vOrb(r2), p = Math.sqrt(GM * (2 / r1 - 1 / a)), q = Math.sqrt(GM * (2 / r2 - 1 / a)); return { v1, v2, vLow: p, vHigh: q, burn1: p - v1, burn2: v2 - q, E1: U(r1) / 2, Et: -GM * SAT / (2 * a), E2: U(r2) / 2 }; }
  // Jupiter's four big moons, rounded from NASA's Jupiter fact sheet.
  const MOONS = [['A', 'Io', 4.22e8, 1.53e5], ['B', 'Europa', 6.71e8, 3.07e5], ['C', 'Ganymede', 1.07e9, 6.18e5], ['D', 'Callisto', 1.88e9, 1.44e6]], MJ = 1.90e27;
  const mass = k => 4 * Math.PI * Math.PI * k / Gc;
  return { Gc, ME, R, GM, TAU, SAT, DAY, g, vOrb, vEsc, period, radius, U, KE, orbit, step, speedAt, kepler, transfer, MOONS, MJ, mass };
});
