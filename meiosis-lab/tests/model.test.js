const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const all = cross => { const s = new Set(); for (const a of [0, 1]) for (const b of [0, 1]) M.gametes({ cross, flip: [a, b] }).forEach(g => s.add(M.key(g))); return s; };
test('normal meiosis gives four gametes with one of each chromosome', () => { for (const cross of [true, false]) M.gametes({ cross, flip: [0, 1] }).forEach(g => { assert.equal(g.length, 2); assert.deepEqual(g.map(c => c.pair).sort(), [0, 1]); }); });
test('independent assortment alone gives 4 kinds; one line-up gives 2', () => { assert.equal(all(false).size, 4); assert.equal(new Set(M.gametes({ flip: [0, 0] }).map(M.key)).size, 2); });
test('crossing over gives 8 kinds, and all four gametes of one cell differ', () => { assert.equal(all(true).size, 8); assert.equal(new Set(M.gametes({ cross: true, flip: [0, 1] }).map(M.key)).size, 4); });
test('crossing over swaps, never adds or loses, pieces', () => { const c = M.chromatids({ cross: true }).filter(x => !x.pair); assert.equal(c.flatMap(x => x.segs).filter(s => s === 'm').length, 6); });
test('non-disjunction', () => { assert.deepEqual(M.gametes({ fault: 'I' }).map(g => g.length), [3, 3, 1, 1]); assert.deepEqual(M.gametes({ fault: 'II' }).map(g => g.length), [3, 1, 2, 2]); });
