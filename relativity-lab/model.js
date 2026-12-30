// Relativity Lab model. Speeds are fractions of the speed of light.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.RelModel = m; })(this, function () {
  'use strict';
  const c = 3.00e8, MU = { life: 2.2, high: 10 };
  const root = v => Math.sqrt(1 - v * v), gamma = v => 1 / root(v), slow = (t0, v) => t0 / root(v), short = (l0, v) => l0 * root(v), momentum = (m, v) => m * v * c / root(v);
  // Speed after a total push p (in units of mc).
  const speedOf = p => p / Math.sqrt(1 + p * p);
  // A flash in the middle of a ship with proper length l0: when it meets each wall, seen from outside (light travels 1 unit of length per unit of time).
  function flash(l0, v) { const l = short(l0, v); return { l, rear: l / 2 / (1 + v), front: l / 2 / (1 - v) }; }
  // How far a muon falls (km) in one average lifetime.
  const muonFalls = (v, rel) => v * c * (rel ? slow(MU.life, v) : MU.life) * 1e-9;
  return { c, MU, root, gamma, slow, short, momentum, speedOf, flash, muonFalls };
});
