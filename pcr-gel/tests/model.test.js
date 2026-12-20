// PCR and Gel Lab model tests. Run: node pcr-gel/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok -', name); }
const GOOD = { denature: 95, anneal: 56, extend: 72, cycles: 30 };
const STANDARD_RUN = 45 / M.dyeDistance(1);   // stopped when the dye is three-quarters of the way

test('regions show 28 real bases each side', () => {
  Object.values(M.REGIONS).forEach(r => { assert(/^[ATCG]{28}$/.test(r.left)); assert(/^[ATCG]{28}$/.test(r.right)); });
});

test('ready-made primers flank the target, are 50% G+C and pair correctly', () => {
  Object.keys(M.REGIONS).forEach(id => {
    const r = M.REGIONS[id], p = M.readyPrimers(id);
    assert.strictEqual(M.arrangement(p), 'spans');
    ['fwd', 'rev'].forEach(k => {
      const top = M.topWindow(r, p[k].side, p[k].start), need = M.primerNeeded(r, k, p[k].side, p[k].start);
      assert.strictEqual(M.gc(top), 0.5);
      assert.strictEqual(k === 'fwd' ? need : M.complement(need), top);
    });
  });
});

test('reverse primer written 5 to 3 is the reverse complement of the top strand', () => {
  const r = M.REGIONS.r1, top = M.topWindow(r, 'R', 3);
  assert.strictEqual(M.primer5to3(r, 'rev', 'R', 3), M.complement(top).split('').reverse().join(''));
});

test('primers pointing away from each other make nothing; same side makes one size for everyone', () => {
  const s = M.CASES.forensic.samples[1];
  const away = { fwd: { side: 'R', start: 5 }, rev: { side: 'L', start: 5 } };
  assert.strictEqual(M.arrangement(away), 'none');
  assert.strictEqual(M.amplify('r1', s, away, GOOD).products.length, 0);
  const same = { fwd: { side: 'L', start: 0 }, rev: { side: 'L', start: 18 } };
  assert.strictEqual(M.arrangement(same), 'same-side');
  const sizes = M.CASES.forensic.samples.filter(x => x.copies).map(x => M.amplify('r1', x, same, GOOD).products.map(p => p.bp).join());
  assert(sizes.every(z => z === '26'), sizes.join('|'));
});

test('good settings: 30 cycles show every band; 20 cycles show none; the negative control stays empty', () => {
  const p = M.readyPrimers('r1');
  M.CASES.forensic.samples.forEach(s => {
    const b30 = M.laneBands(M.amplify('r1', s, p, GOOD)), b20 = M.laneBands(M.amplify('r1', s, p, { ...GOOD, cycles: 20 }));
    if (!s.copies) { assert.strictEqual(b30.length, 0); return; }
    b30.forEach(b => assert(M.brightness(b.ng) > 0.4, s.id + ' ' + b.bp));
    b20.forEach(b => assert.strictEqual(M.brightness(b.ng), 0, s.id));
  });
});

test('copies roughly double each cycle early on, then level off', () => {
  const r = M.amplify('r1', M.CASES.forensic.samples[1], M.readyPrimers('r1'), { ...GOOD, cycles: 40 });
  const ratio = r.history[5] / r.history[4];
  assert(ratio > 1.9 && ratio <= 2, ratio);
  assert(r.history[40] / r.history[38] < 1.01);
  assert(r.total <= M.NMAX);
  assert(r.ngPerUl > 20 && r.ngPerUl < 80, r.ngPerUl);
});

test('bad temperatures hurt: cool denature or hot anneal gives faint or no bands; cool anneal adds extra bands', () => {
  const p = M.readyPrimers('r1'), s = M.CASES.forensic.samples[1];
  const strongest = set => Math.max(0, ...M.laneBands(M.amplify('r1', s, p, set)).map(b => M.brightness(b.ng)));
  assert.strictEqual(strongest({ ...GOOD, denature: 82 }), 0);
  assert(strongest({ ...GOOD, anneal: 70 }) < 0.1);
  const cool = M.amplify('r1', s, p, { ...GOOD, anneal: 42 });
  assert(cool.products.some(x => x.stray) && M.laneBands(cool).some(b => b.stray && M.brightness(b.ng) > 0));
  assert(M.amplify('r1', s, p, GOOD).products.every(x => !x.stray));
});

