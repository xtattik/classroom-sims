// Earthquake Lab model: wave properties, shaking strength, a shaking-building model,
// speeds in materials, finding an epicentre, and rays through the Earth.
(function (root) {
  'use strict';

  // ---- 1. The four wave types -----------------------------------------------------------
  // Speeds are typical values in rock near the surface (km/s).
  const WAVES = {
    P: { name: 'P wave', long: 'Primary (push-pull)', v: 6.0, colour: '#6cc4ff', family: 'Body wave',
      motion: 'The ground is squashed and stretched along the direction the wave travels.',
      travels: 'Solids, liquids and gases', damage: 'Usually light: a sharp bump and rattling windows.' },
    S: { name: 'S wave', long: 'Secondary (shear)', v: 3.5, colour: '#ffd166', family: 'Body wave',
      motion: 'The ground is shaken at right angles to the direction the wave travels (up and down, or side to side).',
      travels: 'Solids only: not liquids (like water) or gases (like air)', damage: 'Strong: shakes buildings sideways and up and down.' },
    L: { name: 'Love wave', long: 'Surface wave, side to side', v: 3.2, colour: '#ff8c69', family: 'Surface wave',
      motion: 'The surface snakes from side to side, across the direction of travel. The movement fades with depth.',
      travels: 'Only along the surface', damage: 'Very damaging: it drags foundations sideways.' },
    R: { name: 'Rayleigh wave', long: 'Surface wave, rolling', v: 2.9, colour: '#c59bff', family: 'Surface wave',
      motion: 'The surface rolls: each bit of ground moves in an oval, up and down and back and forth. The movement fades with depth.',
      travels: 'Only along the surface', damage: 'Very damaging: large, slow rolling that lasts a long time.' },
  };
  const ORDER = ['P', 'S', 'L', 'R'];

  // Displacement (arbitrary units) of a bit of ground at distance x, depth z (both 0..1 across the block),
  // for a wave travelling towards +x. dx = along travel, dy = sideways, dz = up.
  function groundMotion(type, x, z, t, speedScale) {
    const c = WAVES[type].v * (speedScale || 0.06); // block widths per second
    const front = c * t;
    if (x > front) return { dx: 0, dy: 0, dz: 0 };
    const ramp = Math.min(1, (front - x) / 0.18);
    const phase = 2 * Math.PI * (x - front) / 0.42;
    const fade = Math.exp(-z * 3.2);
    if (type === 'P') return { dx: 0.030 * ramp * Math.sin(phase), dy: 0, dz: 0 };
    if (type === 'S') return { dx: 0, dy: 0, dz: 0.060 * ramp * Math.sin(phase) };
    if (type === 'L') return { dx: 0, dy: 0.085 * ramp * fade * Math.sin(phase), dz: 0 };
    return { dx: 0.050 * ramp * fade * Math.sin(phase), dy: 0, dz: 0.075 * ramp * fade * Math.cos(phase) };
  }

  const arrival = (km, type) => km / WAVES[type].v; // seconds

  // ---- shaking strength (a rough teaching estimate, not a hazard calculation) ------------
  const GROUND = {
    rock: { name: 'Solid rock', extra: 0 },
    soil: { name: 'Firm soil', extra: 0.5 },
    soft: { name: 'Soft, wet sand or fill', extra: 1.3 },
  };
  function intensity(mag, km, depth, ground) {
    const r = Math.max(5, Math.hypot(km, depth));
    const i = 1.5 * mag - 3.5 * Math.log10(r) + 3 + GROUND[ground].extra;
    return Math.max(1, Math.min(12, i));
  }
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const FELT = [
    [1, 'Not felt. Only instruments record it.'],
    [2, 'Felt by a few people indoors. Hanging objects swing.'],
    [4, 'Felt indoors by many. Windows and dishes rattle.'],
    [5, 'Felt by nearly everyone. Some things fall off shelves.'],
    [6, 'Furniture moves, plaster cracks, weak chimneys fall.'],
    [7, 'Weak brick and mud buildings are badly damaged.'],
    [8, 'Many ordinary buildings partly collapse. Well-designed ones are damaged.'],
    [9, 'Heavy damage. Buildings shift off their foundations.'],
    [10, 'Most masonry buildings are destroyed. Landslides.'],
  ];
  function describe(i) {
    const n = Math.round(i);
    let text = FELT[0][1];
    FELT.forEach(([min, t]) => { if (n >= min) text = t; });
    return { roman: ROMAN[n - 1], text };
  }
  const liquefies = (i, ground) => ground === 'soft' && i >= 7;

  // ---- 2. buildings on a shake table ----------------------------------------------------
  // Each building is a stack of masses joined by springs and dampers (a "shear building").
  // Ground acceleration (m/s^2) is a fixed mix of waves so every test is a fair test.
  const QUAKES = {
    jolt: { name: 'Nearby quake: fast, sharp jolts', pga: 4.4, length: 16, parts: [[2.3, 0.9, 0.3], [2.9, 1, 1.9], [3.5, 0.9, 4.0], [4.3, 0.8, 2.6], [5.4, 0.6, 0.9]] },
    roll: { name: 'Distant big quake: slow rolling', pga: 0.8, length: 40, parts: [[0.40, 1, 0.2], [0.33, 0.55, 2.2], [0.52, 0.35, 4.4], [1.3, 0.25, 1.1]] },
    big: { name: 'Major quake: fast and slow together', pga: 4.2, length: 30, parts: [[0.41, 0.45, 0.2], [1.6, 0.6, 2.4], [3.6, 1, 5.1], [5.2, 0.5, 1.2]] },
  };
  function quakeShape(q, t) {
    const rise = Math.min(1, t / (q.length * 0.15));
    const fall = t > q.length * 0.65 ? Math.max(0, (q.length - t) / (q.length * 0.35)) : 1;
    let s = 0;
    q.parts.forEach(([f, a, p]) => { s += a * Math.sin(2 * Math.PI * f * t + p); });
    return rise * fall * s;
  }
  function quakeScale(q) {
    let peak = 0;
    for (let t = 0; t < q.length; t += 0.005) peak = Math.max(peak, Math.abs(quakeShape(q, t)));
    return q.pga / peak;
  }

  const HOUSE_OPTIONS = {
    ropes: { name: 'Ropes or mesh tied through the brick walls', cost: 2, how: 'Holds cracked bricks together, so walls can bend and crack without falling apart.' },
    band: { name: 'Timber or bamboo band around the top of the walls', cost: 2, how: 'Ties the four walls together so they move as one box.' },
    light: { name: 'Light sheet roof instead of heavy tiles and mud', cost: 2, how: 'Less mass up high means less force when the ground jerks.' },
    tyres: { name: 'Pads of old tyres under the house', cost: 3, how: 'A simple base isolator: the ground moves but much less of the jolt reaches the house.' },
    stones: { name: 'Heavy stones on the roof to hold it down', cost: 1, how: 'Adds mass up high.' },
  };
  const TOWER_OPTIONS = {
    brace: { name: 'Steel cross-braces', cost: 3, how: 'Diagonal steel stiffens each floor, so it leans less and the tower sways faster.' },
    dampers: { name: 'Shock absorbers (dampers) between floors', cost: 3, how: 'Like car shock absorbers, they turn movement into heat.' },
    tmd: { name: 'Tuned mass damper near the top', cost: 3, how: 'A huge hanging weight that swings against the sway.' },
    isolate: { name: 'Base isolators (rubber and lead bearings)', cost: 4, how: 'The whole tower sits on soft bearings that let the ground move underneath it.' },
  };
  const BUDGET = { house: 6, tower: 7 };
  const cost = (kind, picks) => picks.reduce((s, k) => s + (kind === 'house' ? HOUSE_OPTIONS : TOWER_OPTIONS)[k].cost, 0);

  function design(kind, picks) {
    const has = k => picks.includes(k);
    if (kind === 'house') {
      const storeys = 2, height = 3;
      const nodes = [];
      for (let i = 0; i < storeys; i++) {
        const top = i === storeys - 1;
        let m = top ? (has('light') ? 4000 : 11000) : 9000;
        if (top && has('stones')) m += 5000;
        let k = 9.0e6, crack = 0.0022, fail = 0.0075, damp = 0.06, keep = 0.3;
        if (has('band')) { k *= 1.25; crack *= 1.25; fail *= 1.35; }
        if (has('ropes')) { crack *= 1.1; fail *= 2.4; damp = 0.11; keep = 0.6; }
        nodes.push({ m, k, c: null, damp, crack, fail, keep, height });
      }
      if (has('tyres')) nodes.unshift({ m: 6000, k: 1.6e6, damp: 0.18, crack: 1, fail: 2, keep: 1, height: 0.5, isolator: true });
      return { kind, nodes, tmd: null };
    }
    const nodes = [];
    for (let i = 0; i < 10; i++) {
      let k = 283 * 1000, damp = 0.02, crack = 0.004, fail = 0.016;
      if (has('brace')) { k *= 1.6; crack *= 1.15; fail *= 1.3; }
      if (has('dampers')) damp += 0.10;
      nodes.push({ m: 1000, k, damp, crack, fail, keep: 0.5, height: 12 });
    }
    if (has('isolate')) nodes.unshift({ m: 1000, k: 4.5e4, damp: 0.18, crack: 1, fail: 2, keep: 1, height: 1, isolator: true });
    return { kind, nodes, tmd: has('tmd') ? { m: 350, period: 2.45, damp: 0.14 } : null };
  }

  // Run a whole quake. Returns sampled floor positions (relative to the ground) and the damage.
  function shake(building, quakeKey) {
    const q = QUAKES[quakeKey], scale = quakeScale(q), dt = 0.002;
    const nodes = building.nodes.map(n => ({ ...n }));
    const n = nodes.length;
    // damping coefficients from a damping ratio at the building's own swaying rate
    const total = nodes.reduce((s, x) => s + x.m, 0);
    const flex = nodes.reduce((s, x) => s + 1 / x.k, 0);
    const w1 = Math.sqrt(1 / (flex * total)) * 1.4;
    nodes.forEach(x => { x.c = x.isolator ? 2 * x.damp * Math.sqrt(x.k * total) : 2 * x.damp * x.k / w1; x.k0 = x.k; x.peak = 0; x.state = 0; });
    const u = new Array(n).fill(0), v = new Array(n).fill(0);
    const tmd = building.tmd ? { ...building.tmd, u: 0, v: 0 } : null;
    if (tmd) { const w = 2 * Math.PI / tmd.period; tmd.k = tmd.m * w * w; tmd.c = 2 * tmd.damp * tmd.m * w; }
    const frames = [], f = new Array(n + 1).fill(0);
    let collapsed = -1, collapseTime = null, roofPeak = 0;
    const steps = Math.round(q.length / dt);
    for (let s = 0; s <= steps; s++) {
      const t = s * dt, ag = scale * quakeShape(q, t);
      if (collapsed < 0) {
        for (let i = 0; i < n; i++) f[i] = nodes[i].k * (u[i] - (i ? u[i - 1] : 0)) + nodes[i].c * (v[i] - (i ? v[i - 1] : 0));
        let ftmd = 0;
        if (tmd) ftmd = tmd.k * (tmd.u - u[n - 1]) + tmd.c * (tmd.v - v[n - 1]);
        for (let i = 0; i < n; i++) {
          const load = -f[i] + (i < n - 1 ? f[i + 1] : ftmd);
          v[i] += dt * (load / nodes[i].m - ag);
        }
        if (tmd) { tmd.v += dt * (-ftmd / tmd.m - ag); tmd.u += dt * tmd.v; }
        for (let i = 0; i < n; i++) u[i] += dt * v[i];
        for (let i = 0; i < n; i++) {
          const x = nodes[i], drift = Math.abs(u[i] - (i ? u[i - 1] : 0)) / x.height;
          if (x.isolator) { x.peak = Math.max(x.peak, drift * x.height); continue; }
          x.peak = Math.max(x.peak, drift);
          if (drift > x.crack && x.state < 1) x.state = 1;
          if (drift > (x.crack + x.fail) / 2 && x.state < 2) x.state = 2;
          // cracked walls get softer
          const wear = Math.max(0, Math.min(1, (x.peak - x.crack) / (x.fail - x.crack)));
          x.k = x.k0 * (1 - (1 - x.keep) * wear);
          if (drift > x.fail) { x.state = 3; collapsed = i; collapseTime = t; }
        }
        roofPeak = Math.max(roofPeak, Math.abs(u[n - 1]));
      }
      if (s % 20 === 0) frames.push({ t, ag, ground: ag, u: u.slice(), tmd: tmd ? tmd.u : 0, state: nodes.map(x => x.state), collapsed });
    }
    const floors = nodes.filter(x => !x.isolator);
    const worst = Math.max(...floors.map(x => x.state));
    const crackedFloors = floors.filter(x => x.state > 0).length;
    // score 0 (untouched) to 100 (collapsed)
    let score = 100;
    if (collapsed < 0) score = Math.min(95, Math.round(floors.reduce((s, x) => s + Math.min(1, x.peak / x.fail), 0) / floors.length * 100));
    return { frames, dt: 20 * dt, worst, crackedFloors, floors: floors.length, collapsed, collapseTime, roofPeak, score,
      isolated: nodes[0].isolator === true, verdict: VERDICTS[worst] };
  }
  const VERDICTS = ['No damage', 'Cracked, still standing', 'Badly damaged', 'Collapsed'];

  // ---- 3a. speeds in different materials -------------------------------------------------
  // density in g/cm^3, speeds in km/s (typical laboratory values). vs = 0: no S waves in a fluid.
  const MATERIALS = {
    air: { name: 'Air', state: 'gas', density: 0.0012, vp: 0.34, vs: 0, colour: '#9fc7e8' },
    water: { name: 'Water', state: 'liquid', density: 1.0, vp: 1.48, vs: 0, colour: '#2f86c9' },
    oil: { name: 'Oil', state: 'liquid', density: 0.91, vp: 1.43, vs: 0, colour: '#d7b23c' },
    sand: { name: 'Dry sand', state: 'loose solid', density: 1.6, vp: 0.6, vs: 0.3, colour: '#d9bd82' },
    lead: { name: 'Lead', state: 'solid', density: 11.3, vp: 2.16, vs: 0.70, colour: '#77828e' },
    sandstone: { name: 'Sandstone', state: 'solid', density: 2.3, vp: 3.5, vs: 2.0, colour: '#c98d55' },
    granite: { name: 'Granite', state: 'solid', density: 2.7, vp: 5.5, vs: 3.2, colour: '#b7a3a0' },
    basalt: { name: 'Basalt', state: 'solid', density: 2.9, vp: 6.0, vs: 3.4, colour: '#4d5560' },
    steel: { name: 'Steel', state: 'solid', density: 7.8, vp: 5.9, vs: 3.2, colour: '#a9b8c6' },
    aluminium: { name: 'Aluminium', state: 'solid', density: 2.7, vp: 6.4, vs: 3.1, colour: '#cfd8df' },
  };
  const BAR_M = 30; // metres between the two sensors
  const travelMs = (key, wave) => {
    const v = MATERIALS[key][wave === 'S' ? 'vs' : 'vp'];
    return v ? BAR_M / v : null; // metres / (km/s) = milliseconds
  };

  // ---- 3b. finding the epicentre ----------------------------------------------------------
  const LOCAL = { vp: 6.0, vs: 3.5 };
  const KM_PER_SECOND_OF_LAG = 1 / (1 / LOCAL.vs - 1 / LOCAL.vp); // 8.4
  const distanceFromLag = lag => lag * KM_PER_SECOND_OF_LAG;
  const MAP = { w: 400, h: 300 };
  const STATIONS = [
    { name: 'Station A', x: 70, y: 60, colour: '#6cc4ff' },
    { name: 'Station B', x: 335, y: 85, colour: '#ffd166' },
    { name: 'Station C', x: 190, y: 255, colour: '#ff8c69' },
  ];
  function newEpicentre(rand) {
    rand = rand || Math.random;
    for (let tries = 0; tries < 200; tries++) {
      const e = { x: Math.round(60 + rand() * 280), y: Math.round(50 + rand() * 200) };
      if (STATIONS.every(s => Math.hypot(s.x - e.x, s.y - e.y) > 55)) return e;
    }
    return { x: 200, y: 140 };
  }
  const stationDistance = (s, e) => Math.hypot(s.x - e.x, s.y - e.y);

  // ---- 3c. through the Earth --------------------------------------------------------------
  const R_EARTH = 6371, R_OUTER = 3480, R_INNER = 1221;
  // Each layer: [inner radius, outer radius, speed at inner, speed at outer] (km, km/s)
  const realP = [[0, R_INNER, 11.26, 11.03], [R_INNER, R_OUTER, 10.36, 8.06], [R_OUTER, 3630, 13.68, 13.68], [3630, 4600, 13.68, 12.50], [4600, 5701, 12.50, 10.75], [5701, 5961, 10.27, 9.13], [5961, 6346, 8.9, 8.0], [6346, R_EARTH, 6.2, 6.2]];
  const realS = [[0, R_INNER, 3.67, 3.50], [R_INNER, R_OUTER, 0, 0], [R_OUTER, 3630, 7.27, 7.27], [3630, 4600, 7.27, 6.62], [4600, 5701, 6.62, 5.95], [5701, 5961, 5.57, 4.93], [5961, 6346, 4.8, 4.4], [6346, R_EARTH, 3.6, 3.6]];
  const EARTHS = {
    uniform: { name: 'The same solid rock all the way through', short: 'Uniform',
      P: [[0, R_EARTH, 10.5, 10.5]], S: [[0, R_EARTH, 5.8, 5.8]], layers: [[R_EARTH, '#8a6a52']] },
    gradual: { name: 'Solid all the way, gradually faster with depth', short: 'Gradual',
      P: [[0, R_OUTER, 14.6, 13.72], ...realP.slice(2)], S: [[0, R_OUTER, 7.8, 7.26], ...realS.slice(2)], layers: [[R_EARTH, '#8a6a52'], [3480, '#a9795a']] },
    liquid: { name: 'Solid mantle around a completely liquid core', short: 'Liquid core',
      P: [[0, R_OUTER, 11.0, 8.06], ...realP.slice(2)], S: [[0, R_OUTER, 0, 0], ...realS.slice(2)], layers: [[R_EARTH, '#8a6a52'], [R_OUTER, '#e8892b']] },
    inner: { name: 'Solid mantle, liquid outer core, solid inner core', short: 'Liquid outer + solid inner',
      P: realP, S: realS, layers: [[R_EARTH, '#8a6a52'], [R_OUTER, '#e8892b'], [R_INNER, '#f6d36b']] },
  };

  function shells(layers) {
    const out = [];
    [...layers].sort((a, b) => b[1] - a[1]).forEach(([r0, r1, v0, v1]) => {
      const n = Math.max(1, Math.ceil((r1 - r0) / 20));
      for (let i = 0; i < n; i++) {
        const top = r1 - (r1 - r0) * i / n, bottom = r1 - (r1 - r0) * (i + 1) / n;
        const mid = (top + bottom) / 2;
        out.push({ top, bottom, v: v0 + (v1 - v0) * (mid - r0) / (r1 - r0) });
      }
    });
    return out;
  }

  // Trace one ray from a surface source. angle = take-off angle from straight down (radians).
  // Inside each thin shell the ray is straight; Snell's law (p = r sin i / v) bends it between shells.
  function traceRay(sh, angle, withPath) {
    const p = R_EARTH * Math.sin(angle) / sh[0].v;
    let theta = 0, time = 0, deepest = R_EARTH;
    const down = withPath ? [[R_EARTH, 0]] : null;
    for (const s of sh) {
      if (s.v === 0) return null;                  // S wave meets a liquid: it does not get through
      const b = p * s.v;
      if (b >= s.top) { deepest = s.top; break; }  // reflects off the faster layer
      const turns = b >= s.bottom;
      const low = turns ? b : s.bottom;
      theta += Math.acos(b / s.top) - (turns ? 0 : Math.acos(b / low));
      time += (Math.sqrt(s.top * s.top - b * b) - Math.sqrt(Math.max(0, low * low - b * b))) / s.v;
      deepest = low;
      if (down) down.push([low, theta]);
      if (turns || s.bottom === 0) break;
    }
    const delta = 2 * theta * 180 / Math.PI;
    let path = null;
    if (down) {
      path = down.slice();
      for (let i = down.length - 2; i >= 0; i--) path.push([down[i][0], 2 * theta - down[i][1]]);
    }
    return { delta, time: 2 * time, deepest, path,
      region: deepest > R_OUTER + 1 ? 'mantle' : deepest > R_INNER + 1 ? 'outer' : 'inner' };
  }

  const cache = {};
  function rayTable(earth, wave) {
    const key = earth + wave;
    if (cache[key]) return cache[key];
    const sh = shells(EARTHS[earth][wave]);
    const rays = [];
    for (let i = 1; i < 3000; i++) {
      const angle = (i / 3000) * (Math.PI / 2) * 0.999;
      const r = traceRay(sh, angle);
      if (r) { r.angle = angle; rays.push(r); }
    }
    return (cache[key] = { sh, rays });
  }

  // First arrival of a P or S wave at an angular distance (degrees) from the quake, or null (shadow).
  // faint = it only got there through the inner core, so it is weak.
  function arrivalAt(earth, wave, degrees) {
    const { rays } = rayTable(earth, wave);
    degrees = Math.min(degrees, 179.6);
    if (degrees <= 0) return { time: 0, angle: 0, faint: false, region: 'mantle' };
    let best = null;
    for (let i = 0; i + 1 < rays.length; i++) {
      const a = rays[i], b = rays[i + 1];
      if (a.region !== b.region || Math.abs(a.delta - b.delta) > 6) continue;
      if ((degrees - a.delta) * (degrees - b.delta) > 0) continue;
      const f = a.delta === b.delta ? 0 : (degrees - a.delta) / (b.delta - a.delta);
      const time = a.time + f * (b.time - a.time);
      if (!best || time < best.time) best = { time, angle: a.angle + f * (b.angle - a.angle), region: a.region };
    }
    if (best) best.faint = best.region === 'inner' && degrees > 100 && degrees < 143;
    return best;
  }
  const rayPath = (earth, wave, angle) => traceRay(rayTable(earth, wave).sh, angle, true);

  const DETECTORS = [15, 30, 45, 60, 75, 90, 98, 115, 125, 135, 150, 165, 180];
  const observe = earth => DETECTORS.map(d => ({ deg: d, P: arrivalAt(earth, 'P', d), S: arrivalAt(earth, 'S', d) }));
  // How many of the detector readings a model gets wrong compared with the "real" data.
  function mismatches(earth) {
    const real = observe('inner'), mine = observe(earth), out = [];
    real.forEach((r, i) => ['P', 'S'].forEach(w => {
      const a = r[w], b = mine[i][w];
      if (!a !== !b) out.push({ deg: r.deg, wave: w, why: a ? 'missing' : 'extra' });
      else if (a && Math.abs(a.time - b.time) > 40) out.push({ deg: r.deg, wave: w, why: 'time' });
    }));
    return out;
  }

  const api = { WAVES, ORDER, groundMotion, arrival, GROUND, intensity, describe, liquefies,
    QUAKES, quakeShape, quakeScale, HOUSE_OPTIONS, TOWER_OPTIONS, BUDGET, cost, design, shake, VERDICTS,
    MATERIALS, BAR_M, travelMs, LOCAL, KM_PER_SECOND_OF_LAG, distanceFromLag, MAP, STATIONS, newEpicentre, stationDistance,
    R_EARTH, R_OUTER, R_INNER, EARTHS, traceRay, shells, arrivalAt, rayPath, DETECTORS, observe, mismatches };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QuakeModel = api;
})(typeof window !== 'undefined' ? window : this);
