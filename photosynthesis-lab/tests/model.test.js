// node photosynthesis-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
const test = (name, fn) => { fn(); console.log('ok', name); };
const B = o => M.bubbles(Object.assign({ light: 60, co2: 'normal', temp: 25 }, o));

test('a leaf needs all four things', () => { for (let i = 0; i < 16; i++) { const s = {}; M.NEEDS.forEach((k, n) => { s[k] = !!(i & (1 << n)); }); assert.strictEqual(M.works(s), i === 15); } });
test('more light never slows it down, then it levels off', () => {
  const r = M.RANGE.light.map(light => B({ light })); console.log('   light', r.join(' ')); r.forEach((v, i) => { if (i) assert(v >= r[i - 1]); }); assert(r[0] === 0 && r[2] > r[1] * 1.5 && r[5] - r[3] <= 3);
});
test('when light has levelled off, extra carbon dioxide helps. In dim light it does not', () => { assert(B({ light: 100, co2: 'extra' }) > B({ light: 100 }) * 1.4); assert(B({ light: 20, co2: 'extra' }) - B({ light: 20 }) <= 1); });
test('temperature: rises to about 30, then falls to nothing', () => { const r = M.RANGE.temp.map(temp => B({ light: 100, co2: 'extra', temp })); console.log('   temp', r.join(' ')); assert(r[0] < r[1] && r[1] < r[2] && r[2] < r[3] && r[4] < r[3] && r[5] === 0); });
test('every single fair test from the starting setup shows a difference', () => { assert(B({ co2: 'low' }) < B({}) - 5 && B({ light: 20 }) < B({}) - 5 && B({ temp: 5 }) < B({}) - 5 && B({ co2: 'extra' }) > B({}) + 5); });
test('jar: each goal can be met, and only by some light settings', () => M.GOALS.forEach(g => {
  const win = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].filter(l => { const r = M.jarRun(400, l, g.snail, 6); return g.ok(r[0], r[r.length - 1]); }); console.log('  ', g.key, win.join(' ')); assert(win.length && win.length < 9);
  if (g.key === 'steady') assert.deepStrictEqual(win, [20]); if (g.key === 'snail') assert.deepStrictEqual(win, [40]); if (g.key === 'up') assert(win.includes(0));
}));
test('greenhouses: one clearly best change each, and four different ones', () => {
  const b = M.HOUSES.map(h => { const v = Object.keys(M.FIX).map(f => M.bubbles(M.upgrade(h, f))).sort((x, y) => y - x); console.log('  ', h.key, M.bubbles(h), M.best(h), v.join(' ')); assert(v[0] >= v[1] + 8 && v[0] >= M.bubbles(h) + 8); return M.best(h); });
  assert.strictEqual(new Set(b).size, 4);
});
