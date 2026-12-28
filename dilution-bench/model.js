// Dilution Bench: the sums behind diluting a solution. Volumes are in mL, concentrations in mol/L.
(function (root) {
  'use strict';
  // typical tolerance (± mL) of school volumetric glassware; 0.1 mL is read off a 1 mL graduated pipette
  const PIPETTES = { 0.1: 0.01, 1: 0.01, 5: 0.015, 10: 0.02, 20: 0.03, 25: 0.03, 50: 0.05 };
  const FLASKS = { 50: 0.06, 100: 0.1, 250: 0.2, 500: 0.25 };
  const moles = (c, v) => c * v / 1000;
  const dilute = (c1, v1, v2) => c1 * v1 / v2;
  const stockNeeded = (c1, c2, v2) => c2 * v2 / c1;
  const factor = steps => steps.reduce((a, [p, f]) => a * f / p, 1);
  // each step is [pipette, flask]; the pipette draws from the flask before
  function chain(c0, steps) {
    let c = c0;
    return steps.map(([p, f]) => { const c1 = c; c = dilute(c1, p, f); return { c1, v1: p, c2: c, v2: f, n: moles(c1, p) }; });
  }
  // percentage uncertainty of the result: add the percentage uncertainty of every measurement
  const uncertainty = steps => steps.reduce((a, [p, f]) => a + PIPETTES[p] / p * 100 + FLASKS[f] / f * 100, 0);
  const same = (a, b) => Math.abs(a - b) <= 0.001 * Math.abs(b);
  // 3 significant figures, written out in full
  const fmt = x => (x ? x.toFixed(Math.max(0, Math.min(7, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-9)))) : '0');

  const MISSIONS = [
    { key: 'kit', title: 'Only two pipettes', stock: 1, target: 0.01, pipettes: [10, 25], flasks: [100, 250],
      story: 'The cupboard only has <b>10 mL and 25 mL</b> pipettes. Make <b>0.0100 mol/L</b> from the 1.00 mol/L stock.',
      why: 'No single step can do it with this glassware. Two steps multiply: ÷10 then ÷10 is ÷100.' },
    { key: 'tiny', title: 'A thousand times weaker', stock: 1, target: 0.001, pipettes: [0.1, 1, 5, 10], flasks: [100], maxU: 1,
      story: 'Make <b>0.00100 mol/L</b> from the 1.00 mol/L stock, with a total uncertainty of <b>1% or less</b>. Switch on <b>Uncertainty</b> to see it.',
      why: 'Three ÷10 steps with a 10 mL pipette beat one step with a tiny 0.1 mL volume, because every volume you measure is large compared with its tolerance.' },
    { key: 'odd', title: '250 times weaker', stock: 1, target: 0.004, pipettes: [5, 10, 20, 25], flasks: [100, 250, 500],
      story: 'Make <b>0.00400 mol/L</b> from the 1.00 mol/L stock.',
      why: 'Break the big factor into smaller ones that your glassware can do, such as ÷25 then ÷10.' },
    { key: 'one', title: 'When one step is best', stock: 1, target: 0.01, pipettes: [5, 10, 25], flasks: [100, 500], final: 500, maxSteps: 1,
      story: 'You need <b>500 mL</b> of <b>0.0100 mol/L</b>. Use as <b>few measurements</b> as you can.',
      why: 'If your glassware can do it in one step, do that. Every extra step adds time, glassware and uncertainty.' },
  ];
  // is this list of steps a good answer to the mission?
  function check(m, steps) {
    if (!steps.length) return { ok: false, why: 'Add a step first.' };
    const all = chain(m.stock, steps), last = all[all.length - 1], u = uncertainty(steps);
    // each flask must hold enough for the next pipette
    if (!same(last.c2, m.target)) return { ok: false, why: `You made ${fmt(last.c2)} mol/L, which is ${last.c2 > m.target ? 'too strong' : 'too weak'}. You want ${fmt(m.target)} mol/L: that is ${Math.round(m.stock / m.target)} times weaker than the stock, and yours is ${+factor(steps).toFixed(1)} times weaker.` };
    if (m.final && last.v2 !== m.final) return { ok: false, why: `Right concentration, but you only have ${last.v2} mL of it. You need ${m.final} mL.` };
    if (m.maxU && u > m.maxU + 1e-9) return { ok: false, why: `Right concentration, but the uncertainty is ${u.toFixed(1)}%. Look for the measurement that is tiny compared with its tolerance.` };
    if (m.maxSteps && steps.length > m.maxSteps) return { ok: false, why: `Right concentration, but that took ${steps.length * 2} measurements. Can one step do it?` };
    return { ok: true, why: m.why };
  }

  // Standard series: four 50 mL flasks made from a 0.100 mol/L stock, two ways.
  const SERIES = {
    stock: { name: 'Each from the stock', targets: [0.08, 0.06, 0.04, 0.02] },
    chain: { name: 'Each from the one before', targets: [0.05, 0.025, 0.0125, 0.00625] },
  };
  const STOCK = 0.1, SIZE = 50;
  // the volume to take for flask i when everything before it was made properly
  const takeFor = (method, i) => (method === 'stock' ? stockNeeded(STOCK, SERIES.stock.targets[i], SIZE) : SIZE / 2);
  // real concentrations if flask `slip` (0 to 3) got 20% too much
  function series(method, slip) {
    let prev = STOCK;
    return SERIES[method].targets.map((t, i) => {
      const v = takeFor(method, i) * (i === slip ? 1.2 : 1);
      const c = dilute(method === 'stock' ? STOCK : prev, v, SIZE);
      prev = c;
      return { want: t, real: c, take: takeFor(method, i) };
    });
  }

  const api = { PIPETTES, FLASKS, moles, dilute, stockNeeded, factor, chain, uncertainty, same, fmt, MISSIONS, check, SERIES, STOCK, SIZE, takeFor, series };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DilutionModel = api;
})(typeof window === 'undefined' ? globalThis : window);
