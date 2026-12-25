// node food-web/tests/model.test.js
const assert = require('assert');
const G = require('../rules.js')(require('../savanna.js'));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const game = (star, acts) => { const g = G.create({ stars: [star], rounds: 12 }); acts.forEach(id => G.play(g, id ? { type: 'add', id } : { type: 'pass' })); return g; };
const STARS = Object.keys(G.STARS), match = (a, b, rounds) => { const g = G.create({ stars: [a, b], rounds, pool: G.web([a, b], rnd) }); G.sprout(g); return g; };
const playOut = (g, level) => { while (!G.over(g)) G.play(g, G.choose(g, G.deal(g, rnd), level(G.player(g)), rnd)); return g; };
test('food lists only name real species, and nothing eats itself', () => G.ids.forEach(i => G.eats(i).forEach(f => { assert(G.SP[f], f); assert(f !== i); })));
test('events only name real species', () => G.DECK.forEach(k => Object.keys(G.EVENTS[k].mul).forEach(i => assert(G.SP[i], i))));
test('every animal released onto bare ground dies out in one season', () => G.ids.filter(i => G.SP[i].eats).forEach(i => { const g = game('lion', [i]); assert(!g.n[i], i); }));
test('zebras live once there is grass, and lions live once there are zebras', () => { assert(game('zebra', ['grass', 'zebra']).n.zebra > 18); assert(game('lion', ['grass', 'zebra', 'wildebeest', 'lion', '']).n.lion > 6); assert(!game('lion', ['grass', 'lion']).n.lion); });
test('points per animal go up along the chain', () => { const s = G.STARS; Object.keys(s).forEach(a => Object.keys(s).forEach(b => { if (G.SP[a].level < G.SP[b].level) assert(s[a].points < s[b].points, a + b); })); });
test('taking away the grass brings the hunters down', () => { const g = game('lion', ['grass', 'zebra', 'wildebeest', 'lion']); let was = 0; for (let k = 0; k < 4; k++) { G.season(g, 1); was = g.n.lion; } g.n.grass = 0; for (let k = 0; k < 4; k++) G.season(g, 1); assert(!g.n.zebra && !g.n.lion && was > 8); });
test('you can only add your own animal when none are left', () => {
  const g = game('lion', ['grass', 'zebra', 'lion']); assert(G.locked(g, 'lion')); assert.throws(() => G.play(g, { type: 'add', id: 'lion' })); assert(!G.locked(g, 'zebra')); g.n.lion = 0; assert(!G.locked(g, 'lion'));
  const two = G.create({ stars: ['lion', 'zebra'] }); two.n = { lion: 5, zebra: 9 }; assert(G.locked(two, 'lion') && !G.locked(two, 'zebra')); two.turn = 1; assert(!G.locked(two, 'lion') && G.locked(two, 'zebra'));
});
test('1,000 random webs: 15 species, and everything in them can be fed', () => { for (let k = 0; k < 1000; k++) { const a = STARS[k % 19], b = STARS[(k + 1 + (k % 18)) % 19], w = G.web([a, b], rnd); assert.strictEqual(new Set(w).size, G.SIZE); assert(w.includes(a) && w.includes(b));
  const fed = new Set(w.filter(i => !G.SP[i].eats)); for (let j = 0; j < G.SIZE; j++) w.forEach(i => { if (G.mains(i).some(f => fed.has(f))) fed.add(i); }); assert.strictEqual(fed.size, G.SIZE, w.join());
  [a, b].forEach(s => { assert(G.mains(s).filter(f => w.includes(f)).length >= Math.min(2, G.mains(s).length), s); if (G.eatenBy(s).length) assert(G.eatenBy(s).some(h => w.includes(h)), s); }); } });
