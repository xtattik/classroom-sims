// Mass Spec Lab model. Spectra are simplified teaching spectra: the main peaks of real
// electron-ionisation spectra with rounded heights (base peak = 100).
(function (root) {
  'use strict';
  // peaks: [m/z, abundance, ion]
  const C = {
    ethanol: { name: 'Ethanol', formula: 'C2H6O', mass: 46, peaks: [[15, 4, 'CH3+'], [27, 22, 'C2H3+'], [29, 24, 'C2H5+'], [31, 100, 'CH2OH+'], [43, 8, 'C2H3O+'], [45, 51, 'C2H5O+'], [46, 22, 'C2H5OH+ (M+)']] },
    propan2ol: { name: 'Propan-2-ol', formula: 'C3H8O', mass: 60, peaks: [[27, 16, 'C2H3+'], [29, 10, 'C2H5+'], [41, 7, 'C3H5+'], [43, 19, 'C3H7+'], [45, 100, 'CH3CHOH+'], [59, 4, 'C3H7O+'], [60, 1, 'C3H8O+ (M+)']] },
    propan1ol: { name: 'Propan-1-ol', formula: 'C3H8O', mass: 60, peaks: [[27, 16, 'C2H3+'], [29, 18, 'C2H5+'], [31, 100, 'CH2OH+'], [42, 13, 'C3H6+'], [59, 10, 'C3H7O+'], [60, 7, 'C3H8O+ (M+)']] },
    ethanoic: { name: 'Ethanoic acid', formula: 'C2H4O2', mass: 60, peaks: [[15, 42, 'CH3+'], [29, 9, 'CHO+'], [42, 14, 'C2H2O+'], [43, 100, 'CH3CO+'], [45, 90, 'COOH+'], [60, 65, 'CH3COOH+ (M+)']] },
    propanone: { name: 'Propanone', formula: 'C3H6O', mass: 58, peaks: [[15, 24, 'CH3+'], [27, 8, 'C2H3+'], [42, 7, 'C2H2O+'], [43, 100, 'CH3CO+'], [58, 32, 'C3H6O+ (M+)']] },
    propanal: { name: 'Propanal', formula: 'C3H6O', mass: 58, peaks: [[27, 52, 'C2H3+'], [28, 62, 'C2H4+'], [29, 100, 'C2H5+ / CHO+'], [57, 20, 'C3H5O+'], [58, 40, 'C3H6O+ (M+)']] },
    butane: { name: 'Butane', formula: 'C4H10', mass: 58, peaks: [[27, 37, 'C2H3+'], [29, 44, 'C2H5+'], [41, 28, 'C3H5+'], [42, 12, 'C3H6+'], [43, 100, 'C3H7+'], [58, 13, 'C4H10+ (M+)']] },
    butanone: { name: 'Butanone', formula: 'C4H8O', mass: 72, peaks: [[27, 16, 'C2H3+'], [29, 25, 'C2H5+'], [43, 100, 'CH3CO+'], [57, 8, 'C2H5CO+'], [72, 17, 'C4H8O+ (M+)']] },
    ethylethanoate: { name: 'Ethyl ethanoate', formula: 'C4H8O2', mass: 88, peaks: [[29, 23, 'C2H5+'], [43, 100, 'CH3CO+'], [45, 14, 'C2H5O+'], [61, 15, 'CH3CO2H2+'], [70, 16, 'C4H6O+'], [73, 6, 'C3H5O2+'], [88, 7, 'C4H8O2+ (M+)']] },
    chloroethane: { name: 'Chloroethane', formula: 'C2H5Cl', mass: 64, halogen: 'Cl', peaks: [[27, 75, 'C2H3+'], [28, 84, 'C2H4+'], [29, 82, 'C2H5+'], [49, 24, 'CH2(35Cl)+'], [64, 100, 'C2H5(35Cl)+ (M+)'], [66, 32, 'C2H5(37Cl)+ (M+2)']] },
    bromoethane: { name: 'Bromoethane', formula: 'C2H5Br', mass: 108, halogen: 'Br', peaks: [[27, 52, 'C2H3+'], [28, 35, 'C2H4+'], [29, 62, 'C2H5+'], [93, 6, 'CH2(79Br)+'], [95, 6, 'CH2(81Br)+'], [108, 100, 'C2H5(79Br)+ (M+)'], [110, 97, 'C2H5(81Br)+ (M+2)']] },
    benzene: { name: 'Benzene', formula: 'C6H6', mass: 78, peaks: [[39, 13, 'C3H3+'], [50, 16, 'C4H2+'], [51, 19, 'C4H3+'], [52, 19, 'C4H4+'], [77, 22, 'C6H5+'], [78, 100, 'C6H6+ (M+)']] },
    toluene: { name: 'Toluene', formula: 'C7H8', mass: 92, peaks: [[39, 12, 'C3H3+'], [51, 7, 'C4H3+'], [65, 12, 'C5H5+'], [91, 100, 'C7H7+'], [92, 62, 'C7H8+ (M+)']] },
    ethylbenzene: { name: 'Ethylbenzene', formula: 'C8H10', mass: 106, peaks: [[51, 9, 'C4H3+'], [65, 8, 'C5H5+'], [77, 8, 'C6H5+'], [91, 100, 'C7H7+'], [106, 31, 'C8H10+ (M+)']] },
  };
  const get = k => C[k];
  const basePeak = k => C[k].peaks.reduce((a, p) => (p[1] > a[1] ? p : a))[0];
  const abundance = (k, mz) => { const p = C[k].peaks.find(q => q[0] === mz); return p ? p[1] : 0; };

  // ---- the machine: a magnetic sector. The detector sits on a fixed curve, so the field
  // strength B (arbitrary units) that lets an ion through satisfies m/z = K * B^2.
  const K = 1.2; // B from 2 to 10 covers m/z 4.8 to 120
  const passing = B => K * B * B;
  const fieldFor = mz => Math.sqrt(mz / K);
  // radius of an ion's path relative to the flight tube's radius (1 = follows the tube)
  const radiusRatio = (mz, B) => Math.sqrt(mz / K) / B;
  const hits = (mz, B) => Math.abs(mz - passing(B)) < 0.5;

  // ---- reading a spectrum ----------------------------------------------------------------
  const LOSSES = { 1: 'H', 15: 'CH3', 17: 'OH', 18: 'H2O', 27: 'C2H3', 28: 'CO or C2H4', 29: 'C2H5 or CHO', 31: 'CH2OH', 35: 'Cl', 43: 'C3H7 or CH3CO', 45: 'COOH or OC2H5', 79: 'Br' };
  const READ = [
    { key: 'ethanol', lost: 31, choices: ['H', 'CH3', 'OH'] },
    { key: 'propanone', lost: 43, choices: ['CH3', 'OH', 'H2O'] },
    { key: 'ethanoic', lost: 45, choices: ['CH3', 'COOH', 'OH'] },
    { key: 'butanone', lost: 43, choices: ['CH3', 'C2H5 or CHO', 'OH'] },
    { key: 'ethylbenzene', lost: 91, choices: ['CH3', 'C2H5 or CHO', 'H2O'] },
    { key: 'ethylethanoate', lost: 43, choices: ['COOH or OC2H5', 'CH3', 'OH'] },
  ];

  // ---- isotope patterns ------------------------------------------------------------------
  const ISOTOPES = { Cl: [['35', 0.758], ['37', 0.242]], Br: [['79', 0.507], ['81', 0.493]] };
  // relative heights of M, M+2, M+4... for a list of halogen atoms, tallest = 100
  function pattern(atoms) {
    let dist = [1];
    atoms.forEach(a => {
      const [[, light], [, heavy]] = ISOTOPES[a];
      const next = new Array(dist.length + 1).fill(0);
      dist.forEach((p, i) => { next[i] += p * light; next[i + 1] += p * heavy; });
      dist = next;
    });
    const top = Math.max(...dist);
    return dist.map(p => Math.round((p / top) * 100));
  }
  const ISOTOPE_ROUNDS = [
    { label: 'one chlorine atom', molecule: 'C2H5Cl', atoms: ['Cl'], M: 64 },
    { label: 'one bromine atom', molecule: 'C2H5Br', atoms: ['Br'], M: 108 },
    { label: 'two chlorine atoms', molecule: 'CH2Cl2', atoms: ['Cl', 'Cl'], M: 84 },
    { label: 'two bromine atoms', molecule: 'C2H4Br2', atoms: ['Br', 'Br'], M: 186 },
    { label: 'one chlorine and one bromine', molecule: 'CH2BrCl', atoms: ['Cl', 'Br'], M: 128 },
  ];

  // ---- mystery compounds: told apart by the fragments -----------------------------------
  const MYSTERIES = [
    { key: 'propanone', options: ['propanone', 'propanal', 'butane'], clue: [43, 15], why: 'A very tall peak at 43 (CH3CO+) with 15 (CH3+) and almost nothing at 29.' },
    { key: 'propanal', options: ['propanal', 'propanone', 'butane'], clue: [29, 57], why: 'The base peak at 29 (C2H5+ or CHO+) and a peak at 57, one H lost from the CHO group.' },
    { key: 'propan1ol', options: ['propan1ol', 'propan2ol', 'ethanoic'], clue: [31], why: 'A base peak at 31 (CH2OH+) is the mark of a primary alcohol.' },
    { key: 'propan2ol', options: ['propan2ol', 'propan1ol', 'ethanoic'], clue: [45], why: 'Losing CH3 (15) from the middle carbon leaves 45.' },
    { key: 'ethanoic', options: ['ethanoic', 'propan1ol', 'propan2ol'], clue: [45, 43], why: 'Peaks at 45 (COOH+) and 43 (CH3CO+, after losing OH).' },
    { key: 'butane', options: ['butane', 'propanone', 'propanal'], clue: [43, 29], why: 'A carbon chain breaking: 43 (C3H7+) and 29 (C2H5+).' },
  ];

  // ---- pollutants in water (GC-MS with an internal standard) -----------------------------
  // guideline: Australian Drinking Water Guidelines health values, in micrograms per litre
  const POLLUTANTS = {
    benzene: { rt: 3.1, response: 0.21, guideline: 1 },
    toluene: { rt: 4.6, response: 0.18, guideline: 800 },
    ethylbenzene: { rt: 7.4, response: 0.16, guideline: 300 },
  };
  const STANDARD_RT = 6.0;
  const STANDARDS = [0, 2, 4, 6, 8]; // micrograms per litre
  const SITES = [
    { name: 'Bore beside an old petrol station', found: ['benzene', 'toluene', 'ethylbenzene'], benzene: [2.5, 6.5] },
    { name: 'Creek below a freeway', found: ['benzene', 'toluene'], benzene: [0.3, 0.8] },
    { name: 'Monitoring well near a fuel depot', found: ['benzene', 'ethylbenzene'], benzene: [1.4, 4.0] },
  ];
  function newSample(site, rand) {
    rand = rand || Math.random;
    const s = SITES[site], conc = {};
    s.found.forEach(p => { conc[p] = p === 'benzene' ? +(s.benzene[0] + rand() * (s.benzene[1] - s.benzene[0])).toFixed(1) : +(1.5 + rand() * 5).toFixed(1); });
    return { site, conc };
  }
  // ratio of pollutant peak area to internal standard peak area
  const ratio = (p, c, rand) => +(POLLUTANTS[p].response * c * (1 + ((rand || Math.random)() - 0.5) * 0.03)).toFixed(2);
  function fitThroughOrigin(points) {
    const sxy = points.reduce((s, p) => s + p[0] * p[1], 0), sxx = points.reduce((s, p) => s + p[0] * p[0], 0);
    return sxx ? sxy / sxx : 0;
  }

  const api = { C, get, basePeak, abundance, K, passing, fieldFor, radiusRatio, hits, LOSSES, READ, ISOTOPES, pattern, ISOTOPE_ROUNDS,
    MYSTERIES, POLLUTANTS, STANDARD_RT, STANDARDS, SITES, newSample, ratio, fitThroughOrigin };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MassModel = api;
})(typeof window !== 'undefined' ? window : this);
