const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const all = job => {
  const out = [];
  M.PACKS[job].fills.forEach(fill => [10, 20, 30, 40, 50].forEach(grams => ['few', 'some', 'many'].forEach(holes => [50, 100, 150].forEach(water => Object.keys(M.COVERS).forEach(cover => out.push({ job, fill, grams, holes, water, cover }))))));
  return out;
};

test('there are both kinds of reaction, and temperature moves the right way', () => {
  assert(M.REACTIONS.some(r => r.change > 0) && M.REACTIONS.some(r => r.change < 0));
  M.REACTIONS.forEach(r => assert(M.kindOf(M.tempAt(r, 20) - M.START) === M.kindOf(r.change)));
});
test('fair test: more magnesium or less acid gives a bigger rise; foam keeps the most heat', () => {
  const b = { length: 4, volume: 50, cup: 'foam' };
  assert(M.rise({ ...b, length: 6 }) > M.rise(b) && M.rise({ ...b, volume: 100 }) < M.rise(b) && M.rise({ ...b, cup: 'metal' }) < M.rise(b));
});
test('fair evidence needs three values with everything else the same', () => {
  const r = (length, volume) => ({ length, volume, cup: 'foam' });
  assert.strictEqual(M.fairSet([r(2, 50), r(4, 50), r(6, 25)], 'length'), 2);
  assert.strictEqual(M.fairSet([r(2, 50), r(4, 50), r(6, 50)], 'length'), 3);
});
test('both packs can be designed, and most designs fail', () => {
  ['warm', 'cold'].forEach(job => {
    const tries = all(job), good = tries.filter(d => M.judge(d).ok);
    assert(good.length > 0, job); assert(good.length < tries.length / 3, job + ' ' + good.length);
  });
});
test('unsafe fillings never pass, and foam sleeves cannot be felt', () => {
  ['warm', 'cold'].forEach(job => all(job).filter(d => M.FILLS[d.fill].unsafe || d.cover === 'foam').forEach(d => assert(!M.judge(d).ok)));
});
test('rusting lasts longer than dissolving calcium chloride', () => {
  const warm = run => run.filter(p => p.T >= 35).length;
  const iron = warm(M.pack({ job: 'warm', fill: 'iron', grams: 30, holes: 'some', cover: 'cloth' }));
  const salt = warm(M.pack({ job: 'warm', fill: 'cacl', grams: 20, water: 100, cover: 'cloth' }));
  assert(iron > salt * 2);
});
test('energy curves are judged by shape', () => {
  assert.deepStrictEqual(M.checkBuild({ reactants: 60, peak: 75, products: 25 }, { kind: 'exo', ea: 'small' }), []);
  assert.deepStrictEqual(M.checkBuild({ reactants: 30, peak: 90, products: 60 }, { kind: 'endo', ea: 'large' }), []);
  assert(M.checkBuild({ reactants: 30, peak: 90, products: 10 }, { kind: 'endo', ea: 'large' }).length);
  assert(M.checkBuild({ reactants: 60, peak: 50, products: 20 }, { kind: 'exo', ea: 'small' }).length);
});
console.log(n, 'tests passed');
