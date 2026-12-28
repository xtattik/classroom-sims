const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('period 3 and group 1 data match the tables on the site', () => {
  const list = (line, p) => M.LINES[line].syms.map(s => M.PROPS[p].of(M.by(s)));
  assert.deepStrictEqual(list('p3', 'radius'), [186, 160, 143, 118, 110, 104, 99, null]);
  assert.deepStrictEqual(list('p3', 'ie'), [496, 738, 578, 787, 1012, 1000, 1251, 1521]);
  assert.deepStrictEqual(list('p3', 'en'), [0.93, 1.31, 1.61, 1.90, 2.19, 2.58, 3.16, null]);
  assert.deepStrictEqual(list('g1', 'radius'), [152, 186, 227, 248, 265]);
  assert.deepStrictEqual(list('g1', 'ie'), [520, 496, 419, 403, 376]);
  assert.deepStrictEqual(list('g1', 'en'), [0.98, 0.93, 0.82, 0.82, 0.79]);
});

test('the trends the page teaches hold in the data', () => {
  for (const line of ['p2', 'p3']) {
    const r = M.LINES[line].syms.map(s => M.by(s).radius).filter(Boolean);
    r.forEach((v, i) => i && assert.ok(v <= r[i - 1], line));
  }
  for (const line of ['g1', 'g2', 'g17']) {
    const els = M.LINES[line].syms.map(M.by);
    els.forEach((e, i) => { if (i) { assert.ok(e.radius > els[i - 1].radius, e.sym); assert.ok(e.ie < els[i - 1].ie, e.sym); assert.ok(e.en <= els[i - 1].en, e.sym); } });
  }
  assert.ok(M.by('Al').ie < M.by('Mg').ie && M.by('S').ie < M.by('P').ie, 'the two dips');
  for (const e of M.ELEMENTS) if (e.charge) assert.ok(e.charge > 0 ? e.radius === null || e.ionR < e.radius : e.ionR > e.radius, e.sym);
});

test('shells, core charge and ions', () => {
  assert.deepStrictEqual(M.shells(11), [2, 8, 1]);
  assert.deepStrictEqual(M.shells(10), [2, 8]);
  assert.deepStrictEqual(M.shells(20), [2, 8, 8, 2]);
  assert.deepStrictEqual(M.shells(35), [2, 8, 18, 7]);
  assert.deepStrictEqual(M.shells(36), [2, 8, 18, 8]);
  assert.deepStrictEqual(M.shells(55), [2, 8, 18, 18, 8, 1]);
  for (const e of M.ELEMENTS) {
    const s = M.shells(e.Z);
    assert.strictEqual(s.reduce((a, b) => a + b, 0), e.Z, e.sym);
    assert.strictEqual(s.length, e.period, e.sym);
    assert.strictEqual(s.at(-1), e.outer, e.sym);
  }
  assert.strictEqual(M.coreCharge(M.by('Na')), 1);
  assert.strictEqual(M.coreCharge(M.by('Cl')), 7);
  assert.strictEqual(M.by('O').charge, -2);
  assert.strictEqual(M.by('C').charge, null);
});
