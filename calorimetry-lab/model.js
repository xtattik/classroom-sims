// Calorimetry model: neutralisation and dissolution in a cup that slowly exchanges heat with the room.
(function (root) {
  'use strict';
  const c = 4.18, ROOM = 21.0, ADD = 120, END = 600; // J/g/K, °C, seconds
  const ACIDS = {
    HCl: { name: 'Hydrochloric acid (strong)', dH: -57.1 },
    HNO3: { name: 'Nitric acid (strong)', dH: -57.3 },
    CH3COOH: { name: 'Ethanoic acid (weak)', dH: -55.2 },
  };
  const SOLIDS = {
    NaOH: { name: 'Sodium hydroxide', M: 40.0, dH: -44.5, grams: 4.0 },
    CaCl2: { name: 'Calcium chloride', M: 110.98, dH: -82.8, grams: 5.5 },
    LiCl: { name: 'Lithium chloride', M: 42.39, dH: -37.0, grams: 4.2 },
    NH4NO3: { name: 'Ammonium nitrate', M: 80.04, dH: 25.7, grams: 8.0 },
    KNO3: { name: 'Potassium nitrate', M: 101.1, dH: 34.9, grams: 8.0 },
  };
  const CUPS = { metal: { name: 'Metal can', k: 0.0022 }, glass: { name: 'Glass beaker', k: 0.0013 }, foam: { name: 'Polystyrene cup', k: 0.0005 } };
  const lossRate = s => CUPS[s.cup].k * (s.lid ? 0.55 : 1);
  // setup: {cup, lid, stir}; heat: joules released (negative = absorbed); mass: g of solution
  function curve(heat, mass, setup, rand) {
    rand = rand || Math.random;
    const k = lossRate(setup), tau = setup.stir ? 8 : 45, ideal = heat / (mass * c), pts = [];
    let T = ROOM;
    for (let t = 0; t <= END; t++) {
      if (t > ADD) T += ideal * (Math.exp(-(t - ADD - 1) / tau) - Math.exp(-(t - ADD) / tau)) - k * (T - ROOM);
      if (t % 30 === 0) pts.push([t, +(T + (rand() - 0.5) * (setup.stir ? 0.08 : 0.5)).toFixed(1)]);
    }
    return pts;
  }
  // straight line through the readings after mixing has finished, taken back to the time of mixing
  function extrapolate(pts) {
    const tail = pts.filter(p => p[0] >= 240), n = tail.length;
    const mx = tail.reduce((s, p) => s + p[0], 0) / n, my = tail.reduce((s, p) => s + p[1], 0) / n;
    const m = tail.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / tail.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
    return { slope: m, at: t => my + m * (t - mx), dT: my + m * (ADD - mx) - pts[0][1] };
  }
  const neutralMoles = (vol, conc) => vol * conc / 1000;
  const q = (mass, dT) => mass * c * dT;                           // J gained by the solution
  const dH = (qJ, mol) => -qJ / 1000 / mol;                        // kJ/mol
  const percentError = (got, want) => Math.abs(got - want) / Math.abs(want) * 100;

  const api = { c, ROOM, ADD, END, ACIDS, SOLIDS, CUPS, lossRate, curve, extrapolate, neutralMoles, q, dH, percentError };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalModel = api;
})(typeof window !== 'undefined' ? window : this);
