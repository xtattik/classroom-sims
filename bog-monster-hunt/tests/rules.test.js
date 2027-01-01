// Run: node bog-monster-hunt/tests/rules.test.js
const assert = require('assert'), R = require('../rules.js'), { BOTS, play } = require('./bots.js');
const at = (n, x, y) => y * n + x;
// Directions match the original's nine cases.
[[4, 0, 'N'], [8, 0, 'NE'], [8, 4, 'E'], [8, 8, 'SE'], [4, 8, 'S'], [0, 8, 'SW'], [0, 4, 'W'], [0, 0, 'NW'], [4, 4, 'X']].forEach(([x, y, d]) => assert.strictEqual(R.direction(9, at(9, 4, 4), at(9, x, y)), d));
assert.strictEqual(R.around(9, 0).length, 3); assert.strictEqual(R.around(9, 40).length, 8);
for (let t = 0; t < 400; t++) {
  const move = ['locked', 'free', 'classic'][t % 3], n = 5 + t % 26, monsters = 1 + t % 9, g = R.create({ n, monsters, move });
  assert.strictEqual(new Set(g.at).size, monsters);
  const start = g.at.slice();
  while (g.left) {
    const was = g.at.slice(), i = BOTS.anywhere(g), r = R.open(g, i);
    assert(r); assert.strictEqual(R.open(g, i), null, 'an opened square can’t be opened again');
    g.at.forEach((a, k) => {
      if (g.found[k]) { assert.strictEqual(g.cells[a], R.FOUND); return; }
      assert.strictEqual(r.clues[k], R.direction(n, i, was[k]), 'the clue is from before the move');
      assert(a === was[k] || R.around(n, was[k]).includes(a)); assert.strictEqual(g.cells[a], R.MONSTER);
      assert(g.could[k][a], 'the shading always includes the real square');
      if (move === 'locked') assert.strictEqual(a, start[k]);
    });
    assert.strictEqual(new Set(g.at).size, monsters);
  }
  assert(g.opened <= n * n); assert.strictEqual(R.open(g, 0), null);
}
// Free movement is fair; the original's never steps south east in the open.
const steps = move => { const m = {}; for (let t = 0; t < 9000; t++) { const g = R.create({ n: 9, monsters: 1, move }); g.cells[g.at[0]] = 0; g.at[0] = 40; g.cells[40] = 1; R.open(g, 0); const d = R.direction(9, 40, g.at[0]); m[d] = (m[d] || 0) + 1; } return m; };
const f = steps('free'), c = steps('classic');
assert.strictEqual(Object.keys(f).length, 9); Object.values(f).forEach(v => assert(v > 800 && v < 1200));
assert.strictEqual(c.SE, undefined); assert.strictEqual(Object.keys(c).length, 8);
// Strategy matters, and matters more on a big grid.
const mean = (b, o) => { let t = 0; for (let i = 0; i < 300; i++) t += play(BOTS[b], o); return t / 300; };
assert(mean('middle of what fits', { n: 20, monsters: 1, move: 'locked' }) < 5);
assert(mean('anywhere', { n: 20, monsters: 1, move: 'locked' }) > 150);
// Stats.
const rec = (s, n, c, q) => ({ t: 1, n, b: 3, m: 'free', s, c, h: false, q: !!q });
const T = R.table([rec('A', 9, 10), rec('A', 9, 14), rec('A', 9, 3, true), rec('B', 9, 8), rec('B', 20, 30, true)]);
assert.deepStrictEqual(T.map(r => [r.s, r.n, r.games, r.quit]), [['B', 9, 1, 0], ['A', 9, 2, 1], ['B', 20, 0, 1]]); assert.strictEqual(T[1].mean, 12);
assert(R.csv([rec('=1+1, "x"', 9, 5)]).includes(`"'=1+1, ""x"""`));
assert.strictEqual(R.clean([rec('A', 9, 10), null, { n: 9 }, rec('A', 99, 1), { ...rec('A', 9, 1), m: 'constructor' }]).length, 1); assert.deepStrictEqual(R.clean('x'), []);
// The sounds stored in sounds.js are the original files, and decode to something you can hear.
const fs = require('fs'), path = require('path'), W = require('../sounds.js');
[['found', 'arrg', 11025], ['miss', 'frog2', 11025], ['over', 'gameover', 22050]].forEach(([k, f, rate]) => {
  assert.strictEqual(W.WAV[k], fs.readFileSync(path.join(__dirname, '../sounds', f + '.wav')).toString('base64'));
  const d = W.decode(k); assert.strictEqual(d.rate, rate); assert(d.data.length > 3000 && Math.max(...d.data) > 0.5);
});
console.log('Bog Monster Hunt rules: all passed');
