// node foodweb-frenzy/tests/rules.test.js          every location (about a minute)
// node foodweb-frenzy/tests/rules.test.js coast    one location
const assert = require('assert');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const PLACES = ['savanna', 'coast', 'rainforest'], only = process.argv[2]; if (only) assert(PLACES.includes(only), only);

// ---- the rules that every location has to keep ----
(only ? [only] : PLACES).forEach(id => {
console.log(id); const G = require('../rules.js')(require(`../${id}.js`));
const game = (star, acts) => { const g = G.create({ stars: [star], rounds: 12 }); acts.forEach(id => G.play(g, id ? { type: 'add', id } : { type: 'pass' })); return g; };
const STARS = Object.keys(G.STARS), N = STARS.length, match = (a, b, rounds) => { const g = G.create({ stars: [a, b], rounds, pool: G.web([a, b], rnd) }); G.sprout(g); return g; };
const playOut = (g, level) => { while (!G.over(g)) G.play(g, G.choose(g, G.deal(g, rnd), level(G.player(g)), rnd)); return g; };
test('food lists only name real species, and nothing eats itself', () => G.ids.forEach(i => G.eats(i).forEach(f => { assert(G.SP[f], f); assert(f !== i); })));
test('events only name real species', () => G.DECK.forEach(k => Object.keys(G.EVENTS[k].mul).forEach(i => assert(G.SP[i], i))));
test('every animal released onto bare ground dies out in one season', () => G.ids.filter(i => G.SP[i].eats).forEach(i => { const g = game(STARS[0], [i]); assert(!g.n[i], i); }));
test('points per animal go up along the chain', () => { const s = G.STARS; Object.keys(s).forEach(a => Object.keys(s).forEach(b => { if (G.SP[a].level < G.SP[b].level) assert(s[a].points < s[b].points, a + b); })); });
test('1,000 random webs: 15 species, and everything in them can be fed', () => { for (let k = 0; k < 1000; k++) { const a = STARS[k % N], b = STARS[(k + 1 + (k % (N - 1))) % N], w = G.web([a, b], rnd); assert.strictEqual(new Set(w).size, G.SIZE); assert(w.includes(a) && w.includes(b));
  const fed = new Set(w.filter(i => !G.SP[i].eats)); for (let j = 0; j < G.SIZE; j++) w.forEach(i => { if (G.mains(i).some(f => fed.has(f))) fed.add(i); }); assert.strictEqual(fed.size, G.SIZE, w.join());
  [a, b].forEach(s => { assert(G.mains(s).filter(f => w.includes(f)).length >= Math.min(2, G.mains(s).length), s); if (G.eatenBy(s).length) assert(G.eatenBy(s).some(h => w.includes(h)), s); }); } });
test('webs differ from game to game, but the same web number gives the same web', () => { const w = c => G.web([STARS[0], STARS[STARS.length - 1]], G.seeded(c)).join(); assert.strictEqual(w(12), w(12)); assert(new Set(Array.from({ length: 100 }, (_, i) => w(i + 1))).size > 80); });
test('a species goes down when every animal that eats it has nothing else to eat', () => {
  const chain = i => (G.SP[i].eats ? [...chain(G.mains(i)[0]), i] : (G.SP[i].from || []).concat(i));
  G.ids.filter(i => G.eatenBy(i).length > 1).forEach(i => {
    const g = G.create({ stars: [STARS[0]] }), add = k => { g.n[k] = (g.n[k] || 0) + G.SP[k].start; G.season(g, 1); }; chain(i).forEach(add); G.season(g, 1);
    const before = g.n[i]; G.eatenBy(i).forEach(add); let low = g.n[i]; for (let k = 0; k < 4; k++) { G.season(g, 1); low = Math.min(low, g.n[i]); } assert(low < before * 0.75, `${i} ${before} to ${low}`);
  });
});
test('every card in the deck matters to the web, and none comes back until the deck runs out', () => { for (let k = 0; k < 60; k++) { const g = match(STARS[k % N], STARS[(k + 5) % N]), first = G.deal(g, rnd), size = g.deck.length + 1, seen = [first]; for (let j = 1; j < size; j++) seen.push(G.deal(g, rnd)); assert.strictEqual(new Set(seen).size, size); assert(size >= 6, String(size)); seen.forEach(e => assert(G.hits(g, e).length > 1)); } });
test('numbers stay sensible in 150 games of random moves', () => { for (let k = 0; k < 150; k++) { const g = match(STARS[k % N], STARS[(k + 3) % N]); while (!G.over(g)) { const card = G.deal(g, rnd), open = g.pool.filter(i => !G.locked(g, i)), act = rnd() < 0.7 ? { type: 'add', id: open[Math.floor(rnd() * open.length)] } : { type: 'event', id: card }, r = G.play(g, act); G.ids.forEach(i => { const v = g.n[i] || 0; assert(v >= 0 && v < G.SP[i].room * 2.2 && Number.isFinite(v), `${i} ${v}`); if (v) assert(g.pool.includes(i), i); }); Object.keys(r.info).forEach(i => assert(G.why(g, i, r.info).length > 5)); } } });
test('the expert usually beats the beginner', () => { let win = 0; const all = 57; for (let k = 0; k < all; k++) { const exp = k % 2, g = playOut(match(STARS[k % N], STARS[(k + 1 + (k % 5)) % N]), p => (p === exp ? 'hard' : 'easy')); if (g.score[exp] > g.score[1 - exp]) win++; } console.log(`   expert won ${win} of ${all}`); assert(win / all > 0.65); });
test('both players get the same number of turns', () => [5, 8].forEach(r => { const g = match(STARS[0], STARS[1], r), c = [0, 0]; while (!G.over(g)) { c[G.player(g)]++; g.turn++; } assert.deepStrictEqual(c, [r, r]); }));
test('every animal can win for an expert, and going first is not a huge advantage', () => { let first = 0; const w = {}; STARS.forEach(a => STARS.forEach(b => { if (a === b) return; const g = playOut(match(a, b), () => 'hard'), one = g.score[0] > g.score[1]; if (one) first++; const x = one ? a : b; w[x] = (w[x] || 0) + 1; })); console.log(`   first player won ${first} of ${N * (N - 1)}. Wins out of ${2 * (N - 1)}: ${STARS.map(i => `${i} ${w[i] || 0}`).join(', ')}`); assert(first > 0.4 * N * (N - 1) && first < 0.62 * N * (N - 1)); STARS.forEach(i => assert(w[i] >= 4, i)); });
test('every species has a place in the picture, a chain back to a producer, and a level just above its food', () => { const l = G.place.ROWS.flatMap(r => r[2]); assert.deepStrictEqual([...l].sort(), [...G.ids].sort()); STARS.concat(G.ids.filter(i => !G.SP[i].eats)).forEach(i => assert(G.ids.includes(i))); assert.strictEqual(N, G.ids.filter(i => G.SP[i].eats).length); G.ids.filter(i => G.SP[i].eats).forEach(i => { const f = G.eats(i).map(k => G.SP[k].level); assert(G.SP[i].level > Math.min(...f) && G.SP[i].level <= Math.max(...f) + 1, i); }); G.place.cover.forEach(i => assert(G.SP[i], i)); G.place.dry.forEach(k => assert(G.EVENTS[k], k)); });
});