test('webs differ from game to game, but the same web number gives the same web', () => { const w = c => G.web(['lion', 'zebra'], G.seeded(c)).join(); assert.strictEqual(w(12), w(12)); assert(new Set(Array.from({ length: 100 }, (_, i) => w(i + 1))).size > 80); });
test('every card in the deck matters to the web, and none comes back until the deck runs out', () => { for (let k = 0; k < 60; k++) { const g = match(STARS[k % 19], STARS[(k + 5) % 19]), first = G.deal(g, rnd), size = g.deck.length + 1, seen = [first]; for (let j = 1; j < size; j++) seen.push(G.deal(g, rnd)); assert.strictEqual(new Set(seen).size, size); assert(size >= 6, String(size)); seen.forEach(e => assert(G.hits(g, e).length > 1)); } });
test('numbers stay sensible in 150 games of random moves', () => { for (let k = 0; k < 150; k++) { const g = match(STARS[k % 19], STARS[(k + 3) % 19]); while (!G.over(g)) { const card = G.deal(g, rnd), open = g.pool.filter(i => !G.locked(g, i)), act = rnd() < 0.7 ? { type: 'add', id: open[Math.floor(rnd() * open.length)] } : { type: 'event', id: card }, r = G.play(g, act); G.ids.forEach(i => { const v = g.n[i] || 0; assert(v >= 0 && v < G.SP[i].room * 2.2 && Number.isFinite(v), `${i} ${v}`); if (v) assert(g.pool.includes(i), i); }); Object.keys(r.info).forEach(i => assert(G.why(g, i, r.info).length > 5)); } } });
test('the expert usually beats the beginner', () => { let win = 0; const all = 57; for (let k = 0; k < all; k++) { const exp = k % 2, g = playOut(match(STARS[k % 19], STARS[(k + 1 + (k % 5)) % 19]), p => (p === exp ? 'hard' : 'easy')); if (g.score[exp] > g.score[1 - exp]) win++; } console.log(`   expert won ${win} of ${all}`); assert(win / all > 0.65); });
test('both players get the same number of turns', () => [5, 8].forEach(r => { const g = match('lion', 'zebra', r), c = [0, 0]; while (!G.over(g)) { c[G.player(g)]++; g.turn++; } assert.deepStrictEqual(c, [r, r]); }));
test('every animal can win for an expert, and going first is not a huge advantage', () => { let first = 0; const w = {}; STARS.forEach(a => STARS.forEach(b => { if (a === b) return; const g = playOut(match(a, b), () => 'hard'), one = g.score[0] > g.score[1]; if (one) first++; const x = one ? a : b; w[x] = (w[x] || 0) + 1; })); console.log(`   first player won ${first} of 342. Wins out of 36: ${STARS.map(i => `${i} ${w[i] || 0}`).join(', ')}`); assert(first > 137 && first < 212); STARS.forEach(i => assert(w[i] >= 4, i)); });
test('the tutorial shows what it says, whichever choices a student makes', () => ['zebra', 'wildebeest'].forEach(herd => ['grass', 'zebra', 'wildebeest'].forEach(more => ['rain', 'grass', 'zebra', 'wildebeest'].forEach(last => {
  const g = G.create({ stars: ['lion', 'hyena'], pool: ['grass', 'zebra', 'wildebeest', 'hyena', 'lion'], order: [0, 0, 0, 0, 1, 0, 1, 0] }), t = (type, id) => G.play(g, { type, id }), up = (r, i) => g.n[i] > r.info[i].before;
  assert(!t('add', 'lion').info.lion.after); assert(up(t('add', 'grass'), 'grass')); assert(up(t('add', herd), herd)); assert(t('add', 'lion').gain[0] > 0); assert(t('add', 'hyena').gain[1] > 0); assert(up(t('add', more), 'lion'));
  const f = t('event', 'fire'); assert(g.n.grass < f.before.grass * 0.5 && g.n[herd] < f.before[herd] && g.n.lion > 0); t(last === 'rain' ? 'event' : 'add', last); assert(G.over(g) && g.n.lion > 0 && g.n.hyena > 0);
}))));
console.log(`${n} tests passed`);
