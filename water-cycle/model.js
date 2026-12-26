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

// ---- Drop Race: the board game. Each place has one outcome for each face of the die. --------
(function (root) {
  'use strict';
  const M = root.WaterModel;
  const NAMES = { cloud: 'Clouds', snow: 'Snow and ice', river: 'River', lake: 'Lake', ocean: 'Ocean', soil: 'Soil', ground: 'Groundwater', plant: 'Plants', animal: 'Animals' };
  // [next place, what happened]; the same place means the drop stays put this turn.
  const ROLLS = {
    cloud: [['ocean', 'Precipitation: you rain into the sea.'], ['snow', 'Precipitation: you fall as snow on the mountains.'], ['lake', 'Precipitation: you rain into a lake.'], ['soil', 'Precipitation: you rain onto a paddock and soak in.'], ['river', 'Precipitation: you rain into a river.'], ['snow', 'Precipitation: you fall as snow on the mountains.']],
    snow: [['river', 'The snow melts and you run off into a river.'], ['ground', 'You melt and infiltrate deep into the rock.'], ['cloud', 'The Sun turns you into water vapour and you rise.'], ['lake', 'The snow melts and you run down into a lake.'], ['snow', 'You stay frozen.'], ['river', 'Spring arrives: you melt into a river.']],
    river: [['ocean', 'Collection: the river carries you out to sea.'], ['lake', 'You flow into a lake.'], ['ground', 'Infiltration: you seep through the river bed.'], ['cloud', 'Evaporation: you rise as water vapour.'], ['animal', 'A kangaroo stops for a drink.'], ['soil', 'A farmer pumps you onto a paddock.']],
    lake: [['cloud', 'Evaporation: you rise as water vapour.'], ['ground', 'Infiltration: you seep through the lake bed.'], ['river', 'You spill out into a river.'], ['animal', 'A pelican scoops you up.'], ['plant', 'A reed takes you up through its roots.'], ['lake', 'You stay in the lake.']],
    ocean: [['cloud', 'Evaporation: the Sun lifts you as vapour.'], ['cloud', 'Evaporation: a warm wind lifts you as vapour.'], ['cloud', 'Evaporation: you rise and leave the salt behind.'], ['animal', 'A fish takes you in.'], ['ocean', 'You drift on a current.'], ['ocean', 'You sink into the deep sea.']],
    soil: [['plant', 'Roots take you up.'], ['plant', 'Roots take you up.'], ['ground', 'Infiltration: you keep seeping down.'], ['river', 'Run-off: a storm washes you into a river.'], ['cloud', 'Evaporation: the Sun dries the ground.'], ['soil', 'You cling to a grain of soil.']],
    ground: [['river', 'A spring brings you up into a river.'], ['lake', 'You seep sideways into a lake.'], ['ocean', 'You creep through the rock to the sea.'], ['animal', 'A bore pumps you into a drinking trough.'], ['plant', 'A deep tree root reaches you.'], ['ground', 'You wait, deep in the rock.']],
    plant: [['cloud', 'Transpiration: you leave a leaf as vapour.'], ['cloud', 'Transpiration: you leave a leaf as vapour.'], ['animal', 'A koala eats the leaf you are in.'], ['soil', 'The leaf falls and rots into the soil.'], ['animal', 'A bird eats the fruit you are in.'], ['plant', 'You help the plant make food.']],
    animal: [['soil', 'The animal does a wee on the ground.'], ['cloud', 'The animal breathes you out as vapour.'], ['cloud', 'Sweat evaporates and you rise.'], ['river', 'The animal wees in a river.'], ['soil', 'The animal does a wee on the ground.'], ['animal', 'You stay, keeping the animal alive.']],
  };
  const START_AT = 'cloud';
  const player = name => ({ name, at: START_AT, seen: [START_AT], log: [] });
  // One roll (1 to 6) for one player; returns a new player.
  function roll(p, face) {
    const [to, why] = ROLLS[p.at][face - 1];
    return { name: p.name, at: to, seen: p.seen.includes(to) ? p.seen : p.seen.concat(to), log: p.log.concat({ from: p.at, to, why, face }) };
  }
  // limit 0 = first to every place; otherwise most places after `limit` turns each. Returns winners' indexes, or null.
  function winners(players, limit) {
    const full = players.map((p, i) => i).filter(i => players[i].seen.length === Object.keys(NAMES).length);
    if (!limit) return full.length ? full : null;
    if (!players.every(p => p.log.length >= limit)) return null;
    const best = Math.max(...players.map(p => p.seen.length));
    return players.map((p, i) => i).filter(i => players[i].seen.length === best);
  }
  Object.assign(M, { NAMES, ROLLS, player, roll, winners });
})(typeof window !== 'undefined' ? window : globalThis);
