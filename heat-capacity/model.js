// Calorimeter Lab: specific heat capacity and thermal equilibrium. SI units: kg, J, °C.
(function (root) {
  'use strict';
  const ROOM = 20;
  const STUFF = {
    water: { name: 'Water', c: 4180, colour: '#4fb3ff', liquid: true },
    ethanol: { name: 'Ethanol', c: 2440, colour: '#8fe3d0', liquid: true },
    oil: { name: 'Cooking oil', c: 2000, colour: '#e8c84a', liquid: true },
    aluminium: { name: 'Aluminium', c: 900, colour: '#c9d3dc' },
    granite: { name: 'Granite', c: 790, colour: '#b59a92' },
    titanium: { name: 'Titanium', c: 520, colour: '#8f9bb3' },
    iron: { name: 'Iron', c: 450, colour: '#8a8f99' },
    copper: { name: 'Copper', c: 385, colour: '#d98b5f' },
    lead: { name: 'Lead', c: 128, colour: '#6f7b8c' },
  };
  // leak: fraction of the difference from room temperature lost each second after mixing
  const CUPS = { ideal: { name: 'Perfect insulator', leak: 0 }, foam: { name: 'Polystyrene cup with lid', leak: 0.0005 }, can: { name: 'Open metal can', leak: 0.012 } };
  const heat = (m, c, dT) => m * c * dT;
  const final = (m1, c1, T1, m2, c2, T2) => (m1 * c1 * T1 + m2 * c2 * T2) / (m1 * c1 + m2 * c2);
  const warm = (m, c, power, t, T0) => (T0 === undefined ? ROOM : T0) + power * t / (m * c);
  // temperatures of a hot object (1) and the water (2), t seconds after they meet
  function mixing(m1, c1, T1, m2, c2, T2, t, cup) {
    const eq = final(m1, c1, T1, m2, c2, T2), k = CUPS[cup || 'ideal'].leak, tau = 8;
    const base = ROOM + (eq - ROOM) * Math.exp(-k * t), gap = Math.exp(-t / tau);
    return { hot: base + (T1 - eq) * gap, cold: base + (T2 - eq) * gap };
  }
  // specific heat capacity worked out from a method-of-mixtures result, assuming no heat was lost
  const unknownC = (mMetal, Tmetal, mWater, Twater, Tfinal) => mWater * STUFF.water.c * (Tfinal - Twater) / (mMetal * (Tmetal - Tfinal));
  const api = { ROOM, STUFF, CUPS, heat, final, warm, mixing, unknownC };
  if (typeof module !== 'undefined') module.exports = api; else root.HeatModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
