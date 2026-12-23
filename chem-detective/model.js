// Chem Detective model: cases, tests with a cost in money, time and sample, and what the evidence allows.
(function (root) {
  'use strict';
  const node = typeof require === 'function' && typeof module !== 'undefined';
  const IR = node ? require('../infrared-lab/model.js') : root.IRModel;
  const MS = node ? require('../mass-spec-lab/model.js') : root.MassModel;
  const NMR = node ? require('../nmr-lab/model.js') : root.NMRModel;

  // ir / ms / nmr point at the spectra used by the other labs; bands and peaks given here fill the gaps.
  const C = {
    ethanol: { bp: 78, mass: 46, family: 'alcohol', oxidise: true, ir: 'ethanol', ms: 'ethanol', nmr: 'ethanol' },
    propan1ol: { bp: 97, mass: 60, family: 'alcohol', oxidise: true, ir: 'propan1ol', ms: 'propan1ol', nmr: 'propan1ol' },
    propan2ol: { bp: 83, mass: 60, family: 'alcohol', oxidise: true, ir: 'propan2ol', ms: 'propan2ol', nmr: 'propan2ol' },
    tbutanol: { name: '2-Methylpropan-2-ol', bp: 82, mass: 74, family: 'alcohol', oxidise: false, nmr: 'tbutanol',
      bands: [[3360, .7, 140], [2972, .7, 35], [1380, .5, 14], [1202, .65, 18], [915, .55, 14]], peaks: [[31, 35], [41, 20], [43, 15], [57, 10], [59, 100]] },
    ethanoic: { bp: 118, mass: 60, family: 'acid', oxidise: false, ir: 'ethanoic', ms: 'ethanoic', nmr: 'ethanoic' },
    propanone: { bp: 56, mass: 58, family: 'ketone', oxidise: false, ir: 'propanone', ms: 'propanone', nmr: 'propanone' },
    butanone: { bp: 80, mass: 72, family: 'ketone', oxidise: false, ms: 'butanone', nmr: 'butanone',
      bands: [[2980, .45, 35], [2940, .35, 25], [1715, .93, 24], [1460, .35, 14], [1367, .5, 13], [1172, .55, 14], [945, .2, 14]] },
    propanal: { bp: 49, mass: 58, family: 'aldehyde', oxidise: true, ir: 'propanal', ms: 'propanal', nmr: 'propanal' },
    ester: { bp: 77, mass: 88, family: 'ester', oxidise: false, ir: 'ester', ms: 'ethylethanoate', nmr: 'ester' },
    mpropanoate: { bp: 80, mass: 88, family: 'ester', oxidise: false, nmr: 'mpropanoate',
      bands: [[2980, .35, 30], [1742, .93, 24], [1440, .5, 16], [1365, .35, 14], [1205, .85, 26], [1018, .4, 14]], peaks: [[29, 55], [57, 100], [59, 20], [88, 22]] },
  };
  const KEYS = Object.keys(C);
  const nameOf = k => C[k].name || NMR.C[C[k].nmr].name;
  const bandsOf = k => C[k].bands || IR.C[C[k].ir].bands;
  const peaksOf = k => C[k].peaks || MS.C[C[k].ms].peaks;
  const basePeak = k => peaksOf(k).reduce((a, p) => (p[1] > a[1] ? p : a))[0];
  const nmrOf = k => NMR.C[C[k].nmr];

  // cost A$, hours of turnaround, mL of sample used up (NMR and IR give the sample back)
  // key(k): what a perfect reading of the result tells compounds apart by.
  const TESTS = {
    solubility: { name: 'Mix with water', kind: 'quick', cost: 5, hours: 0.5, ml: 0.5, key: k => C[k].family === 'ester', say: k => C[k].family === 'ester' ? 'Two layers: it does not dissolve completely.' : 'Mixes completely.' },
    bp: { name: 'Boiling point', kind: 'quick', cost: 20, hours: 2, ml: 1.5, key: null, say: k => `Boils at ${C[k].bp} °C (±2 °C).` },
    bicarb: { name: 'Add NaHCO₃', kind: 'quick', cost: 8, hours: 0.5, ml: 0.5, key: k => C[k].family === 'acid', say: k => C[k].family === 'acid' ? 'Fizzes: a gas that turns limewater cloudy.' : 'No bubbles.' },
    sodium: { name: 'Add sodium metal', kind: 'quick', cost: 12, hours: 0.5, ml: 0.5, key: k => C[k].family === 'alcohol' || C[k].family === 'acid', say: k => C[k].family === 'alcohol' || C[k].family === 'acid' ? 'Steady bubbles of a gas that pops with a flame.' : 'No bubbles.' },
    dichromate: { name: 'Warm with acidified dichromate', kind: 'quick', cost: 10, hours: 1, ml: 0.5, key: k => C[k].oxidise, say: k => C[k].oxidise ? 'Orange turns green.' : 'Stays orange.' },
    tollens: { name: 'Tollens’ reagent', kind: 'quick', cost: 25, hours: 1, ml: 0.5, key: k => C[k].family === 'aldehyde', say: k => C[k].family === 'aldehyde' ? 'A silver mirror forms.' : 'No mirror.' },
    ir: { name: 'Infrared spectrum', kind: 'instrument', cost: 60, hours: 4, ml: 0, key: k => C[k].family },
    ms: { name: 'Mass spectrum', kind: 'instrument', cost: 150, hours: 24, ml: 0.2, key: k => C[k].mass + '/' + basePeak(k) },
    c13: { name: 'Carbon-13 NMR', kind: 'instrument', cost: 140, hours: 48, ml: 0, key: k => Object.values(nmrOf(k).c).sort((a, b) => a - b).join() },
    h1: { name: 'Proton NMR', kind: 'instrument', cost: 160, hours: 24, ml: 0, key: k => JSON.stringify(Object.values(nmrOf(k).h).sort((a, b) => a[0] - b[0])) },
  };
  const MIN_ML = { ir: 0.2, c13: 1.0, h1: 0.6 }; // instruments that return the sample still need this much to run

  const CONTEXTS = {
    business: { name: 'Business check', budget: [70, 110], hours: 12, ml: 2.5, instruments: 0, reserve: 0,
      standard: 'Your evidence must rule out every other suspect.',
      stories: ['A paint maker thinks a drum in the store has the wrong label.', 'A cosmetics company wants a delivery checked before it goes into a batch.', 'A school technician has found a bottle whose label has faded.'] },
    environment: { name: 'Pollution report', budget: [180, 260], hours: 72, ml: 2.5, instruments: 1, reserve: 0,
      standard: 'Rule out every other suspect, with at least one instrumental result on file.',
      stories: ['Drums of liquid have been dumped behind a warehouse. The regulator wants a name.', 'A liquid is seeping into a creek below a factory.', 'A crew has pumped an unknown liquid out of a stormwater pit.'] },
    legal: { name: 'Court evidence', budget: [350, 450], hours: 120, ml: 2.6, instruments: 2, reserve: 1,
      standard: 'Rule out every other suspect, with two different instrumental results, and keep 1.0 mL untouched for the defence to re-test.',
      stories: ['Police have seized a bottle from a suspected illegal workshop.', 'A liquid found at the scene of a fire may be an accelerant. It will be argued in court.', 'A company is being prosecuted over what its tanker carried.'] },
  };

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function newCase(context, seed) {
    const r = rng(seed * 7919 + Object.keys(CONTEXTS).indexOf(context)), x = CONTEXTS[context], pick = a => a[Math.floor(r() * a.length)];
    const answer = pick(KEYS), others = KEYS.filter(k => k !== answer).map(k => [r(), k]).sort().map(v => v[1]);
    const suspects = [answer, ...others.slice(0, 6)].map(k => [r(), k]).sort().map(v => v[1]);
    const c = { context, seed, answer, suspects, story: pick(x.stories), budget: Math.round((x.budget[0] + r() * (x.budget[1] - x.budget[0])) / 10) * 10,
      hours: x.hours, ml: x.ml, broken: null, claim: null };
    if (context === 'business') c.claim = r() < 0.5 ? answer : pick(suspects.filter(k => k !== answer));
    // some days an instrument is out of service, as long as the case can still be solved without it
    if (r() < 0.35) { c.broken = pick(context === 'business' ? ['ir'] : ['ms', 'c13', 'h1']); if (!cheapest(c)) c.broken = null; }
    if (!cheapest(c)) return newCase(context, seed + 1009);
    return c;
  }

  // suspects still consistent with every result so far
  function consistent(c, done) {
    return c.suspects.filter(k => done.every(t => t === 'bp' ? Math.abs(C[k].bp - C[c.answer].bp) <= 2 : TESTS[t].key(k) === TESTS[t].key(c.answer)));
  }
  const total = (done, f) => done.reduce((s, t) => s + TESTS[t][f], 0);
  const spent = done => ({ cost: total(done, 'cost'), hours: total(done, 'hours'), ml: +total(done, 'ml').toFixed(1) });
  function blocked(c, done, t) {
    if (done.includes(t)) return 'done';
    if (c.broken === t) return 'out of service';
    const s = spent(done), T = TESTS[t];
    if (s.cost + T.cost > c.budget) return 'over budget';
    if (s.hours + T.hours > c.hours) return 'too slow';
    if (+(c.ml - s.ml - Math.max(T.ml, MIN_ML[t] || 0)).toFixed(1) < 0) return 'not enough sample';
    return null;
  }
  const instruments = done => done.filter(t => TESTS[t].kind === 'instrument').length;
  function judge(c, done, named) {
    const x = CONTEXTS[c.context], left = consistent(c, done), reserve = +(c.ml - spent(done).ml).toFixed(1);
    const problems = [];
    if (left.length > 1) problems.push(`Your results still fit ${left.length} suspects: ${left.map(nameOf).join(', ')}.`);
    if (instruments(done) < x.instruments) problems.push(x.instruments === 1 ? 'There is no instrumental result on file.' : 'Fewer than two instrumental results: one technique alone can be challenged.');
    if (reserve < x.reserve) problems.push('Too little sample is left for the defence to re-test.');
    return { correct: named === c.answer, sound: problems.length === 0, problems, left, reserve };
  }
  // cheapest set of tests that meets the standard (quick tests first, so sample limits are fairly applied)
  function cheapest(c) {
    const ids = Object.keys(TESTS).filter(t => t !== c.broken), x = CONTEXTS[c.context];
    let best = null;
    for (let m = 1; m < 1 << ids.length; m++) {
      const set = ids.filter((_, i) => m & (1 << i)), s = spent(set);
      if (s.cost > c.budget || s.hours > c.hours || (best && s.cost >= best.cost)) continue;
      if (+(c.ml - s.ml).toFixed(1) < x.reserve || set.some(t => c.ml - s.ml < (MIN_ML[t] || 0) - 1e-9)) continue;
      if (instruments(set) < x.instruments || consistent(c, set).length > 1) continue;
      best = { tests: set, cost: s.cost, hours: s.hours };
    }
    return best;
  }

  const api = { C, KEYS, nameOf, bandsOf, peaksOf, basePeak, nmrOf, TESTS, MIN_ML, CONTEXTS, newCase, consistent, spent, blocked, judge, cheapest };
  if (node) module.exports = api;
  else root.CaseModel = api;
})(typeof window !== 'undefined' ? window : this);
