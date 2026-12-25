// node food-web/tests/model.test.js
const assert = require('assert');
const M = require('../model.js'), G = require('../savanna.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const end = o => { const r = M.run(Object.assign({ years: 12 }, o)); return r[r.length - 1]; };
const T = (x, i) => M.trend(x[i]);
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---- the grassland web
test('left alone, nothing changes', () => { const x = end({}); M.ids.forEach(i => assert(Math.abs(x[i] - 1) < 1e-9)); });
test('every eater has food, plants have none, and arrows go up from food to eater', () => { M.ids.forEach(i => assert.strictEqual(M.eats(i).length === 0, M.SPECIES[i].level === 1, i)); M.ids.forEach(i => { const d = M.LINKS.filter(l => l[1] === i).reduce((a, l) => a + l[2], 0); if (d) assert(Math.abs(d - 1) < 1e-9, i); }); });
test('no dingoes: more kangaroos, less grass, fewer grasshoppers', () => { const x = end({ hold: { dingo: 0 } }); assert.strictEqual(T(x, 'kangaroo'), 'up'); assert.strictEqual(T(x, 'grass'), 'down'); assert.strictEqual(T(x, 'hopper'), 'down'); });
test('no snakes: more mice, less grass, fewer eagles (as on the Stage 4 page)', () => { const x = end({ hold: { snake: 0 } }); assert.strictEqual(T(x, 'mouse'), 'up'); assert(x.grass < 1); assert.strictEqual(T(x, 'hopper'), 'down'); assert.strictEqual(T(x, 'eagle'), 'down'); });
test('half the mice: fewer snakes, more bearded dragons', () => { const x = end({ hold: { mouse: 0.5 } }); assert.strictEqual(T(x, 'snake'), 'down'); assert.strictEqual(T(x, 'lizard'), 'up'); });
test('no grass: everything that eats only grass dies out', () => { const x = end({ years: 20, hold: { grass: 0 } }); ['hopper', 'mouse', 'kangaroo', 'dingo'].forEach(i => assert.strictEqual(x[i], 0, i)); assert(x.caterpillar > 0.9); });
test('drought lowers everything, and the eagles change last', () => { const r = M.run({ years: 12, sun: 0.5 }), z = r[r.length - 1], half = i => r.findIndex(x => x[i] <= (1 + z[i]) / 2); M.ids.forEach(i => { assert.strictEqual(T(z, i), 'down', i); if (i !== 'eagle') assert(half(i) < half('eagle'), i); }); });
test('a simple web loses its snakes and the bigger web keeps some', () => { const s = end({ hold: { mouse: 0 }, ids: ['grass', 'mouse', 'snake'], links: [['grass', 'mouse', 1, 0.5], ['mouse', 'snake', 1, 0.5]] }), b = end({ hold: { mouse: 0 } }); assert.strictEqual(s.snake, 0); assert(b.snake > 0.2); });
test('small changes make smaller waves than big ones', () => M.ids.forEach(i => { const move = v => { const x = end({ hold: { [i]: v } }); return M.ids.filter(k => k !== i).reduce((a, k) => a + Math.abs(x[k] - 1), 0); }; assert(move(0.8) < move(0.5) && move(0.5) < move(0), i); }));
test('every change has a reason to show', () => M.ids.forEach(i => [0, 0.5, 1.5].forEach(v => { const x = end({ hold: { [i]: v } }); M.ids.forEach(k => { if (k !== i && T(x, k) !== 'same') assert(M.reasons(x, k).length, `${i} ${v} ${k}`); }); })));
test('each goal in Pull a string can be reached', () => { const c = (i, v) => { const x = end({ hold: { [i]: v } }); return M.ids.filter(k => T(x, k) !== 'same').length; }; assert(M.ids.some(i => c(i, 0) >= 9)); assert(c('eagle', 0) <= 5); });
test('arrow checks', () => { assert.strictEqual(M.arrow('grass', 'kangaroo'), 'right'); assert.strictEqual(M.arrow('kangaroo', 'grass'), 'backwards'); assert.strictEqual(M.arrow('gum', 'eagle'), 'none'); });

// ---- energy
test('the 10% rule and the land it needs', () => { assert(Math.abs(M.energyAt(5) - 1) < 1e-9); [4, 5, 6, 7].forEach(l => assert(Math.abs(M.land(l + 1) / M.land(l) - 10) < 1e-6)); });
test('level 5 fits in the biggest park, ten times the plants buys one more level', () => { assert.strictEqual(M.top(), 5); assert.strictEqual(M.top({ plants: 10 }), 6); assert.strictEqual(M.top({ pass: 0.2 }), 7); assert.strictEqual(M.top({ pass: 0.05 }), 4); });

// ---- Savanna Rivals
const game = (star, acts) => { const g = G.create({ stars: [star], rounds: 12 }); acts.forEach(id => G.play(g, { type: 'add', id })); return g; };
test('food lists only name real species, and nothing eats itself', () => G.ids.forEach(i => G.eats(i).forEach(f => { assert(G.SP[f], f); assert(f !== i); })));
test('events only name real species', () => G.DECK.forEach(k => Object.keys(G.EVENTS[k].mul).forEach(i => assert(G.SP[i], i))));
test('every animal released onto bare ground dies out in one season', () => G.ids.filter(i => G.SP[i].eats).forEach(i => { const g = game('lion', [i]); assert(!g.n[i], i); }));
test('zebras live once there is grass, and lions live once there are zebras', () => { assert(game('zebra', ['grass', 'zebra']).n.zebra > 18); assert(game('lion', ['grass', 'zebra', 'wildebeest', 'lion', 'lion']).n.lion > 6); assert(!game('lion', ['grass', 'lion']).n.lion); });
test('points per animal go up along the chain', () => { const s = G.STARS; Object.keys(s).forEach(a => Object.keys(s).forEach(b => { if (G.SP[a].level < G.SP[b].level) assert(s[a].points < s[b].points, a + b); })); });
test('taking away the grass brings the hunters down', () => { const g = game('lion', ['grass', 'zebra', 'wildebeest', 'lion']); let was = 0; for (let k = 0; k < 4; k++) { G.season(g, 1); was = g.n.lion; } g.n.grass = 0; for (let k = 0; k < 4; k++) G.season(g, 1); assert(!g.n.zebra && !g.n.lion && was > 8); });
test('numbers stay sensible in 150 games of random moves', () => { for (let k = 0; k < 150; k++) { const s = Object.keys(G.STARS), g = G.create({ stars: [s[k % 7], s[(k + 3) % 7]] }); while (!G.over(g)) { const act = rnd() < 0.7 ? { type: 'add', id: G.ids[Math.floor(rnd() * G.ids.length)] } : { type: 'event', id: G.draw2(rnd)[0] }, r = G.play(g, act); G.ids.forEach(i => { const v = g.n[i] || 0; assert(v >= 0 && v < G.SP[i].room * 2.2 && Number.isFinite(v), `${i} ${v}`); }); Object.keys(r.info).forEach(i => assert(G.why(g, i, r.info).length > 5)); } } });
test('the expert usually beats the beginner', () => {
  const s = Object.keys(G.STARS); let win = 0, all = 0; for (let k = 0; k < 28; k++) { const a = s[k % 7], b = s[(k + 1 + (k % 5)) % 7]; if (a === b) continue; const g = G.create({ stars: [a, b] }), exp = k % 2; while (!G.over(g)) G.play(g, G.choose(g, G.draw2(rnd), G.player(g) === exp ? 'hard' : 'easy', rnd)); all++; if (g.score[exp] > g.score[1 - exp]) win++; }
  console.log(`   expert won ${win} of ${all}`); assert(win / all > 0.65);
});
test('both players get the same number of turns', () => [5, 8].forEach(r => { const g = G.create({ stars: ['lion', 'zebra'], rounds: r }), c = [0, 0]; while (!G.over(g)) { c[G.player(g)]++; g.turn++; } assert.deepStrictEqual(c, [r, r]); }));
test('every animal can win for an expert, and going first is not a huge advantage', () => { let first = 0; const w = {}, s = Object.keys(G.STARS); s.forEach((a, i) => s.forEach((b, j) => { if (i === j) return; const g = G.create({ stars: [a, b] }); while (!G.over(g)) G.play(g, G.choose(g, G.draw2(rnd), 'hard', rnd)); if (g.score[0] > g.score[1]) first++; w[g.score[0] > g.score[1] ? a : b] = 1; })); console.log(`   first player won ${first} of 42`); assert(first > 12 && first < 34); s.forEach(i => assert(w[i], i)); });
console.log(`${n} tests passed`);
