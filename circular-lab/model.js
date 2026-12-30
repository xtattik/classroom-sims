// Circular Motion Lab model. SI units, g = 9.8 m/s².
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.CircularModel = m; })(this, function () {
  'use strict';
  const g = 9.8, TAU = 2 * Math.PI, rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const speed = (r, T) => TAU * r / T, force = (m, v, r) => m * v * v / r, acc = (v, r) => v * v / r;
  // Whirling stopper: hanging mass Mh pulls on a string of length L (tube to stopper) with a stopper of mass m.
  // The string droops, so the circle is smaller (L sin θ) and only T sin θ points inwards. Both shrink by the same factor, so the period is the same as for a flat string.
  function whirl(Mh, m, L) { const T = TAU * Math.sqrt(m * L / (Mh * g)), droop = Math.acos(Math.min(1, m / Mh)); return { T, theta: droop, r: L * Math.sin(droop), pull: Mh * g }; }
  // Bends. The fastest speed on a bend banked at b degrees with friction mu; mu = 0 or b = 0 are allowed.
  const SURF = { dry: { name: 'Dry road', mu: 0.8 }, wet: { name: 'Wet road', mu: 0.4 }, gravel: { name: 'Loose gravel', mu: 0.3 }, ice: { name: 'Ice', mu: 0.05 } };
  function fastest(r, mu, b) { const t = Math.tan(rad(b || 0)), d = 1 - mu * t; return d <= 0 ? Infinity : Math.sqrt(r * g * (mu + t) / d); }
  function slowest(r, mu, b) { const t = Math.tan(rad(b || 0)); return t <= mu ? 0 : Math.sqrt(r * g * (t - mu) / (1 + mu * t)); }
  const design = (r, b) => Math.sqrt(r * g * Math.tan(rad(b)));
  // Friction needed along the bank, for each kilogram. Positive points down the slope (towards the inside).
  const bankFriction = (v, r, b) => v * v / r * Math.cos(rad(b)) - g * Math.sin(rad(b));
  // Conical pendulum spun at f turns a second on a string L long: the angle from the vertical.
  function cone(f, L, m) { const w = TAU * f, c = g / (w * w * L), th = c >= 1 ? 0 : Math.acos(c), r = L * Math.sin(th); return { theta: deg(th), r, T: m * g / Math.cos(th), v: w * r, period: 1 / f }; }
  return { g, TAU, rad, deg, speed, force, acc, whirl, SURF, fastest, slowest, design, bankFriction, cone };
});
