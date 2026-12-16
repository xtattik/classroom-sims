const test = require('node:test');
const assert = require('node:assert');
require('../../shared/kit.js');
require('../../shared/chem.js');
require('../../src/titration/model.js');
require('../../shared/calc.js');
require('../../src/titration/review.js');
const { TitrationModel: M, TitrationReview: R, LabKit } = globalThis;

const pct = (value, truth) => ((value - truth) / truth) * 100;
const CODES = ['student 1', 'student 2', 'student 3', 'student 4', 'student 5', 'student 6'];

// The answers a student would type: exactly what their own readings give.
function answersFor(code, choices) {
  return {
    standard: String(M.standard(code, choices).assumedC),
    hcl: String(M.studentAnswer(code, choices, 2)),
    naoh: String(M.studentAnswer(code, choices, 3)),
  };
}
const titresFor = (code, choices) => ({
  2: [M.recordedTitre(M.step(code, choices, 2), choices.steps[2]), M.recordedTitre(M.step(code, choices, 2), choices.steps[2]), M.recordedTitre(M.step(code, choices, 2), choices.steps[2])],
  3: [M.recordedTitre(M.step(code, choices, 3), choices.steps[3]), M.recordedTitre(M.step(code, choices, 3), choices.steps[3]), M.recordedTitre(M.step(code, choices, 3), choices.steps[3])],
});
function review(code, edit) {
  const careful = M.carefulChoices(code);
  edit(careful);
  const choices = M.withStops(code, careful);
  return { choices, result: R.review(code, choices, answersFor(code, choices), titresFor(code, choices)) };
}
const faultItems = step => step.items.filter(i => i.kind === 'fault');

test('a careful run has no faults and is within 1%', () => {
  for (const code of CODES) {
    const { result } = review(code, () => {});
    for (const step of result.steps) {
      assert.deepStrictEqual(faultItems(step).map(i => i.decision), [], `${code} step ${step.which}`);
      assert.ok(Math.abs(step.percentDifference) < 1, `${code}: ${step.percentDifference}`);
      assert.strictEqual(step.concordant, true);
    }
  }
});

// [what to do, a word the decision must contain, the direction of its effect on the step-2 answer, step]
const cases = [
  ['burette rinsed with water', c => { c.steps[2].burette.rinsedWith = 'water'; }, /burette/i, 'low', 0],
  ['pipette rinsed with water', c => { c.steps[2].pipette.rinsedWith = 'water'; }, /pipette/i, 'high', 0],
  ['flask rinsed with the solution', c => { c.steps[2].flask.rinsedWith = 'solution'; }, /conical flask/i, 'low', 0],
  ['funnel left in', c => { c.steps[2].burette.funnelLeftIn = true; }, /funnel/i, 'high', 0],
  ['air bubble', c => { c.steps[2].burette.bubbleRemoved = false; }, /air|bubble/i, 'low', 0],
  ['phenolphthalein for carbonate', c => { c.steps[2].indicator = 'phenolphthalein'; }, /indicator/i, 'high', 0],
  ['sodium hydroxide as the standard', c => { Object.assign(c.standard, { substance: 'naoh', weighedG: 1.0 }); }, /standard/i, 'high', 0],
  ['carbonate not dried', c => { c.standard.dried = false; }, /dr(y|ied)/i, 'high', 0],
  ['decahydrate', c => { Object.assign(c.standard, { substance: 'na2co3-10h2o', weighedG: 3.575 }); }, /standard/i, 'low', 0],
  ['flask over the mark', c => { c.standard.fill = { overMl: 1.0 }; }, /mark|make up/i, 'high', 0],
  ['beaker not rinsed in', c => { c.standard.beakerRinsedIn = false; }, /beaker/i, 'high', 0],
  ['burette rinsed with water in step 3 alone', c => { c.steps[3].burette.rinsedWith = 'water'; }, /burette/i, 'high', 1],
];

