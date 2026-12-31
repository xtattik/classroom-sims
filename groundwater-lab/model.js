// Groundwater Lab: numbers and rules. No drawing here.
//
// Real, or picked from inside a measured range:
//   Pore space, and how fast water moves, in gravel, sand, clay and sandstone: https://www.aqtesolv.com/aquifer-tests/aquifer_properties.htm (Morris and Johnson 1967; Domenico and Schwartz 1990)
//   Taste limits for drinking water (Australian Drinking Water Guidelines): https://www.sahealth.sa.gov.au/wps/wcm/connect/Public+Content/SA+Health+Internet/Public+Health/Water+Quality/Salinity+and+drinking+water
//   Stock limits: https://pir.sa.gov.au/__data/assets/pdf_file/0007/498517/ep-farm-water-security-fact-sheet-managing-salinity.pdf
//   Great Artesian Basin: first bore near Bourke in 1878, over 95% lost from open drains, 750 bores fixed and about 250 000 ML a year saved from 1999 to 2017:
//     https://www.agriculture.gov.au/sites/default/files/documents/strategic-management-plan.pdf ; flow from bores in 1915 (2000 ML a day) and lately (1500): https://en.wikipedia.org/wiki/Great_Artesian_Basin
//   Salt reaches the surface once the water table is within about 2 m: https://agric.wa.gov.au/soil-salinity/dryland-salinity-western-australia-0
//   About 40 m of fresh water below sea level for each metre above it: https://en.wikipedia.org/wiki/Saltwater_intrusion
// Made up to show the pattern: the farm and its river, how the basin's pressure and springs respond, how fast the water table rises, the coastal town, and the pollution puzzle.
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // por: share that is holes. sy: share of the whole that drains out. k: metres of water a day, with a slope of 1 (hydraulic conductivity).
  const ROCKS = {
    gravel: { n: 'Gravel', por: 0.3, sy: 0.24, k: 300, why: 'Big holes that join up. Water pours through.' },
    sand: { n: 'Sand', por: 0.38, sy: 0.3, k: 10, why: 'Small holes, but they join up. It holds plenty and lets it go.' },
    clay: { n: 'Clay', por: 0.45, sy: 0.06, k: 0.0001, why: 'Lots of space, but the holes are so tiny that water sticks to the grains. It holds the most and gives back the least.' },
    sandstone: { n: 'Sandstone', por: 0.3, sy: 0.22, k: 0.3, why: 'Sand glued together. Some of the holes are blocked, so water moves slowly, but it still moves.' },
    granite: { n: 'Cracked granite', por: 0.02, sy: 0.01, k: 0.05, why: 'Solid rock with a few cracks. Water moves through the cracks, but there is hardly any of it.' },
  };
  // How long 1 m of water takes to soak through a 1 m column, in days.
  const soakTime = r => 1 / ROCKS[r].k;

  // ---- a farm beside a river: water table along a strip 3 km long and 1 km wide -------------------------------------
  const FARM = { L: 3000, W: 1000, dx: 50, K: 2, Sy: 0.1, river: 36, bore: 1500, near: 2100, nearDeep: 38.2, boreDeep: 14, rain: 0.04 };
  const N = FARM.L / FARM.dx, ground = x => 38 + 19 * Math.pow(clamp(x / FARM.L, 0, 1), 0.8);
  const restLevel = rain => Array.from({ length: N + 1 }, (_, i) => { const x = i * FARM.dx, R = rain / 365; return Math.sqrt(FARM.river ** 2 + 2 * R / FARM.K * (FARM.L * x - x * x / 2)); });
  function farm(rain) { return { t: 0, h: restLevel(rain === undefined ? FARM.rain : rain), pumped: 0, river: 0, got: 0 }; }
  // One step of about a day. pump in ML a year; rain is the recharge in metres a year.
  function farmStep(s, pump, rain, days) {
    const h = s.h, F = FARM, n = Math.ceil(days / 1.2), dt = days / n, ib = F.bore / F.dx, d2 = F.dx * F.dx;
    for (let q = 0; q < n; q++) {
      const near = h[ib], can = clamp((near - localCone(pump, near) - F.boreDeep) / 3, 0, 1), Q = pump * 1000 / 365 * can / F.W / F.dx; const next = h.slice(); // Q in metres of water a day over one cell
      for (let i = 1; i <= N; i++) { const a = F.K * (h[i] + h[i - 1]) / 2 * (h[i - 1] - h[i]), b = i < N ? F.K * (h[i] + h[i + 1]) / 2 * (h[i + 1] - h[i]) : 0; next[i] = Math.max(1, h[i] + dt / F.Sy * ((a + b) / d2 + rain / 365 - (i === ib ? Q : 0))); next[i] = Math.min(next[i], ground(i * F.dx) - 0.3); }
      next[0] = F.river; s.h = next; h.splice(0, h.length, ...next); s.got = pump * can; s.pumped += pump * can * dt / 365;
    }
    s.t += days / 365; s.river = riverGain(s); return s;
  }
  // Water the ground gives the river (ML a year). Negative means the river is leaking into the ground.
  const riverGain = s => FARM.K * (s.h[1] + s.h[0]) / 2 * (s.h[1] - s.h[0]) / FARM.dx * FARM.W * 365 / 1000;
  // Close to a bore the water table dips more sharply than the strip can show.
  const localCone = (got, h, r) => { const T = FARM.K * Math.max(4, h); return got * 1000 / 365 / (2 * Math.PI * T) * Math.log(300 / clamp(r === undefined ? 8 : r, 8, 300)); };
  const level = (s, x) => { const i = clamp(Math.floor(x / FARM.dx), 0, N - 1), f = x / FARM.dx - i, h = s.h[i] + (s.h[i + 1] - s.h[i]) * f; return h - localCone(s.got, s.h[FARM.bore / FARM.dx], Math.abs(x - FARM.bore)); };
  function runFarm(pump, rain, years) { const s = farm(); for (let i = 0; i < years * 12; i++) farmStep(s, pump, rain, 365 / 12); return s; }

  // ---- the Great Artesian Basin, as one big tank under pressure ---------------------------------------------------
  const lerp = (t, T) => { if (t <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (t <= T[i][0]) { const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; };
  const BORES = [[1878, 0], [1890, 200], [1915, 1500], [1950, 2150], [1999, 1650]], NOW = 2000, FIX = { none: 0, half: 0.5, all: 1 };
  const springs = p => clamp((p - 0.45) / 0.55, 0, 1);
  function basin(plan, end) { // pressure 1 = before the bores. Years on from 2000 follow the plan: how many open bores are capped, over 15 years.
    let p = 1; const out = [];
    for (let y = 1878; y <= (end || 2100); y++) {
      const open = y < NOW ? lerp(y, BORES) : 1650 * (1 - (FIX[plan] || 0) * clamp((y - NOW) / 15, 0, 1)), flow = open * 1.6 * p, piped = y < NOW ? 0 : (1650 - open) * 0.05 * 1.6; // a capped and piped bore needs only about a twentieth
      out.push({ y, p, open, flow: flow + piped, wasted: flow * 0.95, used: flow * 0.05 + piped, springs: springs(p) }); p += -(flow + piped) / 170000 + (1 - p) / 70;
    }
    return out;
  }

  // ---- salt rising under a farm: depth of the water table below the valley floor, in metres -------------------
  const PLANTS = { crops: { n: 'Wheat everywhere', leak: 38 }, mix: { n: 'Trees on the hilltops, wheat below', leak: 14 }, lucerne: { n: 'Lucerne, a pasture with deep roots', leak: 9 }, bush: { n: 'Native trees everywhere', leak: 2 } };
  const DRAIN = 12; // mm a year that can creep away sideways
  function saltStep(d, plant, yrs) { const rise = (PLANTS[plant].leak - DRAIN) / 100, up = d < 2 ? 0.3 * (2 - d) : 0; return clamp(d - (rise - up) * yrs, 0.3, 25); }
  const crust = d => clamp((2 - d) / 1.4, 0, 1);

  // ---- a town at the coast --------------------------------------------------------------------------------------
  const COAST = { L: 3000, K: 10, rain: 0.2, bore: 800, thick: 120, fresh: 300, sea: 35000 };
  const flowOut = (pump, rain) => Math.max(0.004, COAST.rain * COAST.L / 365 * (rain - pump / 100));
  const above = (x, pump, rain) => Math.sqrt(2 * flowOut(pump, rain) * Math.max(0, x) / (COAST.K * 41));
  const wedge = (x, pump, rain) => { const z = 40 * above(x, pump, rain), c = pump * 0.42 * Math.exp(-Math.abs(x - COAST.bore) / 90); return Math.min(COAST.thick, Math.max(0, z - c)); };
  const boreSalt = (depth, pump, rain) => { const z = wedge(COAST.bore, pump, rain), f = 1 / (1 + Math.exp((z - depth) / 3)); return COAST.fresh + (COAST.sea - COAST.fresh) * f; };
  const mix = f => COAST.fresh + (COAST.sea - COAST.fresh) * f;
  const taste = tds => (tds < 600 ? 'good' : tds < 900 ? 'fair' : tds < 1200 ? 'poor' : tds < 4000 ? 'too salty to drink, but cattle can' : 'too salty for people and most stock');

  // ---- find the leak: a map 2000 m wide and 1200 m high. angle is the way the ground water flows. ------------
  const SITES = [{ k: 'tip', n: 'Old tip', x: 420, y: 300 }, { k: 'dry', n: 'Dry cleaner', x: 700, y: 760 }, { k: 'paint', n: 'Paint factory', x: 1010, y: 420 }, { k: 'metal', n: 'Metal workshop', x: 1330, y: 800 }];
  function puzzle(r) {
    const src = Math.floor(r() * SITES.length), good = []; // turn the flow until the plume stays on the map, and does not run under another suspect
    for (let a = 0; a < 360; a += 10) { const t = a * Math.PI / 180, S = SITES[src], ex = S.x + 700 * Math.cos(t), ey = S.y + 700 * Math.sin(t); if (ex > 80 && ex < 1920 && ey > 80 && ey < 1120 && SITES.every((q, i) => i === src || plume({ src, a: t }, q.x, q.y) < 1)) good.push(t); }
    return { src, a: good[Math.floor(r() * good.length)], tilt: 0.003, top: 30 };
  }
  // Pollution at a point, in micrograms a litre
  function plume(z, x, y) { const S = SITES[z.src], c = Math.cos(z.a), s = Math.sin(z.a), dx = x - S.x, dy = y - S.y, along = dx * c + dy * s, off = -dx * s + dy * c, w = 45 + 0.13 * Math.max(0, along); if (along < -45) return 0; return 900 * (45 / w) * Math.exp(-((off / w) ** 2)) * (along < 0 ? Math.exp(-((along / 25) ** 2)) : Math.exp(-along / 1100)) * (along > 900 ? Math.exp(-(((along - 900) / 120) ** 2)) : 1); }
  const water = (z, x, y) => z.top - z.tilt * ((x - 1000) * Math.cos(z.a) + (y - 600) * Math.sin(z.a));

  // ---- sums ----------------------------------------------------------------------------------------------------
  const store = (km2, m, sy) => km2 * 1e6 * m * sy / 1000; // ML
  const speed = (k, slope, por) => k * slope / por; // m a day
  const api = { clamp, ROCKS, soakTime, FARM, ground, farm, farmStep, runFarm, riverGain, level, restLevel, basin, BORES, NOW, springs, PLANTS, saltStep, crust, COAST, above, wedge, boreSalt, mix, taste, SITES, puzzle, plume, water, store, speed };
  if (typeof module !== 'undefined') module.exports = api; else root.WaterModel = api;
})(typeof self !== 'undefined' ? self : this);
