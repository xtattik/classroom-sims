// Photosynthesis Lab: the rules. No drawing here, so it can be tested with Node.
// Sources: pondweed method and bubble counting, WJEC Eduqas "Factors affecting photosynthesis"; van Helmont's willow (gained about 74 kg in
//   five years while the soil lost 57 g), Wikipedia "Jan Baptist van Helmont"; where plant mass comes from, California State University Northridge.
// Bubble counts, jar readings and greenhouse scores are made up to follow the usual patterns: more light, carbon dioxide or warmth helps
//   until something else runs short, and too much heat stops it.
(function (root) {
  'use strict';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // ---- 1. What does a leaf need? ----
  const NEEDS = ['light', 'co2', 'water', 'green'];
  const works = s => NEEDS.every(k => s[k]);
  const WHERE = { co2: 'in', water: 'in', glucose: 'out', oxygen: 'out', light: 'energy' };

  // ---- 2 and 5. How fast? Each factor is a score from 0 to 1. The lowest score holds the plant back. ----
  const CO2 = { low: 0.25, normal: 0.55, extra: 1 };
  const warmth = t => (t <= 30 ? clamp(0.1 + 0.9 * Math.pow(Math.max(0, t) / 30, 1.2), 0, 1) : clamp(1 - Math.pow((t - 30) / 15, 1.6), 0, 1));
  const light = l => clamp(l / 80, 0, 1);
  function blend(list) { if (list.some(x => x <= 0.001)) return 0; return Math.pow(list.reduce((n, x) => n + Math.pow(x, -8), 0), -1 / 8); }
  const MAX = 60;
  // Bubbles in one minute from a piece of pondweed. light 0 to 100, co2 low, normal or extra, temp in degrees C.
  const bubbles = o => Math.round(MAX * blend([light(o.light), CO2[o.co2], warmth(o.temp)]));
  const limit = o => { const s = [['light', light(o.light)], ['co2', CO2[o.co2]], ['temp', warmth(o.temp)]].sort((a, b) => a[1] - b[1]); return s[0][0]; };
  const RANGE = { light: [0, 20, 40, 60, 80, 100], co2: ['low', 'normal', 'extra'], temp: [5, 15, 25, 30, 35, 45] };

  // ---- 4. A sealed jar: carbon dioxide in parts per million, one hour at a time ----
  const RESP = 12, SNAIL = 12;
  const photo = (l, co2) => 60 * (l / 100) * 2 * co2 / (co2 + 400);
  const jarStep = (co2, l, snail, hours) => clamp(co2 + (RESP + (snail ? SNAIL : 0) - photo(l, co2)) * hours, 5, 3000);
  function jarRun(co2, l, snail, hours) { const out = [co2]; for (let i = 1; i <= hours * 10; i++) out.push(jarStep(out[i - 1], l, snail, 0.1)); return out; }
  const GOALS = [
    { key: 'down', snail: false, ok: (a, b) => b < a - 40 }, { key: 'up', snail: false, ok: (a, b) => b > a + 40 },
    { key: 'steady', snail: false, ok: (a, b) => Math.abs(b - a) <= 8 }, { key: 'snail', snail: true, ok: (a, b) => Math.abs(b - a) <= 8 },
  ];

  // ---- 5. Greenhouses: choose the one change that helps the most ----
  const HOUSES = [
    { key: 'winter', name: 'Cold morning', light: 90, co2: 'normal', temp: 9 },
    { key: 'cloudy', name: 'Cloudy week', light: 20, co2: 'normal', temp: 25 },
    { key: 'sealed', name: 'Shut-up greenhouse', light: 95, co2: 'low', temp: 27 },
    { key: 'hot', name: 'Heatwave', light: 95, co2: 'normal', temp: 43 },
  ];
  const FIX = { lamps: () => ({ light: 100 }), co2: () => ({ co2: 'extra' }), heat: o => ({ temp: o.temp + 14 }), cool: o => ({ temp: o.temp - 14 }) };
  const upgrade = (h, f) => Object.assign({}, h, FIX[f](h));
  const best = h => Object.keys(FIX).sort((a, b) => bubbles(upgrade(h, b)) - bubbles(upgrade(h, a)))[0];

  const api = { clamp, NEEDS, works, WHERE, CO2, warmth, light, bubbles, limit, RANGE, MAX, RESP, SNAIL, photo, jarStep, jarRun, GOALS, HOUSES, FIX, upgrade, best };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PhotoModel = api;
})(typeof window === 'undefined' ? globalThis : window);