// ---- the savanna and the tutorial ----
if (!only || only === 'savanna') {
const G = require('../rules.js')(require('../savanna.js'));
const game = (star, acts) => { const g = G.create({ stars: [star], rounds: 12 }); acts.forEach(id => G.play(g, id ? { type: 'add', id } : { type: 'pass' })); return g; };
test('zebras live once there is grass, and lions live once there are zebras', () => { assert(game('zebra', ['grass', 'zebra']).n.zebra > 18); assert(game('lion', ['grass', 'zebra', 'wildebeest', 'lion', '']).n.lion > 6); assert(!game('lion', ['grass', 'lion']).n.lion); });
test('taking away the grass brings the hunters down', () => { const g = game('lion', ['grass', 'zebra', 'wildebeest', 'lion']); let was = 0; for (let k = 0; k < 4; k++) { G.season(g, 1); was = g.n.lion; } g.n.grass = 0; for (let k = 0; k < 4; k++) G.season(g, 1); assert(!g.n.zebra && !g.n.lion && was > 8); });
test('you can only add your own animal when none are left', () => {
  const g = game('lion', ['grass', 'zebra', 'lion']); assert(G.locked(g, 'lion')); assert.throws(() => G.play(g, { type: 'add', id: 'lion' })); assert(!G.locked(g, 'zebra')); g.n.lion = 0; assert(!G.locked(g, 'lion'));
  const two = G.create({ stars: ['lion', 'zebra'] }); two.n = { lion: 5, zebra: 9 }; assert(G.locked(two, 'lion') && !G.locked(two, 'zebra')); two.turn = 1; assert(!G.locked(two, 'lion') && G.locked(two, 'zebra'));
});
test('the tutorial shows what it says, whichever choices a student makes', () => ['zebra', 'wildebeest'].forEach(herd => ['grass', 'zebra', 'wildebeest'].forEach(more => ['rain', 'grass', 'zebra', 'wildebeest'].forEach(last => {
  const g = G.create({ stars: ['lion', 'hyena'], pool: ['grass', 'zebra', 'wildebeest', 'hyena', 'lion'], order: [0, 0, 0, 0, 1, 0, 1, 0] }), t = (type, id) => G.play(g, { type, id }), up = (r, i) => g.n[i] > r.info[i].before;
  assert(!t('add', 'lion').info.lion.after); assert(up(t('add', 'grass'), 'grass')); assert(up(t('add', herd), herd)); assert(t('add', 'lion').gain[0] > 0); assert(t('add', 'hyena').gain[1] > 0); assert(up(t('add', more), 'lion'));
  const f = t('event', 'fire'); assert(g.n.grass < f.before.grass * 0.5 && g.n[herd] < f.before[herd] && g.n.lion > 0); t(last === 'rain' ? 'event' : 'add', last); assert(G.over(g) && g.n.lion > 0 && g.n.hyena > 0);
}))));
}

