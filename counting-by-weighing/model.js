// Counting by Weighing: relative atomic masses, molar masses and the mole sums. No drawing here.
(function (root) {
  'use strict';
  const NA = 6.022e23;
  // relative atomic masses, to two decimal places as on a school periodic table
  const AW = { H: 1.008, He: 4.00, C: 12.01, N: 14.01, O: 16.00, Na: 22.99, Mg: 24.31, Al: 26.98, S: 32.07, Cl: 35.45, Ca: 40.08, Fe: 55.85, Cu: 63.55, Zn: 65.38, Pb: 207.2 };
  const round = (v, d) => +v.toFixed(d === undefined ? 2 : d);
  const molarMass = parts => round(Object.entries(parts).reduce((t, [el, n]) => t + AW[el] * n, 0));
  const atomsIn = parts => Object.values(parts).reduce((a, b) => a + b, 0);

  // density (g per cm³) is for the solid or liquid itself, not counting air gaps between grains
  const make = (id, name, f, parts, density, colour, form, particle) => ({ id, name, f, parts, mm: molarMass(parts), density, colour, form, particle });
  const SUBSTANCES = [
    make('C', 'carbon', 'C', { C: 1 }, 2.2, '#4a4f57', 'powder', 'atoms'),
    make('Mg', 'magnesium', 'Mg', { Mg: 1 }, 1.74, '#dfe6ec', 'lumps', 'atoms'),
    make('Al', 'aluminium', 'Al', { Al: 1 }, 2.70, '#c4ccd6', 'lumps', 'atoms'),
    make('S', 'sulfur', 'S', { S: 1 }, 2.07, '#f2d24b', 'powder', 'atoms'),
    make('Fe', 'iron', 'Fe', { Fe: 1 }, 7.87, '#8b8f99', 'lumps', 'atoms'),
    make('Cu', 'copper', 'Cu', { Cu: 1 }, 8.96, '#d07f4e', 'lumps', 'atoms'),
    make('Pb', 'lead', 'Pb', { Pb: 1 }, 11.3, '#6f7a92', 'lumps', 'atoms'),
    make('H2O', 'water', 'H2O', { H: 2, O: 1 }, 1.00, '#58b7e8', 'liquid', 'molecules'),
    make('NaCl', 'table salt', 'NaCl', { Na: 1, Cl: 1 }, 2.17, '#f4f7fb', 'powder', 'formula units'),
    make('sugar', 'sugar (sucrose)', 'C12H22O11', { C: 12, H: 22, O: 11 }, 1.59, '#fbf3df', 'powder', 'molecules'),
    make('chalk', 'calcium carbonate', 'CaCO3', { Ca: 1, C: 1, O: 3 }, 2.71, '#e6e2d3', 'powder', 'formula units'),
  ];
  const byId = id => SUBSTANCES.find(s => s.id === id);

  const moles = (mass, mm) => mass / mm;
  const massOf = (n, mm) => n * mm;
  const particles = n => n * NA;
  const volume = (mass, s) => mass / s.density;
  // solids sit in a dish, water goes in a 25 mL measuring cylinder
  const capacity = s => (s.form === 'liquid' ? 25 : 250);
  // a scoop is good enough if it is within half a percent (and never tighter than the smallest spoon)
  const closeEnough = (mass, target) => Math.abs(mass - target) <= Math.max(0.051, target * 0.005);

  // formulas to build up atom by atom
  const BUILD = [
    { id: 'H2O', f: 'H2O', name: 'water', parts: { H: 2, O: 1 }, hint: 'The small 2 belongs to H only. An element with no number appears once.' },
    { id: 'CaCO3', f: 'CaCO3', name: 'calcium carbonate', parts: { Ca: 1, C: 1, O: 3 }, hint: 'Ca and C are different elements: each new capital letter starts a new one.' },
    { id: 'MgOH2', f: 'Mg(OH)2', name: 'magnesium hydroxide', parts: { Mg: 1, O: 2, H: 2 }, hint: 'The 2 outside the brackets means two of everything inside them.' },
    { id: 'MgNO32', f: 'Mg(NO3)2', name: 'magnesium nitrate', parts: { Mg: 1, N: 2, O: 6 }, hint: 'Two NO₃ groups: that is 2 N, and 2 × 3 O.' },
    { id: 'NH42CO3', f: '(NH4)2CO3', name: 'ammonium carbonate', parts: { N: 2, H: 8, C: 1, O: 3 }, hint: 'Double everything inside the brackets, then add the CO₃ outside.' },
    { id: 'Al2SO43', f: 'Al2(SO4)3', name: 'aluminium sulfate', parts: { Al: 2, S: 3, O: 12 }, hint: 'Three SO₄ groups: 3 S and 3 × 4 O. The 2 belongs to Al only.' },
  ];

  const api = { NA, AW, SUBSTANCES, BUILD, byId, molarMass, atomsIn, moles, massOf, particles, volume, capacity, closeEnough, round };
  if (typeof module !== 'undefined') module.exports = api; else root.MoleModel = api;
})(this);
