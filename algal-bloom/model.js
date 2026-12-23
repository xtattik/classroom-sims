// Algal bloom model: fertiliser on a farm, rain, a river. One step is one day.
(function (root) {
  'use strict';
  const DAYS = 120;
  const RAIN = { dry: { days: [62], power: 0.4 }, showers: { days: [12, 30, 48, 66, 84], power: 0.45 }, storms: { days: [12, 38, 64], power: 1 } };
  const BUFFER = { none: { stops: 0, land: 0 }, strip: { stops: 0.55, land: 0.03 }, wetland: { stops: 0.8, land: 0.07 } };
  const FLOW = { still: 0.15, slow: 0.6, fast: 1.6 };
  // 'storm' spreads just before rain is due; 'dry' checks the forecast and spreads in a dry spell.
  const SPREAD = { storm: [8, 34], dry: [16, 68] };
  const DEFAULTS = { fert: 100, rain: 'storms', buffer: 'none', flow: 'slow', temp: 24, timing: 'storm' };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const saturation = t => 14.6 - 0.41 * t + 0.008 * t * t - 0.00008 * t * t * t;

  function create(p) {
    p = Object.assign({}, DEFAULTS, p);
    return { p, day: 0, soil: 0, cropN: 0, washed: 0, nutrient: 0.3, algae: 6, plants: 80, dead: 6, oxygen: saturation(p.temp) - 0.5,
      fish: 100, lowest: 99, peak: 6, raining: 0, over: false, history: [] };
  }
  function step(s) {
    if (s.over) return s;
    const p = s.p, flow = FLOW[p.flow], rain = RAIN[p.rain], buf = BUFFER[p.buffer];
    s.day++;
    if (SPREAD[p.timing].includes(s.day)) s.soil += p.fert / 2;
    const uptake = 0.05 * s.soil; s.cropN += uptake; s.soil -= uptake;
    s.raining = Math.max(0, s.raining - 1);
    if (rain.days.includes(s.day)) {
      s.raining = 4;
      const off = s.soil * 0.45 * rain.power;
      s.soil -= off; s.washed += off * (1 - buf.stops);
      // a little is washed from any land, fertilised or not
      s.nutrient += off * (1 - buf.stops) * 0.11 + 0.15 * rain.power;
    }
    s.nutrient -= (0.008 + 0.03 * flow) * (s.nutrient - 0.3);
    const warm = clamp((p.temp - 8) / 16, 0.15, 1.35);
    const grow = 0.34 * warm * s.nutrient / (s.nutrient + 1) * Math.max(0, 1 - s.algae / 100);
    const loss = 0.06 + 0.04 * flow;
    const died = 0.07 * s.algae;
    s.nutrient = Math.max(0.1, s.nutrient - 0.0035 * grow * s.algae);
    s.algae = clamp(s.algae * (1 + grow - loss) + 0.5, 0, 100);
    const light = 1 / (1 + Math.pow(s.algae / 32, 2));
    let lost = 0;
    if (light > 0.5) s.plants += 1.2 * (light - 0.5) * Math.max(0, 1 - s.plants / 85) * 4;
    else lost = Math.min(s.plants, (0.5 - light) * 4);
    s.plants = clamp(s.plants - lost, 0, 100);
    s.dead += died + lost * 0.8;
    const rot = 0.09 * warm * s.dead;
    s.dead -= rot;
    const k = 0.07 + 0.16 * flow, sat = saturation(p.temp);
    s.oxygen = clamp(s.oxygen + k * (sat - s.oxygen) + 0.004 * s.plants - 0.34 * rot, 0.3, sat + 1);
    if (s.oxygen < 5) s.fish -= (5 - s.oxygen) * 1.2;
    else if (s.oxygen > 6.5) s.fish += 0.15;
    s.fish = clamp(s.fish, 0, 100);
    s.lowest = Math.min(s.lowest, s.oxygen); s.peak = Math.max(s.peak, s.algae);
    s.history.push({ day: s.day, nutrient: s.nutrient, algae: s.algae, oxygen: s.oxygen, fish: s.fish });
    if (s.day >= DAYS) s.over = true;
    return s;
  }
  const run = p => { const s = create(p); while (!s.over) step(s); return s; };
  // Crop as a percentage of the best possible harvest.
  const crop = s => Math.round(100 * Math.sqrt(clamp((40 + s.cropN) / 125, 0, 1)) * (1 - BUFFER[s.p.buffer].land));
  const goal = s => ({ crop: crop(s), fish: Math.round(s.fish), ok: crop(s) >= 90 && s.fish >= 90 });

  // ---- creek investigation -----------------------------------------------------------------
  const BESIDE = ['cattle paddocks', 'a vegetable farm', 'a town stormwater drain', 'a golf course'];
  const CASES = [{ stretch: 1 }, { stretch: 2 }, { stretch: 0 }, { stretch: 3 }];
  // Five sites, A to E going downstream; the pollution enters in one of the four stretches between them.
  function sample(c, site) {
    const s = CASES[c].stretch, below = site - (s + 1); // 0 at the first site downstream of the source
    const nitrate = below < 0 ? [0.4, 0.5, 0.3, 0.4][site] : [6.8, 4.6, 3.1, 2.3][below];
    const oxygen = below < 0 ? [9.1, 8.9, 9.0, 8.8][site] : [5.2, 4.6, 6.1, 7.0][below];
    const insects = below < 0 ? [14, 13, 14, 12][site] : [6, 5, 8, 10][below];
    return { nitrate, oxygen, insects };
  }
  const bracketed = (c, taken) => { const s = CASES[c].stretch; return taken.includes(s) && taken.includes(s + 1); };

  const api = { DAYS, RAIN, BUFFER, FLOW, SPREAD, DEFAULTS, saturation, create, step, run, crop, goal, BESIDE, CASES, sample, bracketed };
  if (typeof module !== 'undefined') module.exports = api; else root.BloomModel = api;
})(typeof window !== 'undefined' ? window : this);
