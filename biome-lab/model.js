// Biomes and Habitats Lab: the climate, habitat and shore models, and the words for each activity.
// Sources
//   Town climates: Bureau of Meteorology averages for all years on record (stations 031011, 014015, 015590, 063039, 070278, 071032, 097034), read December 2026.
//   Fairbanks: NOAA 1991-2020 averages, from Wikipedia. Inland Antarctica: South Pole Station summer average, US Antarctic Program.
//   How thirsty the air is: Holdridge's estimate, 58.93 mm a year for each degree of average temperature above zero.
//   Koalas: tree trunks averaged about 5 °C cooler than the air on hot days (black wattle), Briscoe and others 2014, PMC4090547.
//   Mountain pygmy-possum: 0 to 2 °C under 70 cm or more of snow, hibernates for up to seven months (NSW Scientific Committee review).
//   Hopping mouse: burrow about a metre down (Alice Springs Desert Park); very concentrated urine, 9370 mOsm (PMC3350694).
//   Grey mangrove: seedlings hardly grew in fresh water and grew best in half to three-quarter strength sea water (Nguyen and others 2015, PMC4332612).
//   Arctic fox: Wikipedia. Rocky shore zones: NSW DPI (Long Reef and Cabbage Tree Bay). Tide: Fort Denison, 1 July 2023, NSW tide tables.
//   Spot temperatures in HABITATS and animal counts in SHORE are typical values chosen for this model, not measurements.
(function (root) {
  'use strict';
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;

  // ---- 1. Growing a biome -------------------------------------------------------------------------------------------
  // air: how much water (mm a year) the warm air can dry out of the plants and soil.
  const TEMPS = [
    { k: 'hot', name: 'Hot', about: 'about 25 °C all year', air: 1473 },
    { k: 'mild', name: 'Mild', about: 'about 12 °C on average', air: 707 },
    { k: 'cold', name: 'Cold', about: 'long, snowy winter, then a warm summer', air: 400 },
    { k: 'freezing', name: 'Freezing', about: 'cold even in summer', air: 200 },
  ];
  const RAINS = [{ k: 'low', name: 'Low', mm: 250 }, { k: 'medium', name: 'Medium', mm: 900 }, { k: 'high', name: 'High', mm: 2200 }];
  // likes: where it can cope with the temperature. need: rain compared with how much the air dries out. dense: its leaves shade the ground.
  const PLANTS = [
    { k: 'rain', name: 'Rainforest tree', likes: ['hot'], need: 1.2, h: 5, dense: true, evenRain: true },
    { k: 'beech', name: 'Myrtle beech', likes: ['mild'], need: 2, h: 5, dense: true, evenRain: true },
    { k: 'gum', name: 'Tall gum tree', likes: ['hot', 'mild'], need: 0.8, h: 4, dense: true, evenRain: true },
    { k: 'sav', name: 'Scattered gum', likes: ['hot'], need: 0.5, h: 3 },
    { k: 'conifer', name: 'Conifer', likes: ['cold'], need: 0.4, h: 4, dense: true },
    { k: 'grass', name: 'Tussock grass', likes: ['hot', 'mild', 'cold'], need: 0.3, h: 1 },
    { k: 'spinifex', name: 'Spinifex', likes: ['hot'], need: 0.1, h: 1, slow: true },
    { k: 'moss', name: 'Moss and tiny shrubs', likes: ['hot', 'mild', 'cold', 'freezing'], need: 0.5, h: 0 },
  ];
  const WHY = {
    cold: 'too cold', warm: 'beaten by faster plants', dry: 'too dry', season: 'the dry season is too long', shade: 'not enough light', crowd: 'crowded out',
  };
  // Returns { plantKey: 'lives' or a reason from WHY }.
  function grow(t, mm, air, dryMonths) {
    const out = {}, w = mm / air;
    PLANTS.forEach(p => {
      out[p.k] = !p.likes.includes(t) ? (p.k === 'conifer' && t !== 'freezing' ? (w < p.need ? 'dry' : 'warm') : 'cold') : w < p.need ? 'dry' : p.evenRain && dryMonths >= 3 ? 'season' : 'lives';
    });
    const tall = PLANTS.filter(p => p.dense && out[p.k] === 'lives').reduce((m, p) => Math.max(m, p.h), 0);
    PLANTS.forEach(p => { if (out[p.k] === 'lives' && p.h < tall) out[p.k] = 'shade'; });
    if (out.grass === 'lives') { if (out.spinifex === 'lives') out.spinifex = 'crowd'; if (out.moss === 'lives') out.moss = 'shade'; }
    return out;
  }
  const winners = r => PLANTS.filter(p => r[p.k] === 'lives').map(p => p.k);
  const BIOMES = {
    desert: { name: 'Hot desert', plants: 'spinifex' }, savanna: { name: 'Savanna', plants: 'grass with scattered gum trees' }, tropical: { name: 'Tropical rainforest', plants: 'tall, thick rainforest' },
    grassland: { name: 'Temperate grassland', plants: 'tussock grass' }, forest: { name: 'Temperate forest', plants: 'tall gum trees' }, wetforest: { name: 'Temperate rainforest', plants: 'myrtle beech trees' },
    taiga: { name: 'Taiga', plants: 'conifers' }, tundra: { name: 'Tundra', plants: 'moss and tiny shrubs' }, ice: { name: 'Polar desert', plants: 'almost nothing' },
  };
  function biomeOf(r) {
    const w = winners(r), has = k => w.includes(k);
    return has('rain') ? 'tropical' : has('beech') ? 'wetforest' : has('gum') ? 'forest' : has('sav') ? 'savanna' : has('conifer') ? 'taiga' : has('grass') ? 'grassland' : has('spinifex') ? 'desert' : has('moss') ? 'tundra' : 'ice';
  }
  const box = (t, r) => { const T = TEMPS.find(x => x.k === t), R = RAINS.find(x => x.k === r), res = grow(t, R.mm, T.air, 0); return { res, biome: biomeOf(res) }; };

  // ---- 2. Real climates ---------------------------------------------------------------------------------------------
  // max: average daily maximum for each month (°C). rain: average rain for each month (mm). avg: average temperature for the whole year.
  const PLACES = {
    alice: { name: 'Alice Springs, NT', avg: 21.1, max: [36.6, 35.3, 32.8, 28.4, 23.1, 20, 19.9, 22.9, 27.5, 31.3, 33.8, 35.6], rain: [41.8, 42.4, 34.4, 16.5, 18.4, 12.7, 14, 8.4, 8.8, 19.6, 32.5, 37.4] },
    katoomba: { name: 'Katoomba, NSW', avg: 12.6, max: [23.4, 22.5, 20.4, 16.9, 13.3, 10.2, 9.6, 11.4, 14.8, 17.8, 20.5, 22.6], rain: [164.9, 178, 174.4, 121.2, 100.5, 115.6, 84.6, 79.1, 70.5, 91.6, 110.3, 120.4] },
    cooma: { name: 'Cooma, NSW', avg: 11.8, max: [27.3, 26.3, 23.8, 19.5, 15.6, 11.9, 11.6, 13.4, 16.5, 19.7, 22.6, 25.2], rain: [58.7, 59.1, 58.7, 36.9, 30.2, 37.7, 26.7, 27.3, 32.6, 44.8, 64.1, 56.5] },
    queenstown: { name: 'Queenstown, Tas', avg: 11, max: [21, 22, 19.9, 16.6, 14.4, 12.2, 11.6, 12.4, 13.5, 15.9, 17.6, 19.3], rain: [149.9, 98.8, 147.2, 211.3, 241.4, 212.7, 268.6, 267.5, 248.5, 209.9, 183.7, 168.1] },
    thredbo: { name: 'Above Thredbo, NSW', avg: 4.6, max: [16.6, 16.3, 13.5, 9.5, 5, 1.6, 0.1, 0.6, 3.4, 7.3, 11.8, 14.4], rain: [110.5, 98.6, 121.3, 102.7, 119.1, 95.4, 104.2, 121.5, 140.7, 133.1, 153.6, 121.1] },
    fairbanks: { name: 'Fairbanks, Alaska', avg: -2, north: true, max: [-17.4, -11.3, -3.9, 7.6, 16.7, 22.1, 22.6, 19.1, 12.9, 1.2, -10.9, -15.4], rain: [15, 13, 10, 8.6, 14, 38, 57, 53, 34, 19, 19, 14] },
    cairns: { name: 'Cairns, Qld', avg: 25, max: [31.5, 31.3, 30.7, 29.4, 27.7, 26.2, 25.9, 26.7, 28.2, 29.7, 30.9, 31.5], rain: [404.8, 436.1, 424.3, 201.7, 91.6, 45.7, 33.2, 26.9, 34.8, 47.5, 87.2, 193.8] },
    darwin: { name: 'Darwin, NT', avg: 27.7, max: [31.8, 31.5, 32, 32.8, 32.1, 30.8, 30.7, 31.6, 32.7, 33.4, 33.4, 32.8], rain: [432.1, 372.4, 313.1, 102.4, 20, 1.8, 1, 4.4, 16.7, 69.3, 146.4, 255.5] },
  };
  const total = p => Math.round(p.rain.reduce((s, v) => s + v, 0)), dryMonths = p => p.rain.filter(v => v < 20).length;
  function climateOf(p) {
    const top = Math.max(...p.max), low = Math.min(...p.max), t = top < 17 ? 'freezing' : low < -5 ? 'cold' : p.avg >= 20 ? 'hot' : 'mild';
    const air = t === 'hot' || t === 'mild' ? 58.93 * p.avg : TEMPS.find(x => x.k === t).air, res = grow(t, total(p), air, dryMonths(p)); return { t, res, biome: biomeOf(res) };
  }
  const GRAPHS = [
    { id: 'alice', options: ['savanna', 'desert', 'tundra'], tip: 'Look at how short the rain bars are. Then look at the temperature line.', because: 'It is hot, and less than 300 mm of rain falls in a year. Only tough plants like spinifex and mulga cope.' },
    { id: 'katoomba', options: ['forest', 'desert', 'tropical'], tip: 'Summers reach about 23 °C, and winters about 10 °C. Is that hot, mild or cold?', because: 'It is mild, with plenty of rain in every month. That suits tall gum forest.' },
    { id: 'cooma', options: ['wetforest', 'taiga', 'grassland'], tip: 'The temperatures are mild. How tall are the rain bars compared with Katoomba’s?', because: 'It is mild like Katoomba, but gets less than half the rain. That is enough for grass, but not for a tall forest.' },
    { id: 'thredbo', options: ['forest', 'tundra', 'grassland'], tip: 'Find the warmest month. Is even that month warm?', because: 'There is plenty of rain and snow, so water isn’t the problem. Even January only reaches about 17 °C. It is too cold for trees, so only low plants grow. On mountains this is called <b>alpine</b> tundra.' },
    { id: 'queenstown', options: ['savanna', 'wetforest', 'desert'], tip: 'Add up a few of those rain bars. Then check the temperature. Is it hot?', because: 'It is cool with a huge amount of rain, so this is <b>temperate rainforest</b>. Rainforests don’t have to be hot.' },
    { id: 'fairbanks', options: ['taiga', 'tropical', 'savanna'], tip: 'The line dives far below zero. But look at June and July.', because: 'The winter is long and freezing, but the short summer is warm enough for trees. Conifers can live through that. Australia has no taiga.' },
  ];

  // ---- 3. A safe spot for 24 hours ----------------------------------------------------------------------------------
  const BLOCKS = ['Midnight to 4 am', '4 am to 8 am', '8 am to noon', 'Noon to 4 pm', '4 pm to 8 pm', '8 pm to midnight'];
  // temp: temperature in that spot for each block. food: how much it can find there in each block.
  const HABITATS = {
    mouse: { name: 'Hopping mouse', biome: 'desert', place: 'Alice Springs, on a very hot summer day', limit: 44, warm: 30, dry: 1.5, drink: 12, needFood: 2, meters: ['water', 'food'],
      spots: { open: { name: 'Open sand', temp: [24, 26, 45, 58, 45, 30], food: [1, 1, 0, 0, 0, 1] }, bush: { name: 'Under spinifex', temp: [24, 24, 33, 38, 37, 29], food: [0.5, 0.5, 0, 0, 0, 0.5] }, burrow: { name: 'Burrow, 1 m down', temp: [31, 31, 31, 31, 31, 31], food: [0, 0, 0, 0, 0, 0], damp: true } },
      intro: 'It is 40 °C in the shade today. Seeds and insects are out on the sand, and the mouse only finds them easily <b>at night</b>.',
      good: 'The mouse fed at night and hid in its burrow by day. The sand above was close to 60 °C, but one metre down it was about 31 °C.' },
    koala: { name: 'Koala', biome: 'forest', place: 'A eucalypt forest on a heatwave day', limit: 44, warm: 30, dry: 4, drink: 8, needFood: 2, meters: ['water', 'food'],
      spots: { ground: { name: 'On the ground', temp: [23, 24, 38, 50, 44, 29], food: [0, 0, 0, 0, 0, 0] }, leaves: { name: 'Up in the gum leaves', temp: [24, 23, 31, 39, 38, 30], food: [1, 1, 1, 1, 1, 1] }, trunk: { name: 'Hugging a cool wattle trunk', temp: [19, 18, 26, 34, 33, 25], food: [0, 0, 0, 0, 0, 0] } },
      intro: 'Koalas have no burrow to hide in. They cool down by panting and licking their fur, and that uses up <b>water</b>. They get most of their water from gum leaves.',
      good: 'The koala ate gum leaves in the cooler hours and hugged a cool trunk in the heat. On hot days, some trunks are about 5 °C cooler than the air. Koalas really do this.' },
    possum: { name: 'Mountain pygmy-possum', biome: 'tundra', place: 'High in the Snowy Mountains in July', limit: 44, warm: 30, dry: 0, drink: 0, needFood: 0, meters: ['energy'],
      spots: { snow: { name: 'On top of the snow', temp: [-6, -7, -2, 0, -3, -5], food: [0, 0, 0, 0, 0, 0] }, shrub: { name: 'Under a small bush', temp: [-4, -5, -1, 1, -1, -3], food: [0, 0, 0, 0, 0, 0] }, rocks: { name: 'Among boulders, under deep snow', temp: [1, 1, 1, 1, 1, 1], food: [0, 0, 0, 0, 0, 0] } },
      intro: 'This possum is about the size of a mouse. It has stored fat for winter, so it doesn’t need to look for food. Staying warm uses up its <b>energy</b>.',
      good: 'The possum spent the day in the boulders. Deep snow works like a doona. It was well below zero on top, but about 1 °C underneath. Real pygmy-possums hibernate there for months.' },
  };
  function day(id, plan) {
    const a = HABITATS[id], s = { water: 60, energy: 60, food: 0 }, log = [];
    let stop = null;
    for (let b = 0; b < 6; b++) {
      const sp = a.spots[plan[b]], T = sp.temp[b];
      s.water = Math.min(100, s.water - (sp.damp ? 3 : 5) - Math.max(0, T - a.warm) * (sp.damp ? 0 : a.dry) + sp.food[b] * a.drink); s.energy -= 2 + Math.max(0, -T) * 5; s.food += sp.food[b];
      if (T >= a.limit) stop = 'hot'; else if (a.meters.includes('water') && s.water <= 0) stop = 'dry'; else if (a.meters.includes('energy') && s.energy <= 0) stop = 'cold';
      log.push({ T, water: Math.max(0, s.water), energy: Math.max(0, s.energy), food: s.food, stop }); if (stop) break;
    }
    const last = log[log.length - 1], issue = stop || (a.meters.includes('water') && last.water < 25 ? 'thirsty' : a.meters.includes('energy') && last.energy < 25 ? 'tired' : last.food < a.needFood ? 'hungry' : null);
    return { log, issue, ok: !issue };
  }
  const ISSUE = {
    hot: 'It got dangerously hot, so we stopped the day early.', dry: 'It ran out of water, so we stopped the day early.', cold: 'It used up all its stored energy keeping warm, so we stopped the day early.',
    thirsty: 'It got through the day, but it lost too much water to do that again tomorrow.', tired: 'It got through the day, but it used far too much stored energy. Winter lasts for months.', hungry: 'It stayed safe, but it didn’t find enough to eat.',
  };

  // ---- 5. The rocky shore ---------------------------------------------------------------------------------------------
  const TIDE = [[-5.7, 1.86], [0.383, 0.54], [6.117, 1.36], [11.8, 0.55], [18.483, 1.86], [24.7, 0.5]];
  function tide(h) { const i = TIDE.findIndex((p, k) => k && h <= p[0]), [a, b] = [TIDE[i - 1], TIDE[i]], u = (h - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (1 - Math.cos(Math.PI * u)) / 2; }
  const hoursOut = height => { let n = 0; for (let i = 0; i < 1440; i++) if (tide(i / 60) < height) n++; return Math.round(n / 60 * 2) / 2; };
  const SPOTS = [
    { name: 'High on the rocks', height: 1.7, temp: 41, count: { periwinkle: 34, limpet: 1, barnacle: 0, worm: 0, necklace: 0, cunjevoi: 0 } },
    { name: 'Upper middle', height: 1.2, temp: 34, count: { periwinkle: 7, limpet: 9, barnacle: 26, worm: 0, necklace: 1, cunjevoi: 0 } },
    { name: 'Lower middle', height: 0.9, temp: 28, count: { periwinkle: 0, limpet: 6, barnacle: 9, worm: 22, necklace: 8, cunjevoi: 1 } },
    { name: 'Near the water', height: 0.6, temp: 21, count: { periwinkle: 0, limpet: 1, barnacle: 0, worm: 3, necklace: 2, cunjevoi: 14 } },
  ];
  SPOTS.forEach(s => { s.out = hoursOut(s.height); });
  const SHORE = {
    periwinkle: { name: 'Blue periwinkle', about: 'a tiny blue snail' }, limpet: { name: 'Limpet', about: 'a cone-shaped shell with a strong foot' }, barnacle: { name: 'Barnacle', about: 'a small shell cone glued to the rock' },
    worm: { name: 'Tube worm', about: 'a worm in a hard white tube' }, necklace: { name: 'Neptune’s necklace', about: 'a seaweed like a string of beads' }, cunjevoi: { name: 'Cunjevoi', about: 'a leathery sea squirt that filters water' },
  };
  // One hoop: each count is spread by up to about a third, so three hoops never quite agree.
  function hoop(i, rand) { const o = {}; Object.entries(SPOTS[i].count).forEach(([k, m]) => { o[k] = Math.max(0, Math.round(m * (0.67 + 0.66 * rand())) + (m && m < 3 ? Math.round(rand() * 2 - 1) : 0)); }); return o; }
  const average = hoops => { const o = {}; Object.keys(SHORE).forEach(k => { o[k] = Math.round(mean(hoops.map(h => h[k]))); }); return o; };

  const api = { TEMPS, RAINS, PLANTS, WHY, BIOMES, PLACES, GRAPHS, BLOCKS, HABITATS, ISSUE, SPOTS, SHORE, grow, winners, biomeOf, box, total, dryMonths, climateOf, day, tide, hoursOut, hoop, average };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BiomeModel = api;
})(typeof window === 'undefined' ? globalThis : window);
