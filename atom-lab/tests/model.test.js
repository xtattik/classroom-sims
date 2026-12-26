// node atom-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0; const test = (name, fn) => { fn(); n++; console.log('ok', name); };

test('shells for the first 20 elements', () => {
  assert.deepStrictEqual(M.shells(11), [2, 8, 1]);
  assert.deepStrictEqual(M.shells(20), [2, 8, 8, 2]);
  assert.ok(M.full(M.shells(10)) && M.full(M.shells(2)) && !M.full(M.shells(17)));
});
test('every pair ends with the ratio in its formula and charges cancelling', () => {
  for (const [key, p] of Object.entries(M.PAIRS)) {
    const bench = M.newBench();
    for (let i = 0; i < 20; i++) {
      const s = M.status(p, bench);
      if (s === 'done') break;
      if (s === 'move') M.transfer(p, bench); else bench.push({ metal: s === 'needMetal', moved: 0 });
    }
    assert.strictEqual(M.status(p, bench), 'done', key);
    assert.strictEqual(bench.filter(a => a.metal).length, p.m, key);
    assert.strictEqual(bench.filter(a => !a.metal).length, p.n, key);
    assert.strictEqual(p.m * p.give, p.n * p.take, key);
  }
});
test('giving and taking match the shells', () => {
  for (const p of Object.values(M.PAIRS)) {
    assert.strictEqual(M.shells(M.bySym(p.metal).z).slice(-1)[0], p.give);
    assert.strictEqual(8 - M.shells(M.bySym(p.non).z).slice(-1)[0], p.take);
  }
});
test('an inside ion in each lattice has the stated number of neighbours', () => {
  for (const [key, l] of Object.entries(M.LATTICES)) {
    const ions = l.make(key === 'MgCl2' ? 4 : 4);
    ['p', 'm'].forEach((t, k) => {
      const most = Math.max(...ions.map((a, i) => (a.t === t ? M.neighbours(ions, i).length : 0)));
      assert.strictEqual(most, l.nb[k], `${key} ${t}`);
    });
  }
});
test('neighbour counts agree with the formula ratio', () => {
  for (const [key, l] of Object.entries(M.LATTICES)) assert.strictEqual(l.p * l.nb[0], l.m * l.nb[1], key);
});
test('no two ions sit on top of each other', () => {
  for (const [key, l] of Object.entries(M.LATTICES)) {
    const s = new Set(l.make(3).map(i => [i.x, i.y, i.z].map(v => v.toFixed(3)).join()));
    assert.strictEqual(s.size, l.make(3).length, key);
  }
});
test('sub-shell filling', () => {
  assert.deepStrictEqual(M.subshells(8), { '1s': 2, '2s': 2, '2p': 4 });
  assert.deepStrictEqual(M.subshells(19)['4s'], 1);
  assert.strictEqual(M.subshells(26)['3d'], 6);
  assert.deepStrictEqual([M.subshells(24)['4s'], M.subshells(24)['3d']], [1, 5]);
  assert.deepStrictEqual([M.subshells(29)['4s'], M.subshells(29)['3d']], [1, 10]);
  assert.deepStrictEqual(M.boxes('2p', 4), [2, 1, 1]);
  for (let z = 1; z <= 36; z++) assert.strictEqual(Object.values(M.subshells(z)).reduce((a, b) => a + b, 0), z);
});
test('sub-shells add back up to the simple shells', () => {
  for (let z = 1; z <= 20; z++) assert.deepStrictEqual(M.shellCounts(M.subshells(z)), M.shells(z), String(z));
});
console.log(n, 'tests passed');
