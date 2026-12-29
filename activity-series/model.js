// Activity series: which metals react with water, acid and each other's ions, and the electron sums.
(function (root) {
  'use strict';
  // most reactive first; the order printed on the site
  const ORDER = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Sn', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
  const METALS = {
    Mg: { name: 'magnesium', n: 2, look: '#d7dde3' },
    Al: { name: 'aluminium', n: 3, look: '#c3ccd5' },
    Zn: { name: 'zinc', n: 2, look: '#9aa7b4' },
    Fe: { name: 'iron', n: 2, look: '#6f7680' },
    Pb: { name: 'lead', n: 2, look: '#66708a' },
    Cu: { name: 'copper', n: 2, look: '#d07f4e' },
    Ag: { name: 'silver', n: 1, look: '#e8eef2' },
  };
  // colour: of the solution. deposit: what the metal looks like when it comes out of solution.
  const IONS = {
    Mg: { salt: 'magnesium sulfate', formula: 'MgSO4', colour: null, deposit: '#d7dde3', coat: 'a pale grey coating' },
    Al: { salt: 'aluminium sulfate', formula: 'Al2(SO4)3', colour: null, deposit: '#c3ccd5', coat: 'a pale grey coating' },
    Zn: { salt: 'zinc sulfate', formula: 'ZnSO4', colour: null, deposit: '#8794a1', coat: 'a dull grey coating' },
    Fe: { salt: 'iron(II) sulfate', formula: 'FeSO4', colour: '#8fcf9a', deposit: '#3f444c', coat: 'a dark grey coating' },
    Pb: { salt: 'lead(II) nitrate', formula: 'Pb(NO3)2', colour: null, deposit: '#565f75', coat: 'dark grey crystals' },
    Cu: { salt: 'copper(II) sulfate', formula: 'CuSO4', colour: '#2f8fe0', deposit: '#c96f43', coat: 'a pink-brown coating of copper' },
    Ag: { salt: 'silver nitrate', formula: 'AgNO3', colour: null, deposit: '#b9c3cc', coat: 'grey, feathery crystals of silver' },
  };
  const rank = m => ORDER.indexOf(m);
  // a metal pushes out the ions of any metal below it
  const reacts = (metal, ion) => metal !== ion && rank(metal) < rank(ion);
  // how fast bubbles come off, 0 to 1
  const ACID = { Mg: 1, Al: 0.45, Zn: 0.5, Fe: 0.22, Pb: 0.06, Cu: 0, Ag: 0 };
  const WATER = { Mg: 0.05, Al: 0, Zn: 0, Fe: 0, Pb: 0, Cu: 0, Ag: 0 };

  function observe(metal, liquid) {
    const m = METALS[metal];
    if (liquid === 'water') {
      return WATER[metal] ? { react: true, see: 'Almost nothing: a few tiny bubbles, and the phenolphthalein slowly turns faintly pink (magnesium hydroxide is forming).' } : { react: false, see: 'No bubbles and no colour change.' };
    }
    if (liquid === 'acid') {
      const r = ACID[metal];
      if (!r) return { react: false, see: 'No bubbles. The metal looks the same.' };
      const how = r > 0.8 ? 'Fast, vigorous fizzing' : r > 0.35 ? 'Steady fizzing' : r > 0.1 ? 'Slow bubbles' : 'A very few slow bubbles';
      return { react: true, see: `${how}: hydrogen gas.${metal === 'Al' ? ' Aluminium starts slowly while the acid gets through its oxide layer.' : ''}` };
    }
    if (liquid === metal) return { react: false, see: `${m.name[0].toUpperCase() + m.name.slice(1)} in its own solution: nothing changes.` };
    if (!reacts(metal, liquid)) return { react: false, see: 'The metal and the solution look the same.' };
    const s = IONS[liquid];
    let see = `The ${m.name} gets ${s.coat}.`;
    if (liquid === 'Cu') see += ' The blue colour fades.';
    if (metal === 'Cu') see += ' The colourless solution slowly turns blue: copper ions are forming.';
    return { react: true, see };
  }

  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => a * b / gcd(a, b);
  // how many times each half-equation is needed so the electrons cancel
  function balance(metal, ion) {
    const a = METALS[metal].n, b = METALS[ion].n, e = lcm(a, b);
    return { metal: e / a, ion: e / b, electrons: e };
  }
  const charge = n => (n === 1 ? '+' : `${n}+`);
  const SUP = s => [...s].map(c => ({ '+': '⁺', '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷' }[c] || c)).join('');
  const ion = m => m + SUP(charge(METALS[m].n));
  const k = v => (v === 1 ? '' : v);
  const net = (metal, other) => {
    const b = balance(metal, other);
    return `${k(b.metal)}${metal}(s) + ${k(b.ion)}${ion(other)}(aq) → ${k(b.metal)}${ion(metal)}(aq) + ${k(b.ion)}${other}(s)`;
  };

  const api = { ORDER, METALS, IONS, ACID, WATER, rank, reacts, observe, balance, ion, net, SUP };
  if (typeof module !== 'undefined') module.exports = api; else root.ActivityModel = api;
})(this);