// ---- the coast ----
if (!only || only === 'coast') {
const G = require('../rules.js')(require('../coast.js'));
test('the coast has a chain of six levels, and each link in it can be lived on', () => { const c = ['plankton', 'krill', 'sardine', 'squid', 'seal', 'shark']; for (let i = 1; i < c.length; i++) assert(G.mains(c[i]).includes(c[i - 1]), c[i]); });
test('too many urchins bring the kelp down, and gropers bring it back', () => {
  const run = add => { const g = G.create({ stars: ['crab'] }); g.n = { kelp: 400, urchin: 90 }; if (add) g.n.groper = 20; for (let k = 0; k < 6; k++) G.season(g, 1); return g.n; }, without = run(false), withG = run(true);
  assert(withG.urchin < without.urchin && withG.kelp > without.kelp * 1.2, JSON.stringify([without, withG]));
});
}

// ---- the rainforest ----
if (!only || only === 'rainforest') {
const G = require('../rules.js')(require('../rainforest.js'));
const run = (n, k) => { const g = G.create({ stars: ['worm'] }); g.n = Object.assign({}, n); let info; for (let i = 0; i < k; i++) info = G.season(g, 1); return { g, info }; };
test('leaf litter builds up under trees and rots away without them', () => { assert(run({ leaf: 300, litter: 170 }, 3).g.n.litter > 250); const { g, info } = run({ litter: 170 }, 3); assert(g.n.litter < 100); assert(/no trees/.test(G.why(g, 'litter', info))); });
test('losing the trees reaches the bandicoots, through the litter and the worms', () => { const web = { litter: 300, worm: 80, bandicoot: 20 }, a = run(Object.assign({ leaf: 400 }, web), 6).g.n, b = run(web, 6).g.n; assert(b.worm < a.worm * 0.6 && b.bandicoot < a.bandicoot * 0.6, JSON.stringify([a, b])); });
}
console.log(`${n} tests passed`);
