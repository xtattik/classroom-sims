// Food Web Lab model: an Australian grassland web, the energy sums, and what happens when one species changes.
//
// The web model works in "compared with usual" amounts, so 1 is normal, 0.5 is half and 2 is double. Each species grows faster
// when it has more food, and more slowly when there is more to eat it or when it is crowded. The strengths are made up, chosen
// so that the directions match real food webs. Nothing here is a forecast for a real place.
//
// Serengeti story: Holdo and others 2009, PLoS Biology 7(9): e1000210 (rinderpest, wildebeest, less fire, more trees). The wildebeest numbers are the
// usual rounded counts (about a quarter of a million in the early 1960s, more than 1.3 million since the late 1970s).
// Levels in real places: lakes about 3 to 5 (lake data in doi 10.1038/s41467-017-02157-0); the sea can be longer.
//
// Energy: a productive grassland stores very roughly 10 000 kJ in each square metre in a year (about 600 g of dry plant
// matter at 17 kJ per g). A lion-sized hunter needs about 5 kg of meat a day, or 10 000 000 kJ a year. The 10% rule is a rough average:
// measured values are mostly between about 5% and 20%.
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.WebModel = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // level: how many steps from the Sun's energy, counting along the usual (main) food. speed: how quickly numbers can change.
  const SPECIES = {
    grass: { name: 'Grass', many: 'grass', level: 1, speed: 2.2 },
    gum: { name: 'Gum tree', many: 'gum leaves', level: 1, speed: 1.2 },
    hopper: { name: 'Grasshopper', many: 'grasshoppers', level: 2, speed: 2 },
    mouse: { name: 'Hopping mouse', many: 'hopping mice', level: 2, speed: 1.6 },
    caterpillar: { name: 'Caterpillar', many: 'caterpillars', level: 2, speed: 2 },
    kangaroo: { name: 'Kangaroo', many: 'kangaroos', level: 2, speed: 0.8 },
    lizard: { name: 'Bearded dragon', many: 'bearded dragons', level: 3, speed: 1 },
    kookaburra: { name: 'Kookaburra', many: 'kookaburras', level: 3, speed: 0.8 },
    snake: { name: 'Brown snake', many: 'brown snakes', level: 4, speed: 0.8 },
    dingo: { name: 'Dingo', many: 'dingoes', level: 3, speed: 0.6 },
    eagle: { name: 'Wedge-tailed eagle', many: 'eagles', level: 5, speed: 0.5 },
  };
  // [food, eater, how much of the eater's diet this is, how hard this eater hits the food]
  const LINKS = [
    ['grass', 'hopper', 1, 0.22], ['grass', 'mouse', 1, 0.2], ['grass', 'kangaroo', 1, 0.4],
    ['gum', 'caterpillar', 1, 0.3],
    ['hopper', 'lizard', 0.55, 0.35], ['caterpillar', 'lizard', 0.45, 0.35],
    ['hopper', 'kookaburra', 0.35, 0.2], ['caterpillar', 'kookaburra', 0.35, 0.25], ['lizard', 'kookaburra', 0.3, 0.2],
    ['mouse', 'snake', 0.65, 0.5], ['lizard', 'snake', 0.35, 0.3],
    ['kangaroo', 'dingo', 0.8, 0.55], ['mouse', 'dingo', 0.2, 0.1],
    ['snake', 'eagle', 0.3, 0.35], ['lizard', 'eagle', 0.25, 0.1], ['kangaroo', 'eagle', 0.45, 0.1],
  ];
  const SELF = 1, EAT = 1.25; // crowding, and how much growth depends on food
  const ids = Object.keys(SPECIES), eats = id => LINKS.filter(l => l[1] === id).map(l => l[0]), eatenBy = id => LINKS.filter(l => l[0] === id).map(l => l[1]);

  // What pushes a species up or down right now: one entry for each neighbour.
  function pushes(x, id, links) {
    const out = [];
    (links || LINKS).forEach(([f, e, diet, bite]) => {
      if (e === id) out.push({ who: f, kind: 'food', v: EAT * diet * (x[f] - 1) });
      if (f === id) out.push({ who: e, kind: 'eater', v: -bite * (x[e] - 1) });
    });
    return out;
  }
  // hold: { id: amount } keeps a species at an amount. sun: how well plants grow (1 is usual). Returns one snapshot for each tenth of a year.
  function run(o) {
    const list = o.ids || ids, links = o.links || LINKS, hold = o.hold || {}, x = {}, out = []; list.forEach(i => { x[i] = 1; });
    const years = o.years || 12, dt = 0.02, plants = list.filter(i => !links.some(l => l[1] === i));
    out.push(Object.assign({}, x)); Object.assign(x, hold);
    for (let n = 1; n <= years / dt; n++) {
      const d = {};
      list.forEach(i => {
        let v = pushes(x, i, links).reduce((a, p) => a + p.v, 0) - SELF * (x[i] - 1);
        if (plants.includes(i)) v += (o.sun === undefined ? 1 : o.sun) - 1;
        else if (links.reduce((a, l) => a + (l[1] === i ? l[2] * x[l[0]] : 0), 0) < 0.08) v = Math.min(v, -0.9); // nothing left to eat
        d[i] = SPECIES[i].speed * x[i] * v;
      });
      list.forEach(i => { x[i] = hold[i] !== undefined ? hold[i] : Math.max(0, x[i] + d[i] * dt); if (x[i] < 0.02) x[i] = 0; });
      if (n % 5 === 0) out.push(Object.assign({}, x));
    }
    return out;
  }
  const trend = v => (v > 1.04 ? 'up' : v < 0.96 ? 'down' : 'same');
  // The biggest reasons for a change, in order: only the ones that push the same way as the change.
  function reasons(x, id, links) {
    const t = trend(x[id]); if (t === 'same') return [];
    return pushes(x, id, links).filter(p => (t === 'up' ? p.v > 0.015 : p.v < -0.015)).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  }
  // How many strings away from the species that was changed.
  function steps(from) {
    const d = {}; let edge = [].concat(from); edge.forEach(i => { d[i] = 0; });
    while (edge.length) { const next = []; edge.forEach(i => LINKS.forEach(([a, b]) => { const o = a === i ? b : b === i ? a : null; if (o && d[o] === undefined) { d[o] = d[i] + 1; next.push(o); } })); edge = next; }
    return d;
  }

  // ---- drawing a web: check one arrow --------------------------------------------------------------------------------------
  function arrow(from, to) {
    if (from === to) return 'self';
    if (LINKS.some(l => l[0] === from && l[1] === to)) return 'right';
    if (LINKS.some(l => l[0] === to && l[1] === from)) return 'backwards';
    return 'none';
  }

  // ---- energy ----------------------------------------------------------------------------------------------------------------
  const GRASS = 10000, HUNTER = 1e7, POP = 500, CATCH = 0.1;
  const energyAt = (level, pass) => GRASS * Math.pow(pass === undefined ? 0.1 : pass, level - 1);
  // Land (km²) to feed `n` lion-sized hunters at a level. They catch 1 in 10 of the animals on the level below.
  const land = (level, o) => { o = o || {}; return (o.n || 1) * HUNTER / ((o.plants || 1) * energyAt(level - 1, o.pass) * CATCH) / 1e6; };
  const PLACES = [[0.02, 'a football oval'], [151, 'the Royal National Park'], [2700, 'the Blue Mountains National Park'], [12400, 'Greater Sydney'], [68400, 'Tasmania'], [801000, 'New South Wales'], [7690000, 'Australia'], [149000000, 'all the land on Earth']];
  // The biggest known place that fits in this much land, and how many times.
  const compare = km2 => { const p = PLACES.filter(q => q[0] <= km2 * 1.05).pop(); return p ? { n: km2 / p[0], name: p[1] } : null; };
  const PARK = 36000; // km², about the size of Australia's biggest national park (Munga-Thirri-Simpson Desert, South Australia)
  const top = o => { let n = 2; while (n < 12 && land(n + 1, Object.assign({ n: POP }, o)) <= PARK) n++; return n; }; // highest level whose 500 hunters fit in that park

  return { SPECIES, LINKS, ids, eats, eatenBy, pushes, run, trend, reasons, steps, arrow, energyAt, land, compare, PLACES, PARK, top, GRASS, HUNTER, POP, CATCH };
});
