const test = require('node:test');
const assert = require('node:assert');
require('../../shared/kit.js');
require('../../src/combustion/model.js');
const M = globalThis.CombustionModel;

test('every equation balances, in the smallest whole numbers', () => {
  for (const fuel of Object.keys(M.EQUATIONS)) for (const kind of M.KINDS) {
    assert.ok(M.isBalanced(fuel, kind), `${fuel} ${kind}`);
    assert.strictEqual(M.checkCoefficients(fuel, kind, M.EQUATIONS[fuel][kind]), 'ok', `${fuel} ${kind}`);
  }
});

test("equations agree with the site: ethanol's partial combustion and the methane example", () => {
  assert.deepStrictEqual(M.EQUATIONS.ethanol.partial, [1, 2, 2, 3]);      // C2H5OH + 2O2 -> 2CO + 3H2O (Alcohols page)
  assert.deepStrictEqual(M.EQUATIONS.methane.partial, [2, 3, 2, 4]);      // 2CH4 + 3O2 -> 2CO + 4H2O (Classifying reactions)
  assert.deepStrictEqual(M.EQUATIONS.ethanol.complete, [1, 3, 2, 3]);
});

test('the blended equations balance: methane in the lab, ethanol on the Alcohols page', () => {
  const same = (a, b) => assert.deepStrictEqual(Object.entries(a).sort(), Object.entries(b).sort());
  same(M.sideAtoms(M.BLEND.left), M.sideAtoms(M.BLEND.right));
  same(M.sideAtoms([[4, 'C2H5OH'], [9, 'O2']]), M.sideAtoms([[4, 'CO2'], [2, 'CO'], [2, 'C'], [12, 'H2O']]));
});

test('the formula parser counts atoms, including a second H in C2H5OH', () => {
  assert.deepStrictEqual(M.atoms('C2H5OH'), { C: 2, H: 6, O: 1 });
  assert.deepStrictEqual(M.atoms('C25H52'), { C: 25, H: 52 });
});

test('the balance checker: right, a multiple, unbalanced, and not whole numbers', () => {
  assert.strictEqual(M.checkCoefficients('methane', 'complete', [1, 2, 1, 2]), 'ok');
  assert.strictEqual(M.checkCoefficients('methane', 'complete', [2, 4, 2, 4]), 'not-lowest');
  assert.strictEqual(M.checkCoefficients('methane', 'complete', [1, 1, 1, 2]), 'unbalanced');
  assert.strictEqual(M.checkCoefficients('methane', 'complete', [1, 1.5, 1, 2]), 'whole');
  assert.strictEqual(M.checkCoefficients('cellulose', 'incomplete', [1, 0, 6, 5]), 'ok');   // charring needs no oxygen
  assert.strictEqual(M.checkCoefficients('methane', 'complete', [NaN, 2, 1, 2]), 'whole');
});

test("energies by Hess's law: methane 890, 607 and 496 kJ/mol (the site's question), and always less for CO, less again for soot", () => {
  assert.deepStrictEqual(M.KINDS.map(k => M.energyPerMole('methane', k)), [890, 607, 496]);
  for (const fuel of Object.keys(M.FUELS)) {
    const [c, p, i] = M.KINDS.map(k => M.energyPerMole(fuel, k));
    assert.ok(c > p && p > i && i > 0, fuel);
  }
});

test('every flame: shares add to 1; blue flames make no soot; the yellow ones do; the Bunsen burner improves as the air hole opens', () => {
  for (const k of Object.keys(M.SOURCES)) for (const air of [0, 0.5, 1]) {
    const f = M.flame(k, air);
    assert.ok(Math.abs(f.shares.complete + f.shares.partial + f.shares.incomplete - 1) < 1e-9, `${k} ${air}`);
    if (f.look === 'blue' || f.look === 'pale-blue') assert.strictEqual(f.shares.incomplete, 0, k);
    if (f.look === 'yellow' || f.look === 'orange') assert.ok(f.shares.incomplete > 0, k);
  }
  const closed = M.flame('bunsen', 0), half = M.flame('bunsen', 0.5), open = M.flame('bunsen', 1);
  assert.ok(closed.shares.complete < half.shares.complete && half.shares.complete < open.shares.complete);
  assert.ok(M.flameEnergy(closed).percent < M.flameEnergy(open).percent);
  assert.deepStrictEqual([closed.look, half.look, open.look], ['yellow', 'blue-tipped', 'blue']);
});

test('tests: soot builds with the soot share, the wood fire makes the most carbon monoxide', () => {
  assert.match(M.tileTest(M.flame('bunsen', 1)), /^No black mark/);
  assert.match(M.tileTest(M.flame('candle')), /^A black layer/);
  assert.match(M.tileTest(M.flame('bunsen', 0)), /thick black layer/);
  const ppm = Object.keys(M.SOURCES).map(k => M.coPpm(M.flame(k, 1)));
  assert.strictEqual(Math.max(...ppm), M.coPpm(M.flame('wood')));
});

test('the three methane blends balance, and use less oxygen per methane each time', () => {
  const same = (a, b) => assert.deepStrictEqual(Object.entries(a).sort(), Object.entries(b).sort());
  let last = Infinity;
  for (const b of M.BLENDS) {
    same(M.sideAtoms(b.left), M.sideAtoms(b.right));
    const perMethane = b.left[1][0] / b.left[0][0];
    assert.ok(perMethane < last);
    last = perMethane;
  }
});

test('complete combustion: every fuel balances in lowest terms; hydrogen makes no CO2; energy per gram is highest for hydrogen', () => {
  for (const [key, f] of Object.entries(M.COMPLETE_FUELS)) assert.strictEqual(M.checkComplete(f.formula, M.completeCoefficients(f.formula)), 'ok', key);
  assert.deepStrictEqual(M.completeCoefficients('H2'), [2, 1, 0, 2]);
  assert.deepStrictEqual(M.completeCoefficients('C8H18'), [2, 25, 16, 18]);
  assert.deepStrictEqual(M.completeCoefficients('C3H7OH'), [2, 9, 6, 8]);
  assert.deepStrictEqual(M.completeCoefficients('C2H5OH'), M.EQUATIONS.ethanol.complete);
  const perGram = Object.keys(M.COMPLETE_FUELS).map(k => [k, M.fuelEnergy(k).kJg]).sort((a, b) => b[1] - a[1]);
  assert.strictEqual(perGram[0][0], 'hydrogen');
  assert.strictEqual(M.fuelEnergy('ethanol').kJg.toFixed(1), '29.7');
});

test('metals: equations balance in lowest terms, the oxide is heavier, and the order follows the activity series', () => {
  for (const k of M.METAL_ORDER) {
    assert.strictEqual(M.checkMetal(k, M.METALS[k].eq), 'ok', k);
    assert.ok(M.oxideMass(k, 1) > 1, k);
  }
  assert.strictEqual(M.oxideMass('magnesium', 0.24).toFixed(2), '0.40');     // the site's MgO example: 0.24 g -> 0.40 g
  assert.deepStrictEqual(M.METAL_ORDER, ['sodium', 'calcium', 'magnesium', 'aluminium', 'zinc', 'iron', 'copper']);
  assert.strictEqual(M.checkMetal('aluminium', [2, 3, 1]), 'unbalanced');
  assert.strictEqual(M.checkMetal('magnesium', [4, 2, 4]), 'not-lowest');
});
