// Energy Ladder Lab model: hydrogen. Energies in electron volts, wavelengths in nanometres unless named otherwise.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.LadderModel = m; })(this, function () {
  'use strict';
  const h = 6.626e-34, c = 3.00e8, e = 1.602e-19, me = 9.109e-31, R = 1.097e7;
  // Level energies, rounded as in the notes.
  const E = { 1: -13.6, 2: -3.40, 3: -1.51, 4: -0.85, 5: -0.54, 6: -0.38 };
  const gap = (a, b) => Math.abs(E[a] - E[b]), bracket = (lo, hi) => 1 / lo ** 2 - 1 / hi ** 2, line = (a, b) => 1e9 / (R * bracket(Math.min(a, b), Math.max(a, b)));
  const band = nm => (nm < 380 ? 'ultraviolet' : nm > 750 ? 'infrared' : nm < 430 ? 'violet' : nm < 450 ? 'violet-blue' : nm < 500 ? 'blue-green' : nm < 570 ? 'green' : nm < 590 ? 'yellow' : nm < 620 ? 'orange' : 'red');
  // What a photon of energy ev does to an atom whose electron is in level n: { up: level }, { free: kinetic energy } or {}.
  function hit(n, ev) { for (let k = n + 1; k <= 6; k++) if (Math.abs(ev - gap(n, k)) < 0.055) return { up: k }; return ev >= -E[n] - 1e-9 ? { free: ev + E[n] } : {}; }
  const deBroglie = (m, v) => h / (m * v), fromVolts = V => h / Math.sqrt(2 * me * e * V);
  // How much of a wave survives after many laps, when N wavelengths fit round the orbit (1 = all of it).
  function survives(N, laps) { let a = 0, b = 0; for (let k = 0; k < laps; k++) { a += Math.cos(2 * Math.PI * k * N); b += Math.sin(2 * Math.PI * k * N); } return Math.hypot(a, b) / laps; }
  function rgb(nm) { let r = 0, g = 0, b = 0; if (nm < 440) { r = 0.35 + (440 - nm) / 200; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1; return [r, g, b].map(v => Math.round(255 * Math.pow(Math.max(0, v), 0.8))); }
  const css = (nm, k) => { const q = nm < 380 ? [201, 163, 255] : nm > 750 ? [214, 120, 110] : rgb(nm); return `rgba(${q[0]},${q[1]},${q[2]},${k === undefined ? 1 : k})`; };
  return { h, c, e, me, R, E, gap, bracket, line, band, hit, deBroglie, fromVolts, survives, css };
});
