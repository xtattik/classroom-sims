const test = require('node:test');
const assert = require('node:assert');
require('../../shared/kit.js');
require('../../shared/chem.js');
require('../../src/titration/model.js');
const { TitrationModel: M } = globalThis;

const pct = (value, truth) => ((value - truth) / truth) * 100;
const near = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label || ''} expected ${expected} ± ${tolerance}, got ${actual}`);
const CODES = Array.from({ length: 12 }, (_, i) => `student ${i + 1}`);

// ---- unknowns ---------------------------------------------------------------
test('unknowns are deterministic, in range, and to three significant figures', () => {
  const a = M.unknowns('abc'), b = M.unknowns('abc');
  assert.deepStrictEqual(a, b);
  for (const code of CODES) {
    const { hclC, naohC } = M.unknowns(code);
    for (const v of [hclC, naohC]) {
      assert.ok(v >= 0.080 && v <= 0.120, `out of range: ${v}`);
      assert.strictEqual(Number(v.toPrecision(3)), v);
    }
  }
});

test('codes are normalised and odd codes never give NaN', () => {
  assert.deepStrictEqual(M.unknowns(' ABC '), M.unknowns('abc'));
  for (const code of ['', '   ', 'é', '😀', 'x'.repeat(500), null, undefined]) {
    const { hclC, naohC } = M.unknowns(code);
    assert.ok(Number.isFinite(hclC) && Number.isFinite(naohC));
  }
});

test('different codes usually give different unknowns', () => {
  let different = 0;
  for (let i = 0; i < 50; i++) if (M.unknowns('a' + i).hclC !== M.unknowns('b' + i).hclC) different++;
  assert.ok(different >= 40, `only ${different} of 50 differed`);
});

// ---- the standard solution --------------------------------------------------
test("the site's worked example: 1.325 g of anhydrous carbonate in 250.0 mL is 0.05000 mol/L", () => {
  const choices = M.carefulChoices('abc');
  choices.standard.weighedG = 1.325;
  near(M.standard('abc', choices).assumedC, 0.05000, 0.00001);
});

test('a careful run reproduces the standard closely', () => {
  const s = M.standard('abc', M.carefulChoices('abc'));
  near(pct(s.trueC, s.assumedC), 0, 0.15);
});

// ---- careful runs recover the truth ----------------------------------------
test('a careful run recovers both unknowns (200 codes)', () => {
  for (let i = 0; i < 200; i++) {
    const code = 'careful-' + i;
    const choices = M.carefulChoices(code);
    const truth = M.unknowns(code);
    near(pct(M.studentAnswer(code, choices, 2), truth.hclC), 0, 0.6, `HCl ${code}`);
    near(pct(M.studentAnswer(code, choices, 3), truth.naohC), 0, 1.0, `NaOH ${code}`);
  }
});

test('careful choices stop at the colour change, in 0.05 mL drops', () => {
  const code = 'abc', choices = M.carefulChoices(code);
  for (const which of [2, 3]) {
    const end = M.step(code, choices, which).trueEndMl;
    near(choices.steps[which].stopAtMl, end, 0.026, `step ${which}`);
    near(choices.steps[which].stopAtMl / 0.05, Math.round(choices.steps[which].stopAtMl / 0.05), 1e-6);
  }
});

// ---- faults -----------------------------------------------------------------
const careful = code => M.carefulChoices(code);

// One standard-solution fault is made once, and both answers carry it.
const standardFaults = [
  { name: 'sodium hydroxide as the standard', min: 1, d2: 'high',
    edit: c => { Object.assign(c.standard, { substance: 'naoh', weighedG: 1.0 }); } },
  { name: 'carbonate not dried', min: 0.3, d2: 'high', edit: c => { c.standard.dried = false; } },
  { name: 'decahydrate with its own molar mass', min: 0.3, d2: 'low',
    edit: c => { Object.assign(c.standard, { substance: 'na2co3-10h2o', weighedG: 3.575 }); } },
  { name: 'flask filled 1.0 mL over the mark', min: 0.15, d2: 'high', edit: c => { c.standard.fill = { overMl: 1.0 }; } },
  { name: 'beaker not rinsed into the flask', min: 1, d2: 'high', edit: c => { c.standard.beakerRinsedIn = false; } },
];

// A glassware fault in ONE titration. `d` is the direction of that titration's own answer.
const glasswareFaults = [
  { name: 'burette rinsed with water', min: 0.4, d: 'low', edit: s => { s.burette.rinsedWith = 'water'; } },
  { name: 'burette not rinsed (wet from washing)', min: 0.4, d: 'low', edit: s => { s.burette.rinsedWith = 'nothing'; } },
  { name: 'pipette rinsed with water', min: 0.4, d: 'high', edit: s => { s.pipette.rinsedWith = 'water'; } },
  { name: 'flask rinsed with the solution', min: 0.4, d: 'low', edit: s => { s.flask.rinsedWith = 'solution'; } },
  { name: 'funnel left in', min: 0.15, d: 'high', edit: s => { s.burette.funnelLeftIn = true; } },
  { name: 'air bubble in the tip', min: 0.15, d: 'low', edit: s => { s.burette.bubbleRemoved = false; } },
];
// The direction of a titration's answer flips with the titration: step 2 divides by the titre, step 3 multiplies.
const flip = { high: 'low', low: 'high' };
const sign = { high: 1, low: -1 };

function errors(code, choices) {
  const truth = M.unknowns(code);
  return [pct(M.studentAnswer(code, choices, 2), truth.hclC), pct(M.studentAnswer(code, choices, 3), truth.naohC)];
}

for (const fault of standardFaults) {
  test(`fault: ${fault.name}`, () => {
    for (const code of CODES) {
      const [b2] = errors(code, careful(code));
      const edited = careful(code);
      fault.edit(edited);
      const [e2, e3] = errors(code, M.withStops(code, edited));
      assert.ok((e2 - b2) * sign[fault.d2] >= fault.min, `${code}: step 2 moved ${e2 - b2} (wanted ${fault.d2}, at least ${fault.min}%)`);
      near(e3, e2, 0.8, `${code}: step 3 follows step 2`);
    }
  });
}

for (const fault of glasswareFaults) {
  test(`fault in step 2 (and carried into step 3): ${fault.name}`, () => {
    for (const code of CODES) {
      const [b2] = errors(code, careful(code));
      const edited = careful(code);
      fault.edit(edited.steps[2]);
      const [e2, e3] = errors(code, M.withStops(code, edited));
      assert.ok((e2 - b2) * sign[fault.d] >= fault.min, `${code}: step 2 moved ${e2 - b2} (wanted ${fault.d}, at least ${fault.min}%)`);
      near(e3, e2, 0.8, `${code}: step 3 follows step 2`);
    }
  });
  test(`fault in step 3 alone, directions swap: ${fault.name}`, () => {
    for (const code of CODES) {
      const [b2, b3] = errors(code, careful(code));
      const edited = careful(code);
      fault.edit(edited.steps[3]);
      const [e2, e3] = errors(code, M.withStops(code, edited));
      assert.ok(Math.abs(e2 - b2) < 1e-9, `${code}: step 2 should not change`);
      assert.ok((e3 - b3) * sign[flip[fault.d]] >= fault.min, `${code}: step 3 moved ${e3 - b3} (wanted ${flip[fault.d]}, at least ${fault.min}%)`);
    }
  });
}

test('the same glassware fault in both titrations cancels in the NaOH answer', () => {
  for (const code of CODES) {
    const [, b3] = errors(code, careful(code));
    const edited = careful(code);
    for (const n of [2, 3]) edited.steps[n].burette.rinsedWith = 'water';
    const [e2, e3] = errors(code, M.withStops(code, edited));
    assert.ok(e2 < -0.4, `${code}: step 2 ${e2}`);
    near(e3, b3, 0.4, `${code}: step 3 (rounding to 0.05 mL allows about 0.25%)`);
  }
});

test('fault: overshooting the end point by 0.30 mL, in each titration', () => {
  for (const code of CODES) {
    const [b2, b3] = errors(code, careful(code));
    const in2 = careful(code); in2.steps[2].stopAtMl += 0.30;
    const [e2] = errors(code, in2);
    assert.ok(e2 - b2 < -0.6, `${code}: step 2 moved ${e2 - b2}`);
    const in3 = careful(code); in3.steps[3].stopAtMl += 0.30;
    const [, e3] = errors(code, in3);
    assert.ok(e3 - b3 > 0.5, `${code}: step 3 moved ${e3 - b3}`);
  }
});

test('fault: phenolphthalein for carbonate and hydrochloric acid roughly doubles the answer', () => {
  for (const code of CODES) {
    const c = careful(code);
    c.steps[2].indicator = 'phenolphthalein';
    const choices = M.withStops(code, c);
    const ratio = M.studentAnswer(code, choices, 2) / M.unknowns(code).hclC;
    assert.ok(ratio > 2.0 && ratio < 2.3, `${code}: ratio ${ratio}`);
  }
});

test('fault: methyl orange is fine for the strong acid and strong base step too', () => {
  for (const code of CODES) {
    const c = careful(code);
    c.steps[3].indicator = 'methylOrange';
    const choices = M.withStops(code, c);
    near(pct(M.studentAnswer(code, choices, 3), M.unknowns(code).naohC), 0, 1.2, code);
  }
});

test('rinsing the conical flask with water changes nothing', () => {
  for (const code of CODES) {
    const base = careful(code);
    const c = careful(code); c.steps[2].flask.rinsedWith = 'nothing'; c.steps[3].flask.rinsedWith = 'nothing';
    const edited = M.withStops(code, c);
    for (const which of [2, 3]) assert.strictEqual(M.studentAnswer(code, edited, which), M.studentAnswer(code, base, which));
  }
});

test('hydrochloric acid as the standard gives no end point', () => {
  const code = 'abc', c = careful(code);
  Object.assign(c.standard, { substance: 'hcl', weighedG: 0.8 });
  const step = M.step(code, c, 2);
  assert.strictEqual(step.error, 'No colour change');
  assert.strictEqual(M.studentAnswer(code, c, 2), null);
  assert.ok(M.standard(code, c).assumedC > 0);
});

// ---- what the student sees --------------------------------------------------
test('the burette reading includes a bubble and a funnel drip', () => {
  const code = 'abc';
  const clean = M.step(code, careful(code), 2);
  assert.strictEqual(clean.readingFor(10), 10);
  const bubble = careful(code); bubble.steps[2].burette.bubbleRemoved = false;
  assert.ok(M.step(code, bubble, 2).readingFor(10) > 10);
  const funnel = careful(code); funnel.steps[2].burette.funnelLeftIn = true;
  assert.ok(M.step(code, funnel, 2).readingFor(10) < 10);
});

test('the flask changes colour at the true end point, with words', () => {
  const code = 'abc', step = M.step(code, careful(code), 2);
  assert.strictEqual(step.colourAt(0).words, 'yellow');
  assert.ok(['orange', 'red'].includes(step.colourAt(step.trueEndMl + 1).words));
  assert.match(step.colourAt(5).css, /^rgb\(/);
});

// ---- bad input never gives NaN ---------------------------------------------
test('nothing weighed is reported plainly', () => {
  for (const g of [0, -1, NaN, undefined, '1.3']) {
    const c = careful('abc');
    c.standard.weighedG = g;
    const s = M.standard('abc', c);
    assert.strictEqual(s.error, 'Nothing weighed', String(g));
    assert.ok(!('assumedC' in s) || s.assumedC === null);
    assert.strictEqual(M.studentAnswer('abc', c, 2), null);
  }
});

test('the burette runs out past 50.00 mL, and negative or NaN volumes are rejected', () => {
  const c = careful('abc');
  c.steps[2].stopAtMl = 50.5;
  assert.strictEqual(M.step('abc', c, 2).error, 'Burette ran out');
  assert.strictEqual(M.studentAnswer('abc', c, 2), null);
  c.steps[2].stopAtMl = -1;
  assert.strictEqual(M.step('abc', c, 2).error, 'Volume must be zero or more');
  c.steps[2].stopAtMl = NaN;
  assert.strictEqual(M.step('abc', c, 2).error, 'Volume must be a number');
});

test('reading errors are limited to 0.30 mL', () => {
  const c = careful('abc'), base = M.studentAnswer('abc', c, 2);
  c.steps[2].readError = 5;
  const clamped = M.studentAnswer('abc', c, 2);
  c.steps[2].readError = 0.30;
  assert.strictEqual(clamped, M.studentAnswer('abc', c, 2));
  assert.ok(clamped < base);
});

test('no answer is ever NaN or infinite across odd inputs', () => {
  const odd = [0, 0.01, 1e9, -3, NaN, Infinity];
  for (const g of odd) for (const stop of odd) {
    const c = careful('abc');
    c.standard.weighedG = g;
    c.steps[2].stopAtMl = stop;
    c.steps[3].stopAtMl = stop;
    for (const which of [2, 3]) {
      const a = M.studentAnswer('abc', c, which);
      assert.ok(a === null || Number.isFinite(a), `${g}/${stop}/${which} gave ${a}`);
    }
  }
});


test('the flask can be made 15 mL short or 10 mL over, and the concentration follows', () => {
  for (const [fill, litres] of [[{ underMl: 15 }, 0.235], [{ overMl: 10 }, 0.260], [{ underMl: 3 }, 0.247]]) {
    const c = M.carefulChoices('abc');
    c.standard.fill = fill;
    const s = M.standard('abc', c);
    near(s.trueC * litres / (s.assumedC * 0.25), 1, 0.002, JSON.stringify(fill));
  }
});

// ---- the unknown acid and base, and the balance --------------------------------------------------------------------
test('each lab code picks one of the strong acids and bases, the same every time', () => {
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const r = M.pickReagents(`code ${i}`);
    assert.deepStrictEqual(r, M.pickReagents(`code ${i}`));
    assert.ok(r.acid in M.ACIDS && r.base in M.BASES);
    seen.add(r.acid + '/' + r.base);
  }
  assert.strictEqual(seen.size, Object.keys(M.ACIDS).length * Object.keys(M.BASES).length);
});

test('choices without an acid or base mean hydrochloric acid and sodium hydroxide, as before', () => {
  const r = M.reagentsOf(undefined);
  assert.strictEqual(r.acidKey, 'hcl');
  assert.strictEqual(r.baseKey, 'naoh');
  assert.deepStrictEqual(M.unknowns('abc'), M.unknowns('abc', { acid: 'hcl', base: 'naoh' }));
});

test('sulfuric acid is diprotic: twice the carbonate, a base about twice as strong, and titres still 20 to 30 mL', () => {
  for (const code of CODES) {
    const h2so4 = { acid: 'h2so4', base: 'koh' };
    const choices = M.carefulChoices(code, h2so4);
    assert.strictEqual(choices.standard.weighedG, 2.65);
    const truth = M.unknowns(code, h2so4);
    near(truth.naohC, 2 * M.unknowns(code).naohC, 0.0011, 'base');
    const end2 = M.step(code, choices, 2).trueEndMl;
    assert.ok(end2 >= 18 && end2 <= 30, `step 2 titre ${end2}`);
    const hcl = M.carefulChoices(code);
    near(M.step(code, choices, 3).trueEndMl, M.step(code, hcl, 3).trueEndMl, 0.3, 'step 3 titre as with HCl');
    assert.ok(Math.abs(pct(M.studentAnswer(code, choices, 2), truth.hclC)) < 1);
    assert.ok(Math.abs(pct(M.studentAnswer(code, choices, 3), truth.naohC)) < 1.5);
  }
});

test('the balance shows within 4% of the mass aimed for, to the milligram, the same for the same code and attempt', () => {
  const readings = new Set();
  for (const code of CODES) {
    for (let attempt = 1; attempt <= 5; attempt++) {
      const g = M.balanceReading(code, attempt, 1.3);
      assert.strictEqual(g, M.balanceReading(code, attempt, 1.3));
      assert.ok(g >= 1.248 && g <= 1.352, `reading ${g}`);
      assert.strictEqual(Number(g.toFixed(3)), g);
      readings.add(g);
    }
  }
  assert.ok(readings.size > 25, `readings should vary (${readings.size} different)`);
});

// ---- the advanced option: vinegar ----------------------------------------------------------------------------------
test('the vinegar is 0.750 to 0.950 mol/L, from its own seed, and leaves the other unknowns alone', () => {
  for (const code of CODES) {
    const v = M.vinegarC(code);
    assert.ok(v >= 0.75 && v <= 0.95, `vinegar ${v}`);
    assert.strictEqual(v, M.vinegarC(code));
    assert.deepStrictEqual(M.unknowns(code), M.unknowns(code, { vinegar: true }));
  }
});

test('a careful vinegar run: titres of 15 to 35 mL and an answer within 1% of the truth', () => {
  for (const code of CODES) {
    const choices = M.carefulChoices(code, { vinegar: true });
    assert.deepStrictEqual(M.stepsOf(choices), [2, 3, 4]);
    const end = M.step(code, choices, 4).trueEndMl;
    assert.ok(end >= 15 && end <= 35, `step 4 titre ${end}`);
    assert.ok(Math.abs(pct(M.studentAnswer(code, choices, 4), M.vinegarC(code))) < 1);
  }
});

test('vinegar: methyl orange changes far too early, bromothymol blue a little early, phenolphthalein at equivalence', () => {
  const code = CODES[0];
  const careful = M.carefulChoices(code, { vinegar: true });
  const endWith = indicator => {
    const c = structuredClone(careful); c.steps[4].indicator = indicator;
    return M.step(code, c, 4).trueEndMl;
  };
  const equivalence = M.dilution(code, careful).trueC * 25 / M.unknowns(code).naohC;
  near(endWith('phenolphthalein'), equivalence, 0.1, 'phenolphthalein');
  assert.ok(endWith('methylOrange') < 2, 'methyl orange');
  const btb = endWith('bromothymolBlue');
  assert.ok(btb < equivalence - 0.2 && btb > equivalence - 2, `bromothymol blue ${btb}`);
});

test('dilution mistakes move the vinegar answer the right way', () => {
  const code = CODES[1];
  const answer = edit => {
    const c = structuredClone(M.carefulChoices(code, { vinegar: true }));
    edit(c);
    return M.studentAnswer(code, M.withStops(code, c), 4);
  };
  const good = answer(() => {});
  assert.ok(answer(c => { c.vinegar.pipette.rinsedWith = 'water'; }) < good, 'wet pipette: less vinegar');
  assert.ok(answer(c => { c.vinegar.volumetric.rinsedWith = 'vinegar'; }) > good, 'flask rinsed with vinegar: more');
  assert.ok(answer(c => { c.vinegar.fill = { overMl: 3 }; }) < good, 'over the mark: more dilute');
  assert.ok(answer(c => { c.vinegar.fill = { underMl: 3 }; }) > good, 'short of the mark: less dilute');
  near(answer(c => { c.vinegar.volumetric.rinsedWith = 'nothing'; }), good, 1e-12, 'a dry flask changes nothing');
});
