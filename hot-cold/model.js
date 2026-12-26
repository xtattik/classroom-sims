// Hot or Cold Lab model: temperature changes in reactions, a fair test, pack design and energy curves.
(function (root) {
  'use strict';
  const START = 21;
  // change = temperature change in degrees with school quantities; tau = seconds (of animation) to get most of the way.
  const REACTIONS = [
    { key: 'mg', name: 'Magnesium + acid', liquid: 'dilute hydrochloric acid', add: 'magnesium ribbon', change: 12, tau: 1.2, bubbles: 1 },
    { key: 'citric', name: 'Citric acid + bicarb soda', liquid: 'citric acid solution', add: 'bicarb soda', change: -7, tau: 1.0, bubbles: 1 },
    { key: 'neutral', name: 'Acid + base', liquid: 'dilute hydrochloric acid', add: 'sodium hydroxide solution', change: 6, tau: 0.8, bubbles: 0 },
    { key: 'steel', name: 'Steel wool + vinegar', liquid: 'a little vinegar', add: 'steel wool', change: 4, tau: 2.6, bubbles: 0 },
    { key: 'bicarb', name: 'Vinegar + bicarb soda', liquid: 'vinegar', add: 'bicarb soda', change: -3, tau: 1.0, bubbles: 1 },
    { key: 'yeast', name: 'Peroxide + yeast', liquid: 'hydrogen peroxide', add: 'yeast', change: 8, tau: 1.8, bubbles: 1 },
  ];
  const kindOf = change => (change > 0 ? 'exo' : 'endo');
  const tempAt = (r, t) => START + r.change * (1 - Math.exp(-Math.max(0, t) / r.tau));

  // ---- fair test: magnesium ribbon in acid -------------------------------------------------
  const FACTORS = {
    length: { label: 'Magnesium ribbon', values: [2, 4, 6], unit: ' cm' },
    volume: { label: 'Volume of acid', values: [25, 50, 100], unit: ' mL' },
    cup: { label: 'Cup', values: ['foam', 'glass', 'metal'], unit: '' },
  };
  const KEEP = { foam: 1, glass: 0.8, metal: 0.6 }; // share of the heat still in the liquid when read
  const rise = s => Math.round((150 * s.length / s.volume) * KEEP[s.cup] * 10) / 10;
  // The largest set of runs that differ only in `factor`; fair evidence needs three different values of it.
  function fairSet(runs, factor) {
    const others = Object.keys(FACTORS).filter(k => k !== factor), groups = {};
    runs.forEach(r => { const id = others.map(k => r[k]).join('|'); (groups[id] = groups[id] || new Set()).add(r[factor]); });
    return Math.max(0, ...Object.values(groups).map(g => g.size));
  }

  // ---- pack design --------------------------------------------------------------------------
  const PACKS = {
    warm: { name: 'Hand warmer', air: 10, goal: 'Stay at 35 °C or warmer for at least 20 minutes, and never go above 50 °C (that can burn skin).', fills: ['iron', 'cacl', 'acid'] },
    cold: { name: 'Cold pack', air: 30, goal: 'Get down to 8 °C or colder, stay below 15 °C for at least 10 minutes, and never go below 0 °C (that can damage skin).', fills: ['urea', 'amm', 'fizz'] },
  };
  const FILLS = {
    iron: { name: 'Iron powder + salt (rusting)', type: 'chemical' },
    cacl: { name: 'Calcium chloride + water', type: 'dissolving', per: 150 },
    acid: { name: 'Magnesium + acid', type: 'chemical', unsafe: 'Acid in a pouch next to your skin could leak and burn you, and the hydrogen gas would burst it. A designer rules this out before testing.' },
    urea: { name: 'Urea + water', type: 'dissolving', per: -55 },
    amm: { name: 'Ammonium nitrate + water', type: 'dissolving', per: -80 },
    fizz: { name: 'Citric acid + bicarb soda', type: 'chemical', unsafe: 'This reaction makes carbon dioxide gas, so a sealed pouch would swell and burst. A designer rules this out before testing.' },
  };
  const COVERS = { none: { name: 'Thin plastic only', tau: 12 }, cloth: { name: 'Cloth sleeve', tau: 25 }, foam: { name: 'Thick foam sleeve', tau: 60 } };
  const MINUTES = 40, STEP = 0.25;
  // Temperature of the pack each quarter minute.
  function pack(d) {
    const job = PACKS[d.job], fill = FILLS[d.fill], cover = COVERS[d.cover], air = job.air, out = [];
    let T = 20;
    if (d.fill === 'iron') {
      const speed = { few: 0.5, some: 1, many: 2 }[d.holes], heat = { few: 18, some: 35, many: 60 }[d.holes];
      const lasts = d.grams * 1.6 / speed, boost = { none: 0.75, cloth: 1, foam: 1.2 }[d.cover], tau = { none: 3, cloth: 4, foam: 8 }[d.cover];
      for (let t = 0; t <= MINUTES; t += STEP) {
        out.push({ t, T });
        const target = t < lasts ? air + heat * boost : air;
        T += (target - T) * (1 - Math.exp(-STEP / (t < lasts ? tau : cover.tau)));
      }
    } else {
      const change = fill.per * d.grams / d.water;
      for (let t = 0; t <= MINUTES; t += STEP) {
        const mixed = 1 - Math.exp(-t / 0.7);
        out.push({ t, T: t === 0 ? 20 : air + (20 - air) * Math.exp(-t / cover.tau) + change * mixed * Math.exp(-t / cover.tau) });
      }
    }
    return out;
  }
  function judge(d) {
    const fill = FILLS[d.fill];
    if (fill.unsafe) return { ok: false, unsafe: fill.unsafe, checks: [] };
    const run = pack(d), temps = run.map(p => p.T), max = Math.max(...temps), min = Math.min(...temps.slice(1));
    const handsOn = ['It can be felt through the sleeve', d.cover !== 'foam'];
    let checks;
    if (d.job === 'warm') {
      const mins = run.filter(p => p.T >= 35).length * STEP;
      checks = [[`Warm (35 °C or more) for ${Math.round(mins)} minutes`, mins >= 20], [`Hottest: ${Math.round(max)} °C`, max <= 50], handsOn];
    } else {
      // count only the time after it has first become cold
      const first = run.findIndex(p => p.T < 15), mins = first < 0 ? 0 : run.slice(first).filter(p => p.T < 15).length * STEP;
      checks = [[`Coldest: ${Math.round(min)} °C`, min <= 8.4 && min >= 0], [`Cold (below 15 °C) for ${Math.round(mins)} minutes`, mins >= 10], handsOn];
    }
    return { ok: checks.every(c => c[1]), checks };
  }

  // ---- energy curves ------------------------------------------------------------------------
  // Levels are on a 0 to 100 scale. A curve goes reactants -> peak -> products.
  const curveKind = c => (c.products < c.reactants ? 'exo' : c.products > c.reactants ? 'endo' : 'none');
  const activation = c => c.peak - c.reactants;
  function checkBuild(c, want) {
    const out = [];
    if (curveKind(c) !== want.kind) out.push(want.kind === 'exo' ? 'Exothermic means energy goes out, so the products must end LOWER than the reactants.' : 'Endothermic means energy is taken in, so the products must end HIGHER than the reactants.');
    else if (Math.abs(c.products - c.reactants) < 15) out.push('Make the difference between reactants and products bigger so it is easy to see.');
    if (c.peak < Math.max(c.reactants, c.products) + 3) out.push('The top of the hill must be above both the reactants and the products.');
    else if (want.ea === 'small' && activation(c) > 20) out.push('The activation energy should be small: lower the hill so it is only a little above the reactants.');
    else if (want.ea === 'large' && activation(c) < 45) out.push('The activation energy should be large: raise the hill well above the reactants.');
    return out;
  }

  const api = { START, REACTIONS, kindOf, tempAt, FACTORS, rise, fairSet, PACKS, FILLS, COVERS, MINUTES, pack, judge, curveKind, activation, checkBuild };
  if (typeof module !== 'undefined') module.exports = api; else root.HotColdModel = api;
})(typeof window !== 'undefined' ? window : this);
