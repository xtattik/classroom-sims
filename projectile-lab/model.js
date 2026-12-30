// Projectile Lab model. SI units, up is positive, g = 9.8 m/s² as on the NESA data sheet.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.ProjectileModel = m; })(this, function () {
  'use strict';
  const g = 9.8, rad = d => d * Math.PI / 180;
  // u: launch speed, a: angle in degrees, h: launch height
  function flight(u, a, h) {
    const vx = Math.abs(u * Math.cos(rad(a))) < 1e-9 ? 0 : u * Math.cos(rad(a)), vy = u * Math.sin(rad(a)), t = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g, tTop = Math.max(0, vy / g), vEnd = vy - g * t;
    return { u, a, h, vx, vy, t, tTop, H: h + (vy > 0 ? vy * vy / (2 * g) : 0), R: vx * t, vEnd, v: Math.hypot(vx, vEnd), down: Math.atan2(-vEnd, vx) * 180 / Math.PI };
  }
  const at = (f, t) => ({ x: f.vx * t, y: f.h + f.vy * t - g * t * t / 2, vx: f.vx, vy: f.vy - g * t });
  // With air: drag grows with speed squared. vt is the speed at which drag equals the weight (about 25 m/s for a cricket-sized foam ball).
  function air(u, a, h, vt) {
    let x = 0, y = h, vx = u * Math.cos(rad(a)), vy = u * Math.sin(rad(a)); const dt = 0.005, k = g / (vt * vt), pts = [[0, h]];
    for (let i = 1; i < 6000; i++) { const v = Math.hypot(vx, vy); vx -= k * v * vx * dt; vy -= (g + k * v * vy) * dt; x += vx * dt; y += vy * dt; if (y <= 0) { pts.push([x, 0]); break; } if (i % 10 === 0) pts.push([x, y]); }
    return pts;
  }
  const best = (u, h) => Math.atan(u / Math.sqrt(u * u + 2 * g * h)) * 180 / Math.PI;
  return { g, rad, flight, at, air, best };
});
