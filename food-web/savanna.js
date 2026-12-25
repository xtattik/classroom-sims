// Savanna Rivals: the rules of the game. No drawing here.
//
// Each species has a number of animals (or patches of plants). In a season, plants grow, animals share out the food they can reach, and then
// numbers go up if they were well fed and down if they were hungry. A new arrival with no food in the web starves.
// Who eats whom is a simplified version of a real African savanna. The numbers are made up so that a game takes about 15 minutes.
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.Savanna = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // start: how many arrive. room: the most the land can hold (plants), or how many before crowding bites (animals). food: energy one of them holds.
  // need: energy one of them needs in a season. grow: fastest growth in a season.
  const SP = {
    grass: { name: 'Grass', kind: 'plant', level: 1, start: 260, room: 900, food: 1, grow: 1.1 },
    shrub: { name: 'Berry bushes', kind: 'plant', level: 1, start: 160, room: 500, food: 1, grow: 0.8 },
    acacia: { name: 'Acacia trees', kind: 'plant', level: 1, start: 150, room: 480, food: 1, grow: 0.65 },
    termite: { name: 'Termites', unit: 'nests', kind: 'grazer', level: 2, start: 30, room: 130, food: 1.6, need: 0.9, grow: 0.7, eats: { grass: 1, acacia: 0.6 } },
    hopper: { name: 'Grasshoppers', unit: 'swarms', kind: 'grazer', level: 2, start: 30, room: 130, food: 1.6, need: 1.1, grow: 0.9, eats: { grass: 1, shrub: 0.5 } },
    hare: { name: 'Hares', kind: 'grazer', level: 2, start: 24, room: 110, food: 2, need: 1.5, grow: 0.75, eats: { grass: 1, shrub: 0.6 } },
    warthog: { name: 'Warthogs', kind: 'grazer', level: 2, start: 16, room: 70, food: 4, need: 2.8, grow: 0.55, eats: { grass: 1, shrub: 0.4 } },
    impala: { name: 'Impala', kind: 'grazer', level: 2, start: 20, room: 90, food: 3.5, need: 2.5, grow: 0.55, eats: { grass: 1, shrub: 0.8 } },
    zebra: { name: 'Zebras', kind: 'grazer', level: 2, start: 18, room: 80, food: 5, need: 4, grow: 0.45, eats: { grass: 1 } },
    wildebeest: { name: 'Wildebeest', kind: 'grazer', level: 2, start: 20, room: 90, food: 4.5, need: 3.6, grow: 0.5, eats: { grass: 1 } },
    giraffe: { name: 'Giraffes', kind: 'grazer', level: 2, start: 14, room: 55, food: 6, need: 4.2, grow: 0.4, eats: { acacia: 1, shrub: 0.2 } },
    elephant: { name: 'Elephants', kind: 'grazer', level: 2, start: 10, room: 40, food: 10, need: 6, grow: 0.3, eats: { grass: 0.8, acacia: 1, shrub: 0.6 } },
    agama: { name: 'Agama lizards', kind: 'hunter', level: 3, start: 14, room: 33, food: 2, need: 1, grow: 0.6, eats: { hopper: 1, termite: 0.8 } },
    aardvark: { name: 'Aardvarks', kind: 'hunter', level: 3, start: 8, room: 27, food: 4, need: 2, grow: 0.4, eats: { termite: 1 } },
    mongoose: { name: 'Mongooses', kind: 'hunter', level: 3, start: 10, room: 39, food: 3, need: 1.5, grow: 0.5, eats: { hopper: 1, termite: 0.8, agama: 0.5 } },
    baboon: { name: 'Baboons', kind: 'hunter', level: 2.5, start: 12, room: 50, food: 5, need: 2, grow: 0.4, eats: { shrub: 1, grass: 0.4, hopper: 0.8, hare: 0.2 } },
    cheetah: { name: 'Cheetahs', kind: 'hunter', level: 3, start: 6, room: 26, food: 5, need: 6, grow: 0.42, eats: { impala: 1, hare: 0.8, warthog: 0.2 } },
    hyena: { name: 'Hyenas', kind: 'hunter', level: 3, start: 6, room: 28, food: 5, need: 6, grow: 0.4, eats: { wildebeest: 1, zebra: 0.7, impala: 0.5, warthog: 0.4 } },
    lion: { name: 'Lions', kind: 'hunter', level: 3, start: 6, room: 26, food: 6, need: 7, grow: 0.4, eats: { zebra: 1, wildebeest: 1, warthog: 0.7, giraffe: 0.3 } },
    leopard: { name: 'Leopards', kind: 'hunter', level: 3.5, start: 6, room: 24, food: 5, need: 6, grow: 0.4, eats: { impala: 1, baboon: 0.8, warthog: 0.6, hare: 0.3 } },
    python: { name: 'Pythons', kind: 'hunter', level: 3.5, start: 6, room: 30, food: 4, need: 3, grow: 0.42, eats: { hare: 1, mongoose: 0.8, agama: 0.3 } },
    martial: { name: 'Martial eagles', kind: 'hunter', level: 4, start: 6, room: 22, food: 3, need: 3.6, grow: 0.42, eats: { mongoose: 1, agama: 0.9, python: 0.6, hare: 0.25 } },
  };
  const ids = Object.keys(SP), eats = id => Object.keys(SP[id].eats || {}), eatenBy = id => ids.filter(p => SP[p].eats && SP[p].eats[id]);
  // Every animal can be a player's star. points: for each one alive at the end of every season. The further from the grass, the more it is worth.
  const STARS = {
    termite: { points: 3, hard: 1, why: 'Eats grass and trees. Many animals dig up its nests.' },
    hopper: { points: 3, hard: 1, why: 'Breeds fast, but almost every small hunter eats it.' },
    hare: { points: 4, hard: 1, why: 'Breeds fast on grass and bushes. Many hunters are after it.' },
    warthog: { points: 9, hard: 1, why: 'Digs up grass and roots. Lions and leopards hunt it.' },
    impala: { points: 8, hard: 1, why: 'Eats grass and bushes, but cheetahs and leopards love it.' },
    zebra: { points: 14, hard: 1, why: 'Only needs grass, but lions and hyenas are after it.' },
    wildebeest: { points: 10, hard: 1, why: 'Only needs grass. Big herds, and big hunters.' },
    giraffe: { points: 14, hard: 1, why: 'Reaches the treetops. Few animals can hunt it.' },
    elephant: { points: 11, hard: 1, why: 'Eats every plant, and nothing hunts it. Slow to breed.' },
    baboon: { points: 15, hard: 2, why: 'Eats plants and small animals, so it has back-up food. Watch for leopards.' },
    agama: { points: 16, hard: 2, why: 'A small lizard that needs insects. Eagles hunt it.' },
    mongoose: { points: 17, hard: 2, why: 'Eats insects and lizards. Pythons and eagles hunt it.' },
    aardvark: { points: 18, hard: 2, why: 'Eats only termites, so everything depends on their nests.' },
    cheetah: { points: 24, hard: 3, why: 'Needs hares, impala or warthogs, and they need plants.' },
    hyena: { points: 25, hard: 3, why: 'Hunts four kinds of plant eater, so it can switch.' },
    lion: { points: 26, hard: 3, why: 'Needs big plant eaters, and they need a lot of grass.' },
    leopard: { points: 27, hard: 3, why: 'Hunts four different animals, so it copes if one is lost.' },
    python: { points: 31, hard: 3, why: 'Eats hares, mongooses and lizards. Watch for eagles.' },
    martial: { points: 34, hard: 4, why: 'Hunts the hunters. You have to build the longest food chain.' },
  };

  // Events change numbers straight away (mul), or how fast plants grow this season (sun).
  const EVENTS = {
    rain: { name: 'Good rains', good: true, text: 'Every plant grows fast.', mul: { grass: 1.35, shrub: 1.3, acacia: 1.25 }, sun: 1.6 },
    babies: { name: 'Easy birthing season', good: true, text: 'The weather is mild, so more of the young plant eaters live.', mul: { hare: 1.4, impala: 1.4, zebra: 1.35, wildebeest: 1.4, warthog: 1.4, giraffe: 1.3, elephant: 1.2 } },
    migration: { name: 'The herds arrive', good: true, text: 'Wildebeest and zebras walk in from the south.', mul: { wildebeest: 1.6, zebra: 1.5 }, add: { wildebeest: 10 } },
    rangers: { name: 'Rangers on patrol', good: true, text: 'Poachers stay away. Large animals do well.', mul: { elephant: 1.3, lion: 1.3, leopard: 1.3, cheetah: 1.3, giraffe: 1.2 } },
    insects: { name: 'Insect boom', good: true, text: 'Warm, wet weather hatches millions of insects.', mul: { hopper: 1.9, termite: 1.7 } },
    drought: { name: 'Drought', good: false, text: 'The rain does not come. Plants die back.', mul: { grass: 0.45, shrub: 0.6, acacia: 0.8 }, sun: 0.35 },
    fire: { name: 'Bushfire', good: false, text: 'Fire burns the grass and bushes. Small, slow animals can’t outrun it.', mul: { grass: 0.25, shrub: 0.35, acacia: 0.75, hopper: 0.4, agama: 0.5, hare: 0.7, python: 0.7, mongoose: 0.8 } },
    locusts: { name: 'Locust swarm', good: false, text: 'Locusts strip the plants. They are related to grasshoppers, so insect eaters have a feast.', mul: { grass: 0.5, shrub: 0.6, acacia: 0.8, hopper: 1.8 } },
    poachers: { name: 'Poachers', good: false, text: 'People hunt illegally for tusks, skins and meat.', mul: { elephant: 0.55, lion: 0.7, leopard: 0.6, cheetah: 0.7, zebra: 0.75, giraffe: 0.7, impala: 0.8 } },
    plague: { name: 'Cattle plague', good: false, text: 'A virus spreads from farm cattle to wild animals with hooves.', mul: { wildebeest: 0.4, giraffe: 0.6, warthog: 0.5, impala: 0.7 } },
    distemper: { name: 'Distemper', good: false, text: 'A dog virus spreads to wild hunters.', mul: { lion: 0.65, hyena: 0.7, leopard: 0.75, cheetah: 0.75 } },
    flood: { name: 'Flash flood', good: false, text: 'Burrows and nests fill with water.', mul: { termite: 0.5, hare: 0.6, mongoose: 0.6, aardvark: 0.5, warthog: 0.7, agama: 0.6, python: 0.75 } },
  };
  const DECK = Object.keys(EVENTS);

  // ---- a different web every game ---------------------------------------------------------------------------------------------
  // The same code always gives the same random numbers, so a class can all play the same web.
  const seeded = code => { let a = (code * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const SIZE = 15, MAIN = 0.6; // species in each game, and how good a food must be to live on
  const mains = i => eats(i).filter(f => SP[i].eats[f] >= MAIN);
  // Picks the species for one game around the players' animals. Each star gets two good foods (if it has two) and something that hunts it, and
  // every animal has a chain of good foods leading back to a plant.
  function web(stars, random) {
    const rnd = random || Math.random, pick = l => l[Math.floor(rnd() * l.length)];
    for (;;) {
      const p = new Set(), add = i => { p.add(i); if (SP[i].eats && !mains(i).some(f => p.has(f))) add(pick(mains(i))); }, more = l => { const c = l.filter(i => !p.has(i)); if (c.length) add(pick(c)); };
      stars.forEach(add);
      stars.forEach(s => { while (mains(s).filter(f => p.has(f)).length < Math.min(2, mains(s).length)) more(mains(s)); const h = eatenBy(s); if (h.length && !h.some(i => p.has(i))) add(pick(h)); });
      while (p.size < SIZE) { const c = ids.filter(i => !p.has(i) && (!SP[i].eats || mains(i).some(f => p.has(f)))); p.add(pick(c)); }
      const l = ids.filter(i => p.has(i)), kinds = k => l.filter(i => SP[i].kind === k), used = i => l.filter(e => SP[e].eats && SP[e].eats[i] >= MAIN).length;
      if (l.length === SIZE && kinds('plant').length >= 2 && kinds('grazer').length >= 4 && kinds('hunter').length >= 3 && kinds('plant').every(i => used(i) >= 2)) return l;
    }
  }

  // pool: the species in this game. order: who takes each turn, if it isn't the usual order (the tutorial uses this).
  const create = o => ({ n: {}, stars: o.stars, pool: o.pool || ids, order: o.order, score: o.stars.map(() => 0), history: [], seen: {}, plays: o.order ? o.order.length : (o.rounds || 8) * o.stars.length, turn: 0, deck: [] });
  const clone = g => Object.assign({}, g, { n: Object.assign({}, g.n), score: [...g.score], history: g.history, seen: Object.assign({}, g.seen), deck: [...g.deck] });
  const PATCH = 0.07, sprout = g => { const f = g.pool.find(i => SP[i].kind === 'plant'); g.n[f] = SP[f].start * PATCH; return f; };
  // You can't add more of your own animal while any are alive. The only way to grow them is to grow the web that feeds them.
  const locked = (g, id) => id === g.stars[player(g)] && g.n[id] > 0;
  // One card is turned face up at the start of each turn. The deck holds only events that would matter to this web, and is shuffled again when it runs out.
  const hits = (g, k) => g.pool.filter(i => EVENTS[k].mul[i]);
  function deal(g, random) { const rnd = random || Math.random; if (!g.deck.length) g.deck = DECK.filter(k => hits(g, k).length > 1); return g.deck.splice(Math.floor(rnd() * g.deck.length), 1)[0]; }
  // Players take turns. On completely bare ground the second player did much better, because they used the plants their rival had just put in.
  // Starting with a small patch of one plant makes it close to even.
  const player = g => (g.order ? g.order[Math.min(g.turn, g.plays - 1)] : g.turn % g.stars.length), over = g => g.turn >= g.plays;
  const REACH = { plant: 1.1, animal: 0.75 }; // the share of a food that can be found in a season
  const BOOST = 0.7; // adding more of a species brings this share of a first group

  // One season. Returns what happened to each species: { before, after, fed (0 to 1), eaten (0 to 1), foods, hunters }.
  function season(g, sun) {
    const n = g.n, live = ids.filter(i => n[i] > 0), info = {}, STEPS = 10, dt = 1 / STEPS;
    live.forEach(i => { info[i] = { before: n[i], got: 0, want: 0, eaten: 0, foods: {}, hunters: {} }; });
    for (let s = 0; s < STEPS; s++) {
      const demand = {}, fed = {}, loss = {}; live.forEach(i => { demand[i] = 0; loss[i] = 0; });
      const share = {};
      live.forEach(i => {
        if (!SP[i].eats) return; const reach = eats(i).filter(f => n[f] > 0).map(f => [f, SP[i].eats[f] * SP[f].food * n[f]]), all = reach.reduce((a, r) => a + r[1], 0); share[i] = [];
        const want = SP[i].need * n[i] * dt; reach.forEach(([f, v]) => { const w = want * v / all; share[i].push([f, w]); demand[f] += w; });
      });
      live.forEach(i => {
        if (!SP[i].eats) return; const want = SP[i].need * n[i] * dt; let got = 0;
        share[i].forEach(([f, w]) => { const can = SP[f].food * n[f] * (SP[f].kind === 'plant' ? REACH.plant : REACH.animal) * dt * Math.min(1, SP[i].eats[f] + 0.3), take = demand[f] ? w * (1 - Math.exp(-can / demand[f])) : 0; got += take; loss[f] += take / SP[f].food; info[i].foods[f] = (info[i].foods[f] || 0) + take; info[f].hunters[i] = (info[f].hunters[i] || 0) + take / SP[f].food; });
        fed[i] = want ? got / want : 0; info[i].got += got; info[i].want += want;
      });
      live.forEach(i => {
        const p = SP[i]; let r;
        if (p.kind === 'plant') r = p.grow * (sun || 1) * (1 - n[i] / p.room);
        else { const ENOUGH = 0.5, f = fed[i]; r = f >= ENOUGH ? p.grow * ((f - ENOUGH) / (1 - ENOUGH)) * 1.25 : -(f < 0.02 ? 2.8 : 1.7) * (ENOUGH - f) / ENOUGH; r -= p.grow * 0.8 * Math.pow(n[i] / p.room, 2); }
        info[i].eaten += loss[i]; n[i] = Math.max(0, n[i] * Math.exp(r * dt) - loss[i]);
      });
    }
    live.forEach(i => { const lone = SP[i].kind === 'plant' ? 8 : SP[i].start * 0.18; if (n[i] < lone) n[i] = 0; Object.assign(info[i], { after: n[i], fed: info[i].want ? info[i].got / info[i].want : 1 }); });
    return info;
  }

  // Why a species went up or down this season, in a short sentence.
  function why(g, id, info) {
    const q = info[id]; if (!q) return ''; const p = SP[id], ch = q.after / q.before, low = i => SP[i].name.toLowerCase(), top = o => Object.keys(o).sort((a, b) => o[b] - o[a])[0];
    const h = top(q.hunters), f = top(q.foods);
    if (p.eats && !Object.keys(q.foods).length) return `had nothing to eat. They need ${eats(id).filter(i => g.pool.includes(i)).map(low).join(' or ')}`;
    if (p.eats && q.fed < 0.5) return `went hungry. There wasn’t enough ${f ? low(f) : 'food'}`;
    if (ch < 0.97) return q.eaten > q.before * 0.12 ? `were eaten by ${low(h)}` : p.eats ? (q.fed < 0.75 ? 'were short of food' : 'ran out of room') : 'had a poor growing season';
    if (ch > 1.03) return p.eats ? `had plenty of ${low(f)} to eat` : q.eaten > q.before * 0.02 ? 'grew faster than they were eaten' : 'had room to grow';
    return 'stayed about the same';
  }

  // One turn: act, then a season passes, then both players score. act: { type: 'add', id } or { type: 'event', id } or { type: 'pass' }.
  function play(g, act) {
    if (act.type === 'add' && locked(g, act.id)) throw new Error('You can’t add your own animal while any are alive');
    const before = Object.assign({}, g.n), who = player(g); let sun = 1; const change = {};
    if (act.type === 'add') { const p = SP[act.id], more = g.n[act.id] > 0 ? p.start * BOOST : p.start; g.n[act.id] = (g.n[act.id] || 0) + more; g.seen[act.id] = true; change[act.id] = 1; }
    if (act.type === 'event') { const e = EVENTS[act.id]; sun = e.sun || 1; Object.keys(e.mul).forEach(i => { if (g.n[i] > 0) { g.n[i] *= e.mul[i]; change[i] = e.mul[i]; } }); Object.keys(e.add || {}).forEach(i => { if (g.pool.includes(i)) { g.n[i] = (g.n[i] || 0) + e.add[i]; change[i] = 1.5; } }); }
    const mid = Object.assign({}, g.n), info = season(g, sun);
    const gain = g.stars.map(s => Math.round(g.n[s] || 0) * STARS[s].points); gain.forEach((v, i) => { g.score[i] += v; });
    g.turn++; g.history = g.history.concat([{ n: Object.assign({}, g.n), score: [...g.score], act, who }]);
    return { before, mid, info, gain, change, who, act, died: Object.keys(info).filter(i => !g.n[i]) };
  }

  // ---- the computer player ---------------------------------------------------------------------------------------------------
  // Tries each move, lets the web run on, and counts the points. level 'easy' looks one season ahead and often misses the best move.
  function value(g, me, ahead) {
    const h = clone(g); let v = 0; const left = Math.min(ahead, h.plays - h.turn), other = 1 - me;
    for (let k = 0; k < left; k++) { season(h, 1); const w = Math.pow(0.95, k); v += w * (h.n[h.stars[me]] || 0) * STARS[h.stars[me]].points; if (h.stars.length > 1) v -= 0.6 * w * (h.n[h.stars[other]] || 0) * STARS[h.stars[other]].points; }
    // Early on, food for the star matters more than points.
    const s = h.stars[me], supply = eats(s).reduce((a, f) => a + SP[s].eats[f] * SP[f].food * (h.n[f] || 0), 0), need = SP[s].need * SP[s].room * 0.6;
    const chain = i => (SP[i].eats ? eats(i).reduce((a, f) => a + SP[i].eats[f] * SP[f].food * (h.n[f] || 0), 0) / (SP[i].need * SP[i].room) : 1);
    v += Math.min(1, supply / need) * STARS[s].points * SP[s].room * Math.min(left, 4) * 0.5;
    eats(s).forEach(f => { v += Math.min(1, chain(f)) * SP[s].eats[f] * STARS[s].points * SP[s].room * 0.12 * Math.min(left, 4); });
    return v;
  }
  function choose(g, card, level, random) {
    const me = player(g), rnd = random || Math.random, moves = g.pool.filter(id => !locked(g, id)).map(id => ({ type: 'add', id })).concat(card ? [{ type: 'event', id: card }] : []);
    const scored = moves.map(m => { const h = clone(g); play(h, m); return { m, v: value(h, me, level === 'easy' ? 2 : 6) + h.score[me] - g.score[me] }; }).sort((a, b) => b.v - a.v);
    if (level === 'easy') return scored[Math.floor(Math.pow(rnd(), 1.6) * 5)].m;
    return scored[0].m;
  }

  return { SP, ids, eats, eatenBy, mains, STARS, EVENTS, DECK, SIZE, seeded, web, create, clone, sprout, player, locked, hits, deal, over, season, why, play, choose, BOOST };
});
