// Inheritance Lab model tests. Run: node inheritance-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
const D = require('../draw.js');
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok -', name); }

test('genotypes are written capital first and the square follows Mendel', () => {
  assert.strictEqual(M.norm('pP'), 'Pp');
  assert.deepStrictEqual(M.square('Pp', 'Pp').boxes, [['PP', 'Pp'], ['Pp', 'pp']]);
  const s = M.crossStats('Pp', 'Pp');
  assert.deepStrictEqual(s.counts, { hom: 1, het: 2, rec: 1 }); assert.strictEqual(s.dom, 3);
  assert.strictEqual(M.crossStats('PP', 'pp').counts.het, 4);
  assert.strictEqual(M.crossStats('Pp', 'pp').rec, 2);
});

test('random offspring match the expected 3:1 ratio over many trials', () => {
  const kids = M.offspring('Bb', 'Bb', 20000, M.seeded(9));
  const rec = kids.filter(g => !M.showsDom(g)).length / kids.length;
  assert(Math.abs(rec - 0.25) < 0.02, rec);
});

test('Punnett rounds: answers agree with the square, and words describe the right genotype', () => {
  const rnd = M.seeded(5);
  for (let i = 0; i < 300; i++) {
    const R = M.punnettRound(1 + (i % 2), rnd);
    const s = M.crossStats(R.p1, R.p2);
    const want = { rec: s.rec, dom: s.dom, het: s.counts.het, hom: s.counts.hom }[R.q] * 25;
    assert.strictEqual(R.answerPct, want);
    if (R.level === 2) {
      [[R.p1, R.d1], [R.p2, R.d2]].forEach(([g, d]) => {
        const n = M.domCount(g);
        if (n === 0) assert(/white/.test(d) && !/black|purple/.test(d), d);
        if (n === 2) assert(/pure-breeding|homozygous|only ever/.test(d), d);
        if (n === 1) assert(/one white parent|white (pups|offspring plants) before|heterozygous/.test(d), d);
      });
    }
  }
});

test('work-backwards samples point clearly to the right cross', () => {
  const rnd = M.seeded(17);
  for (let i = 0; i < 200; i++) {
    const R = M.punnettRound(3, rnd);
    const f = R.counts.rec / R.n, d = M.EXPECT_REC.map(e => Math.abs(e - f));
    assert.strictEqual(d.indexOf(Math.min(...d)), R.answer);
  }
});

test('every pedigree has a family that proves its mode, and none that proves the other', () => {
  const rnd = M.seeded(3);
  for (let i = 0; i < 300; i++) {
    const mode = i % 2 ? 'dom' : 'rec', ped = M.makePedigree(mode, rnd);
    assert(M.proofFamilies(ped).length >= 1);
    const other = Object.assign({}, ped, { mode: mode === 'dom' ? 'rec' : 'dom' });
    assert.strictEqual(M.proofFamilies(other).length, 0, 'a pedigree must not also prove the other mode');
    ped.people.forEach(p => { assert(p.label && /^(I|II|III)-\d+$/.test(p.label)); });
  }
});

test('deduced genotypes are always consistent with the hidden ones', () => {
  const rnd = M.seeded(23);
  for (let i = 0; i < 300; i++) {
    const ped = M.makePedigree(i % 2 ? 'dom' : 'rec', rnd);
    ped.people.forEach(p => {
      const d = M.deduce(ped, p);
      if (d === 'AA or Aa') assert(M.domCount(p.g) >= 1, 'can\'t-tell must still have an A');
      else assert.strictEqual(d, p.g, `${p.label}: said ${d}, really ${p.g}`);
      assert(M.deduceReason(ped, p).length > 10);
    });
  }
});

test('prediction questions use a person whose genotype is certain', () => {
  const rnd = M.seeded(31);
  for (let i = 0; i < 200; i++) {
    const ped = M.makePedigree(i % 2 ? 'dom' : 'rec', rnd), q = M.predictQuestion(ped, rnd);
    assert.strictEqual(q.g, ped.people[q.person].g);
    assert([0, 25, 50, 75, 100].includes(q.pct));
  }
});

