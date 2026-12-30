// Membrane Transport Lab: who can cross, how fast, and what water does. No drawing here.
(function (root) {
  'use strict';
  const SUBSTANCES = {
    o2: { name: 'oxygen', symbol: 'O₂', colour: '#ff8f7a', kind: 'small, no charge', outside: 30, inside: 6 },
    co2: { name: 'carbon dioxide', symbol: 'CO₂', colour: '#c9d3dc', kind: 'small, no charge', outside: 6, inside: 30 },
    glucose: { name: 'glucose', symbol: 'glucose', colour: '#ffd166', kind: 'larger and polar', outside: 30, inside: 6 },
    na: { name: 'sodium ions', symbol: 'Na⁺', colour: '#b79cff', kind: 'charged', outside: 28, inside: 16 },
    protein: { name: 'a large protein', symbol: 'protein', colour: '#7dffb0', kind: 'very large', outside: 8, inside: 2 },
  };

  // What can this substance do, given what is in the membrane (m: { channel, carrier, pump, atp })?
  function routes(key, m) {
    let passive = null;
    if (key === 'o2' || key === 'co2') passive = 'lipid';
    if (key === 'na' && m.channel) passive = 'channel';
    if (key === 'glucose' && m.carrier) passive = 'carrier';
    return { passive, active: key === 'na' && !!m.pump && !!m.atp };
  }

  // Rate of uptake (particles per second through one patch) when there is c outside and almost none inside.
  const diffusionRate = c => 1.2 * c;
  const facilitatedRate = (c, carriers) => (carriers || 1) * 20 * c / (8 + c);

  // Potato cylinders in sugar solution. iso is the concentration inside the potato cells (mol/L).
  const massChange = (c, iso) => 42 * (iso - c);
  const START_MASS = 4;
  function soak(c, iso, random) {
    const change = massChange(c, iso) + ((random || Math.random)() - 0.5) * 1.2;
    return { c, change: Math.round(change * 10) / 10, mass: Math.round(START_MASS * (1 + change / 100) * 100) / 100 };
  }

  const api = { SUBSTANCES, routes, diffusionRate, facilitatedRate, massChange, soak, START_MASS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MemModel = api;
})(typeof window === 'undefined' ? globalThis : window);
