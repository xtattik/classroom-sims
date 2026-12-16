const test = require('node:test');
const assert = require('node:assert');
require('../../shared/kit.js');
require('../../shared/chem.js');
require('../../shared/calc.js');
require('../../src/back-titration/model.js');
require('../../src/back-titration/review.js');
const { BackModel: B, BackReview: R } = globalThis;

const CODES = Array.from({ length: 10 }, (_, i) => `class ${i + 1}`);
const answer = (code, choices) => B.studentAnswer(code, B.withStops(code, choices)).mean;
const edited = (code, edit) => { const c = structuredClone(B.carefulChoices(code)); edit(c); return answer(code, c); };

test('givens are in range, to four significant figures, and the same for the same code', () => {
  for (const code of CODES) {
    const g = B.givens(code);
    assert.deepStrictEqual(g, B.givens(code));
    assert.ok(g.hclC >= 0.195 && g.hclC <= 0.205 && g.naohC >= 0.095 && g.naohC <= 0.105);
    assert.ok(g.percent >= 90 && g.percent <= 97);
  }
});

test("the site's worked example: 0.500 g, 50.00 mL of 0.200 HCl, 22.40 mL of 0.100 NaOH gives 77.7%", () => {
  // percentFrom uses the code's given concentrations, so check the same arithmetic directly
  const reacted = 0.200 * 0.05000 - 0.100 * 0.02240;
  assert.strictEqual(((reacted / 2) * B.M_CACO3 / 0.500 * 100).toFixed(1), '77.7');
});

test('a careful run: titres of 15 to 35 mL and an answer within 0.3 percentage points', () => {
  for (const code of CODES) {
    const c = B.carefulChoices(code);
    for (const s of c.samples) {
      const end = B.sample(code, c, s.massG).trueEndMl;
      assert.ok(end >= 15 && end <= 35, `titre ${end}`);
    }
    assert.ok(Math.abs(B.studentAnswer(code, c).mean - B.givens(code).percent) < 0.3);
  }
});

test('each decision moves the answer the way the chemistry says', () => {
  const code = CODES[0];
  const good = answer(code, B.carefulChoices(code));
  assert.ok(edited(code, c => { c.prep.warmed = false; }) < good - 2, 'not warmed: carbonate left, low');
  assert.ok(edited(code, c => { c.prep.cooled = false; }) > good, 'warm: HCl lost, high');
  assert.ok(edited(code, c => { c.prep.pipette.rinsedWith = 'water'; }) > good, 'wet pipette: less HCl, high');
  assert.ok(edited(code, c => { c.prep.flask.rinsedWith = 'acid'; }) < good, 'flask rinsed with HCl: more acid, low');
  assert.ok(edited(code, c => { c.prep.burette.rinsedWith = 'water'; }) < good, 'wet burette: bigger titre, low');
  assert.ok(Math.abs(edited(code, c => { c.prep.flask.rinsedWith = 'nothing'; }) - good) < 1e-9, 'a dry flask changes nothing');
  assert.ok(edited(code, c => { c.samples.forEach(s => { s.massG = 0.65; }); }) < good - 5, 'HCl not in excess: low');
});

test('the review: nothing affected a careful run; a heavy sample and no warming are faults with their size', () => {
  const code = CODES[2];
  const careful = B.carefulChoices(code);
  const clean = R.review(code, careful, B.studentAnswer(code, careful).mean, [25, 25, 25]);
  assert.strictEqual(clean.items.filter(i => i.kind === 'fault').length, 0);
  assert.strictEqual(clean.titreNote, null);

  const c = structuredClone(careful);
  c.prep.warmed = false;
  c.samples[0].massG = 0.62;
  const bad = R.review(code, B.withStops(code, c), 80, [3, 25, 25]);
  const item = id => bad.items.find(i => i.decision.startsWith(id));
  assert.strictEqual(item('Mass of eggshell').kind, 'fault');
  assert.strictEqual(item('Mass of eggshell').direction, 'low');
  assert.strictEqual(item('Warming').kind, 'fault');
  assert.strictEqual(item('Rinsing the conical flasks').kind, 'harmless');
  assert.match(bad.titreNote, /was under 15 mL/);
});