for (const [name, edit, word, direction, stepIndex] of cases) {
  test(`reports ${name} as a fault, in the right direction, naming the decision`, () => {
    for (const code of CODES) {
      const { result } = review(code, edit);
      const faults = faultItems(result.steps[stepIndex]);
      const found = faults.find(i => word.test(i.decision));
      assert.ok(found, `${code}: no fault matching ${word} among ${faults.map(i => i.decision)}`);
      assert.strictEqual(found.effect.direction, direction, `${code}: ${found.decision} ${JSON.stringify(found.effect)}`);
      assert.ok(Math.abs(found.effect.percent) >= 0.15, `${code}: effect ${found.effect.percent}`);
      assert.ok(found.explanation.length > 40, 'the explanation says why');
      assert.match(found.link, /^quantitative-analysis\/#[a-z-]+$/);
    }
  });
}

test('hydrochloric acid as the standard is a fault with no end point to find', () => {
  const { result } = review('student 1', c => { Object.assign(c.standard, { substance: 'hcl', weighedG: 0.8 }); });
  const found = faultItems(result.steps[0]).find(i => /standard/i.test(i.decision));
  assert.ok(found);
  assert.match(found.explanation, /no (colour change|end point)/i);
  assert.strictEqual(result.steps[0].expectedFromRecord, null);
});

test('rinsing the conical flask with water is harmless and the review says so', () => {
  for (const code of CODES) {
    const { result } = review(code, c => { c.steps[2].flask.rinsedWith = 'water'; c.steps[3].flask.rinsedWith = 'nothing'; });
    for (const step of result.steps) {
      const item = step.items.find(i => /conical flask/i.test(i.decision));
      assert.strictEqual(item.kind, 'harmless');
      assert.strictEqual(item.effect.direction, 'none');
      assert.match(item.explanation, /no effect/i);
    }
  }
});

test('two faults each get the effect they cause alone', () => {
  for (const code of CODES) {
    const both = review(code, c => { c.steps[2].burette.rinsedWith = 'water'; c.standard.beakerRinsedIn = false; }).result.steps[0];
    const burette = review(code, c => { c.steps[2].burette.rinsedWith = 'water'; }).result.steps[0];
    const beaker = review(code, c => { c.standard.beakerRinsedIn = false; }).result.steps[0];
    const get = (step, re) => step.items.find(i => re.test(i.decision)).effect.percent;
    assert.ok(Math.abs(get(both, /burette/i) - get(burette, /burette/i)) < 0.5, `${code} burette`);
    assert.ok(Math.abs(get(both, /beaker/i) - get(beaker, /beaker/i)) < 0.5, `${code} beaker`);
    assert.ok(faultItems(both).length === 2, `${code}: ${faultItems(both).map(i => i.decision)}`);
  }
});

test('step 3 reports what it inherited from step 2', () => {
  for (const code of CODES) {
    const { result } = review(code, c => { c.standard.beakerRinsedIn = false; });
    assert.strictEqual(faultItems(result.steps[1]).length, 0);
    assert.strictEqual(result.steps[1].carried.direction, 'high');
    assert.ok(result.steps[1].carried.percent > 0.5);
  }
});

test('overshooting and misreading the burette are reported with their size', () => {
  const code = 'student 2', choices = M.carefulChoices(code);
  choices.steps[3].stopAtMl += 0.30;
  const over = R.review(code, choices, answersFor(code, choices), titresFor(code, choices)).steps[1];
  const found = over.items.find(i => /end point|colour change|stop/i.test(i.decision));
  assert.strictEqual(found.kind, 'fault');
  assert.strictEqual(found.effect.direction, 'high');
  const slip = M.carefulChoices(code);
  slip.steps[2].readError = -0.25;
  const misread = R.review(code, slip, answersFor(code, slip), titresFor(code, slip)).steps[0];
  assert.strictEqual(misread.items.find(i => /read/i.test(i.decision)).kind, 'fault');
});

test('titres are concordant when the last three agree within 0.10 mL', () => {
  const code = 'student 1', choices = M.carefulChoices(code), answers = answersFor(code, choices);
  const run = titres => R.review(code, choices, answers, { 2: titres, 3: [20, 20.05, 20.1] }).steps[0];
  assert.strictEqual(run([23.4, 23.45, 23.4]).concordant, true);
  assert.strictEqual(run([23.4, 23.55, 23.4]).concordant, false);
  assert.strictEqual(run([30, 23.4, 23.45, 23.4]).concordant, true);      // only the last three count
  assert.strictEqual(run([23.4, 23.45]).concordant, false);
  assert.strictEqual(run([23.4, 23.45]).titreCount, 2);
});

test('the review compares typed answers with the true values and copes with commas, units and blanks', () => {
  const code = 'student 1', choices = M.carefulChoices(code), truth = M.unknowns(code);
  const exact = answersFor(code, choices);
  const typed = R.review(code, choices, { ...exact, hcl: String(truth.hclC).replace('.', ',') + ' mol/L', naoh: '' }, titresFor(code, choices));
  assert.ok(Math.abs(typed.steps[0].percentDifference) < 1e-9);
  assert.strictEqual(typed.steps[1].typed, null);
  assert.strictEqual(typed.steps[1].percentDifference, null);
  assert.strictEqual(typed.steps[0].trueValue, truth.hclC);
});

test('reportRows survive the spreadsheet format with commas, quotes and accents in the code', () => {
  const code = 'Zoë, "Z"';
  const { choices, result } = review(code, c => { c.steps[2].burette.rinsedWith = 'water'; });
  const rows = R.reportRows(code, choices, answersFor(code, choices), result);
  assert.ok(rows.some(r => r.join(' ').toLowerCase().includes('simulation, not measured data')));
  assert.ok(rows.some(r => r[0] === 'Lab code' && r[1] === code));
  assert.ok(rows.some(r => r.join(' ').includes('Rinsing the burette')));
  const back = parseCSV(LabKit.toCSV(rows));
  assert.deepStrictEqual(back, rows.map(r => r.map(String)));
});

function parseCSV(text) {
  const rows = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { rows[rows.length - 1].push(cell); cell = ''; }
    else if (ch === '\r' && text[i + 1] === '\n') { rows[rows.length - 1].push(cell); cell = ''; rows.push([]); i++; }
    else cell += ch;
  }
  rows[rows.length - 1].push(cell);
  return rows;
}


