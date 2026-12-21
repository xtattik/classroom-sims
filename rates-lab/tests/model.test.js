// Model tests for Rates Lab. Run: node rates-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let pass = 0;
function test(name, f) { f(); pass++; console.log('ok', name); }

const base = { temp: 20, conc: 'medium', size: 'lump', catalyst: false, amount: 'full' };
function early(c, seeds) {
  let hits = 0, wins = 0;
  for (let k = 1; k <= seeds; k++) {
    const r = M.createRun(Object.assign({}, base, c, { seed: k * 37 }));
    while (r.t < r.early.span) M.step(r, 0.1);
    hits += r.early.hits; wins += r.early.wins;
  }
  return { hits, wins, share: wins / hits };
}
function halfTime(c, seeds) {
  let sum = 0;
  for (let k = 1; k <= seeds; k++) {
    const r = M.simulate(Object.assign({}, base, c, { seed: k * 53 }), 400, 0.1);
    sum += r.gasLog.find(e => e.n >= r.zinc0 / 2).t;
  }
  return sum / seeds;
}

test('energy share formula: 3D Maxwell-Boltzmann tail', () => {
  assert(Math.abs(M.fractionAbove(0, 1) - 1) < 1e-6);
  assert(Math.abs(M.fractionAbove(3, 1) - 0.1116) < 0.002);
  // sampled energies match the formula
  const r = M.rng(4); let n = 0;
  for (let i = 0; i < 40000; i++) if (M.sampleEnergy(r, 1) >= 3.2) n++;
  assert(Math.abs(n / 40000 - M.fractionAbove(3.2, 1)) < 0.01);
});
test('energy density integrates to 1', () => {
  let s = 0; for (let e = 0.001; e < 40; e += 0.002) s += M.energyDensity(e, 1.3) * 0.002;
  assert(Math.abs(s - 1) < 0.01);
});
test('same seed, same run, whatever the frame steps', () => {
  const a = M.createRun({ seed: 9 }), b = M.createRun({ seed: 9 });
  while (a.t < 10) M.step(a, 0.05);
  while (b.t < 10) M.step(b, 0.0123);
  assert.strictEqual(a.early.hits, b.early.hits);
  assert.strictEqual(a.early.wins, b.early.wins);
});
test('zinc is the limiting reactant: every run makes 90 mL, half zinc makes 45 mL', () => {
  ['low', 'medium', 'high'].forEach(conc => assert.strictEqual(M.simulate(Object.assign({}, base, { conc, seed: 3 }), 600, 0.1).gas * M.ML_PER_BUBBLE, 90));
  assert.strictEqual(M.simulate(Object.assign({}, base, { amount: 'half', seed: 3 }), 600, 0.1).gas * M.ML_PER_BUBBLE, 45);
});
test('surface area: powder exposes far more zinc than pieces, pieces more than a lump', () => {
  const f = s => M.exposedFaces(M.createRun(Object.assign({}, base, { size: s })));
  assert.strictEqual(f('lump'), 18);
  assert.strictEqual(f('pieces'), 54);
  assert.strictEqual(f('powder'), 144);
});
test('temperature: a few more collisions, many more successful ones', () => {
  const a = early({ temp: 20 }, 8), b = early({ temp: 40 }, 8);
  const hr = b.hits / a.hits, wr = b.wins / a.wins;
  assert(hr > 1.02 && hr < 1.5, 'hits ratio ' + hr);
  assert(wr > 1.8, 'wins ratio ' + wr);
});
test('concentration: more collisions, about the same share working', () => {
  const a = early({ conc: 'medium' }, 8), b = early({ conc: 'high' }, 8);
  assert(b.hits / a.hits > 1.3, 'hits ratio ' + b.hits / a.hits);
  assert(Math.abs(b.share / a.share - 1) < 0.35, 'share ratio ' + b.share / a.share);
});
test('surface area: powder gives many more collisions', () => {
  const a = early({ size: 'lump' }, 6), b = early({ size: 'powder' }, 6);
  assert(b.hits / a.hits > 2.5);
});
test('catalyst: lower activation energy, much bigger share of collisions work, not used up', () => {
  const run = M.createRun(Object.assign({}, base, { catalyst: true }));
  assert(run.ea < M.EA.none);
  const a = early({ catalyst: false }, 8), b = early({ catalyst: true }, 8);
  assert(b.share / a.share > 2, 'share ratio ' + b.share / a.share);
  const r = M.simulate(Object.assign({}, base, { catalyst: true, seed: 2 }), 400, 0.1);
  assert.strictEqual(r.catalyst.length, 6);
});
test('rate order: hot, strong, powder and catalyst all beat the plain run', () => {
  const plain = halfTime({}, 4);
  [{ temp: 40 }, { conc: 'high' }, { size: 'powder' }, { catalyst: true }].forEach(c => {
    const t = halfTime(c, 4);
    assert(t < plain * 0.8, JSON.stringify(c) + ' ' + t + ' vs ' + plain);
  });
  assert(halfTime({ conc: 'low' }, 4) > plain);
});
test('rate slows down as reactants are used up', () => {
  const r = M.simulate(Object.assign({}, base, { seed: 5 }), 400, 0.1);
  const t1 = r.gasLog.find(e => e.n >= 12).t, t3 = r.doneAt;
  const t2 = r.gasLog.find(e => e.n >= 24).t;
  assert(t1 < t3 - t2, [t1, t2, t3].join(' ')); // the last third takes longest
});
console.log(pass + ' tests pass');
