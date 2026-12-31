// Energy Budget Lab: the numbers only. Watts per square metre, averaged over the whole Earth, day and night.
//   Sunlight arriving 340, albedo 0.29, and the 100-unit budget: NASA Earth Observatory, "Climate and Earth's Energy Budget".
//   NASA gives 5 to 6 units for infrared caught by greenhouse gases. 6 is used, so that every total balances.
//   Settled temperature: 14 + 3 x log2(CO2 / 280), the same rule as the Climate Lab (3 degC for each doubling, IPCC AR6 best estimate).
//   Surface albedos: typical values from the table on Wikipedia's Albedo page. Black and white paper are rough values.
//   Foote's four final temperatures (104, 106, 108 and 125 degF) are from her 1856 paper. The curves between are made up.
//   The ice model is a one-number planet (Budyko type). It is made up to behave sensibly, not to give real dates or temperatures.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.BudgetModel = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const SUN = 340, SIG = 5.67e-8, A0 = 0.29, K0 = 273.15, IN0 = SUN * (1 - A0);
  const absorbed = A => SUN * (1 - A);
  const glow = T => SIG * Math.pow(T + K0, 4);
  // The share of the surface's infrared that does not get out to space.
  const trap = ppm => (ppm ? 1 - IN0 / glow(14 + 3 * Math.log2(ppm / 280)) : 0);
  const out = (T, ppm) => glow(T) * (1 - trap(ppm));
  const settle = (A, ppm) => Math.pow(absorbed(A) / (SIG * (1 - trap(ppm))), 0.25) - K0;
  const PPM = [0, 140, 280, 420, 560, 840, 1120];

  // Out of every 100 units of sunlight.
  const UNITS = { sun: 100, reflected: 29, air: 23, ground: 48, evap: 25, rise: 5, caught: 6, window: 12, airOut: 59 };

  const TILES = [
    { k: 'black', n: 'Black paper', a: 0.05, c: '#23262b' }, { k: 'soil', n: 'Bare soil', a: 0.17, c: '#6b4a32' }, { k: 'grass', n: 'Green grass', a: 0.25, c: '#5d8f3c' },
    { k: 'sand', n: 'Desert sand', a: 0.40, c: '#d8b06a' }, { k: 'concrete', n: 'New concrete', a: 0.55, c: '#b9bec2' }, { k: 'white', n: 'White paper', a: 0.75, c: '#f4f6f8' },
  ];
  // Temperature of a sample after some minutes under the lamp. Starts at 22 degC.
  const lamp = (a, min) => 22 + 34 * (1 - a) * (1 - Math.exp(-min / 4));

  const GASES = { hydrogen: { n: 'Hydrogen', f: 104, c: '#9fd3ff' }, air: { n: 'Common air', f: 106, c: '#cfe3f3' }, oxygen: { n: 'Oxygen', f: 108, c: '#ff9c8f' }, co2: { n: 'Carbon dioxide', f: 125, c: '#ffb454' } };
  const toC = f => (f - 32) * 5 / 9;
  const jar = (k, min) => 24 + (toC(GASES[k].f) - 24) * (1 - Math.exp(-min / 4)) / (1 - Math.exp(-15 / 4));

  // Ice: cover goes from 0 (none) to 1 (whole planet).
  const ice = T => 1 / (1 + Math.exp((T + 9) / 5.5));
  const iceAlbedo = T => 0.285 + 0.335 * ice(T);
  const net = (T, push, feedback) => SUN * (1 - (feedback ? iceAlbedo(T) : 0.29)) + push - (IN0 + 1.5 * (T - 14));
  function run(T, push, feedback, secs) { for (let i = 0; i < (secs || 200) * 20; i++) T += net(T, push, feedback) * 0.9 / 20; return T; }
  return { SUN, SIG, A0, PPM, UNITS, TILES, GASES, absorbed, glow, trap, out, settle, lamp, toC, jar, ice, iceAlbedo, net, run };
});
