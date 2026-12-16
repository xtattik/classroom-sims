const test = require('node:test');
const assert = require('node:assert');
require('../../shared/chem.js');
const { Chem } = globalThis;

const near = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label || ''} expected ${expected} ± ${tolerance}, got ${actual}`);

test('molar masses use the data sheet relative atomic masses', () => {
  near(Chem.molarMass('Na2CO3'), 105.99, 0.005);
  near(Chem.molarMass('HCl'), 36.46, 0.005);
  near(Chem.molarMass('NaOH'), 40.00, 0.005);
  near(Chem.molarMass('Na2CO3.10H2O'), 286.15, 0.005);
  near(Chem.molarMass('Ca(OH)2'), 74.10, 0.01);
});

test('an unknown element throws a plain error', () => {
  assert.throws(() => Chem.molarMass('Xx'), /Unknown element Xx/);
  assert.throws(() => Chem.molarMass(''), /formula/i);
});

const strongStrong = { flask: { kind: 'strongBase', concentration: 0.1000, volumeMl: 25.00 },
                       burette: { kind: 'strongAcid', concentration: 0.1000 } };

test('strong base with strong acid follows the charge balance', () => {
  const pH = Chem.titrationCurve(strongStrong);
  near(pH(0), 13.00, 0.02, '0 mL');
  near(pH(24.00), 11.31, 0.02, '24 mL');
  near(pH(25.00), 7.00, 0.02, '25 mL');
  near(pH(26.00), 2.71, 0.02, '26 mL');
});

test('a strong acid in the flask titrated with strong base is the mirror image', () => {
  const pH = Chem.titrationCurve({ flask: { kind: 'strongAcid', concentration: 0.1000, volumeMl: 25.00 },
                                   burette: { kind: 'strongBase', concentration: 0.1000 } });
  near(pH(0), 1.00, 0.02);
  near(pH(25.00), 7.00, 0.02);
  near(pH(26.00), 11.29, 0.02);
});

// The site's worked example: 25.00 mL of 0.05000 mol/L carbonate, HCl 0.1068 mol/L, equivalence at 23.40 mL.
const carbonate = { flask: { kind: 'carbonate', concentration: 0.05000, volumeMl: 25.00 },
                    burette: { kind: 'strongAcid', concentration: 0.1068 } };

test('carbonate with hydrochloric acid has two equivalence points', () => {
  const pH = Chem.titrationCurve(carbonate);
  near(pH(11.70), 8.34, 0.15, 'first equivalence');
  const second = pH(23.40);
  assert.ok(second > 3.8 && second < 4.3, `second equivalence pH ${second}`);
  near(pH(0), 11.5, 0.3, 'start');
});

test('the carbonate curve only ever falls as acid is added', () => {
  const pH = Chem.titrationCurve(carbonate);
  let last = Infinity;
  for (let v = 0; v <= 40; v += 0.1) {
    const now = pH(v);
    assert.ok(now <= last + 1e-9, `rose at ${v} mL`);
    last = now;
  }
});

test('bad inputs throw instead of returning NaN', () => {
  const pH = Chem.titrationCurve(strongStrong);
  assert.throws(() => pH(NaN), /volume/i);
  assert.throws(() => pH(-1), /volume/i);
  assert.throws(() => Chem.titrationCurve({ flask: { kind: 'carbonate', concentration: 0.05, volumeMl: 25 },
                                            burette: { kind: 'strongBase', concentration: 0.1 } }), /not supported/i);
});

test('end points: methyl orange on carbonate is within 1% of the second equivalence point', () => {
  const end = Chem.endPointMl(Chem.titrationCurve(carbonate), 'methylOrange');
  near(end, 23.40, 0.234, 'methyl orange');
});

test('end points: phenolphthalein on carbonate changes early, between 0.40 and 0.50 of the second volume', () => {
  const end = Chem.endPointMl(Chem.titrationCurve(carbonate), 'phenolphthalein');
  assert.ok(end > 0.40 * 23.40 && end < 0.50 * 23.40, `phenolphthalein ended at ${end}`);
});

test('end points: on a strong/strong titration all three indicators agree within 0.15 mL', () => {
  for (const name of Object.keys(Chem.INDICATORS)) {
    near(Chem.endPointMl(Chem.titrationCurve(strongStrong), name), 25.00, 0.15, name);
  }
});

test('an indicator that never changes colour gives null', () => {
  const pH = Chem.titrationCurve({ flask: { kind: 'strongBase', concentration: 0.1, volumeMl: 25 },
                                   burette: { kind: 'strongAcid', concentration: 0.1 } });
  assert.strictEqual(Chem.endPointMl(pH, 'methylOrange', { maxMl: 10 }), null);
});

test('indicator colours come with words', () => {
  assert.strictEqual(Chem.indicatorColour('phenolphthalein', 7).words, 'colourless');
  assert.strictEqual(Chem.indicatorColour('phenolphthalein', 11).words, 'pink');
  assert.strictEqual(Chem.indicatorColour('methylOrange', 2).words, 'red');
  assert.strictEqual(Chem.indicatorColour('methylOrange', 6).words, 'yellow');
  assert.strictEqual(Chem.indicatorColour('bromothymolBlue', 7).words, 'green');
  assert.match(Chem.indicatorColour('methylOrange', 3.75).css, /^rgb\(/);
  near(Chem.indicatorColour('methylOrange', 3.75).baseFraction, 0.5, 0.001);
});

test('indicator ranges match the site', () => {
  assert.deepStrictEqual([Chem.INDICATORS.methylOrange.low, Chem.INDICATORS.methylOrange.high], [3.1, 4.4]);
  assert.deepStrictEqual([Chem.INDICATORS.bromothymolBlue.low, Chem.INDICATORS.bromothymolBlue.high], [6.0, 7.6]);
  assert.deepStrictEqual([Chem.INDICATORS.phenolphthalein.low, Chem.INDICATORS.phenolphthalein.high], [8.3, 10.0]);
});

test('bad pH or an unknown indicator throws', () => {
  assert.throws(() => Chem.indicatorColour('phenolphthalein', NaN), /pH/);
  assert.throws(() => Chem.indicatorColour('litmus', 7), /indicator/i);
});

// ---- acid in the flask, strong or weak base from the burette (the titration curves explorer) ----
const curveFor = (acid, base) => Chem.acidBaseCurve({
  acid: { strength: acid, ka: Chem.KA.ethanoicAcid, concentration: 0.100, volumeMl: 25.00 },
  base: { strength: base, kaConjugate: Chem.KA.ammonium, concentration: 0.100 } });

test('the Ka values match the site (Acid Strength and Buffers)', () => {
  assert.strictEqual(Chem.KA.ethanoicAcid, 1.8e-5);
  assert.strictEqual(Chem.KA.ammonium, 5.6e-10);
});

test('strong acid with strong base: pH 1 to start, 7 at equivalence, 11.29 one millilitre past it', () => {
  const pH = curveFor('strong', 'strong');
  near(pH(0), 1.00, 0.01, '0 mL');
  near(pH(25.00), 7.00, 0.01, '25 mL');
  near(pH(26.00), 11.29, 0.01, '26 mL');
});

test('weak acid with strong base: starts at 2.88, pH = pKa at half-equivalence, 8.72 at equivalence (as on the site)', () => {
  const pH = curveFor('weak', 'strong');
  near(pH(0), 2.88, 0.01, '0 mL');
  near(pH(12.50), 4.74, 0.02, 'half-equivalence');
  near(pH(25.00), 8.72, 0.01, 'equivalence');
});

test('strong acid with weak base: acidic equivalence point (5.28), then an ammonia buffer', () => {
  const pH = curveFor('strong', 'weak');
  near(pH(25.00), 5.28, 0.01, 'equivalence');
  near(pH(37.50), 8.95, 0.01, '37.5 mL');
});

test('weak acid with weak base: equivalence near pH 7, with no steep jump', () => {
  const pH = curveFor('weak', 'weak');
  near(pH(25.00), 7.00, 0.02, 'equivalence');
  assert.ok(pH(26.00) - pH(24.00) < 2, 'the pH changes by less than 2 units over 2 mL');
  const strong = curveFor('strong', 'strong');
  assert.ok(strong(25.05) - strong(24.95) > 5, 'a strong-strong titration jumps more than 5 units in two drops');
});

test('colour changes: suitable indicators change at the equivalence point, unsuitable ones early or late', () => {
  for (const name of ['methylOrange', 'bromothymolBlue', 'phenolphthalein']) {
    const c = Chem.colourChangeMl(curveFor('strong', 'strong'), name);
    near(c.first, 25.0, 0.3, `strong-strong ${name}`);
  }
  near(Chem.colourChangeMl(curveFor('weak', 'strong'), 'phenolphthalein').first, 25.0, 0.1, 'weak acid, phenolphthalein');
  assert.ok(Chem.colourChangeMl(curveFor('weak', 'strong'), 'methylOrange').first < 5, 'weak acid, methyl orange changes far too early');
  near(Chem.colourChangeMl(curveFor('strong', 'weak'), 'methylOrange').first, 25.0, 0.3, 'weak base, methyl orange');
  assert.ok(Chem.colourChangeMl(curveFor('strong', 'weak'), 'phenolphthalein').first > 28, 'weak base, phenolphthalein changes far too late');
  const ww = Chem.colourChangeMl(curveFor('weak', 'weak'), 'bromothymolBlue');
  assert.ok(ww.full - ww.first > 0.5, 'weak-weak: the colour changes gradually, over more than 10 drops');
});

test('acidBaseCurve rejects bad input with a plain message', () => {
  assert.throws(() => Chem.acidBaseCurve({ acid: { strength: 'weak', concentration: 0.1, volumeMl: 25 }, base: { strength: 'strong', concentration: 0.1 } }), /Ka/);
  assert.throws(() => curveFor('strong', 'strong')(-1), /zero or more/);
});