test('sodium hydroxide as the standard with phenolphthalein: the indicator is fine, the standard is the fault', () => {
  for (const code of CODES) {
    const { result } = review(code, c => { Object.assign(c.standard, { substance: 'naoh', weighedG: 1.0 }); c.steps[2].indicator = 'phenolphthalein'; });
    const items = result.steps[0].items;
    const indicator = items.find(i => /indicator/i.test(i.decision));
    assert.notStrictEqual(indicator.kind, 'fault', `${code}: indicator wrongly blamed`);
    assert.doesNotMatch(indicator.explanation, /carbonate/i, `${code}: talks about carbonate with no carbonate`);
    const standard = items.find(i => /standard/i.test(i.decision));
    assert.strictEqual(standard.kind, 'fault');
    assert.strictEqual(standard.effect.direction, 'high', code);
    assert.ok(standard.effect.percent > 2 && standard.effect.percent < 10, `${code}: ${standard.effect.percent}`);
  }
});

test('a flask 15 mL short or 10 mL over is reported at its real size', () => {
  for (const code of CODES) {
    const short = review(code, c => { c.standard.fill = { underMl: 15 }; }).result.steps[0].items.find(i => /mark/i.test(i.decision));
    assert.strictEqual(short.effect.direction, 'low', code);
    assert.ok(Math.abs(short.effect.percent) > 5, `${code}: 15 mL short moved the answer only ${short.effect.percent}%`);
    const over = review(code, c => { c.standard.fill = { overMl: 10 }; }).result.steps[0].items.find(i => /mark/i.test(i.decision));
    assert.strictEqual(over.effect.direction, 'high', code);
    assert.ok(over.effect.percent > 3, `${code}: 10 mL over moved the answer only ${over.effect.percent}%`);
  }
});

test('the report carries the readings, the standard, the working and the name', () => {
  const code = 'Zoë, "Z"';
  const { choices, result } = review(code, () => {});
  const extras = {
    name: 'Zoë "Z", Year 12',
    runs: { 2: [{ initial: '0.00', final: '24.00', finished: true }, { initial: '0.00', final: '23.10', finished: true }], 3: [{ initial: '0.00', final: '19.70', finished: true }] },
    notes: 'n = C x V,\nratio 1:2 and "quoted" text',
  };
  const rows = R.reportRows(code, choices, { ...answersFor(code, choices), standard: '0.05000' }, result, extras);
  assert.ok(rows.some(r => r[0] === 'Name' && r[1] === extras.name));
  assert.ok(rows.some(r => r[0] === 'Lab code' && r[1] === code));
  assert.ok(rows.some(r => r.includes('Rough') && r.includes('24.00') && r.includes(2)), 'the rough titre is in the readings');
  assert.ok(rows.some(r => r.includes('Trial 1') && r.includes('23.10')));
  assert.ok(rows.some(r => r.join(' ').includes('0.05000')), 'the standard concentration');
  assert.ok(rows.some(r => r.length === 1 && r[0] === extras.notes), 'the working');
  assert.deepStrictEqual(parseCSV(LabKit.toCSV(rows)), rows.map(r => r.map(String)));
});

