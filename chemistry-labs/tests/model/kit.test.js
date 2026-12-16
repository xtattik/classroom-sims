const test = require('node:test');
const assert = require('node:assert');
require('../../shared/kit.js');
const { LabKit } = globalThis;

test('the same code gives the same sequence', () => {
  const a = LabKit.seededRandom('ab1'), b = LabKit.seededRandom('ab1');
  for (let i = 0; i < 20; i++) assert.strictEqual(a(), b());
});

test('different codes give different sequences, and values stay in [0, 1)', () => {
  const a = LabKit.seededRandom('ab1'), b = LabKit.seededRandom('ab2');
  const first = [a(), a(), a()], second = [b(), b(), b()];
  assert.notDeepStrictEqual(first, second);
  for (const v of [...first, ...second]) assert.ok(v >= 0 && v < 1);
});

test('codes are trimmed, lower-cased and have inner spaces collapsed', () => {
  assert.strictEqual(LabKit.normaliseCode(' Ab  1 '), 'ab 1');
  assert.strictEqual(LabKit.normaliseCode(null), '');
  assert.strictEqual(LabKit.normaliseCode(undefined), '');
  assert.strictEqual(LabKit.seededRandom(' AB1 ')(), LabKit.seededRandom('ab1')());
});

test('odd codes never crash the generator', () => {
  for (const code of ['', '   ', 'é', '😀😀', 'x'.repeat(500)]) {
    const v = LabKit.seededRandom(code)();
    assert.ok(Number.isFinite(v) && v >= 0 && v < 1);
  }
});

test('toCSV quotes commas, quotes and keeps accents', () => {
  assert.strictEqual(LabKit.toCSV([['a,b', 'say "hi"', 'é']]), '"a,b","say ""hi""",é');
  assert.strictEqual(LabKit.toCSV([['x', 1], ['y', 2.5]]), 'x,1\r\ny,2.5');
  assert.strictEqual(LabKit.toCSV([['line\nbreak']]), '"line\nbreak"');
});

test('safeStore works when localStorage throws, and namespaces do not collide', () => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('blocked'); } });
  const learn = LabKit.safeStore('learn'), perform = LabKit.safeStore('perform');
  learn.set('code', 'abc');
  perform.set('code', 'xyz');
  assert.strictEqual(learn.get('code'), 'abc');
  assert.strictEqual(perform.get('code'), 'xyz');
  learn.remove('code');
  assert.strictEqual(learn.get('code'), undefined);
  assert.deepStrictEqual(perform.get('code'), 'xyz');
  learn.set('obj', { a: [1, 2] });
  assert.deepStrictEqual(learn.get('obj'), { a: [1, 2] });
});

test('safeStore uses real storage when it works', () => {
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: k => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: k => data.delete(k) } });
  const s = LabKit.safeStore('perform');
  s.set('n', 5);
  assert.strictEqual(s.get('n'), 5);
  assert.ok([...data.keys()].every(k => k.includes('perform')));
});

test('the offline copy is named after the lab', () => {
  assert.strictEqual(LabKit.offlineName('/chemistry-labs/titration/'), 'titration-lab.html');
  assert.strictEqual(LabKit.offlineName('/chemistry-labs/back-titration/index.html'), 'back-titration-lab.html');
  assert.strictEqual(LabKit.offlineName('/chemistry-labs/titration-curves/'), 'titration-curves.html');
  assert.strictEqual(LabKit.offlineName('/labs/solubility.html'), 'solubility-lab.html');
});
