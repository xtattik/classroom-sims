// Carbon Cycle Lab: numbers and rules. No drawing here.
// One GtC is a billion tonnes of carbon.
//
// Real, rounded:
//   Stores: https://en.wikipedia.org/wiki/Carbon_cycle (table) and https://open.oregonstate.education/climatescience/chapter/carbon/
//   Air today: 422.8 ppm (2024 average), 2.1 GtC for each ppm. Fluxes for 2015 to 2024: Global Carbon Budget 2025, https://essd.copernicus.org/articles/18/3211/2026/
//   Ocean pH near Australia fell by about 0.12 between the 1880s and the 2010s: https://www.csiro.au/en/news/all/articles/2020/november/the-state-of-ocean-acidification
//   CO2 measured at Mauna Loa (rounded to the nearest ppm).
// The run of years uses a standard formula for how fast a puff of extra CO2 leaves the air (Joos and others, 2013), with emissions rounded from the record.
// Made up to show the pattern: how fast the slow cycle settles, coral growth, and the times on the atom's journey (right to about a power of ten).
(function (root) {
  'use strict';
  const PPM = 2.12, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const STORES = {
    air: { n: 'Air', gt: 900, form: 'carbon dioxide gas', eg: 'Only about 4 in every 10 000 molecules of air are carbon dioxide.' },
    plants: { n: 'Plants', gt: 450, form: 'sugars, wood and leaves', eg: 'About half of the dry mass of a gum tree is carbon.' },
    soil: { n: 'Soil', gt: 1500, form: 'rotting leaves, roots and microbes', eg: 'Dark soil is dark because of its carbon.' },
    fossil: { n: 'Fossil fuels', gt: 4000, form: 'coal, oil and gas', eg: 'Hunter Valley coal is the squashed remains of swamp plants, about 250 million years old.' },
    top: { n: 'Surface ocean', gt: 700, form: 'dissolved carbon dioxide and bicarbonate', eg: 'This is the part that touches the air and swaps gas with it.' },
    deep: { n: 'Deep ocean', gt: 37000, form: 'bicarbonate dissolved in cold water', eg: 'It holds about 40 times as much as the air.' },
    rock: { n: 'Rocks', gt: 75000000, form: 'limestone, and tiny bits of carbon in shale', eg: 'Limestone, such as the cliffs at the Twelve Apostles, is mostly old shells.' },
  };

  // The atom's journey. Each place lists the ways out: [key, label, where to, years, what happened, needs people?]
  const PLACES = {
    air: { n: 'in the air, as carbon dioxide', out: [['photo', 'A leaf takes it in', 'plants', 5, 'Photosynthesis: the leaf uses sunlight to turn CO₂ and water into sugar.'], ['dissolve', 'It dissolves in the sea', 'top', 5, 'CO₂ mixes into the surface water, like the gas in a soft drink.'], ['weather', 'Rain washes it onto rock', 'top', 100, 'Weathering: CO₂ makes rain slightly acidic. The rain slowly dissolves rock, and rivers carry the carbon to the sea.']] },
    plants: { n: 'in a plant, as sugar', out: [['eat', 'You eat the plant', 'you', 0.1, 'It is part of you now, in your muscles or your fat.'], ['respire', 'The plant uses the sugar', 'air', 0.1, 'Respiration: plants breathe too. The sugar turns back into CO₂.'], ['burn', 'A bushfire burns it', 'air', 1e-4, 'Combustion: the carbon joins with oxygen and goes back to the air in seconds.'], ['drop', 'The leaf falls', 'soil', 1, 'It is leaf litter, and then part of the soil.'], ['swamp', 'It is buried in a swamp', 'fossil', 5e7, 'With no oxygen it can’t rot. Buried and squashed for millions of years, it turns into coal.']] },
    you: { n: 'in you', out: [['breathe', 'You breathe it out', 'air', 0.02, 'Respiration: you used the sugar for energy, and breathed out CO₂.'], ['waste', 'It leaves as waste', 'soil', 0.1, 'Microbes will finish the job.']] },
    soil: { n: 'in the soil', out: [['rot', 'Microbes eat it', 'air', 30, 'Decomposition: the microbes respire, and CO₂ seeps out of the ground.'], ['wash', 'A river washes it out to sea', 'top', 30, 'It is muddy water, and then it is part of the sea.']] },
    top: { n: 'dissolved in the surface of the sea', out: [['fizz', 'It escapes into the air', 'air', 1, 'Warm water holds less gas, so it bubbles out in the tropics.'], ['shell', 'A sea animal builds a shell', 'shell', 1, 'It is locked in calcium carbonate, CaCO₃.'], ['sink', 'It sinks with cold water', 'deep', 1, 'Cold, salty water sinks near the poles and takes the carbon with it.']] },
    deep: { n: 'in the deep ocean', out: [['rise', 'It rises back up', 'top', 1000, 'The deep water comes back to the surface after about a thousand years.']] },
    shell: { n: 'in a shell', out: [['melt', 'The shell dissolves', 'top', 10, 'The carbon goes back into the water.'], ['lime', 'It is buried on the sea floor', 'rock', 1e7, 'Millions of shells are pressed together into limestone.']] },
    rock: { n: 'in limestone', out: [['volcano', 'A plate drags it down, and a volcano erupts', 'air', 1e8, 'The limestone breaks down in the heat, and the volcano gives the CO₂ back to the air.'], ['uplift', 'It is lifted up, and rain dissolves it', 'top', 1e8, 'It was a sea floor, then a mountain. Now it is dissolved again.'], ['cement', 'People make it into cement', 'air', 1e-3, 'Heating limestone in a kiln drives off its CO₂.', true]] },
    fossil: { n: 'in coal, deep underground', out: [['mine', 'People dig it up and burn it', 'air', 1e-3, 'Combustion: carbon that was locked away for hundreds of millions of years is back in the air in seconds.', true], ['expose', 'It is lifted up and weathers away', 'air', 2.5e8, 'Left alone, coal does go back to the air. It just takes an extremely long time.']] },
  };
  const spanOf = y => (y < 0.01 ? 'minutes to hours' : y < 0.08 ? 'about a week' : y < 0.9 ? 'about a month' : y < 1.5 ? 'about a year' : y < 1e3 ? `about ${Math.round(y)} years` : y < 1e6 ? `about ${Math.round(y / 1e3)} thousand years` : `about ${Math.round(y / 1e6)} million years`);

  // ---- run the years ---------------------------------------------------------------------------------
  const lerp = (t, T) => { if (t <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (t <= T[i][0]) { const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; };
  const FOSSIL = [[1850, 0.05], [1880, 0.25], [1900, 0.53], [1920, 0.95], [1940, 1.3], [1950, 1.6], [1960, 2.5], [1970, 4.05], [1980, 5.3], [1990, 6.2], [2000, 6.9], [2010, 9.1], [2024, 10.3]];
  const LAND = [[1850, 0.2], [1900, 0.3], [1950, 0.5], [1990, 0.8], [2015, 1.2], [2024, 1.3]]; // smaller than the record in the early years, so that the run matches the CO2 that was measured
  const REAL = [[1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 370], [2010, 390], [2020, 414], [2024, 423]];
  const IRF = [[0.1266, Infinity], [0.2607, 302.8], [0.2909, 31.61], [0.3218, 4.24]], NOW = 2025;
  // plan: { cut: per cent change in fossil emissions each year from 2025 (negative is a cut), land: GtC a year from land, stop: true for nothing at all }
  function years(plan, end) {
    const box = IRF.map(() => 0), out = []; let given = 5, f = 10.3;
    for (let y = 1850; y <= (end || 2100); y++) {
      let e; if (y < NOW) e = [lerp(y, FOSSIL), lerp(y, LAND)]; else { f *= 1 + plan.cut / 100; e = plan.stop ? [0, 0] : [f, plan.land]; }
      const tot = e[0] + e[1]; given += tot; IRF.forEach(([a, tau], i) => { const k = tau === Infinity ? 1 : Math.exp(-1 / tau); box[i] = box[i] * k + a * tot * (tau === Infinity ? 1 : tau * (1 - k)); });
      const extra = box.reduce((a, b) => a + b, 0) + 14, gone = given - extra; out.push({ y, fossil: e[0], land: e[1], ppm: 278 + extra / PPM, air: extra, sea: gone * 0.57, green: gone * 0.43, given });
    }
    return out;
  }

  // ---- the sea ---------------------------------------------------------------------------------------------
  const seaPH = ppm => 8.2 - 0.86 * Math.log10(ppm / 280), purePH = ppm => -Math.log10(Math.sqrt(0.034 * ppm * 1e-6 * 4.45e-7));
  const acid = (from, to) => Math.pow(10, from - to), carbonate = ppm => Math.pow(280 / ppm, 0.65), coral = ppm => clamp(1.25 * carbonate(ppm) - 0.25, -0.2, 1);

  // ---- the slow cycle: volcanoes put CO2 in, and weathering takes it out faster when it is warmer. t in thousands of years. ------
  function slow(o, T, start) { const out = []; let c = start || 280; const dt = 2; for (let t = 0; t <= T; t += dt) { if (o.puff && t >= 100 && t < 100 + dt) c += o.puff; out.push([t, c]); c *= Math.exp(dt * (o.volc - o.rock * Math.pow(c / 280, 0.6)) / 150); } return out; }
  const settle = o => 280 * Math.pow(o.volc / o.rock, 1 / 0.6);

  const api = { PPM, STORES, PLACES, spanOf, years, REAL, NOW, seaPH, purePH, acid, carbonate, coral, slow, settle, clamp };
  if (typeof module !== 'undefined') module.exports = api; else root.CarbonModel = api;
})(typeof self !== 'undefined' ? self : this);
