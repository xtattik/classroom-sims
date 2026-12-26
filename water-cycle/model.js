// Water Cycle Lab model: a drop's journey, where 100 drops of rain end up, and a town's water over ten years.
(function (root) {
  'use strict';
  const PROCESSES = {
    evaporation: 'Evaporation', condensation: 'Condensation', precipitation: 'Precipitation', runoff: 'Run-off',
    infiltration: 'Infiltration', transpiration: 'Transpiration', collection: 'Collection',
  };
  // Where the drop is, and what can happen to it next: [button text, process (or null), next place]
  const PLACES = {
    ocean: { name: 'in the ocean', moves: [['The Sun warms me and I rise as a gas', 'evaporation', 'vapour']] },
    vapour: { name: 'water vapour, high in the air', moves: [['I cool down and turn into a tiny droplet in a cloud', 'condensation', 'cloud']] },
    cloud: { name: 'in a cloud', moves: [['My droplet joins others until we are too heavy, and fall', 'precipitation', 'hill']] },
    hill: { name: 'on the ground in the hills', moves: [['I flow over the surface into a river', 'runoff', 'river'], ['I soak down into the soil', 'infiltration', 'soil'], ['The Sun dries me off the ground', 'evaporation', 'vapour']] },
    soil: { name: 'in the soil', moves: [['A tree root takes me up to a leaf, and I leave as a gas', 'transpiration', 'vapour'], ['I keep seeping down into rock', 'infiltration', 'ground']] },
    river: { name: 'in a river', moves: [['I flow down to the sea and stay there a while', 'collection', 'ocean'], ['The Sun warms me and I rise as a gas', 'evaporation', 'vapour']] },
    ground: { name: 'groundwater, deep in the rock', moves: [['I creep for years through the rock and collect in the sea', 'collection', 'ocean'], ['A farmer’s bore pumps me up and I run into the river', null, 'river']] },
  };

  // ---- 100 drops of rain ----------------------------------------------------------------
  const COVERS = { bush: 'Bushland', farm: 'Grazed paddock', city: 'City' };
  const RAINS = { light: 'Gentle rain', heavy: 'Heavy storm' };
  const DAYS = { cool: 'Cool week', hot: 'Hot week' };
  const BASE = { bush: { air: 25, plants: 52, runoff: 8, ground: 15 }, farm: { air: 36, plants: 38, runoff: 18, ground: 8 }, city: { air: 33, plants: 6, runoff: 56, ground: 5 } };
  function split(o) {
    const s = Object.assign({}, BASE[o.cover]);
    const move = (from, to, n) => { const k = Math.min(n, s[from]); s[from] -= k; s[to] += k; };
    if (o.rain === 'heavy') { move('plants', 'runoff', o.cover === 'city' ? 4 : 14); move('air', 'runoff', 8); move('air', 'ground', 3); }
    if (o.day === 'hot') { move('runoff', 'air', 6); move('ground', 'air', 5); }
    return s;
  }
  const CHALLENGES = [
    { key: 'flood', text: 'Make a flash flood: get at least 60 drops running off.', met: (o, s) => s.runoff >= 60 },
    { key: 'recharge', text: 'Refill the groundwater: get at least 18 drops soaking deep.', met: (o, s) => s.ground >= 18 },
    { key: 'dry', text: 'Waste the rain: get at least 40 drops straight back into the air.', met: (o, s) => s.air >= 40 },
  ];

  // ---- the town -------------------------------------------------------------------------
  const YEARS = ['normal', 'wet', 'normal', 'dry', 'dry', 'dry', 'normal', 'dry', 'flood', 'normal'];
  const INFLOW = { flood: 90, wet: 60, normal: 32, dry: 8 };
  const BUDGET = 8;
  const MEASURES = {
    restrict: { name: 'Water restrictions', cost: 0, note: 'The town uses less. Gardens and sports ovals suffer.' },
    recycle: { name: 'Recycle water', cost: 3, note: 'Cleaned waste water is used on farms and parks, so less comes from the dam.' },
    bore: { name: 'Bores', cost: 2, note: 'Pumps groundwater when the dam is below half. It refills very slowly.' },
    desal: { name: 'Desalination plant', cost: 6, note: 'Takes salt out of sea water in any weather. Expensive and uses lots of energy.' },
  };
  const cost = plan => Object.keys(MEASURES).reduce((t, k) => t + (plan[k] ? MEASURES[k].cost : 0), 0);
  function town(plan) {
    let dam = 70, under = 30;
    return YEARS.map(kind => {
      const low = dam < 50;
      let need = 30 - (plan.restrict ? 6 : 0) - (plan.recycle ? 6 : 0) + 5; // 5 evaporates off the dam
      const pumped = plan.bore && low ? Math.min(10, under) : 0;
      under = Math.min(30, under - pumped + 2);
      const made = plan.desal ? 12 : 0;
      const left = Math.min(100, dam + INFLOW[kind]) - need + pumped + made;
      dam = Math.max(0, Math.min(100, left));
      return { kind, dam, under, pumped, short: left < 0 };
    });
  }
  const works = plan => cost(plan) <= BUDGET && town(plan).every(y => !y.short);

  const api = { PROCESSES, PLACES, COVERS, RAINS, DAYS, split, CHALLENGES, YEARS, INFLOW, BUDGET, MEASURES, cost, town, works };
  if (typeof module !== 'undefined') module.exports = api;
  root.WaterModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
