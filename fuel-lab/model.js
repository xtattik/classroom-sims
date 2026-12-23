// Burning Fuels Lab: who gets the oxygen, what a Bunsen flame makes, and energy. No drawing here.
(function (root) {
  'use strict';
  // Simplified rule: hydrogen makes water first, then every carbon gets one oxygen (CO), then a second (CO2).
  function burn(fuel, o2) {
    const C = fuel.C * fuel.n, H = fuel.H * fuel.n, water = H / 2; let left = o2 * 2 - water;
    if (left < 0) return null;
    const first = Math.min(C, left); left -= first; const second = Math.min(first, left); left -= second;
    return { water, co2: second, co: first - second, soot: C - first, spareO2: left / 2 };
  }
  const FUELS = { methane: { name: 'methane', formula: 'CH₄', C: 1, H: 4, n: 2 }, propane: { name: 'propane', formula: 'C₃H₈', C: 3, H: 8, n: 1 } };
  const GOALS = [['co2', 'Only carbon dioxide and water', r => r.co2 > 0 && !r.co && !r.soot], ['co', 'Some carbon monoxide, but no soot', r => r.co > 0 && !r.soot], ['soot', 'Some black soot', r => r.soot > 0]];
  const range = fuel => { const w = fuel.H * fuel.n / 4, all = w + fuel.C * fuel.n; return [w, all + 1]; };
  // kJ per mole of methane by each route, the same values as the Stage 6 Combustion Lab.
  const ENERGY = { co2: 890, co: 607, soot: 496 };
  // Bunsen burner. Shares of the carbon are illustrative and match the Stage 6 lab. air: 0 closed, 1 open.
  function bunsen(air) {
    const mix = (a, b) => a + (b - a) * air, soot = mix(0.07, 0), co = mix(0.05, 0.01);
    return { soot, co, co2: 1 - soot - co, ppm: Math.round(co * 600), tempC: Math.round(1000 + 500 * air) };
  }
  const place = air => (air < 0.2 ? 'closed' : air > 0.8 ? 'open' : 'half');
  root.FuelModel = { burn, FUELS, GOALS, range, ENERGY, bunsen, place };
  if (typeof module !== 'undefined') module.exports = root.FuelModel;
})(typeof window === 'undefined' ? {} : window);
