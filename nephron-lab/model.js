// Nephron Lab model. Amounts left in the tube are out of every 100 filtered, rounded from standard physiology figures.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.NephronModel = m; })(this, function () {
  'use strict';
  const PARTS = ['Glomerulus', 'Bowman’s capsule', 'Proximal tubule', 'Loop of Henle: going down', 'Loop of Henle: going up', 'Distal tubule', 'Collecting duct'];
  const LEFT = { water: [100, 100, 33, 18, 18, 10, 1], salt: [100, 100, 35, 35, 10, 5, 1], glucose: [100, 100, 0, 0, 0, 0, 0], urea: [100, 100, 50, 50, 50, 50, 50] };
  const FILTERED = 180; // litres a day
  // What passes the filter. size is a rough guide in nanometres.
  const ITEMS = [['Water', 'water', 0.3, true], ['Salt (sodium ions)', 'salt', 0.4, true], ['Glucose', 'glucose', 1, true], ['Urea', 'urea', 0.5, true], ['Blood protein (albumin)', 'protein', 7, false], ['Red blood cells', 'cell', 7000, false]];
  // Water balance over a day. adh runs from 0 to 100. The kidney has 600 mOsm of waste to get rid of each day.
  const conc = adh => 50 * Math.pow(24, adh / 100), urine = adh => 600 / conc(adh);
  const DAYS = { normal: { name: 'A normal day', gain: 2.4, lost: 0.9 }, hot: { name: 'Sport on a hot day', gain: 2.9, lost: 2.3 }, drink: { name: 'Drinking lots of water', gain: 5.4, lost: 0.9 } };
  const net = (day, adh) => DAYS[day].gain - DAYS[day].lost - urine(adh), TOL = 0.2;
  const state = v => (v > TOL ? 'over' : v < -TOL ? 'under' : 'ok');
  // Dialysis: the fluid is always fresh, so blood moves towards the level in the fluid.
  const SOL = { urea: { name: 'Urea', start: 25, low: 3, high: 8, k: 0.32, blood: 25 }, glucose: { name: 'Glucose', start: 5, low: 4, high: 8, k: 0.32, blood: 5 }, salt: { name: 'Sodium ions', start: 140, low: 135, high: 145, k: 0.32, blood: 140 } };
  const FLUID = { none: 0, same: 1, high: 2 };
  const dial = (s, f, h) => { const S = SOL[s], D = S.start * FLUID[f]; return D + (S.start - D) * Math.exp(-S.k * h); };
  const fine = (s, v) => v >= SOL[s].low && v <= SOL[s].high;
  return { PARTS, LEFT, FILTERED, ITEMS, conc, urine, DAYS, net, state, TOL, SOL, FLUID, dial, fine };
});