test('breeding challenges: hidden genotypes and clues fit the story', () => {
  const rnd = M.seeded(41);
  for (let i = 0; i < 100; i++) {
    const w = M.makeChallenge('white', rnd);
    assert.strictEqual(w.animals.filter(a => a.g === 'Bb').length, 2);
    w.animals.forEach(a => { if (/white/.test(a.note)) assert.strictEqual(a.g, 'Bb'); if (/pure-breeding/.test(a.note)) assert.strictEqual(a.g, 'BB'); });
    const p = M.makeChallenge('pure', rnd);
    assert(p.animals.some(a => a.g === 'PP') && p.animals.some(a => a.g === 'Pp'));
    const m = M.makeChallenge('mystery', rnd);
    const kids = M.breed(m, 0, 1, rnd);
    assert(kids.length >= 3 && kids.length <= 5); assert.strictEqual(m.used, 1);
    kids.forEach(k => assert(m.animals[0].g === 'Bb' || M.showsDom(k.g), 'BB x bb can only give black'));
  }
  assert.strictEqual(M.allDomChance(3), 0.125);
});

test('two traits at once: gametes, the 9:3:3:1 ratio and answers', () => {
  assert.deepStrictEqual(M.gametes2('BbSs').sort(), ['BS', 'Bs', 'bS', 'bs'].sort());
  assert.deepStrictEqual(M.stats2('BbSs', 'BbSs'), [9, 3, 3, 1]);
  assert.deepStrictEqual(M.stats2('BbSs', 'bbss'), [4, 4, 4, 4]);
  const rnd = M.seeded(8);
  for (let i = 0; i < 200; i++) {
    const R = M.dihybridRound(rnd);
    assert.strictEqual(R.counts.reduce((a, b) => a + b), 16);
    assert.strictEqual(R.answer, R.counts[R.k]);
    assert(R.options.includes(R.answer) && new Set(R.options).size === 5);
  }
});

test('snapdragons blend: RW is pink and RW x RW gives 1 red : 2 pink : 1 white', () => {
  assert.strictEqual(M.snapColour('RW'), 'pink'); assert.strictEqual(M.normSnap('WR'), 'RW');
  const b = M.squareWith('RW', 'RW', M.normSnap).boxes.flat().map(M.snapColour);
  assert.deepStrictEqual(['red', 'pink', 'white'].map(c => b.filter(x => x === c).length), [1, 2, 1]);
  const rnd = M.seeded(4);
  for (let i = 0; i < 100; i++) { const R = M.snapRound(rnd); assert([0, 25, 50, 75, 100].includes(R.answerPct)); }
});

test('blood groups: co-dominance, three alleles and the descriptions', () => {
  assert.strictEqual(M.bloodGroup('AB'), 'AB'); assert.strictEqual(M.bloodGroup('AO'), 'A'); assert.strictEqual(M.bloodGroup('OO'), 'O');
  assert.deepStrictEqual(M.bloodStats('AO', 'BO'), { A: 1, B: 1, AB: 1, O: 1 });
  const rnd = M.seeded(12);
  for (let i = 0; i < 200; i++) {
    const R = M.bloodRound(2, rnd);
    assert.strictEqual(R.answerPct, R.stats[R.group] * 25);
    [[R.p1, R.d1], [R.p2, R.d2]].forEach(([g, d]) => {
      assert(d.includes('group ' + M.bloodGroup(g)), d);
      if (/group O parent|group O child/.test(d)) assert(g.includes('O'));
      if (/both of their parents are group AB/.test(d)) assert(!g.includes('O') && g[0] === g[1]);
    });
  }
});

test('who could be the father: exactly one man fits, checked by brute force', () => {
  const rnd = M.seeded(19);
  for (let i = 0; i < 200; i++) {
    const P = M.parentPuzzle(rnd);
    const fits = P.men.map(f => M.genotypesOf(P.mother).some(m => M.genotypesOf(f).some(fg =>
      m.split('').some(a => fg.split('').some(b => M.bloodGroup(M.normBlood(a + b)) === P.child)))));
    assert.strictEqual(fits.filter(Boolean).length, 1);
    assert.strictEqual(fits.indexOf(true), P.answer);
  }
});

test('pictures draw without bad numbers', () => {
  const rnd = M.seeded(2);
  for (let i = 0; i < 50; i++) {
    const ped = M.makePedigree(i % 2 ? 'dom' : 'rec', rnd);
    const svg = D.pedigree(ped, M.order(ped), { couples: true, pick: new Set([0]), genotypes: { 1: { text: 'Aa', good: true } } });
    assert(!/NaN|undefined/.test(svg));
  }
  [D.pig(true), D.pig(false), D.pig(true, { long: true }), D.pea(true), D.pea(false), D.snap('red'), D.snap('pink'), D.snap('white'), D.legend()].forEach(s => assert(s.startsWith('<svg') && !/NaN|undefined/.test(s)));
});

console.log(`\n${passed} tests passed`);