test('an A-T rich primer needs a cooler anneal than a G-C rich one', () => {
  assert(M.bestAnneal('TTATAATA') < M.bestAnneal('GCCTGAGC'));
});

test('different alleles in each case are at least 1.8 mm apart on a standard run', () => {
  const p1 = M.readyPrimers('r1'), p2 = M.readyPrimers('r2');
  Object.values(M.CASES).forEach(c => c.regions.forEach(rid => {
    const p = rid === 'r1' ? p1 : p2;
    const sizes = [...new Set(c.samples.flatMap(s => s.alleles[rid].map(n => M.productSize(M.REGIONS[rid], p, n))))].sort((a, b) => a - b);
    for (let i = 1; i < sizes.length; i++) {
      const gap = M.distance(sizes[i - 1], STANDARD_RUN) - M.distance(sizes[i], STANDARD_RUN);
      assert(gap >= 1.8, `${c.id} ${rid} ${sizes[i - 1]} vs ${sizes[i]}: ${gap.toFixed(2)} mm`);
    }
  }));
});

test('standard run keeps the whole ladder on the gel; small pieces travel further', () => {
  M.LADDER.forEach(bp => { const d = M.distance(bp, STANDARD_RUN); assert(d > 0 && d < M.GEL_MM, bp + ' ' + d); });
  assert(M.distance(100, STANDARD_RUN) > M.distance(1000, STANDARD_RUN));
  assert(M.distance(300, -500) < 0);          // leads reversed: DNA goes back out of the well
});

test('a ladder fit reads band sizes back within 5%', () => {
  const fit = M.fitLadder(M.LADDER.map(bp => ({ bp, d: M.distance(bp, STANDARD_RUN) })));
  [150, 306, 466, 626].forEach(bp => assert(Math.abs(fit.size(M.distance(bp, STANDARD_RUN)) - bp) / bp < 0.05, bp));
});

test('case answers: forensic B and C match region 1, only B matches both; paternity is Man B', () => {
  assert.deepStrictEqual(M.matches('forensic', ['r1']), ['sb', 'sc']);
  assert.deepStrictEqual(M.matches('forensic', ['r1', 'r2']), ['sb']);
  assert.strictEqual(M.couldBeFather('paternity', 'mb'), true);
  assert.strictEqual(M.couldBeFather('paternity', 'ma'), false);
});

test('random forensic cases: culprit matches both regions, brother only region 1, other excluded at region 1', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const c = M.makeCase('forensic', seed);
    assert.deepStrictEqual(M.matches(c, ['r1']).sort(), [c.culprit, c.brother].sort(), 'seed ' + seed);
    assert.deepStrictEqual(M.matches(c, ['r1', 'r2']), [c.culprit], 'seed ' + seed);
    assert(M.spreadOk('r1', c.samples.flatMap(s => s.alleles.r1)) && M.spreadOk('r2', c.samples.flatMap(s => s.alleles.r2)));
    assert(c.samples[0].copies >= 600 && c.samples[0].copies <= 2000);
  }
});

test('random paternity cases: answer is consistent, sometimes neither man', () => {
  let neither = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const c = M.makeCase('paternity', seed);
    const fits = ['ma', 'mb'].filter(m => M.couldBeFather(c, m));
    assert.deepStrictEqual(fits, c.father ? [c.father] : [], 'seed ' + seed);
    if (!c.father) neither++;
    assert(M.spreadOk('r1', c.samples.flatMap(s => s.alleles.r1)));
  }
  assert(neither > 20 && neither < 120, neither);
});

test('the same seed always makes the same case; the walkthrough case is fixed', () => {
  assert.deepStrictEqual(M.makeCase('forensic', 42), M.makeCase('forensic', 42));
  assert.notDeepStrictEqual(M.makeCase('forensic', 42).samples, M.makeCase('forensic', 43).samples);
  assert.deepStrictEqual(M.matches(M.walkthroughCase('forensic'), ['r1', 'r2']), ['sb']);
});

console.log(`\n${passed} tests passed`);
