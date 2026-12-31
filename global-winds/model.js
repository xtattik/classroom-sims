// Global Winds Lab: the numbers only.
//   Coriolis: motion over a turning sphere, du/dt = 2 W v sin(lat) + u v tan(lat) / R and dv/dt = -2 W u sin(lat) - u^2 tan(lat) / R.
//   Rainfall, monthly averages in mm (Bureau of Meteorology figures, as listed on Wikipedia): Darwin Airport and Alice Springs Airport 1991-2020, Perth Metro 1993-2020.
//   Sea water density: the EOS-80 equation at the surface.
//   Rotation and the number of cells: a slow planet has one cell from equator to pole, a faster one has a narrower first cell and more bands (Wang and others, 2018, arXiv 1906.07561).
//   Sailing speeds, the month-by-month position of the rain belt and the high pressure belt, and the conveyor's response to meltwater are made up to show the pattern.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.WindModel = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const R = 6371000, W = 7.292e-5, D = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // A ball fired over the ground. dir: degrees clockwise from north. Returns [lon, lat] points and how far the heading turned (left is negative).
  function shot(lon, lat, dir, kmh, spin, hours) {
    let u = kmh / 3.6 * Math.sin(dir * D), v = kmh / 3.6 * Math.cos(dir * D), turn = 0; const pts = [[lon, lat]], dt = 30, n = hours * 3600 / dt;
    for (let i = 0; i < n; i++) { const f = 2 * W * spin * Math.sin(lat * D), t = Math.tan(clamp(lat, -85, 85) * D) / R; turn += f * dt / D; const du = (f + u * t) * v, dv = -(f + u * t) * u; u += du * dt; v += dv * dt; lat += v * dt / R / D; lon += u * dt / (R * Math.cos(clamp(lat, -85, 85) * D)) / D; if (i % 6 === 5) pts.push([lon, lat]); }
    return { pts, turn };
  }
  const groundSpeed = lat => 40000 * Math.cos(lat * D) / 24;

  const SPINS = [{ k: 'slow', n: 'One turn in 16 days', edges: [0, 90] }, { k: 'earth', n: 'One turn a day (Earth)', edges: [0, 30, 60, 90] }, { k: 'fast', n: 'One turn in a few hours', edges: [0, 13, 26, 39, 52, 65, 78, 90] }];
  // Surface wind on the Earth: [towards east, towards north], from -1 to 1. back: the Earth turns the other way.
  function wind(lat, back) {
    const a = Math.abs(lat), s = lat < 0 ? -1 : 1, z = Math.sin(a / 30 * Math.PI), band = Math.floor(a / 30), size = Math.abs(z) * (band === 2 ? 0.5 : 1);
    const out = band === 1 ? 1 : -1; return [out * size * (back ? -1 : 1), s * out * size * 0.55];
  }
  // Sailing from the Cape of Good Hope to Java: days for a chosen latitude of the long eastward leg (degrees south).
  function sail(south) {
    const cape = 34, java = 7, u = wind(-south)[0], deg = 111, east = Math.max(2.2, 3 + 9.6 * u), kE = 84 * deg * Math.cos(south * D), kDown = Math.abs(south - cape) * deg, kUp = (south - java) * deg;
    return { days: (kE / east + kDown / 7 + kUp / 8) / 24, ice: south > 55, east, legs: [kDown / 7, kE / east, kUp / 8].map(h => h / 24) };
  }
  const RAIN = { darwin: { n: 'Darwin', lat: -12.4, lon: 130.9, mm: [471, 412, 314, 105, 21, 2, 1, 1, 14, 69, 144, 279] }, alice: { n: 'Alice Springs', lat: -23.7, lon: 133.9, mm: [49, 41, 20, 20, 18, 10, 13, 4, 8, 19, 33, 41] }, perth: { n: 'Perth', lat: -32, lon: 115.9, mm: [17, 13, 20, 36, 86, 127, 147, 123, 79, 40, 24, 9] } };
  // Month 0 is January. belt: where the warm air rises. ridge: where it sinks.
  const season = m => { const c = Math.cos((m - 0.7) / 12 * 2 * Math.PI); return { belt: -1 - 12 * c, ridge: -33 - 6 * c }; };
  function density(T, S) {
    const w = 999.842594 + 6.793952e-2 * T - 9.09529e-3 * T ** 2 + 1.001685e-4 * T ** 3 - 1.120083e-6 * T ** 4 + 6.536332e-9 * T ** 5;
    return w + S * (0.824493 - 4.0899e-3 * T + 7.6438e-5 * T ** 2 - 8.2467e-7 * T ** 3 + 5.3875e-9 * T ** 4) + S ** 1.5 * (-5.72466e-3 + 1.0227e-4 * T - 1.6546e-6 * T ** 2) + 4.8314e-4 * S * S;
  }
  const LAYERS = [{ n: 'warm surface water', T: 24, S: 35.2, y: 0 }, { n: 'cool middle water', T: 9, S: 34.6, y: 0.4 }, { n: 'cold deep water', T: 2, S: 34.7, y: 0.75 }].map(l => ({ ...l, d: density(l.T, l.S) }));
  // Where water of this density comes to rest: 0 surface, 1 sea floor.
  function rest(d) { const L = LAYERS.map(l => l.d); if (d <= L[0]) return 0.05; if (d >= L[2]) return 0.95; return d < L[1] ? 0.05 + 0.45 * (d - L[0]) / (L[1] - L[0]) : 0.5 + 0.45 * (d - L[1]) / (L[2] - L[1]); }
  const conveyor = melt => clamp(1 - melt * 0.011, 0.12, 1);
  return { shot, groundSpeed, SPINS, wind, sail, RAIN, season, density, LAYERS, rest, conveyor };
});
