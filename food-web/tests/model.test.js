// node food-web/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const end = o => { const r = M.run(Object.assign({ years: 12 }, o)); return r[r.length - 1]; };
const T = (x, i) => M.trend(x[i]);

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

console.log(`${n} tests passed`);
