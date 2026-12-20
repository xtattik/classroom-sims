// DNA Face Builder model tests. Run: node dna-face/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
const F = require('../face.js');
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok -', name); }

function seeded(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

test('ten features, every code is three real bases, and no code is used twice', () => {
  assert.strictEqual(M.FEATURES.length, 10);
  const all = new Set();
  M.FEATURES.forEach(f => f.options.forEach(o => {
    assert(/^[ATCG]{3}$/.test(o.code), o.code);
    assert(!all.has(o.code), 'duplicate ' + o.code); all.add(o.code);
  }));
});

test('options of one feature differ at the second base, so a third-base change is always silent', () => {
  M.FEATURES.forEach(f => {
    const firsts = new Set(f.options.map(o => o.code[0])), thirds = new Set(f.options.map(o => o.code[2]));
    const seconds = new Set(f.options.map(o => o.code[1]));
    assert.strictEqual(firsts.size, 1, f.id); assert.strictEqual(thirds.size, 1, f.id);
    assert.strictEqual(seconds.size, f.options.length, f.id);
  });
});

test('every mutation a feature can produce is described', () => {
  M.FEATURES.forEach(f => f.mut.forEach(k => assert(M.MUTATIONS[k] && M.MUTATIONS[k].name && M.MUTATIONS[k].text, f.id + ' ' + k)));
});

test('complement pairs A-T and C-G, and twice gives the strand back', () => {
  assert.strictEqual(M.complement('ATCG'), 'TAGC');
  const s = M.encode(M.randomTraits(seeded(3)));
  assert.strictEqual(M.complement(M.complement(s)), s);
});

test('encode then decode gives the same face with no notes', () => {
  const rnd = seeded(7);
  for (let i = 0; i < 200; i++) {
    const t = M.randomTraits(rnd), d = M.decode(M.encode(t), t);
    assert.deepStrictEqual(d.traits, t); assert.strictEqual(d.notes.length, 0);
    assert.deepStrictEqual(d.mutations, {});
  }
});

test('decode names silent, unwanted and mutation changes', () => {
  const t = M.randomTraits(seeded(11)), s = M.encode(t);
  const at = (k, b) => s.slice(0, k) + b + s.slice(k + 1);
  const other = b => M.BASES.find(x => x !== b);
  // third base of eye colour (feature 1): silent
  let d = M.decode(at(5, other(s[5])), t);
  assert.strictEqual(d.notes[0].type, 'silent'); assert.strictEqual(d.traits.eyeColour, t.eyeColour);
  // a second-base change to another option's code: unwanted
  const f = M.feature('eyeColour'), o = f.options.find(x => x.id !== t.eyeColour);
  d = M.decode(s.slice(0, 3) + o.code + s.slice(6), t);
  assert.strictEqual(d.notes[0].type, 'unwanted'); assert.strictEqual(d.traits.eyeColour, o.id);
  // a first-base change: mutation from the feature's list
  d = M.decode(at(3, other(s[3])), t);
  assert.strictEqual(d.notes[0].type, 'mutation'); assert.strictEqual(d.mutations.eyeColour, f.mut[0]);
});

test('checkPair rejects mismatches and wrong bases', () => {
  assert.strictEqual(M.checkPair('A', 'T', 'A'), 'ok');
  assert.strictEqual(M.checkPair('A', 'C', 'A'), 'mismatch');
  assert.strictEqual(M.checkPair('G', 'C', 'A'), 'wrongBase');
});

test('tray always holds the four real pairs plus two mismatches', () => {
  for (let i = 0; i < 50; i++) {
    const t = M.tray();
    assert.strictEqual(t.length, 6);
    assert.strictEqual(t.filter(([a, b]) => M.PAIR[a] === b).length, 4);
  }
});

test('proofreading repairs mismatches but not correctly paired wrong bases', () => {
  assert.deepStrictEqual(M.settlePair('A', 'C', 'G'), { top: 'G', repaired: true });
  assert.deepStrictEqual(M.settlePair('C', 'G', 'A'), { top: 'C', repaired: false });
});

test('match rounds have three different strands and the answer encodes the face', () => {
  const rnd = seeded(21);
  for (let i = 0; i < 100; i++) {
    const r = M.matchRound(rnd);
    assert.strictEqual(new Set(r.strands).size, 3);
    assert.strictEqual(r.strands[r.answer], M.encode(r.traits));
    r.strands.forEach((s, k) => { if (k !== r.answer) { const d = M.decode(s).traits; assert(M.FEATURES.filter(f => d[f.id] !== r.traits[f.id]).length >= 2); } });
  }
});

test('faces draw without bad numbers for any traits, mutations and part-built templates', () => {
  const rnd = seeded(5), muts = Object.keys(M.MUTATIONS);
  for (let i = 0; i < 200; i++) {
    const t = M.randomTraits(rnd), m = {};
    muts.forEach((k, j) => { if (rnd() < 0.3) m['x' + j] = k; });
    const part = {}; M.FEATURES.slice(0, i % 11).forEach(f => { part[f.id] = t[f.id]; });
    [F.render(t, m, M.SKIN[i % M.SKIN.length].fill), F.render(part, {}, null, { highlight: 'chin' })].forEach(svg => {
      assert(svg.startsWith('<svg'), 'svg'); assert(!/NaN|undefined/.test(svg), 'bad value in svg');
    });
  }
});

test('the right strand moves around: balanced over 5 rounds and spread evenly overall', () => {
  for (let i = 0; i < 200; i++) {
    const slots = M.answerSlots(5, 3), n = [0, 1, 2].map(k => slots.filter(x => x === k).length);
    assert(Math.min(...n) >= 1 && Math.max(...n) <= 2, String(slots));
    slots.forEach(a => assert.strictEqual(M.matchRound(null, a).answer, a));
  }
  const c = [0, 0, 0]; for (let i = 0; i < 6000; i++) c[M.matchRound().answer]++;
  c.forEach(x => assert(x > 1800 && x < 2200, 'uneven: ' + c));
});

console.log(`\n${passed} tests passed`);
