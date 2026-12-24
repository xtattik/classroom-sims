// Erosion Table Lab. The model: a tray of soil with a hill, a flat plain and a lake, rained on by a storm. No drawing here.
//
// The surface is a grid of heights. Rain that runs off the hill is followed one drop at a time. Fast water picks soil up,
// and slow water drops it, biggest grains first. Nothing says where a gully, a fan or a delta will form: they come from
// the drops. Soil is never made or lost, so (soil gone from the hill) = (landed on the plain) + (landed in the lake) + (still in the water).
//
// Sources for the numbers used:
//   Runoff: the standard "curve number" equation, fitted to a real 54 mm storm at Mt Mort near Ipswich, Queensland:
//     87% cover: 1.5 mm ran off, 0.03 t/ha of soil lost. 69% cover: 14 mm, 0.3 t/ha. 6% cover: 38 mm, 22 t/ha.
//     https://www.qld.gov.au/environment/land/management/soil/erosion/management
//   About 70% cover protects a gentle slope from water erosion:
//     https://www.nsw.gov.au/regional-and-primary-industries/agriculture/soil/groundcover
// The speeds at which grains are dropped are in the right order (pebbles, sand, mud), but they are not measurements.
(function (root) {
  'use strict';
  const NX = 120, NY = 48, HILL = 70, SHORE = 82, LEVEL = 9.5, TICKS = 240, POND = [HILL + 2, HILL + 11, 11.6]; // one cell is 1 cm
  const GRAINS = [
    { key: 'pebble', name: 'Pebbles', share: 0.2, stop: 0.62, settle: 0.45 },
    { key: 'sand', name: 'Sand', share: 0.45, stop: 0.27, settle: 0.24 },
    { key: 'mud', name: 'Mud', share: 0.35, stop: 0.05, settle: 0.03 },
  ];
  const GRAMS = 1.5; // one cubic centimetre of soil
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const random = seed => { let s = seed % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

  // How much of the rain runs off (mm). hours: a longer, gentler storm gives the water more time to soak in.
  function runoff(rain, cover, hours) {
    const soak = (15 + 57 * Math.pow(cover / 0.69, 4.8)) * Math.pow(hours || 1, 0.5);
    return rain <= 0.2 * soak ? 0 : Math.pow(rain - 0.2 * soak, 2) / (rain + 0.8 * soak);
  }

  // Plants grow in clumps. Ranking the noise means that exactly the right share of the hill is covered.
  const clumps = (() => {
    const r = random(77), pts = Array.from({ length: 150 }, () => [r() * HILL, r() * NY, r()]), v = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < HILL; i++) {
      let near = 1e9, val = 0; pts.forEach(p => { const d = (p[0] - i) ** 2 + (p[1] - j) ** 2; if (d < near) { near = d; val = p[2]; } }); v.push([val + Math.sqrt(near) * 0.02, j * NX + i]);
    }
    return v.sort((a, b) => a[0] - b[0]).map(x => x[1]);
  })();
  // Every pattern except "even" and "none" covers half of the hill.
  const PATTERNS = {
    none: { name: 'No plants', has: () => false },
    even: { name: 'Spread out', has: null },
    top: { name: 'Top half', has: i => i < HILL / 2 },
    bottom: { name: 'Bottom half', has: i => i >= HILL / 2 },
    across: { name: 'Strips across the hill', has: i => Math.floor(i / 7) % 2 === 1 },
    down: { name: 'Strips down the hill', has: (i, j) => Math.floor(j / 8) % 2 === 1 },
    all: { name: 'The whole hill', has: () => true },
  };

  // setup: { slope: degrees, rain: mm, cover: 0 to 1, hours, pattern, banks: 0 to 3, pond: true, seed }
  function create(setup) {
    const p = Object.assign({ slope: 15, rain: 54, cover: 0, hours: 1, pattern: 'even', banks: 0, pond: false, seed: 5 }, setup), n = NX * NY;
    const h = new Float32Array(n), plant = new Uint8Array(n), rise = Math.tan(p.slope * Math.PI / 180), rough = random(31);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const plain = 12 - Math.max(0, i - HILL) * 0.05, bed = 11.4 - (i - SHORE) * 0.45;
      h[j * NX + i] = (i < HILL ? 12 + (HILL - i) * rise : i < SHORE ? plain : Math.max(3.5, bed)) + rough() * 0.12;
    }
    const banks = [];
    for (let b = 0; b < p.banks; b++) {
      const x = Math.round(HILL * (b + 1) / (p.banks + 0.35)) - 3; banks.push(x);
      for (let j = 0; j < NY; j++) [0.55, 1, 0.55].forEach((k, d) => { h[j * NX + x + d] += k * (1.6 + 4 * rise); });
    }
    if (p.pond) for (let j = 0; j < NY; j++) for (let i = POND[0]; i < POND[1]; i++) h[j * NX + i] -= 3.4 * Math.min(1, (i - POND[0] + 1) / 2, (POND[1] - i) / 2);
    let planted = 0; const pat = PATTERNS[p.pattern];
    if (p.pattern === 'even') { planted = Math.round(p.cover * clumps.length); for (let k = 0; k < planted; k++) plant[clumps[k]] = 1; } else for (let j = 0; j < NY; j++) for (let i = 0; i < HILL; i++) if (pat.has(i, j)) { plant[j * NX + i] = 1; planted++; }
    const cover = planted / (HILL * NY), off = runoff(p.rain, cover, p.hours), drops = Math.round(off * 55);
    // Roots and leaves also protect the soil just beside a plant, so each cell gets a guard value from the cells around it.
    const guard = new Float32Array(n).fill(1);
    for (let j = 0; j < NY; j++) for (let i = 0; i < HILL; i++) { let sum = 0, m = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (i + a >= 0 && i + a < HILL && j + b >= 0 && j + b < NY) { sum += plant[(j + b) * NX + i + a]; m++; } guard[j * NX + i] = Math.exp(-5 * sum / m) * (plant[j * NX + i] ? 0.1 : 1); }
    return { p, guard, h, start: Float32Array.from(h), dep: GRAINS.map(() => new Float32Array(n)), plant, banks, cover, runoff: off, drops, sent: 0, tick: 0, flow: new Float32Array(n), left: [0, 0, 0], paths: [], rnd: random(p.seed), over: false };
  }

  function oneDrop(s, keep) {
    const { h, dep, flow, plant, guard, p } = s, r = s.rnd, load = [0, 0, 0], path = keep ? [] : null, rate = Math.sqrt(1 / (p.hours || 1));
    let x = 1 + r() * (HILL - 2), y = 1 + r() * (NY - 3), dx = 1, dy = 0, v = 0.1, k = 0;
    const put = (g, amount, c) => { load[g] -= amount; dep[g][c] += amount; h[c] += amount; };
    for (let step = 0; step < 190; step++) {
      const i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j; k = j * NX + i;
      const a = h[k], b = h[k + 1], c = h[k + NX], d = h[k + NX + 1], here = a * (1 - u) * (1 - w) + b * u * (1 - w) + c * (1 - u) * w + d * u * w;
      const gx = (b - a) * (1 - w) + (d - c) * w - 0.06, gy = (c - a) * (1 - u) + (d - b) * u, pond = p.pond && i >= POND[0] && i < POND[1] && here < POND[2], wet = pond || here < LEVEL - 0.2, cell = (w > 0.5 ? NX : 0) + k + (u > 0.5 ? 1 : 0);
      if (path && step % 2 === 0) path.push([x, y, Math.min(1, (load[0] + load[1] + load[2]) * 9)]);
      dx = dx * 0.45 - gx * 0.55; dy = dy * 0.45 - gy * 0.55; if (wet) { dx = Math.max(0.35, dx); dy += (r() - 0.5) * 0.9; }
      const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      let nx = x + dx, ny = y + dy; if (ny < 1) { ny = 1; dy = Math.abs(dy); } if (ny > NY - 2.01) { ny = NY - 2.01; dy = -Math.abs(dy); } if (nx < 0.5) { nx = 0.5; dx = 0.5; }
      if (nx >= NX - 1.01) break;
      const ni = Math.floor(nx), nj = Math.floor(ny), nu = nx - ni, nw = ny - nj, m = nj * NX + ni, next = h[m] * (1 - nu) * (1 - nw) + h[m + 1] * nu * (1 - nw) + h[m + NX] * (1 - nu) * nw + h[m + NX + 1] * nu * nw, fall = here - next;
      flow[cell] += 1;
      // Speed: steeper and deeper water is faster, plants slow it down, and still water stops it.
      const deep = 1 + 0.16 * Math.min(12, flow[cell] * rate);
      const steady = wet ? 0.02 : Math.sqrt(Math.max(0.004, fall)) * Math.pow(deep, 0.45) * 1.15 * (plant[cell] ? 0.25 : 1);
      v += (steady - v) * (wet ? 0.2 : steady < v ? 0.4 : 0.12);
      if (fall < -0.35 && !wet) { // a wall, such as a contour bank: the water ponds behind it and drops what it carries
        const full = load[0] + load[1] + load[2], q = Math.min(1, -fall * 0.6 / (full || 1)); for (let g = 0; g < 3; g++) put(g, load[g] * q, cell);
        if (s.banks.length && i < HILL) { if (full * (1 - q) < 1e-4) break; for (let g = 0; g < 3; g++) put(g, load[g], cell); break; }
      }
      for (let g = 0; g < 3; g++) if (load[g] > 0 && v < GRAINS[g].stop) put(g, load[g] * Math.min(0.6, GRAINS[g].settle * (pond ? 3 : 1)) * (1 - v / GRAINS[g].stop * 0.7), cell);
      const total = load[0] + load[1] + load[2], can = Math.max(0, v - 0.2) * 0.85 * deep;
      if (!wet && total < can && h[cell] > 9) { // pick up soil: loose sediment first, then the hill itself
        let take = Math.min((can - total) * 0.22, Math.max(0, fall) * 0.4 + 0.004);
        for (let g = 2; g >= 0; g--) { const got = Math.min(dep[g][cell], v > GRAINS[g].stop ? take * GRAINS[g].share * 1.5 : 0); dep[g][cell] -= got; load[g] += got; h[cell] -= got; take -= got; }
        take *= i < HILL ? guard[cell] : 0; // the plain is firm, so only loose sediment moves there
        if (take > 0) { GRAINS.forEach((z, g) => { load[g] += take * z.share; }); const J = Math.floor(cell / NX), A = J > 0 ? cell - NX : cell, Z = J < NY - 1 ? cell + NX : cell; h[cell] -= take * 0.5; h[A] -= take * 0.25; h[Z] -= take * 0.25; } // banks crumble in from both sides
      }
      x = nx; y = ny;
    }
    for (let g = 0; g < 3; g++) { if (x < SHORE) put(g, load[g], k); else s.left[g] += load[g]; }
    if (path) { s.paths.push({ pts: path, born: s.tick }); if (s.paths.length > 70) s.paths.shift(); }
  }
  function step(s) {
    if (s.over) return s;
    s.tick++; const due = Math.round(s.drops * s.tick / TICKS), n = due - s.sent;
    for (let i = 0; i < s.flow.length; i++) s.flow[i] *= 0.9;
    for (let i = 0; i < n; i++) oneDrop(s, i < 1 || i % 6 === 0);
    s.sent = due; if (s.tick >= TICKS) s.over = true;
    return s;
  }
  const run = setup => { const s = create(setup); while (!s.over) step(s); return s; };

  // Where did the soil go? All in grams.
  function results(s) {
    const out = { hill: 0, plain: 0, lake: 0, water: (s.left[0] + s.left[1] + s.left[2]) * GRAMS, by: GRAINS.map(() => ({ hill: 0, plain: 0, lake: 0 })), mid: [0, 0, 0] };
    const n = [0, 0, 0];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, where = i < HILL ? 'hill' : i < SHORE ? 'plain' : 'lake', d = (s.h[k] - s.start[k]) * GRAMS;
      if (where === 'hill') out.hill -= d; else out[where] += d;
      for (let g = 0; g < 3; g++) { const q = s.dep[g][k]; out.by[g][where] += q * GRAMS; if (i >= HILL) { out.mid[g] += q * i; n[g] += q; } }
    }
    out.mid = out.mid.map((m, g) => (n[g] ? m / n[g] : 0)); out.creek = out.lake + out.water; out.runoffShare = s.p.rain ? s.runoff / s.p.rain : 0;
    return out;
  }

  // ---- the river that slows down ------------------------------------------------------------------------------------------
  // The speed (cm each second) below which each grain drops to the bottom. Rounded values, for grains about 1 cm, 0.5 mm and 0.01 mm wide.
  const RIVER = { max: 200, drop: [100, 10, 1] };
  const carried = speed => RIVER.drop.map(d => speed >= d);
  // Each goal is a list of the grains that should be on the bottom: pebbles, sand, mud.
  const GOALS = [
    { ask: 'Drop the pebbles, but keep the sand and mud moving', want: [true, false, false] },
    { ask: 'Now drop the sand too, but keep the mud moving', want: [true, true, false] },
    { ask: 'Last one: make the water clear', want: [true, true, true] },
  ];
  const meets = (goal, speed) => carried(speed).every((c, i) => c !== goal.want[i]);

  // ---- missions ------------------------------------------------------------------------------------------------------------
  const COST = { half: 3, bank: 2, pond: 3 }; // thousands of dollars, made up to make you choose
  const MISSIONS = [
    { key: 'farm', name: 'The farm', slope: 15, rain: 60, budget: 3, goal: 300, patterns: ['none', 'top', 'bottom', 'across', 'down'], banks: 0, pond: false },
    { key: 'site', name: 'The building site', slope: 12, rain: 50, budget: 5, goal: 100, patterns: ['none'], banks: 3, pond: true },
    { key: 'fire', name: 'After the fire', slope: 25, rain: 80, budget: 5, goal: 200, patterns: ['none', 'top', 'bottom', 'across', 'down'], banks: 3, pond: true },
  ];
  const cost = plan => (plan.pattern === 'none' ? 0 : COST.half) + plan.banks * COST.bank + (plan.pond ? COST.pond : 0);

  // ---- a real storm on real plots (Mt Mort, see the top of this file): [plant cover %, mm that ran off, soil lost in t/ha]
  const MORT = { rain: 54, plots: [[87, 1.5, 0.03], [69, 14, 0.3], [6, 38, 22]] };

  const api = { NX, NY, HILL, SHORE, LEVEL, POND, TICKS, GRAINS, GRAMS, PATTERNS, RIVER, carried, GOALS, meets, COST, MISSIONS, cost, MORT, runoff, create, step, run, results, random, clamp };
  if (typeof module !== 'undefined') module.exports = api; else root.ErosionModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
