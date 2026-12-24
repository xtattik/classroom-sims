const assert = require('assert');
const M = require('../model.js');
const { R, G, B, WHITE, BLACK, YELLOW, CYAN, MAGENTA } = M;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const slots = [null, ...M.FILTERS];

test('primaries add to the right colours', () => { assert.strictEqual(M.name(R | G), 'yellow'); assert.strictEqual(M.name(G | B), 'cyan'); assert.strictEqual(M.name(R | B), 'magenta'); assert.strictEqual(M.name(R | G | B), 'white'); assert.strictEqual(M.name(0), 'black'); });
test('lists read well', () => { assert.strictEqual(M.list(WHITE), 'red, green and blue'); assert.strictEqual(M.list(YELLOW), 'red and green'); assert.strictEqual(M.list(B), 'blue'); assert.strictEqual(M.list(0), 'none'); });
test('filters and objects never add light', () => { for (let l = 0; l < 8; l++) for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const o = M.through(l, a, b); assert.strictEqual(o & ~l, 0); assert.strictEqual(o, M.through(l, b, a)); } });
test('a missing filter changes nothing, and a black (0) one stops everything', () => { assert.strictEqual(M.through(WHITE, null), WHITE); assert.strictEqual(M.through(WHITE, BLACK), BLACK); });
test('all 27 torch settings have a name of their own', () => { const seen = new Set(); [0, 1, 2].forEach(a => [0, 1, 2].forEach(b => [0, 1, 2].forEach(c => { const m = M.mixName([a, b, c]); assert(m && !m.includes('undefined')); seen.add(m); }))); assert.strictEqual(seen.size, 27); });
test('mixing challenges: only the wanted setting passes, and every wrong one gets a hint', () => M.MIX.forEach(g => { const levels = g.dim ? [0, 1, 2] : [0, 2]; let hits = 0; levels.forEach(a => levels.forEach(b => levels.forEach(c => { const lv = [a, b, c]; if (M.same(lv, g.want)) hits++; else assert(M.mixHint(g, lv).length > 10); }))); assert.strictEqual(hits, 1); }));
test('each filter challenge can be done, starts undone, and wrong tries get a hint', () => M.FILTER_GOALS.forEach((g, i) => { assert(!g.ok([null, null])); let hits = 0; slots.forEach(a => slots.forEach(b => { if (g.ok([a, b])) hits++; else assert(M.filterHint(i, [a, b]).length > 10); })); assert(hits > 0); }));
test('green without a green filter needs yellow and cyan', () => slots.forEach(a => slots.forEach(b => assert.strictEqual(M.FILTER_GOALS[3].ok([a, b]), [a, b].includes(YELLOW) && [a, b].includes(CYAN)))));
test('each object challenge can be done with the controls on offer, and starts undone', () => M.OBJECT_GOALS.forEach(g => { assert(!g.ok({ light: WHITE, filter: null })); let hits = 0; M.LIGHTS.forEach(light => (g.glasses ? slots : [null]).forEach(filter => { if (g.ok({ light, filter })) hits++; })); assert(hits > 0); }));
test('only the red filter makes the apple and T-shirt match in white light', () => slots.forEach(f => assert.strictEqual(M.OBJECT_GOALS[3].ok({ light: WHITE, filter: f }), f === R)));
test('questions: 300 of each agree with the model', () => { const r = rng(5); M.QUESTIONS.forEach((make, i) => { for (let k = 0; k < 300; k++) {
  const q = make(r); assert(q.thing); assert.strictEqual(q.arrive, M.through(q.light, q.filter)); assert.strictEqual(q.reflect, q.arrive & q.mask); assert(q.arrive !== 0);
  if (i === 0) assert.strictEqual(q.reflect, q.mask); if (i === 1) assert.strictEqual(q.reflect, BLACK); if (i === 5) assert.strictEqual(M.parts(q.reflect).length, 1);
} }); });
test('secret puzzles have exactly one filter that works', () => { const works = (w, s) => M.PRIMARIES.filter(f => M.readable(w, s, f)); assert.deepStrictEqual(works(CYAN, R), [R]); assert.deepStrictEqual(works(G, R), [R]); assert.deepStrictEqual(works(R, G), [G]); });
test('the ink puzzle can be solved in several ways but not by any choice', () => { let ok = 0; M.FILTERS.forEach(w => M.FILTERS.forEach(s => { if (M.readable(w, s, B)) { ok++; assert(!(w & B) && (s & B)); } })); assert.strictEqual(ok, 9); });
test('hidden words are different and fit the page', () => { assert.strictEqual(new Set(M.WORDS).size, M.WORDS.length); assert(M.WORDS.every(w => w.length <= 9)); });
console.log(`${n} passed`);
