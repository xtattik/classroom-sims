// Particles in Fields Lab model. SI units. x is to the right, y is up, B is positive out of the page.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.ParticleModel = m; })(this, function () {
  'use strict';
  const e = 1.602e-19, me = 9.109e-31, mp = 1.673e-27, u = 1.661e-27;
  // For each particle: charge, mass, and the slider scales that make its path fit in the chamber.
  const PART = {
    electron: { n: 'electron', a: 'an electron', q: -e, m: me, vk: 1e7, vt: '10⁷', Vk: 1, Vmax: 600, Vs: 20, Bk: 1e-3, Bt: 'mT', Bmax: 5, Bs: 0.25 },
    proton: { n: 'proton', a: 'a proton', q: e, m: mp, vk: 1e6, vt: '10⁶', Vk: 1000, Vmax: 12, Vs: 0.5, Bk: 1, Bt: 'T', Bmax: 1, Bs: 0.05 },
    alpha: { n: 'alpha particle', a: 'an alpha particle', q: 2 * e, m: 6.645e-27, vk: 1e6, vt: '10⁶', Vk: 1000, Vmax: 12, Vs: 0.5, Bk: 1, Bt: 'T', Bmax: 1, Bs: 0.05 },
  };
  const gunSpeed = (q, m, V) => Math.sqrt(2 * Math.abs(q) * V / m), radius = (m, v, q, B) => m * v / Math.abs(q * B);
  const deflect = (q, m, E, L, v) => Math.abs(q) * E / m * L * L / (2 * v * v);
  // Follows a particle that enters at x = 0, y = 0 moving right. W long, half high above and below. Points are equal steps of time.
  function track(q, m, v, Ey, Bz, W, half, n) {
    const pts = []; let x = 0, y = 0, vx = v, vy = 0, t = 0, end = 'through'; const dt = W / v / (n || 400), k = q / m, f = (a, b) => [k * b * Bz, k * (Ey - a * Bz)];
    for (let i = 0; i < 6000; i++) {
      pts.push([x, y, vx, vy, t]);
      const a = f(vx, vy), b = f(vx + a[0] * dt / 2, vy + a[1] * dt / 2), c = f(vx + b[0] * dt / 2, vy + b[1] * dt / 2), d = f(vx + c[0] * dt, vy + c[1] * dt);
      x += dt * vx + dt * dt / 6 * (a[0] + b[0] + c[0]); y += dt * vy + dt * dt / 6 * (a[1] + b[1] + c[1]);
      vx += dt / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); vy += dt / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); t += dt;
      if (x >= W) { end = 'through'; break; } if (x <= 0) { end = 'back'; break; } if (Math.abs(y) >= half) { end = y > 0 ? 'top' : 'bottom'; break; }
    }
    pts.push([x, y, vx, vy, t]); return { pts, end };
  }
  // The mass spectrometer: one chosen speed, one field, singly charged ions.
  const SPEC = { v: 1.0e5, B: 0.20 };
  const SAMPLES = [
    { k: 'na', name: 'sodium', ions: [[3.82e-26, 1, 'sodium-23']] },
    { k: 'ne', name: 'neon', ions: [[3.32e-26, 0.905, 'neon-20'], [3.65e-26, 0.093, 'neon-22']] },
    { k: 'x', name: 'mystery X', ions: [[6.64e-26, 1, 'argon-40']] },
  ];
  const massFrom = (r, q, B, v) => q * B * r / v;
  return { e, me, mp, u, PART, gunSpeed, radius, deflect, track, SPEC, SAMPLES, massFrom };
});
