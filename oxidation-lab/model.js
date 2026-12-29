// Oxidation State Lab: the chemistry. Formulas are written like 'Fe2(SO4)3' or 'Cr2O7^2-'.
(function (root) {
  'use strict';
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const METALS = ['Li', 'Na', 'K', 'Be', 'Mg', 'Ca', 'Ba', 'Al', 'Fe', 'Cu', 'Zn', 'Mn', 'Cr', 'Ag', 'Pb'];
  const COLOUR = { H: '#e8eef4', C: '#59636e', N: '#4a78d6', O: '#e5533d', F: '#8fdc6a', Na: '#8d6fd1', Mg: '#4fb58a', Al: '#a7b4c2', P: '#e8892f', S: '#e3c23a', Cl: '#4fc14f', K: '#7b5bc4', Ca: '#6aa86a', Cr: '#5f8f9f', Mn: '#a96fb0', Fe: '#c2703d', Cu: '#d08a55', Br: '#a2452f' };

  function parse(f) {
    const [body, q] = f.split('^');
    let charge = 0;
    if (q) charge = (parseInt(q, 10) || 1) * (q.endsWith('-') ? -1 : 1);
    const stack = [{}], re = /([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/g;
    let m;
    while ((m = re.exec(body))) {
      const top = stack[stack.length - 1];
      if (m[1]) top[m[1]] = (top[m[1]] || 0) + +(m[2] || 1);
      else if (m[3]) stack.push({});
      else { const inner = stack.pop(), k = +(m[4] || 1), to = stack[stack.length - 1]; Object.keys(inner).forEach(e => { to[e] = (to[e] || 0) + inner[e] * k; }); }
    }
    return { counts: stack[0], charge };
  }
  // 'Cr2O7^2-' -> 'Cr₂O₇²⁻'
  function pretty(f) {
    const [body, q] = f.split('^');
    const b = body.replace(/\d/g, d => SUB[+d]);
    return q ? b + q.replace(/\d/g, d => SUP[+d]).replace('+', '⁺').replace('-', '⁻') : b;
  }
  // +2, −3, 0, +2.67
  function fmt(x) {
    if (Math.abs(x) < 1e-9) return '0';
    const n = Math.abs(x), s = Number.isInteger(n) ? String(n) : n.toFixed(2);
    return (x > 0 ? '+' : '−') + s;
  }

  // The rules for the atoms we already know, strongest first. null means this is the one to work out.
  function rule(el, els) {
    if (el === 'F') return [-1, 'Fluorine in a compound is always −1.'];
    if (['Li', 'Na', 'K'].includes(el)) return [1, 'Group 1 metals are +1 in compounds.'];
    if (['Be', 'Mg', 'Ca', 'Ba'].includes(el)) return [2, 'Group 2 metals are +2 in compounds.'];
    if (el === 'Al') return [3, 'Aluminium is +3 in compounds.'];
    if (el === 'H') return els.filter(e => e !== 'H').every(e => METALS.includes(e)) ? [-1, 'Joined only to a metal, hydrogen is −1.'] : [1, 'Hydrogen is +1 with non-metals.'];
    if (el === 'O') return [-2, 'Oxygen is usually −2.'];
    if (['Cl', 'Br', 'I'].includes(el) && !els.includes('O') && !els.includes('F')) return [-1, 'A halogen is −1 when there is no oxygen or fluorine.'];
    return null;
  }

  // The oxidation state of one element. given: states already known from elsewhere, such as S in a sulfate.
  function solve(f, el, given) {
    const { counts, charge } = parse(f), els = Object.keys(counts);
    if (!counts[el]) throw new Error(`${el} is not in ${f}`);
    if (els.length === 1) return { x: charge / counts[el], charge, counts, terms: [{ el, n: counts[el], ox: charge / counts[el], unknown: true }] };
    let sum = 0;
    const terms = els.map(e => {
      if (e === el) return { el: e, n: counts[e], unknown: true };
      const known = given && given[e] !== undefined ? [given[e], 'Known from the ion it is part of.'] : rule(e, els);
      if (!known) throw new Error(`cannot tell ${e} in ${f}`);
      sum += known[0] * counts[e];
      return { el: e, n: counts[e], ox: known[0], why: known[1] };
    });
    const x = (charge - sum) / counts[el];
    terms.find(t => t.unknown).ox = x;
    return { x, charge, counts, terms };
  }
  // '2x + 3(−2) = 0'
  function equation(s, shown) {
    const left = s.terms.map(t => {
      const v = t.unknown ? (shown === undefined ? 'x' : fmt(shown)) : fmt(t.ox);
      if (t.n === 1) return t.unknown && shown === undefined ? v : `(${v})`;
      return t.unknown && shown === undefined ? `${t.n}x` : `${t.n}(${v})`;
    }).join(' + ');
    return `${left} = ${s.charge ? fmt(s.charge) : '0'}`;
  }

  // 1. elements and simple ions. z: protons, e: electrons on each particle shown.
  const SIMPLE = [
    { f: 'Na', name: 'sodium metal', look: 'metal', z: 11, e: 11 },
    { f: 'O2', name: 'oxygen gas', look: 'pair', z: 8, e: 8 },
    { f: 'S8', name: 'sulfur', look: 'ring', z: 16, e: 16 },
    { f: 'Fe', name: 'iron metal', look: 'metal', z: 26, e: 26 },
    { f: 'Na^+', name: 'sodium ion', look: 'ion', z: 11, e: 10 },
    { f: 'Cl^-', name: 'chloride ion', look: 'ion', z: 17, e: 18 },
    { f: 'Mg^2+', name: 'magnesium ion', look: 'ion', z: 12, e: 10 },
    { f: 'O^2-', name: 'oxide ion', look: 'ion', z: 8, e: 10 },
    { f: 'Al^3+', name: 'aluminium ion', look: 'ion', z: 13, e: 10 },
    { f: 'N^3-', name: 'nitride ion', look: 'ion', z: 7, e: 10 },
    { f: 'Fe^2+', name: 'iron(II) ion', look: 'ion', z: 26, e: 24 },
    { f: 'Fe^3+', name: 'iron(III) ion', look: 'ion', z: 26, e: 23 },
  ];
  const elementOf = f => Object.keys(parse(f).counts)[0];

  // 2. the rules, each with one to try.
  const RULES = [
    { key: 'zero', short: 'An element on its own: 0', text: 'Atoms of the same element share electrons equally, so nobody has lost any. Na, O₂, S₈ and Fe are all 0.', example: 'N2', el: 'N', tryIt: 'P4', tryEl: 'P' },
    { key: 'ion', short: 'A one-atom ion: its charge', text: 'Ca²⁺ has given away 2 electrons, so it is +2. Charges are written number first (2+). Oxidation states are written sign first (+2).', example: 'Ca^2+', el: 'Ca', tryIt: 'S^2-', tryEl: 'S' },
    { key: 'f', short: 'Fluorine: always −1', text: 'Fluorine pulls electrons harder than any other element, so it always wins one.', example: 'CF4', el: 'C', tryIt: 'OF2', tryEl: 'O' },
    { key: 'metal', short: 'Group 1: +1, group 2: +2, Al: +3', text: 'These metals only ever give away their outer electrons.', example: 'CaCl2', el: 'Ca', tryIt: 'Na2O2', tryEl: 'O' },
    { key: 'h', short: 'Hydrogen: +1', text: 'With non-metals, hydrogen is +1. In a metal hydride such as NaH the metal rule is stronger, so hydrogen has to be −1.', example: 'HCl', el: 'Cl', tryIt: 'CaH2', tryEl: 'H' },
    { key: 'o', short: 'Oxygen: −2', text: 'Usually −2. If a stronger rule leaves no room for that, oxygen gives way: it is −1 in peroxides such as H₂O₂ and +2 in OF₂.', example: 'CO2', el: 'C', tryIt: 'H2O2', tryEl: 'O' },
    { key: 'sum', short: 'Everything adds up to the charge', text: 'All the states in a molecule add to 0. All the states in an ion add to its charge. This is how you find the one you don’t know.', example: 'NO3^-', el: 'N', tryIt: 'CO3^2-', tryEl: 'C' },
  ];

  // 3. work it out, getting harder.
  const WORK = [['CO2', 'C'], ['NH3', 'N'], ['SO3', 'S'], ['H2SO4', 'S'], ['NH4^+', 'N'], ['PO4^3-', 'P'], ['KMnO4', 'Mn'], ['Cr2O7^2-', 'Cr']];

  // 4. elements with several states, lowest first: [formula, colour of a sample or solution, note]
  const LADDERS = {
    Fe: { name: 'Iron', why: 'A transition metal can lose its two 4s electrons, and then 3d electrons as well.', rungs: [['Fe', '#8d939b', 'grey metal'], ['Fe^2+', '#a9d3a0', 'pale green solution'], ['Fe^3+', '#d99a3d', 'yellow-brown solution']] },
    Cu: { name: 'Copper', why: 'Copper can lose just its one 4s electron, or one 3d electron as well.', rungs: [['Cu', '#c97a4a', 'pink-brown metal'], ['Cu2O', '#b3342a', 'red solid'], ['Cu^2+', '#3f8fe0', 'blue solution']] },
    Mn: { name: 'Manganese', why: 'Manganese has seven outer electrons (two 4s and five 3d) that can all be involved.', rungs: [['Mn', '#9a9aa3', 'grey metal'], ['Mn^2+', '#f1cfd6', 'very pale pink solution'], ['MnO2', '#3b2f2a', 'brown-black solid'], ['MnO4^2-', '#2f9e5b', 'dark green solution'], ['MnO4^-', '#7b2a9e', 'deep purple solution']] },
    Cr: { name: 'Chromium', why: 'Chromium has six outer electrons (one 4s and five 3d).', rungs: [['Cr', '#aeb6c0', 'shiny metal'], ['Cr^2+', '#4f8fd0', 'blue solution'], ['Cr^3+', '#3f8a5a', 'green solution'], ['CrO4^2-', '#f2d63b', 'yellow solution'], ['Cr2O7^2-', '#f08a2a', 'orange solution (also +6)']] },
    S: { name: 'Sulfur', why: 'Six outer electrons: the highest is +6, and gaining two to make eight gives the lowest, −2.', rungs: [['H2S', '#dfe8ee', 'rotten-egg gas'], ['S8', '#f2dc3a', 'yellow solid'], ['SO2', '#dfe8ee', 'choking gas'], ['SO4^2-', '#dfe8ee', 'colourless solution']] },
    N: { name: 'Nitrogen', why: 'Five outer electrons: the highest is +5, and gaining three to make eight gives the lowest, −3.', rungs: [['NH3', '#dfe8ee', 'sharp-smelling gas'], ['N2H4', '#dfe8ee', 'hydrazine, a rocket fuel'], ['N2', '#dfe8ee', 'most of the air'], ['N2O', '#dfe8ee', 'laughing gas'], ['NO', '#dfe8ee', 'colourless gas'], ['NO2^-', '#dfe8ee', 'nitrite ion'], ['NO2', '#a2521f', 'brown gas'], ['NO3^-', '#dfe8ee', 'nitrate ion']] },
    Cl: { name: 'Chlorine', why: 'Seven outer electrons: anything from −1 (gain one) up to +7 (share all seven with oxygen).', rungs: [['Cl^-', '#dfe8ee', 'chloride, in table salt'], ['Cl2', '#c3dc5a', 'pale green gas'], ['ClO^-', '#dfe8ee', 'in bleach'], ['ClO2^-', '#dfe8ee', 'chlorite ion'], ['ClO3^-', '#dfe8ee', 'chlorate, in match heads'], ['ClO4^-', '#dfe8ee', 'perchlorate, in fireworks']] },
  };

  // 5. harder cases
  const HARD = [
    { f: 'Fe2(SO4)3', el: 'Fe', given: { S: 6 }, title: 'A compound with a polyatomic ion', story: 'Iron(?) sulfate. Treat sulfur as the +6 it has in every sulfate ion, SO₄²⁻.', tip: 'Count carefully: the bracket gives 3 sulfur and 12 oxygen. There are 2 iron.' },
    { f: 'H2O2', el: 'O', title: 'Hydrogen peroxide', story: 'Used to bleach hair and clean cuts.', tip: 'The hydrogen rule is stronger than the oxygen rule. Put H at +1 and see what is left for O.' },
    { f: 'NaH', el: 'H', title: 'Sodium hydride', story: 'A metal joined to hydrogen.', tip: 'The group 1 rule is stronger than the hydrogen rule.' },
    { f: 'OF2', el: 'O', title: 'Oxygen difluoride', story: 'One of the very few compounds where oxygen is positive.', tip: 'Fluorine is always −1, and there are two of them.' },
    { f: 'Na2S2O3', el: 'S', title: 'Sodium thiosulfate', story: 'Used in photography and to remove chlorine from water. Find the average for sulfur.', tip: 'Two Na make +2 and three O make −6. There are two sulfur atoms.' },
    { f: 'Fe3O4', el: 'Fe', title: 'Magnetite', story: 'The magnetic iron ore. Find the average for iron, to two decimal places.', tip: 'Four O make −8, shared between three iron atoms.', after: 'An average can be a fraction. In magnetite one iron is +2 and two are +3.' },
    { f: 'NH4^+', el: 'N', title: 'Two nitrogens, two answers', story: 'Ammonium nitrate, NH₄NO₃, is a fertiliser. Split it into NH₄⁺ and NO₃⁻ first. What is the nitrogen in the <b>ammonium</b> ion?', tip: 'Four H make +4. The ion’s charge is +1.', after: 'The nitrogen in the nitrate ion is +5. Averaging the two gives +1, which describes neither atom, so split salts into their ions.' },
  ];

  // 6. redox. moves: the elements to compare, from one species to another.
  const REDOX = [
    { eq: 'Mg + 2HCl → MgCl₂ + H₂', title: 'Magnesium in acid', ask: 'Which element is oxidised?', options: [['magnesium', true, 'Mg goes from 0 to +2. It has lost electrons.'], ['hydrogen', false, 'Hydrogen goes from +1 to 0. Down means reduced.'], ['chlorine', false, 'Chlorine is −1 before and after.']], moves: [['Mg', 'Mg', 'MgCl2'], ['H', 'HCl', 'H2'], ['Cl', 'HCl', 'MgCl2']] },
    { eq: 'Fe₂O₃ + 3CO → 2Fe + 3CO₂', title: 'Inside a blast furnace', ask: 'Which element is reduced?', options: [['iron', true, 'Fe goes from +3 to 0. It has gained electrons.'], ['carbon', false, 'Carbon goes from +2 to +4. Up means oxidised.'], ['oxygen', false, 'Oxygen is −2 all the way through.']], moves: [['Fe', 'Fe2O3', 'Fe'], ['C', 'CO', 'CO2']] },
    { eq: '2Na + Cl₂ → 2NaCl', title: 'Making table salt', ask: 'Which is the oxidant (the oxidising agent)?', options: [['chlorine, Cl₂', true, 'The oxidant takes electrons, so it is the one that is reduced: Cl goes from 0 to −1.'], ['sodium, Na', false, 'Sodium gives electrons away. It is oxidised, so it is the reductant.'], ['sodium chloride', false, 'The oxidant is one of the reactants that causes the change.']], moves: [['Na', 'Na', 'NaCl'], ['Cl', 'Cl2', 'NaCl']] },
    { eq: 'HCl + NaOH → NaCl + H₂O', title: 'Neutralisation', ask: 'Is this a redox reaction?', options: [['no: nothing changes its state', true, 'Ions swap partners, but every element keeps its oxidation state.'], ['yes: H is reduced', false, 'Hydrogen is +1 in HCl, NaOH and water.'], ['yes: Na is oxidised', false, 'Sodium is +1 on both sides.']], moves: [['H', 'HCl', 'H2O'], ['Cl', 'HCl', 'NaCl'], ['Na', 'NaOH', 'NaCl'], ['O', 'NaOH', 'H2O']] },
    { eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O', title: 'A gas burner', ask: 'What happens to the carbon?', options: [['oxidised, from −4 to +4', true, 'The score goes up by 8. The oxygen takes those electrons.'], ['reduced, from +4 to −4', false, 'Check which side methane is on. H is +1, so what is C in CH₄?'], ['nothing', false, 'Work out C in CH₄ and then in CO₂.']], moves: [['C', 'CH4', 'CO2'], ['O', 'O2', 'H2O']] },
    { eq: '5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O', title: 'A titration', ask: 'Which is the reductant (the reducing agent)?', options: [['Fe²⁺', true, 'It gives away the electrons (+2 to +3), so it reduces the manganese.'], ['MnO₄⁻', false, 'Mn goes from +7 to +2. It is reduced, so MnO₄⁻ is the oxidant.'], ['H⁺', false, 'Hydrogen stays at +1.']], moves: [['Fe', 'Fe^2+', 'Fe^3+'], ['Mn', 'MnO4^-', 'Mn^2+']] },
    { eq: 'Cl₂ + 2NaOH → NaCl + NaClO + H₂O', title: 'Making bleach', ask: 'What happens to the chlorine?', options: [['some is oxidised and some is reduced', true, 'One Cl goes 0 to −1 and the other 0 to +1. This is called disproportionation.'], ['it is only oxidised', false, 'Look at the chlorine in NaCl.'], ['it is only reduced', false, 'Look at the chlorine in NaClO.']], moves: [['Cl', 'Cl2', 'NaCl'], ['Cl', 'Cl2', 'NaClO']] },
  ];

  const api = { METALS, COLOUR, SIMPLE, RULES, WORK, LADDERS, HARD, REDOX, parse, pretty, fmt, rule, solve, equation, elementOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OxModel = api;
})(typeof window === 'undefined' ? globalThis : window);
