const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const run = p => M.run(p);

test('no fertiliser keeps the river healthy', () => { const s = run({ fert: 0 }); assert(s.fish > 99 && s.lowest > 6); });
test('heavy fertiliser and storms cause a bloom, low oxygen and a fish kill', () => {
  const s = run({ fert: 150 }); assert(s.peak > 60 && s.lowest < 2 && s.fish < 20 && s.plants < 30);
});
test('more fertiliser never gives a smaller bloom', () => {
  const peaks = [0, 50, 100, 150, 200].map(fert => run({ fert }).peak);
  peaks.slice(1).forEach((p, i) => assert(p >= peaks[i]));
});
test('dry weather washes off little, buffers catch some, wetlands catch more', () => {
  assert(run({ rain: 'dry' }).fish > 99);
  const [a, b, c] = ['none', 'strip', 'wetland'].map(buffer => run({ buffer }).washed);
  assert(a > b && b > c);
});
test('warm, still water is worse than cool, flowing water', () => {
  assert(run({ temp: 30, flow: 'still' }).lowest < run({ temp: 14, flow: 'fast' }).lowest);
});
test('the farm goal has answers, and spreading heavily before storms is not one', () => {
  assert(M.goal(run({ fert: 100, buffer: 'strip', timing: 'dry' })).ok);
  assert(!M.goal(run({ fert: 100 })).ok);
  assert(!M.goal(run({ fert: 0 })).ok);
  assert(!M.goal(run({ fert: 200 })).ok);
});
test('creek samples point to one stretch', () => {
  M.CASES.forEach((c, i) => {
    const jumps = [0, 1, 2, 3].filter(k => M.sample(i, k + 1).nitrate - M.sample(i, k).nitrate > 3);
    assert.deepStrictEqual(jumps, [c.stretch]);
    assert(M.bracketed(i, [c.stretch, c.stretch + 1]) && !M.bracketed(i, [c.stretch]));
  });
});
console.log(n, 'tests passed');
