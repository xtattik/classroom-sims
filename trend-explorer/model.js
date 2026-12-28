// Trend Explorer: main-group element data and the rules behind the trends. No drawing here.
// Atomic radius (pm) is the metallic radius for metals and the covalent radius for non-metals.
// Ionic radius (pm) is for the usual ion. Ionisation energy is in kJ per mole. Electronegativity is Pauling.
(function (root) {
  'use strict';
  // [Z, symbol, name, period, group, radius, first ionisation energy, electronegativity, ionic radius]
  const RAW = [
    [1, 'H', 'hydrogen', 1, 1, 37, 1312, 2.20, null], [2, 'He', 'helium', 1, 18, null, 2372, null, null],
    [3, 'Li', 'lithium', 2, 1, 152, 520, 0.98, 76], [4, 'Be', 'beryllium', 2, 2, 112, 900, 1.57, 45], [5, 'B', 'boron', 2, 13, 88, 801, 2.04, null],
    [6, 'C', 'carbon', 2, 14, 77, 1086, 2.55, null], [7, 'N', 'nitrogen', 2, 15, 75, 1402, 3.04, 146], [8, 'O', 'oxygen', 2, 16, 73, 1314, 3.44, 140],
    [9, 'F', 'fluorine', 2, 17, 72, 1681, 3.98, 133], [10, 'Ne', 'neon', 2, 18, null, 2081, null, null],
    [11, 'Na', 'sodium', 3, 1, 186, 496, 0.93, 102], [12, 'Mg', 'magnesium', 3, 2, 160, 738, 1.31, 72], [13, 'Al', 'aluminium', 3, 13, 143, 578, 1.61, 54],
    [14, 'Si', 'silicon', 3, 14, 118, 787, 1.90, null], [15, 'P', 'phosphorus', 3, 15, 110, 1012, 2.19, 212], [16, 'S', 'sulfur', 3, 16, 104, 1000, 2.58, 184],
    [17, 'Cl', 'chlorine', 3, 17, 99, 1251, 3.16, 181], [18, 'Ar', 'argon', 3, 18, null, 1521, null, null],
    [19, 'K', 'potassium', 4, 1, 227, 419, 0.82, 138], [20, 'Ca', 'calcium', 4, 2, 197, 590, 1.00, 100], [31, 'Ga', 'gallium', 4, 13, 135, 579, 1.81, 62],
    [32, 'Ge', 'germanium', 4, 14, 122, 762, 2.01, null], [33, 'As', 'arsenic', 4, 15, 121, 947, 2.18, null], [34, 'Se', 'selenium', 4, 16, 117, 941, 2.55, 198],
    [35, 'Br', 'bromine', 4, 17, 114, 1140, 2.96, 196], [36, 'Kr', 'krypton', 4, 18, null, 1351, null, null],
    [37, 'Rb', 'rubidium', 5, 1, 248, 403, 0.82, 152], [38, 'Sr', 'strontium', 5, 2, 215, 550, 0.95, 118], [49, 'In', 'indium', 5, 13, 167, 558, 1.78, 80],
    [50, 'Sn', 'tin', 5, 14, 140, 709, 1.96, null], [51, 'Sb', 'antimony', 5, 15, 141, 834, 2.05, null], [52, 'Te', 'tellurium', 5, 16, 137, 869, 2.10, 221],
    [53, 'I', 'iodine', 5, 17, 133, 1008, 2.66, 220], [54, 'Xe', 'xenon', 5, 18, null, 1170, null, null],
    [55, 'Cs', 'caesium', 6, 1, 265, 376, 0.79, 167], [56, 'Ba', 'barium', 6, 2, 222, 503, 0.89, 135],
  ];
  const CHARGE = { 1: 1, 2: 2, 13: 3, 15: -3, 16: -2, 17: -1 };
  const valence = e => (e.Z === 2 ? 2 : e.group <= 2 ? e.group : e.group - 10);
  const ELEMENTS = RAW.map(([Z, sym, name, period, group, radius, ie, en, ionR]) => {
    const e = { Z, sym, name, period, group, radius, ie, en, ionR, block: group <= 2 || Z === 2 ? 's' : 'p' };
    e.charge = ionR === null ? null : CHARGE[group];
    e.outer = valence(e);
    return e;
  });
  const by = sym => ELEMENTS.find(e => e.sym === sym);

  // electrons in each shell for an atom or simple ion with this many electrons (main-group only)
  function shells(n) {
    if (n <= 0) return [];
    if (n <= 20) { let left = n; return [2, 8, 8, 2].map(c => { const v = Math.min(c, left); left -= v; return v; }).filter(Boolean); }
    // beyond calcium: the filled inner shells, then whatever is left outside them
    const core = n <= 36 ? [2, 8, 18] : n <= 38 ? [2, 8, 18, 8] : n <= 54 ? [2, 8, 18, 18] : [2, 8, 18, 18, 8];
    const left = n - core.reduce((a, b) => a + b, 0);
    return left > 0 ? core.concat(left) : core;
  }
  const inner = e => e.Z - e.outer;
  const coreCharge = e => e.Z - inner(e);
  // a picture-only measure of the pull on an outer electron: more core charge and less distance, more pull
  const pull = e => coreCharge(e) / Math.pow((e.radius || radiusGuess(e)) / 100, 2);
  const radiusGuess = e => e.radius || ELEMENTS.filter(x => x.period === e.period && x.radius).slice(-1).map(x => x.radius * 0.97)[0] || 31;

  const PROPS = {
    radius: { label: 'Atomic radius', unit: 'pm', max: 265, of: e => e.radius },
    ie: { label: 'First ionisation energy', unit: 'kJ mol⁻¹', max: 2372, of: e => e.ie },
    en: { label: 'Electronegativity', unit: '', max: 3.98, of: e => e.en },
    ionR: { label: 'Ionic radius', unit: 'pm', max: 221, of: e => e.ionR },
  };
  const LINES = {
    p2: { label: 'Across period 2', syms: ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'] },
    p3: { label: 'Across period 3', syms: ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'] },
    g1: { label: 'Down group 1', syms: ['Li', 'Na', 'K', 'Rb', 'Cs'] },
    g2: { label: 'Down group 2', syms: ['Be', 'Mg', 'Ca', 'Sr', 'Ba'] },
    g17: { label: 'Down group 17', syms: ['F', 'Cl', 'Br', 'I'] },
  };
  // what to say once a whole line has been plotted
  function summary(line, prop) {
    const across = line[0] === 'p';
    if (prop === 'radius') return across ? 'Radius gets <b>smaller</b> across a period: more protons pull the same number of shells in tighter.' : 'Radius gets <b>bigger</b> down a group: each element has one more shell.';
    if (prop === 'ie') return across ? 'First ionisation energy <b>rises</b> overall across a period: the outer electrons are held more tightly. Look for the small <b>dips</b>: it is a pattern, not a perfect line.' : 'First ionisation energy <b>falls</b> down a group: the outer electron is further out and more shielded, so it is easier to remove.';
    if (prop === 'en') return across ? 'Electronegativity <b>rises</b> across a period. Noble gases have no value here because they rarely form bonds.' : 'Electronegativity <b>falls</b> down a group (or stays about level): the nucleus is further from the shared electrons.';
    return across ? 'Positive ions on the left are <b>small</b> (they lost a whole shell). Negative ions on the right are much <b>bigger</b>. Within each set, more protons make a smaller ion.' : 'Ionic radius gets <b>bigger</b> down a group: more shells.';
  }

  const api = { ELEMENTS, by, shells, inner, coreCharge, pull, radiusGuess, PROPS, LINES, summary };
  if (typeof module !== 'undefined') module.exports = api; else root.TrendModel = api;
})(this);
