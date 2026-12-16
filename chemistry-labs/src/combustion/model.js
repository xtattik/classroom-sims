// The combustion lab's chemistry: the fuels and their three equations (complete, partial, incomplete), the six
// flames, and what each test shows.
//
// Equations and energies are real chemistry. Energies use Hess's law from the fuel's enthalpy of combustion:
// partial combustion releases 283 kJ less per carbon atom (CO + 1/2 O2 -> CO2, -283 kJ/mol), and soot 394 kJ less per
// carbon atom (C + O2 -> CO2, -394 kJ/mol). The SHARE of carbon going to each product in each flame is illustrative:
// real flames are not evenly mixed (a candle makes soot even in plenty of air), so the shares are chosen to match
// what each flame is seen to do, and the lab says so.
(function () {
  const FUELS = {
    methane: { name: 'methane', formula: 'CH4', carbons: 1, dHc: 890, note: 'natural gas, which is mostly methane' },
    butane: { name: 'butane', formula: 'C4H10', carbons: 4, dHc: 2877, note: 'the gas in a camping stove canister' },
    ethanol: { name: 'ethanol', formula: 'C2H5OH', carbons: 2, dHc: 1367, note: 'methylated spirits, which is mostly ethanol' },
    paraffin: { name: 'paraffin wax', formula: 'C25H52', carbons: 25, dHc: 16600, approx: true,
                note: 'a mixture of long alkanes; C25H52 stands in for it' },
    cellulose: { name: 'cellulose', formula: 'C6H10O5', carbons: 6, dHc: 2800, approx: true,
                 note: 'the main substance in wood; C6H10O5 is one repeating unit of the cellulose chain' },
  };

  // [fuel, O2, product, H2O] coefficients. Product: CO2 (complete), CO (partial), C (incomplete).
  const EQUATIONS = {
    methane: { complete: [1, 2, 1, 2], partial: [2, 3, 2, 4], incomplete: [1, 1, 1, 2] },
    butane: { complete: [2, 13, 8, 10], partial: [2, 9, 8, 10], incomplete: [2, 5, 8, 10] },
    ethanol: { complete: [1, 3, 2, 3], partial: [1, 2, 2, 3], incomplete: [1, 1, 2, 3] },
    paraffin: { complete: [1, 38, 25, 26], partial: [2, 51, 50, 52], incomplete: [1, 13, 25, 26] },
    cellulose: { complete: [1, 6, 6, 5], partial: [1, 3, 6, 5], incomplete: [1, 0, 6, 5] },
  };
  const PRODUCT = { complete: 'CO2', partial: 'CO', incomplete: 'C' };
  const KINDS = ['complete', 'partial', 'incomplete'];
  const KIND_WORDS = { complete: 'Complete combustion', partial: 'Partial combustion (carbon monoxide)', incomplete: 'Incomplete combustion (soot)' };

  // ---- formulas and balancing ----------------------------------------------------------------------------------
  function atoms(formula) {
    const count = {};
    for (const [, el, n] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) count[el] = (count[el] || 0) + (n ? Number(n) : 1);
    return count;
  }
  function sideAtoms(terms) {
    const total = {};
    for (const [coef, formula] of terms) for (const [el, n] of Object.entries(atoms(formula))) total[el] = (total[el] || 0) + coef * n;
    return total;
  }
  function terms(fuel, kind, coefs) {
    const [a, b, c, d] = coefs || EQUATIONS[fuel][kind];
    return { left: [[a, FUELS[fuel].formula], [b, 'O2']], right: [[c, PRODUCT[kind]], [d, 'H2O']] };
  }
  function isBalanced(fuel, kind, coefs) {
    const t = terms(fuel, kind, coefs);
    const L = sideAtoms(t.left), R = sideAtoms(t.right);
    const els = new Set([...Object.keys(L), ...Object.keys(R)]);
    return [...els].every(e => (L[e] || 0) === (R[e] || 0));
  }
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  // A student's coefficients: balanced, and in the smallest whole numbers?
  function checkCoefficients(fuel, kind, coefs) {
    if (coefs.some(c => !Number.isInteger(c) || c < 0) || coefs[0] < 1) return 'whole';
    if (!isBalanced(fuel, kind, coefs)) return 'unbalanced';
    const g = coefs.filter(c => c > 0).reduce(gcd);
    return g > 1 ? 'not-lowest' : 'ok';
  }

  // Energy released per mole of fuel, by each route (kJ).
  function energyPerMole(fuel, kind) {
    const f = FUELS[fuel];
    return kind === 'complete' ? f.dHc : kind === 'partial' ? f.dHc - 283 * f.carbons : f.dHc - 394 * f.carbons;
  }

  // ---- the flames ----------------------------------------------------------------------------------------------
  // shares: fraction of the fuel's carbon that ends up in CO2, CO and C.
  const SOURCES = {
    bunsen: { name: 'Bunsen burner', fuel: 'methane', adjustable: true },
    cooktop: { name: 'Gas cooktop', fuel: 'methane', shares: { complete: 0.98, partial: 0.02, incomplete: 0 }, look: 'blue',
               words: 'A ring of small, steady blue flames. They are quiet and hard to see in bright light.', tempC: 1500 },
    camping: { name: 'Camping stove', fuel: 'butane', shares: { complete: 0.97, partial: 0.03, incomplete: 0 }, look: 'blue',
               words: 'A roaring ring of blue flames with a darker inner cone.', tempC: 1500 },
    spirit: { name: 'Spirit burner', fuel: 'ethanol', shares: { complete: 0.98, partial: 0.02, incomplete: 0 }, look: 'pale-blue',
              words: 'A small, pale blue flame, almost invisible in daylight.', tempC: 1300 },
    candle: { name: 'Candle', fuel: 'paraffin', shares: { complete: 0.91, partial: 0.05, incomplete: 0.04 }, look: 'yellow',
              words: 'A bright yellow flame with a small blue region at the base, and a thin wisp of smoke from the tip when it flickers.', tempC: 1000 },
    wood: { name: 'Wood fire', fuel: 'cellulose', shares: { complete: 0.75, partial: 0.15, incomplete: 0.10 }, look: 'orange',
            words: 'Large, flickering orange-yellow flames, grey smoke, and glowing red embers. White-grey ash is left behind.', tempC: 900 },
  };
  const BUNSEN_CLOSED = { complete: 0.88, partial: 0.05, incomplete: 0.07 };
  const BUNSEN_OPEN = { complete: 0.99, partial: 0.01, incomplete: 0 };

  // air: 0 (air hole closed) to 1 (fully open). Only the Bunsen burner uses it.
  function flame(sourceKey, air) {
    const s = SOURCES[sourceKey];
    if (!s.adjustable) return { ...s, key: sourceKey };
    const a = Math.min(1, Math.max(0, air));
    const mix = k => Math.round((BUNSEN_CLOSED[k] + (BUNSEN_OPEN[k] - BUNSEN_CLOSED[k]) * a) * 1000) / 1000;
    const shares = { complete: mix('complete'), partial: mix('partial'), incomplete: mix('incomplete') };
    const look = a < 0.35 ? 'yellow' : a < 0.75 ? 'blue-tipped' : 'blue';
    const words = a < 0.35 ? 'A tall, wavy, bright yellow flame (the "safety flame"). It is quiet and easy to see.'
      : a < 0.75 ? 'A blue flame with a yellow tip. It makes a soft rushing sound.'
      : 'A roaring blue flame with a pale blue inner cone. The hottest part is just above the tip of the inner cone.';
    return { ...s, key: sourceKey, shares, look, words, tempC: Math.round(1000 + 500 * a), air: a };
  }
  const airWords = a => a < 0.15 ? 'closed' : a < 0.35 ? 'almost closed' : a < 0.65 ? 'half open' : a < 0.9 ? 'mostly open' : 'fully open';

  // Energy per mole of fuel for a flame's mix of routes, and as a percentage of complete combustion.
  function flameEnergy(f) {
    const e = KINDS.reduce((sum, k) => sum + f.shares[k] * energyPerMole(f.fuel, k), 0);
    return { kJ: e, percent: (100 * e) / FUELS[f.fuel].dHc };
  }

  // ---- the tests -----------------------------------------------------------------------------------------------
  function tileTest(f) {
    const c = f.shares.incomplete;
    if (c === 0) return 'No black mark. A little water condenses on the cold tile at first, then dries.';
    if (c < 0.02) return 'A faint grey film of soot.';
    if (c < 0.06) return 'A black layer of soot.';
    return 'A thick black layer of soot builds up quickly.';
  }
  const beakerTest = () => 'Droplets of water form on the inside of the cold beaker. Cobalt chloride paper touched to them turns from blue to pink.';
  function limewaterTest(f) {
    return f.key === 'wood' ? 'The limewater turns milky (carbon dioxide). The gas is smoky, and the tube gets a brown, tarry coating.'
      : 'The limewater turns milky (carbon dioxide).';
  }
  const coPpm = f => Math.round(f.shares.partial * 600);
  const coTest = f => `The carbon monoxide meter, 30 cm above the flame, reads ${coPpm(f)} ppm.`;

  // Blends written as single equations: the same fuel (methane) with less and less oxygen. Real flames vary like
  // this; the lab's demonstrations show each "pure" route, and these show how a real result can sit between them.
  const BLENDS = [
    { words: 'Plenty of oxygen, but not quite enough: carbon dioxide and some carbon monoxide, no soot',
      left: [[4, 'CH4'], [7, 'O2']], right: [[2, 'CO2'], [2, 'CO'], [8, 'H2O']] },
    { words: 'Less oxygen: all three carbon products',
      left: [[8, 'CH4'], [13, 'O2']], right: [[4, 'CO2'], [2, 'CO'], [2, 'C'], [16, 'H2O']] },
    { words: 'Even less oxygen: more soot than anything else',
      left: [[8, 'CH4'], [11, 'O2']], right: [[2, 'CO2'], [2, 'CO'], [4, 'C'], [16, 'H2O']] },
  ];
  const BLEND = BLENDS[1];

  // ---- complete combustion of fuels ------------------------------------------------------------------------------
  const ATOMIC_MASS = { H: 1.008, C: 12.01, O: 16.00, Mg: 24.31, Ca: 40.08, Na: 22.99, Zn: 65.38, Al: 26.98, Fe: 55.85, Cu: 63.55 };
  const molarMass = f => Object.entries(atoms(f)).reduce((m, [el, n]) => m + ATOMIC_MASS[el] * n, 0);

  // ΔHc in kJ/mol (to liquid water), as in school data tables.
  const COMPLETE_FUELS = {
    hydrogen: { name: 'hydrogen', formula: 'H2', dHc: 286, family: 'Other', burner: 'jet', look: 'pale-blue',
                words: 'A very pale blue flame, almost invisible in daylight. It burns with a squeaky pop if a test tube of it is lit.' },
    methane: { name: 'methane', formula: 'CH4', dHc: 890, family: 'Alkanes', burner: 'jet', look: 'blue', words: 'A steady blue flame with a darker inner cone.' },
    propane: { name: 'propane', formula: 'C3H8', dHc: 2220, family: 'Alkanes', burner: 'jet', look: 'blue', words: 'A steady blue flame (barbecue gas).' },
    butane: { name: 'butane', formula: 'C4H10', dHc: 2877, family: 'Alkanes', burner: 'jet', look: 'blue', words: 'A steady blue flame (camping stove and lighter gas).' },
    octane: { name: 'octane', formula: 'C8H18', dHc: 5470, family: 'Alkanes', burner: 'spirit', look: 'blue',
              words: 'A blue flame, when it is mixed well with air, as in a car engine. (Burning in an open dish, it makes a sooty yellow flame.)' },
    methanol: { name: 'methanol', formula: 'CH3OH', dHc: 726, family: 'Alcohols', burner: 'spirit', look: 'pale-blue', words: 'A pale blue flame, almost invisible in daylight.' },
    ethanol: { name: 'ethanol', formula: 'C2H5OH', dHc: 1367, family: 'Alcohols', burner: 'spirit', look: 'pale-blue', words: 'A pale blue flame, hard to see in daylight.' },
    propanol: { name: 'propan-1-ol', formula: 'C3H7OH', dHc: 2021, family: 'Alcohols', burner: 'spirit', look: 'blue', words: 'A blue flame.' },
  };
  const gcdAll = list => list.filter(c => c > 0).reduce(gcd);
  // CxHyOz + (x + y/4 - z/2) O2 -> x CO2 + (y/2) H2O, in the smallest whole numbers: [fuel, O2, CO2, H2O].
  function completeCoefficients(formula) {
    const a = atoms(formula), x = a.C || 0, y = a.H || 0, z = a.O || 0;
    const raw = [4, 4 * x + y - 2 * z, 4 * x, 2 * y];          // everything times 4, to clear the fractions
    const g = gcdAll(raw);
    return raw.map(n => n / g);
  }
  function completeTerms(formula, coefs) {
    const [a, b, c, d] = coefs || completeCoefficients(formula);
    return { left: [[a, formula], [b, 'O2']], right: [[c, 'CO2'], [d, 'H2O']] };
  }
  function checkComplete(formula, coefs) {
    if (coefs.some(c => !Number.isInteger(c) || c < 0) || coefs[0] < 1) return 'whole';
    const t = completeTerms(formula, coefs);
    const L = sideAtoms(t.left), R = sideAtoms(t.right);
    if (![...new Set([...Object.keys(L), ...Object.keys(R)])].every(e => (L[e] || 0) === (R[e] || 0))) return 'unbalanced';
    return gcdAll(coefs) > 1 ? 'not-lowest' : 'ok';
  }
  function fuelEnergy(key) {
    const f = COMPLETE_FUELS[key], mm = molarMass(f.formula);
    const [a, b] = completeCoefficients(f.formula);
    return { kJmol: f.dHc, kJg: f.dHc / mm, molarMass: mm, oxygenPerMole: b / a };
  }

  // ---- combustion of metals --------------------------------------------------------------------------------------
  // Most reactive first, as in the activity series. pH: the oxide added to water with universal indicator.
  const METALS = {
    sodium: { name: 'sodium', symbol: 'Na', oxide: 'Na2O', oxideName: 'sodium oxide', eq: [4, 1, 2], demo: true,
              sample: 'a small piece, cut from under oil (teacher demonstration only)', flame: 'bright yellow-orange', flameHex: '#ffb020',
              burn: 'It melts, catches fire and burns fiercely with a bright yellow-orange flame.', productLook: 'a white-yellow solid', productHex: '#f4ecc8',
              pH: 13, water: 'It dissolves and reacts to form sodium hydroxide: strongly basic.' },
    calcium: { name: 'calcium', symbol: 'Ca', oxide: 'CaO', oxideName: 'calcium oxide', eq: [2, 1, 2], demo: true,
               sample: 'a small piece of calcium turning (teacher demonstration)', flame: 'orange-red (brick red)', flameHex: '#e2572b',
               burn: 'It burns with an orange-red flame.', productLook: 'a white solid', productHex: '#f2f2f2',
               pH: 12, water: 'It reacts to form calcium hydroxide (limewater): basic.' },
    magnesium: { name: 'magnesium', symbol: 'Mg', oxide: 'MgO', oxideName: 'magnesium oxide', eq: [2, 1, 2],
                 sample: 'a 2 cm strip of magnesium ribbon, held in tongs', flame: 'brilliant white', flameHex: '#ffffff',
                 burn: 'It burns with a dazzling white light. Don\'t look straight at it.', productLook: 'a white powder', productHex: '#f4f4f4',
                 pH: 10, water: 'A little dissolves, forming magnesium hydroxide: weakly basic.' },
    aluminium: { name: 'aluminium', symbol: 'Al', oxide: 'Al2O3', oxideName: 'aluminium oxide', eq: [4, 3, 2],
                 sample: 'a pinch of aluminium powder sprinkled into the flame (foil only melts, because its oxide layer protects it)', flame: 'brilliant white sparks', flameHex: '#fffbe6',
                 burn: 'The powder burns in a shower of brilliant white sparks.', productLook: 'a white powder', productHex: '#f0f0f0',
                 pH: 7, water: 'It doesn\'t dissolve, so the pH of the water doesn\'t change.' },
    zinc: { name: 'zinc', symbol: 'Zn', oxide: 'ZnO', oxideName: 'zinc oxide', eq: [2, 1, 2],
            sample: 'a pinch of zinc powder sprinkled into the flame', flame: 'blue-green and white', flameHex: '#bfeee0',
            burn: 'It burns with a blue-green flame. The product is yellow while hot and white when it cools.', productLook: 'a white powder (yellow while hot)', productHex: '#f6f3e0',
            pH: 7, water: 'It doesn\'t dissolve, so the pH of the water doesn\'t change.' },
    iron: { name: 'iron', symbol: 'Fe', oxide: 'Fe3O4', oxideName: 'iron oxide (Fe₃O₄)', eq: [3, 2, 1],
            sample: 'a tuft of steel wool, held in tongs', flame: 'orange sparks', flameHex: '#ff9a2e',
            burn: 'It glows and burns with bright orange sparks.', productLook: 'a dark grey-black, brittle solid', productHex: '#3a3a3a',
            pH: 7, water: 'It doesn\'t dissolve, so the pH of the water doesn\'t change.',
            note: 'Burning iron makes mostly black Fe₃O₄. Rust, which forms slowly in damp air, is a different oxide: hydrated iron(III) oxide, Fe₂O₃.' },
    copper: { name: 'copper', symbol: 'Cu', oxide: 'CuO', oxideName: 'copper(II) oxide', eq: [2, 1, 2],
              sample: 'a piece of copper foil, held in tongs', flame: 'no flame of its own', flameHex: null,
              burn: 'It doesn\'t burn. It glows red-hot, and its surface turns black.', productLook: 'a black coating', productHex: '#1f1f1f',
              pH: 7, water: 'It doesn\'t dissolve, so the pH of the water doesn\'t change.' },
  };
  const METAL_ORDER = ['sodium', 'calcium', 'magnesium', 'aluminium', 'zinc', 'iron', 'copper'];
  function metalTerms(key, coefs) {
    const m = METALS[key], [a, b, c] = coefs || m.eq;
    return { left: [[a, m.symbol], [b, 'O2']], right: [[c, m.oxide]] };
  }
  function checkMetal(key, coefs) {
    if (coefs.some(c => !Number.isInteger(c) || c < 1)) return 'whole';
    const t = metalTerms(key, coefs), L = sideAtoms(t.left), R = sideAtoms(t.right);
    if (![...new Set([...Object.keys(L), ...Object.keys(R)])].every(e => (L[e] || 0) === (R[e] || 0))) return 'unbalanced';
    return gcdAll(coefs) > 1 ? 'not-lowest' : 'ok';
  }
  // Mass of oxide from a mass of metal (complete reaction): uses the equation's ratio.
  function oxideMass(key, metalGrams) {
    const m = METALS[key], [a, , c] = m.eq;
    return metalGrams / ATOMIC_MASS[m.symbol] * (c / a) * molarMass(m.oxide);
  }

  globalThis.CombustionModel = { BLEND, BLENDS, ATOMIC_MASS, molarMass, COMPLETE_FUELS, completeCoefficients, completeTerms, checkComplete, fuelEnergy,
                                 METALS, METAL_ORDER, metalTerms, checkMetal, oxideMass, FUELS, EQUATIONS, PRODUCT, KINDS, KIND_WORDS, SOURCES, atoms, sideAtoms, terms, isBalanced, checkCoefficients,
                                 energyPerMole, flame, airWords, flameEnergy, tileTest, beakerTest, limewaterTest, coPpm, coTest };
})();
