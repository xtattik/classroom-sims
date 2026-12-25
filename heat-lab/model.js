// Heat Transfer Lab: the physics. Plain JavaScript, no build. Works in the browser (window.HeatModel) and in Node (module.exports).
// Conductivities: HyperPhysics table. Densities and specific heats: standard textbook values, checked against published thermal diffusivities.
(function (root) {
  'use strict';
  const ROOM = 22, SIGMA = 5.67e-8;

  // ---- 1. Block the path: three thermometers around an electric heater that is kept at one temperature ----
  // The rise (°C) that each route gives each thermometer. The routes add up.
  const RISE = {
    rod: { conduction: 44, convection: 0, radiation: 3 },
    above: { conduction: 0, convection: 34, radiation: 18 },
    side: { conduction: 0, convection: 0, radiation: 18 }, // as far from the heater as the one above
  };
  const BLOCKS = ['wood', 'fan', 'screen', 'noair'];
  function probe(key, on) {
    const r = RISE[key], has = b => !!(on && on[b]);
    const conduction = r.conduction * (has('wood') ? 0.02 : 1), convection = has('fan') || has('noair') ? 0 : r.convection, radiation = r.radiation * (key === 'side' && has('screen') ? 0.05 : 1);
    return { conduction, convection, radiation, T: ROOM + conduction + convection + radiation };
  }
  // The thermometers that a block makes clearly cooler.
  const drops = b => Object.keys(RISE).filter(k => probe(k).T - probe(k, { [b]: true }).T > 5);

  // ---- 2. Rods ----
  // k: conductivity (W/m·K), rho: density (kg/m³), c: specific heat (J/kg·K)
  const MATS = {
    copper: { name: 'Copper', k: 385, rho: 8960, c: 385 },
    aluminium: { name: 'Aluminium', k: 205, rho: 2700, c: 900 },
    brass: { name: 'Brass', k: 109, rho: 8500, c: 380 },
    steel: { name: 'Steel', k: 50.2, rho: 7870, c: 490 },
    glass: { name: 'Glass', k: 0.8, rho: 2500, c: 840 },
    wood: { name: 'Wood', k: 0.12, rho: 500, c: 1700 },
  };
  const HOT = 100, WAX = 45, PINS = [0.05, 0.1, 0.15, 0.2], ROD = 0.22, CELLS = 44;
  // One rod: heat moves along it, and some leaks from its sides into the air.
  // o: { hot: temperature of the hot end, warm: seconds it takes to heat up, length: metres, pins: where the wax is }
  function rod(key, o) {
    const { hot, warm, length, pins } = { hot: HOT, warm: 0, length: ROD, pins: PINS, ...o }, m = MATS[key], dx = length / CELLS, a = m.k / (m.rho * m.c), leak = 10 * (4 / 0.006) / (m.rho * m.c), T = new Array(CELLS + 1).fill(ROOM), r = { key, T, t: 0, drops: pins.map(() => null) };
    if (!warm) T[0] = hot;
    r.at = x => { const p = Math.max(0, Math.min(CELLS, x / dx)), i = Math.min(CELLS - 1, Math.floor(p)); return T[i] + (T[i + 1] - T[i]) * (p - i); };
    r.step = secs => {
      const n = Math.max(1, Math.ceil(secs / (0.8 / (2 * a / (dx * dx) + leak)))), h = secs / n;
      for (let s = 0; s < n; s++) {
        if (warm) T[0] += (hot - T[0]) * h / warm;
        let left = T[0];
        for (let i = 1; i <= CELLS; i++) { const now = T[i], right = i < CELLS ? T[i + 1] : now; T[i] = now + h * (a * (left - 2 * now + right) / (dx * dx) - leak * (now - ROOM)); left = now; }
        r.t += h; pins.forEach((x, i) => { if (r.drops[i] === null && r.at(x) >= WAX) r.drops[i] = r.t; });
      }
    };
    return r;
  }
  // The conducting cross: four arms with a flame under the middle, and one nail stuck on with wax near the end of each arm.
  const CROSS = ['copper', 'aluminium', 'brass', 'steel'], ARM = { hot: 250, warm: 60, length: 0.13, pins: [0.12] };
  const cross = () => Object.fromEntries(CROSS.map(k => [k, rod(k, ARM)]));
  // Touching a bench: the skin settles at a temperature set by how easily each side gives and takes heat.
  const SKIN = { T: 33, e: 1300 };
  const ease = key => { const m = MATS[key]; return Math.sqrt(m.k * m.rho * m.c); };
  const touch = (key, T) => (SKIN.e * SKIN.T + ease(key) * T) / (SKIN.e + ease(key));

  // ---- 4. Shine and soak: 250 mL of water in a can ----
  // sun: share of sunlight soaked up. gives: how well it gives off heat (1 is the best possible).
  const CANS = { shiny: { name: 'Shiny metal', sun: 0.1, gives: 0.06 }, black: { name: 'Dull black', sun: 0.95, gives: 0.95 }, white: { name: 'White paint', sun: 0.2, gives: 0.9 } };
  const CAN = { heat: 1100, area: 0.03, faces: 0.0085, sunlight: 900, air: 5 };
  const glow = (gives, area, T, around) => gives * SIGMA * area * ((T + 273) ** 4 - (around + 273) ** 4);
  function can(key, start, sunny, mins) { // a reading each minute
    const c = CANS[key], out = [start]; let T = start;
    for (let i = 1; i <= mins; i++) { for (let s = 0; s < 6; s++) T += 10 / CAN.heat * ((sunny ? c.sun * CAN.sunlight * CAN.faces : 0) - CAN.air * CAN.area * (T - ROOM) - glow(c.gives, CAN.area, T, ROOM)); out.push(T); }
    return out;
  }
  // A dull metal ball (0.5 kg of steel) hanging in a jar.
  function ball(start, air, mins) {
    const out = [start], area = 0.0079, heat = 0.5 * 490; let T = start;
    for (let i = 1; i <= mins; i++) { for (let s = 0; s < 12; s++) T -= 5 / heat * ((air ? 8 * area * (T - ROOM) : 0) + glow(0.8, area, T, ROOM)); out.push(T); }
    return out;
  }

  // ---- 6. Containers ----
  // Each part's cost, and how easily heat gets through 1 m² of it (W/m²·K).
  const AIR = 8, SHINE = 5.5; // outside a container in a light breeze: moving air, and radiation from a dull surface
  const WALLS = { plastic: { name: 'Plastic', cost: 1, neck: 0.004 }, steel: { name: 'Steel', cost: 4, neck: 0.008 } }; // neck: heat along the wall where the inner and outer walls join (W/K)
  const GAPS = { none: { name: 'No gap', cost: 0 }, air: { name: 'Air gap', cost: 1, conduction: 0, convection: 3 }, wool: { name: 'Packed wool', cost: 3, conduction: 4, convection: 0 }, foam: { name: 'Foam', cost: 4, conduction: 3.3, convection: 0 }, vacuum: { name: 'Vacuum (no air)', cost: 8, conduction: 0, convection: 0 } };
  const LIDS = { none: { name: 'No lid', cost: 0 }, plastic: { name: 'Thin plastic', cost: 1, U: 7 }, foam: { name: 'Thick foam', cost: 2, U: 1.5 } };
  const FOIL = 2;
  const SIZE = { side: 0.03, top: 0.005 };
  const cost = d => WALLS[d.wall].cost + GAPS[d.gap].cost + LIDS[d.lid].cost + (d.foil ? FOIL : 0);
  const problem = d => (d.gap === 'vacuum' && d.wall === 'plastic' ? 'Air presses hard on a container with nothing inside its walls, and plastic would be crushed. A vacuum needs steel walls.' : '');
  const series = (a, b) => (a + b > 0 ? a * b / (a + b) : 0);
  // Heat flow for each degree of difference (W/K), split into the three ways at the main barrier.
  function leaks(d, hot) {
    const g = GAPS[d.gap], out = { conduction: 0, convection: 0, radiation: 0 };
    if (d.gap === 'none') { out.convection = AIR * SIZE.side; out.radiation = SHINE * (d.foil ? 0.08 : 1) * SIZE.side; } // the outside of the wall is the only barrier
    else {
      const radiation = d.gap === 'air' || d.gap === 'vacuum' ? 5 * (d.foil ? 0.05 : 0.85) : 0, inner = g.conduction + g.convection + radiation, U = series(inner, AIR + SHINE); // foil that touches wool or foam does nothing
      if (inner) { out.conduction += U * SIZE.side * g.conduction / inner; out.convection += U * SIZE.side * g.convection / inner; out.radiation += U * SIZE.side * radiation / inner; }
      out.conduction += WALLS[d.wall].neck;
    }
    if (d.lid === 'none') out.convection += hot ? 0.2 : 0.06; // warm air and steam rise out, but cold air stays in the bottom
    else out.conduction += LIDS[d.lid].U * SIZE.top;
    out.total = out.conduction + out.convection + out.radiation; return out;
  }
  const JOBS = { soup: { start: 80, outside: 22, heat: 300 * 4.18 }, ice: { start: -10, outside: 32, grams: 240 } };
  // Runs a container for some hours. soup: its temperature. ice: its temperature and the share that has melted. kJ: heat that got through, by each way.
  function run(d, job, hours) {
    const J = JOBS[job], L = leaks(d, job === 'soup'), out = [], kJ = { conduction: 0, convection: 0, radiation: 0 }, steps = Math.round(hours * 60); let T = J.start, melted = 0;
    out.push({ T, melted });
    for (let i = 0; i < steps; i++) {
      const Q = L.total * Math.abs(T - J.outside) * 60; Object.keys(kJ).forEach(k => { kJ[k] += Q * L[k] / L.total / 1000; });
      if (job === 'soup') T -= Q / J.heat;
      else if (T < 0) T = Math.min(0, T + Q / (J.grams * 2.1));
      else if (melted < 1) melted = Math.min(1, melted + Q / (J.grams * 334));
      else T += Q / (J.grams * 4.18);
      out.push({ T, melted });
    }
    return { points: out, T, melted, kJ };
  }
  // The three cups from the Stage 4 workbook: 100 mL at 60 °C, each with a lid.
  const CUPS = { wool: { name: 'Wool', side: series(AIR + SHINE, 8) }, foil: { name: 'Foil', side: AIR + SHINE * 0.08 }, nothing: { name: 'Nothing', side: AIR + SHINE } };
  function cup(key, mins) { const UA = CUPS[key].side * 0.018 + 0.04, out = [60]; let T = 60; for (let i = 0; i < mins; i++) { T -= UA * (T - 20) * 60 / 450; out.push(T); } return out; }

  // Missions. ok(result) decides if the container passed.
  const MISSIONS = [
    { job: 'soup', hours: 3, budget: 8, goal: 45 },
    { job: 'ice', hours: 3, budget: 8, goal: 0.5 },
    { job: 'soup', hours: 8, budget: 18, goal: 55 },
  ];
  const passed = (m, r) => (m.job === 'soup' ? r.T >= m.goal : r.melted <= m.goal);
  const all = () => { const out = []; Object.keys(WALLS).forEach(wall => Object.keys(GAPS).forEach(gap => [false, true].forEach(foil => Object.keys(LIDS).forEach(lid => { const d = { wall, gap, foil, lid }; if (!problem(d)) out.push(d); })))); return out; };

  const api = { ROOM, RISE, BLOCKS, probe, drops, MATS, HOT, WAX, PINS, ROD, rod, CROSS, ARM, cross, SKIN, touch, CANS, can, ball, WALLS, GAPS, LIDS, FOIL, cost, problem, leaks, JOBS, run, CUPS, cup, MISSIONS, passed, all };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HeatModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