// ---- the unknown acid and base, and planning the titre -------------------------------------------------------------
test('the review names the unknown acid and base of the run and compares with their true values', () => {
  const code = 'student 1';
  const reagents = { acid: 'h2so4', base: 'koh' };
  const choices = M.withStops(code, M.carefulChoices(code, reagents));
  const result = R.review(code, choices, answersFor(code, choices), titresFor(code, choices));
  assert.strictEqual(result.steps[0].quantity, 'sulfuric acid');
  assert.strictEqual(result.steps[1].quantity, 'potassium hydroxide');
  assert.strictEqual(result.steps[1].trueValue, M.unknowns(code, reagents).naohC);
  assert.strictEqual(result.steps.filter(s => s.items.some(i => i.kind === 'fault')).length, 0);
});

test('titres outside 20 to 30 mL in step 2 get a note about the mass of standard; step 3 never does', () => {
  const code = 'student 1';
  const choices = M.withStops(code, M.carefulChoices(code));
  const answers = answersFor(code, choices);
  const note = titres => R.review(code, choices, answers, titres).steps.map(s => s.titreNote);
  assert.deepStrictEqual(note({ 2: [23.1, 22.6, 22.65, 22.6], 3: [12, 11.5, 11.5, 11.5] }), [null, null]);
  const [low, three] = note({ 2: [12.4, 12.1, 12.05, 12.1], 3: [12, 11.5, 11.5, 11.5] });
  assert.match(low, /below the 20 to 30 mL/);
  assert.match(low, /more solid/);
  assert.strictEqual(three, null);
  assert.match(note({ 2: [36, 35.5, 35.5, 35.55], 3: [] })[0], /above the 20 to 30 mL/);
});

// ---- the advanced option: vinegar ----------------------------------------------------------------------------------
test('a careful vinegar run: three steps, nothing affected the result, and step 4 compares with the vinegar', () => {
  const code = 'student 2';
  const choices = M.carefulChoices(code, { vinegar: true });
  const answers = { ...answersFor(code, choices), vinegar: String(M.studentAnswer(code, choices, 4)) };
  const result = R.review(code, choices, answers, {});
  assert.deepStrictEqual(result.steps.map(s => s.which), [2, 3, 4]);
  const step4 = result.steps[2];
  assert.strictEqual(step4.quantity, 'ethanoic acid in the vinegar');
  assert.strictEqual(step4.trueValue, M.vinegarC(code));
  assert.ok(Math.abs(step4.percentDifference) < 1);
  assert.strictEqual(result.steps.flatMap(s => s.items).filter(i => i.kind === 'fault').length, 0);
});

test('vinegar: the review sizes a wrong indicator and a step 3 burette fault against the vinegar', () => {
  const code = 'student 2';
  const choices = structuredClone(M.carefulChoices(code, { vinegar: true }));
  choices.steps[4].indicator = 'bromothymolBlue';
  choices.steps[3].burette.rinsedWith = 'water';
  const stopped = M.withStops(code, choices);
  const result = R.review(code, stopped, answersFor(code, stopped), {});
  const step4 = result.steps[2];
  const indicator = step4.items.find(i => i.decision === 'Choosing the indicator');
  assert.strictEqual(indicator.kind, 'fault');
  assert.strictEqual(indicator.effect.direction, 'low');
  assert.ok(Math.abs(indicator.effect.percent) > 0.5 && Math.abs(indicator.effect.percent) < 10, indicator.effect.percent);
  assert.match(indicator.explanation, /Phenolphthalein \(pH 8\.3 to 10\.0\) suits it/);
  assert.notStrictEqual(step4.carried.direction, 'none');
  const rows = R.reportRows(code, stopped, answersFor(code, stopped), result, {});
  assert.strictEqual(rows[0][0], 'Virtual titration lab: Advanced (vinegar)');
});
