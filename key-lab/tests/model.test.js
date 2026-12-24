const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const setOf = k => k.replace(/5$/, '');

test('every ready-made key reaches each item exactly once', () => Object.keys(M.KEYS).forEach(k => {
  const ids = M.items(M.KEYS[k]); assert.strictEqual(new Set(ids).size, ids.length);
  ids.forEach(i => assert(M.SETS[setOf(k)].items[i], i));
  assert.strictEqual(ids.length, k.endsWith('5') ? 5 : 8);
}));
test('steps come in pairs and always point forwards', () => Object.values(M.KEYS).forEach(k => {
  const c = M.cards(k); const steps = Math.max(...c.map(x => x.step));
  assert.strictEqual(c.length, steps * 2);
  c.forEach(x => { if (x.go) assert(x.go > x.step); assert(!!x.go !== !!x.item); });
}));
test('the ready-made keys agree with the feature tables', () => {
  const same = { bugs: { 'Has legs': 'legs', 'No legs': '!legs', 'Six legs': 'six', 'More than six legs': '!six', 'More than eight legs': 'over', 'Eight legs': '!over', 'Large wings showing': 'wings', 'No large wings showing': '!wings', 'Has a shell': 'shell', 'No shell': '!shell', 'Round body with spots': 'spots' },
    critters: { 'One eye': 'oneeye', 'More than one eye': '!oneeye', 'Four legs': 'four', 'Two legs': '!four', 'No legs': '!legs', 'Has legs': 'legs', 'Has horns': 'horns', 'No horns': '!horns', 'Has a tail': 'tail', 'No tail': '!tail', 'Has stripes': 'stripes', 'No stripes': '!stripes', 'Has spots': 'spots' },
    gear: { 'You can see through it': 'clear', 'You can’t see through it': '!clear', 'Has scale lines': 'scale', 'No scale lines': '!scale', 'Tall and narrow': 'tall', 'About as wide as it is tall': '!tall', 'Has three legs': 'legs', 'No legs': '!legs' },
    leaves: { 'Made of leaflets': 'leaflets', 'One single blade': '!leaflets', 'Three leaflets': 'three', 'Many leaflets': '!three', 'Has deep lobes': 'lobes', 'No lobes': '!lobes', 'Pointed lobes': 'points', 'Rounded lobes': '!points' } };
  let checked = 0;
  Object.keys(M.KEYS).forEach(k => M.items(M.KEYS[k]).forEach(i => M.story(M.KEYS[k], i).forEach(s => {
    const f = same[setOf(k)][s]; if (!f) return; checked++;
    assert.strictEqual(M.yes(setOf(k), f.replace('!', ''), i), f[0] !== '!', `${i}: ${s}`);
  })));
  assert(checked > 80);
});
test('every pair in each set can be told apart, whatever the group size', () => Object.keys(M.SETS).forEach(s => {
  const ids = Object.keys(M.SETS[s].items), fs = Object.keys(M.SETS[s].f);
  ids.forEach(a => ids.forEach(b => { if (a < b) assert(fs.some(f => M.yes(s, f, a) !== M.yes(s, f, b)), `${a} ${b}`); }));
  fs.forEach(f => M.SETS[s].f[f][2].split(' ').forEach(i => assert(ids.includes(i), i)));
}));
test('building: any mix of useful features finishes with every item at an end', () => Object.keys(M.SETS).forEach(s => [4, 6, 8].forEach(size => {
  const ids = Object.keys(M.SETS[s].items).slice(0, size);
  for (let r = 0; r < 30; r++) {
    let k = M.begin(ids), guard = 0;
    while (!M.finished(k) && guard++ < 500) { const p = M.piles(k)[0], fs = Object.keys(M.SETS[s].f), t = M.tryFeature(s, k, p, fs[Math.floor(Math.random() * fs.length)]); if (t.key) k = t.key; }
    assert(M.finished(k)); assert.deepStrictEqual(M.items(k).sort(), [...ids].sort());
    const sc = M.score(k); assert(sc.mean >= sc.best - 1e-9);
  }
})));
test('weak and useless questions are refused with a reason', () => Object.keys(M.SETS).forEach(s => {
  const k = M.begin(Object.keys(M.SETS[s].items)); Object.keys(M.SETS[s].weak).forEach(w => { const t = M.tryFeature(s, k, '', w); assert(!t.key && t.why); });
  assert(!M.tryFeature('bugs', M.begin(['ant', 'spider']), '', 'legs').key);
}));
test('undo puts a step back into one pile and leaves the rest alone', () => {
  const k = M.undo(M.KEYS.bugs, 'b'); assert.deepStrictEqual(M.piles(k), ['b']); assert.strictEqual(M.at(k, 'b').open.length, 6); assert.strictEqual(M.at(k, 'aa'), 'snail');
  assert.strictEqual(M.at(M.KEYS.bugs, 'bba'), 'spider');
  assert.deepStrictEqual(M.piles(M.undo(M.KEYS.bugs, '')), ['']);
});
test('best possible average', () => { assert.strictEqual(M.best(4), 2); assert.strictEqual(M.best(8), 3); assert(Math.abs(M.best(6) - 16 / 6) < 1e-9); assert.strictEqual(M.score(M.KEYS.critters).mean, 3); });
test('the stranger follows real steps to the wrong name', () => assert.strictEqual(M.at(M.KEYS.critters, M.STRANGER.ends), M.STRANGER.looks));
test('each copying mistake changes the copy, and the mistakes are where the page says', () => M.COPIES.forEach(c => {
  const cs = M.cards(M.KEYS[c.key]); Object.keys(c.edit).forEach(p => { const o = cs.find(x => x.path === p); assert(o, p); Object.entries(c.edit[p]).forEach(([f, v]) => assert.notStrictEqual(o[f], v)); });
  assert.deepStrictEqual(c.bad.slice().sort(), Object.keys(c.edit).sort());
}));
test('good questions: one right answer, and it gives the most even split that can be checked', () => M.ASK.forEach(r => {
  assert.strictEqual(r.o.filter(o => o[2]).length, 1); const ids = Object.keys(M.SETS[r.set].items);
  const small = f => { const y = ids.filter(i => M.goes(r.set, f, i) === 'y').length; return Math.min(y, 8 - y); };
  const right = small(r.o.find(o => o[2])[1]); r.o.forEach(o => { if (!o[2] && o[1] !== 'vague') assert(small(o[1]) < right); });
}));
console.log(`${n} tests passed`);
