// Conservation of Mass Lab: the science. Every mass comes from the equation, so nothing is made up in the page.
(function (root) {
  'use strict';
  const AR = { H: 1.008, C: 12.011, O: 15.999, Na: 22.990, S: 32.06, Fe: 55.845, Cu: 63.546 };
  const AIR = 1.2, MOLAR_VOLUME = 24.5; // g per litre of air, litres per mole of gas (25 degrees C)
  const mass = f => Object.entries(f).reduce((s, [el, n]) => s + AR[el] * n, 0);
  const F = {
    Fe: { Fe: 1 }, O2: { O: 2 }, Fe3O4: { Fe: 3, O: 4 }, CO2: { C: 1, O: 2 }, H2O: { H: 2, O: 1 }, wax: { C: 25, H: 52 },
    NaHCO3: { Na: 1, H: 1, C: 1, O: 3 }, CuCO3: { Cu: 1, C: 1, O: 3 }, CuO: { Cu: 1, O: 1 },
  };
  const M = Object.fromEntries(Object.entries(F).map(([k, f]) => [k, mass(f)]));

  // gasIn / gasOut: grams that move between the reaction and the air when it finishes.
  const wool = 4.00, burnt = 0.6, carbonate = 2.47, bicarb = 2.10;
  const candle = waxBurnt => ({ gasIn: waxBurnt * 38 * M.O2 / M.wax, gasOut: waxBurnt * (25 * M.CO2 + 26 * M.H2O) / M.wax });
  const EXPERIMENTS = {
    bicarb: { name: 'Vinegar and bicarb soda', setup: { open: 162.40, sealed: 98.60 }, gasIn: 0, gasOut: bicarb * M.CO2 / M.NaHCO3,
      equation: 'sodium hydrogen carbonate + acetic acid → sodium acetate + water + <b>carbon dioxide</b>' },
    wool: { name: 'Burning steel wool', setup: { open: 58.20, sealed: 214.70 }, gasIn: wool * burnt * 2 * M.O2 / (3 * M.Fe), gasOut: 0,
      equation: 'iron + <b>oxygen</b> → iron oxide' },
    mix: { name: 'Two solutions', setup: { open: 186.30, sealed: 171.90 }, gasIn: 0, gasOut: 0,
      equation: 'copper sulfate + sodium hydroxide → copper hydroxide + sodium sulfate' },
    carbonate: { name: 'Heating copper carbonate', setup: { open: 74.50, sealed: 226.10 }, gasIn: 0, gasOut: carbonate * M.CO2 / M.CuCO3,
      equation: 'copper carbonate → copper oxide + <b>carbon dioxide</b>' },
    // A sealed jar runs low on oxygen, so the candle goes out after burning much less wax.
    candle: { name: 'Burning candle', setup: { open: 31.80, sealed: 305.40 }, ...candle(0.50), sealed: candle(0.04),
      equation: 'wax + <b>oxygen</b> → <b>carbon dioxide</b> + <b>water vapour</b>' },
  };
  const change = (key, box) => (box === 'sealed' ? 0 : EXPERIMENTS[key].gasIn - EXPERIMENTS[key].gasOut);
  // Balance reading when the reaction is a fraction p (0 to 1) finished.
  const reading = (key, box, p) => EXPERIMENTS[key].setup[box] + change(key, box) * p;
  const direction = d => (Math.abs(d) < 0.005 ? 'same' : d > 0 ? 'up' : 'down');
  // Reasons a student can give. Two are right for a sealed reaction that has no gas in it.
  const reasons = (key, box) => {
    const d = direction(change(key, box)), noGas = key === 'mix';
    if (d === 'up') return ['in'];
    if (d === 'down') return ['out'];
    return box === 'sealed' ? (noGas ? ['shut', 'nogas'] : ['shut']) : ['nogas'];
  };

  // ---- missing mass questions: numbers are in tenths of a gram so they always add up ----------
  const f1 = n => (n / 10).toFixed(1);
  const pick = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
  const share = (total, part, whole) => Math.round(total * part / whole);
  const QUESTIONS = [
    rnd => { const k = pick(rnd, 3, 9), a = 7 * k, b = 4 * k; return {
      title: 'Iron and sulfur', eq: 'iron + sulfur → iron sulfide', story: `${f1(a)} g of iron reacts completely with ${f1(b)} g of sulfur. What mass of iron sulfide is made?`,
      before: [['iron', a], ['sulfur', b]], after: [['iron sulfide', a + b]], ask: ['after', 0], tip: 'Everything on the left ends up in the iron sulfide.' }; },
    rnd => { const k = pick(rnd, 4, 15), a = 3 * k, b = 2 * k; return {
      title: 'Burning magnesium', eq: 'magnesium + oxygen → magnesium oxide', story: `${f1(a)} g of magnesium burns completely and leaves ${f1(a + b)} g of magnesium oxide. What mass of oxygen joined it?`,
      before: [['magnesium', a], ['oxygen', b]], after: [['magnesium oxide', a + b]], ask: ['before', 1], tip: 'The magnesium oxide is made of the magnesium and the oxygen, and you know two of the three.' }; },
    rnd => { const t = pick(rnd, 50, 180), g = share(t, M.CO2, M.CuCO3); return {
      title: 'Heating copper carbonate', eq: 'copper carbonate → copper oxide + carbon dioxide', story: `${f1(t)} g of copper carbonate is heated in an open dish until the reaction finishes. ${f1(t - g)} g of copper oxide is left. What mass of carbon dioxide escaped?`,
      before: [['copper carbonate', t]], after: [['copper oxide', t - g], ['carbon dioxide', g]], ask: ['after', 1], tip: 'The gas escaped, but its mass still counts on the right side.' }; },
    rnd => { const t = 10 * pick(rnd, 9, 25), w = share(t, M.H2O, 2 * M.NaHCO3), g = share(t, M.CO2, 2 * M.NaHCO3); return {
      title: 'Bicarb in the oven', eq: 'sodium hydrogen carbonate → sodium carbonate + water + carbon dioxide', story: `${f1(t)} g of bicarb soda is heated until it has all reacted. It makes ${f1(w)} g of water vapour and ${f1(g)} g of carbon dioxide. What mass of sodium carbonate is left?`,
      before: [['bicarb soda', t]], after: [['sodium carbonate', t - w - g], ['water', w], ['carbon dioxide', g]], ask: ['after', 0], tip: 'There are three products. Take away both of the ones you know.' }; },
    rnd => { const c = pick(rnd, 230, 290), k = pick(rnd, 4, 9), a = 3 * k, b = 2 * k; return {
      title: 'Weighed in a crucible', eq: 'magnesium + oxygen → magnesium oxide', story: `A crucible with magnesium in it has a mass of ${f1(c + a)} g. The empty crucible is ${f1(c)} g. After heating, the crucible and magnesium oxide together are ${f1(c + a + b)} g. What mass of oxygen joined the magnesium?`,
      before: [['crucible', c], ['magnesium', a], ['oxygen', b]], after: [['crucible', c], ['magnesium oxide', a + b]], ask: ['before', 2], tip: 'The crucible does not react. It has the same mass before and after, so any change is oxygen.',
      work: `oxygen = ${f1(c + a + b)} − ${f1(c + a)} = <b>${f1(b)} g</b>` }; },
    rnd => { const s = pick(rnd, 1480, 1590), g = pick(rnd, 7, 14); return {
      title: 'Open and sealed', eq: 'acid + carbonate → salt + water + carbon dioxide', story: `An open flask and its chemicals read ${f1(s)} g before the reaction and ${f1(s - g)} g after it. Another group does the same reaction with the flask sealed, and their starting reading is also ${f1(s)} g. What is their final reading?`,
      before: [['flask and chemicals', s]], after: [['flask and chemicals', s]], ask: ['after', 0], tip: 'Can the gas get out of the sealed flask?',
      work: `the gas stays in the flask and the final reading is still <b>${f1(s)} g</b>` }; },
    rnd => { const k = pick(rnd, 4, 9), left = pick(rnd, 6, 25), a = 3 * k + left, b = 2 * k; return {
      title: 'Some left over', eq: 'magnesium + oxygen → magnesium oxide', story: `${f1(a)} g of magnesium is sealed in a jar with ${f1(b)} g of oxygen and lit. All the oxygen is used up and ${f1(5 * k)} g of magnesium oxide is made. What mass of magnesium is left over?`,
      before: [['magnesium', a], ['oxygen', b]], after: [['magnesium oxide', 5 * k], ['magnesium left', left]], ask: ['after', 1], tip: 'Total before = total after, and the leftover magnesium is part of the total after.' }; },
  ];
  const total = list => list.reduce((s, x) => s + x[1], 0);
  const answer = q => q[q.ask[0]][q.ask[1]][1];

  // ---- design a test: vinegar and bicarb -----------------------------------------------------
  const DESIGN = {
    box: { open: 'Open flask', wool: 'Flask with a cotton wool plug', balloon: 'Flask with a balloon on top', bottle: 'Plastic bottle with a screw cap' },
    weigh: { all: 'Weigh everything together, before mixing and after', late: 'Weigh the vinegar and container, then add the bicarb and weigh again' },
    grams: { 0.2: '0.2 g of bicarb', 2: '2 g of bicarb', 10: '10 g of bicarb' },
    step: { 1: 'Reads to 1 g', 0.1: 'Reads to 0.1 g', 0.01: 'Reads to 0.01 g' },
  };
  const START = { open: 142.30, wool: 143.10, balloon: 145.20, bottle: 88.40 };
  const round = (x, step) => Math.round(x / step) * step;
  function design(d) {
    const g = +d.grams, step = +d.step, gas = g * M.CO2 / M.NaHCO3, litres = gas / M.CO2 * MOLAR_VOLUME;
    const vinegar = g > 5 ? 200 : 50, start = START[d.box] + vinegar + g;
    // A balloon keeps the gas in, but as it swells it is held up by the air it pushes aside, so the reading still falls.
    const lost = { open: gas, wool: gas, balloon: litres * AIR, bottle: 0 }[d.box];
    const before = round(start - (d.weigh === 'late' ? g : 0), step), after = round(start - lost, step);
    const danger = d.box === 'bottle' && g > 5, burst = d.box === 'balloon' && g > 5;
    const diff = Math.round((after - before) / step) * step, openDrop = round(start, step) - round(start - gas, step);
    const problems = [];
    if (danger) problems.push('danger');
    if (burst) problems.push('burst');
    if (d.weigh === 'late') problems.push('late');
    if (d.box === 'open' || d.box === 'wool') problems.push(d.box);
    if (d.box === 'balloon' && !burst) problems.push('balloon');
    if (gas < step * 5) problems.push(g < 1 ? 'small' : 'coarse');
    return { gas, litres, before, after, diff, openDrop, problems, ok: !problems.length };
  }

  const api = { AR, M, F, EXPERIMENTS, change, reading, direction, reasons, QUESTIONS, total, answer, f1, DESIGN, design };
  if (typeof module !== 'undefined') module.exports = api; else root.MassModel = api;
})(typeof window === 'undefined' ? this : window);
