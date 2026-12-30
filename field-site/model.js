// Virtual Field Site: plants on a plot, a transect, marked skinks, and populations over time. A simplified model, no drawing here.
(function (root) {
  'use strict';
  const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const normal = r => Math.sqrt(-2 * Math.log(1 - r() * 0.999999)) * Math.cos(2 * Math.PI * r());

  // ---- 1. quadrats on a 20 m x 20 m plot ----
  const SIDE = 20;
  const PLANTS = {
    lily: { name: 'Chocolate lily', how: 'spread fairly evenly', count: [420, 620], clumps: 0 },
    daisy: { name: 'Paper daisy', how: 'growing in clumps', count: [380, 600], clumps: 6 },
  };
  function plot(random) {
    const r = random || Math.random, out = {};
    Object.keys(PLANTS).forEach(k => {
      const P = PLANTS[k], n = Math.round(P.count[0] + r() * (P.count[1] - P.count[0])), mids = Array.from({ length: P.clumps }, () => [2 + r() * (SIDE - 4), 2 + r() * (SIDE - 4)]);
      out[k] = Array.from({ length: n }, (_, i) => {
        if (!P.clumps || i % 5 === 0) return [r() * SIDE, r() * SIDE];
        const m = mids[i % mids.length], fit = v => Math.max(0.02, Math.min(SIDE - 0.02, v)); return [fit(m[0] + normal(r) * 1.7), fit(m[1] + normal(r) * 1.7)];
      });
    });
    return out;
  }
  const count = (pts, x, y, s) => pts.filter(p => p[0] >= x && p[0] < x + s && p[1] >= y && p[1] < y + s).length;
  const estimate = (counts, s) => mean(counts) / (s * s) * SIDE * SIDE;
  // A random corner that keeps the whole quadrat inside the plot.
  const spot = (s, random) => { const r = random || Math.random, f = () => Math.floor(r() * (SIDE - s + 1)); return [f(), f()]; };

  // ---- 2. a belt transect from a creek up a dry bank: 10 quadrats, one every 2 m ----
  const STOPS = Array.from({ length: 10 }, (_, i) => i * 2);
  const wet = d => 88 * Math.exp(-d / 9) + 6;                       // soil moisture %
  const shade = d => 20 + 75 / (1 + Math.exp(-(d - 9) / 1.8));       // light reaching the ground %
  const hump = (v, mid, w) => Math.exp(-((v - mid) * (v - mid)) / (2 * w * w));
  const BELT = {
    sedge: { name: 'Sedge', at: d => 24 * hump(d, 0, 2.6) },
    fern: { name: 'Fern', at: d => 15 * hump(d, 5, 2.4) },
    grass: { name: 'Kangaroo grass', at: d => 22 * hump(d, 15, 4) },
    salt: { name: 'Bluebush', at: d => 9 * hump(d, 20, 4) },
  };
  function transect(random) {
    const r = random || Math.random;
    return STOPS.map(d => { const o = { d, wet: Math.round(wet(d) + (r() - 0.5) * 4), light: Math.round(shade(d) + (r() - 0.5) * 4) }; Object.keys(BELT).forEach(k => { o[k] = Math.max(0, Math.round(BELT[k].at(d) * (1 + (r() - 0.5) * 0.2))); }); return o; });
  }

  // ---- 3. mark, release, recapture ----
  const lincoln = (M, C, R) => (R ? M * C / R : Infinity);
  // Catch each animal with the same chance until n are caught. list: [{ marked }]
  function grab(list, n, random) { const r = random || Math.random, ids = list.map((_, i) => i); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } return ids.slice(0, n); }
  // What each broken assumption does to the marked recaptures: true size 120, 40 marked, 40 caught.
  const BREAK = {
    none: { R: 40 * 40 / 120 }, lost: { R: 40 * 0.5 * 40 / 120 }, shy: { R: 40 * 40 * 0.4 / (40 * 0.4 + 80) }, happy: { R: 40 * 40 * 2 / (40 * 2 + 80) },
    soon: { R: 26 }, arrive: { R: 40 * 40 / 180 },
  };
  const breakEstimate = k => lincoln(40, 40, BREAK[k].R);

  // ---- 4. populations over 10 years ----
  // food(t): how much food the prey have (1 = normal). Returns [{ t, prey, pred }]
  function chase(o) {
    let prey = o.prey, pred = o.pred; const out = [], dt = 0.01;
    for (let i = 0; i <= 1000; i++) {
      const t = i * dt; if (o.gone !== undefined && t >= o.gone) pred = 0;
      if (i % 5 === 0) out.push({ t, prey, pred });
      const K = 100 * o.food(t), eaten = 9 * prey * pred / (prey + 40);
      prey = Math.max(0.5, prey + dt * (2.6 * prey * (1 - prey / K) - eaten / 3)); if (pred > 0) pred = Math.max(0.5, pred + dt * (pred * (2.6 * prey / (prey + 40) - 1.1)));
    }
    return out;
  }
  // Two species. overlap: how much they need the same food (1 = exactly the same). B is the slightly better competitor.
  function compete(overlap, alone) {
    let a = 20, b = alone ? 0 : 20; const out = [];
    for (let i = 0; i <= 1000; i++) { if (i % 5 === 0) out.push({ t: i * 0.01, a, b }); a += 0.01 * 1.4 * a * (1 - (a + overlap * 1.15 * b) / 80); b += 0.01 * 1.7 * b * (1 - (b + overlap * 0.8 * a) / 90); }
    return out;
  }

  const api = { mean, SIDE, PLANTS, plot, count, estimate, spot, STOPS, BELT, transect, lincoln, grab, BREAK, breakEstimate, chase, compete };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FieldModel = api;
})(typeof window === 'undefined' ? globalThis : window);
