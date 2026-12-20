// Reading Scales Lab tests. Run: node reading-scales/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
globalThis.ScalesModel = M;
const D = require('../draw.js');
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok -', name); }

// A repeatable random number generator, so a failure can be reproduced.
function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const N = 400;

test('every level has tools, and a round has 8 questions from that level', () => {
  M.LEVELS.forEach(l => {
    assert(M.TOOLS.filter(t => t.level === l.n).length >= 4, 'level ' + l.n);
    const r = M.makeRound(l.n, seeded(l.n));
    assert.strictEqual(r.length, M.ROUND_LENGTH);
    r.forEach(q => assert.strictEqual(q.level, l.n));
  });
});

test('a round uses every tool of its level before repeating one', () => {
  M.LEVELS.forEach(l => {
    const n = M.TOOLS.filter(t => t.level === l.n).length;
    const r = M.makeRound(l.n, seeded(99 + l.n));
    const firstN = r.slice(0, Math.min(n, r.length)).map(q => q.tool);
    assert.strictEqual(new Set(firstN).size, firstN.length);
  });
});

test('typing the answer is right; one whole small mark (or more) off is not', () => {
  M.TOOLS.forEach(t => {
    const rnd = seeded(t.id.length * 31);
    for (let i = 0; i < N; i++) {
      const q = M.makeQuestion(t.id, rnd, i);
      assert(isFinite(q.answer) && q.tol > 0, t.id);
      assert.strictEqual(M.check(q, M.fmt(q.answer)), 'right', `${t.id}: ${q.answer}`);
      assert.strictEqual(M.check(q, M.fmt(q.answer) + ' ' + q.unit), 'right', t.id + ' with unit typed');
      const off = q.answer + Math.max(q.tol * 2.2, 1e-3 * Math.abs(q.answer) + 1e-6);
      assert.notStrictEqual(M.check(q, String(M.round(off, 6))), 'right', `${t.id}: ${off} should not count for ${q.answer}`);
      assert(q.steps.length >= 1 && q.steps.every(s => typeof s === 'string' && !/NaN|undefined/.test(s)), t.id + ' steps');
      assert(q.hint && q.title && q.prompt, t.id);
    }
  });
});

test('analogue readings sit on a small mark or halfway between two, inside the scale', () => {
  ['cyl100', 'cyl50', 'cyl10', 'cyl25', 'cyl250', 'thermo1', 'thermo2', 'thermo05', 'spring10', 'spring5', 'spring20', 'kitchen', 'pressure', 'ammeter1'].forEach(id => {
    const rnd = seeded(7);
    for (let i = 0; i < N; i++) {
      const q = M.makeQuestion(id, rnd, i), d = q.draw;
      const halves = q.answer / (d.minor / 2);
      assert(Math.abs(halves - Math.round(halves)) < 1e-6, `${id}: ${q.answer} not on a half mark of ${d.minor}`);
      if (q.level === 2) assert(Math.abs(q.answer / d.minor - Math.round(q.answer / d.minor)) < 1e-6, id + ' level 2 reads on a mark');
      const lo = d.min !== undefined ? d.min : 0, hi = d.max !== undefined ? d.max : d.capacity;
      assert(q.answer >= lo && q.answer <= hi, `${id}: ${q.answer} outside ${lo}..${hi}`);
      if (d.lo !== undefined) {
        assert(q.answer > d.lo && q.answer < d.hi, `${id}: reading outside the zoomed window`);
        // At least two numbered marks are in view, so the student can work out a small mark.
        let labels = 0;
        for (let v = Math.ceil(d.lo / d.labelEvery) * d.labelEvery; v <= d.hi + 1e-9; v += d.labelEvery) if (v >= lo - 1e-9 && v <= hi + 1e-9) labels++;
        assert(labels >= 2, `${id}: only ${labels} numbers visible in ${d.lo}..${d.hi}`);
      }
    }
  });
});

test('multi-range meters: the answer is the needle position times the socket range', () => {
  const rnd = seeded(2024);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) {
    const q = M.makeQuestion('multirange', rnd, i), d = q.draw;
    const R = parseFloat(d.sockets[d.plugged]);
    seen.add(d.sockets.join('/') + '@' + R);
    assert(Math.abs(q.answer - d.frac * R) < 1e-9);
    assert(d.frac > 0.1 && d.frac < 0.96);
    // The row read in the steps times its factor gives the answer.
    assert(Math.abs(q.rowReading * q.rowFactor - q.answer) < 1e-9);
    // A student who reads a different row is not marked right.
    q.wrongRows.forEach(w => { if (Math.abs(w.reading - q.answer) > q.tol) assert.notStrictEqual(M.check(q, String(w.reading)), 'right'); });
    assert(q.steps.some(s => s.includes('socket')));
  }
  assert(seen.size >= 12, 'all meters and sockets come up: ' + seen.size);
});

test('converting questions spot a correct reading that was not converted', () => {
  const rnd = seeded(5);
  [['dmilli', q => q.rawReading], ['dkg', q => q.rawReading], ['tacho', q => q.rawReading], ['gauge100', q => q.rawReading], ['ruler', q => q.rawReading], ['tapem', q => q.rawReading]].forEach(([id, raw]) => {
    for (let i = 0; i < 50; i++) {
      const q = M.makeQuestion(id, rnd, i);
      assert.strictEqual(M.check(q, M.fmt(raw(q))), 'unit', id + ' ' + raw(q));
    }
  });
  // minutes:seconds read as seconds only
  const q = M.makeQuestion('dminutes', seeded(1));
  assert.strictEqual(M.check(q, M.fmt(q.answer)), 'right');
});

test('answers are read the way students type them', () => {
  assert.strictEqual(M.parseAnswer('46'), 46);
  assert.strictEqual(M.parseAnswer(' 46.5 mL'), 46.5);
  assert.strictEqual(M.parseAnswer('0,25'), 0.25);
  assert.strictEqual(M.parseAnswer('1,250'), 1250);
  assert.strictEqual(M.parseAnswer('−4'), -4);
  assert.strictEqual(M.parseAnswer('.5'), 0.5);
  assert(isNaN(M.parseAnswer('abc')));
  const q = { answer: 46, tol: 0.5, closeTol: 1.5 };
  assert.strictEqual(M.check(q, ''), 'blank');
  assert.strictEqual(M.check(q, '46.5'), 'right');
  assert.strictEqual(M.check(q, '47'), 'close');
  assert.strictEqual(M.check(q, '50'), 'wrong');
});

test('every tool draws a picture with no broken numbers, and dials have a needle', () => {
  M.TOOLS.forEach(t => {
    const rnd = seeded(11);
    for (let i = 0; i < 60; i++) {
      const q = M.makeQuestion(t.id, rnd, i);
      const svg = D.render(q.draw);
      assert(svg.startsWith('<svg') && svg.length > 500, t.id);
      assert(!/NaN|undefined|Infinity/.test(svg), t.id + ' has a broken number');
      if (q.draw.kind === 'dial') assert(svg.includes('data-needle'), t.id + ' needle');
    }
  });
});

console.log(`\n${passed} tests passed`);
