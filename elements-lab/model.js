// Elements, Compounds and Mixtures Lab: the rules. No drawing here.
// Sources: iron and sulfur, 7 g to 4 g, and the magnet results: edu.rsc.org/experiments/iron-and-sulfur-reaction/713.article
//          splitting water with sodium sulfate added: chem.washington.edu/lecture-demos/electrolysis-water
// A picture is a list of particles. A particle is a list of atoms that are joined: { atoms: [[element, dx, dy]], joins: [[i, j]] }.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.ElementsModel = make(); })(this, function () {
  'use strict';
  // Colours are a code. r is the drawn radius.
  const EL = {
    H: { name: 'hydrogen', col: '#eef3f7', ink: '#1b2a36', r: 12 }, He: { name: 'helium', col: '#5fd0c5', ink: '#10292a', r: 14 }, Ne: { name: 'neon', col: '#ff9ac1', ink: '#3a1022', r: 17 }, Ar: { name: 'argon', col: '#c79bd8', ink: '#2a1033', r: 18 },
    C: { name: 'carbon', col: '#76838f', ink: '#fff', r: 17 }, N: { name: 'nitrogen', col: '#5b8dff', ink: '#fff', r: 17 }, O: { name: 'oxygen', col: '#e5483f', ink: '#fff', r: 17 },
    Na: { name: 'sodium', col: '#a678e0', ink: '#fff', r: 16 }, Cl: { name: 'chlorine', col: '#5fc75a', ink: '#0f2a10', r: 20 }, S: { name: 'sulfur', col: '#f2cf3d', ink: '#33290a', r: 19 },
    Fe: { name: 'iron', col: '#93a4b8', ink: '#12202e', r: 19 }, Cu: { name: 'copper', col: '#e08a4f', ink: '#2e1405', r: 18 }, Sn: { name: 'tin', col: '#dcd5b4', ink: '#2c2814', r: 21 },
  };
  const METALS = ['Na', 'Fe', 'Cu', 'Sn'];
  const one = e => ({ atoms: [[e, 0, 0]], joins: [] }), two = (e, d) => ({ atoms: [[e, -d, 0], [e, d, 0]], joins: [[0, 1]] });
  // Every substance that can be drawn as separate particles.
  const SUB = {
    He: { name: 'helium', f: 'He', p: one('He') }, Ne: { name: 'neon', f: 'Ne', p: one('Ne') }, Ar: { name: 'argon', f: 'Ar', p: one('Ar') },
    H2: { name: 'hydrogen', f: 'H2', p: two('H', 9) }, O2: { name: 'oxygen', f: 'O2', p: two('O', 13) }, N2: { name: 'nitrogen', f: 'N2', p: two('N', 13) }, Cl2: { name: 'chlorine', f: 'Cl2', p: two('Cl', 15) },
    H2O: { name: 'water', f: 'H2O', p: { atoms: [['O', 0, -5], ['H', -18, 9], ['H', 18, 9]], joins: [[0, 1], [0, 2]] } },
    CO2: { name: 'carbon dioxide', f: 'CO2', p: { atoms: [['C', 0, 0], ['O', -26, 0], ['O', 26, 0]], joins: [[0, 1], [0, 2]] } },
    NH3: { name: 'ammonia', f: 'NH3', p: { atoms: [['N', 0, -3], ['H', -21, 8], ['H', 21, 8], ['H', 0, 20]], joins: [[0, 1], [0, 2], [0, 3]] } },
    CH4: { name: 'methane', f: 'CH4', p: { atoms: [['C', 0, 0], ['H', -17, -15], ['H', 17, -15], ['H', -17, 15], ['H', 17, 15]], joins: [[0, 1], [0, 2], [0, 3], [0, 4]] } },
  };
  // Solids drawn as one big pattern. joined: every atom is joined to its neighbours. Metals are left as separate atoms that touch.
  const SOLID = {
    Cu: { name: 'copper', f: 'Cu', els: ['Cu'] }, Fe: { name: 'iron', f: 'Fe', els: ['Fe'] },
    NaCl: { name: 'salt', f: 'NaCl', els: ['Na', 'Cl'], joined: true }, FeS: { name: 'iron sulfide', f: 'FeS', els: ['Fe', 'S'], joined: true },
    bronze: { name: 'bronze', f: 'Cu and Sn', els: ['Cu', 'Sn'], some: true },
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  // What substance is this particle? Same answer for the same substance. A big pattern is reduced to its simplest recipe.
  function signature(p) {
    const n = {}; p.atoms.forEach(a => { n[a[0]] = (n[a[0]] || 0) + 1; }); const els = Object.keys(n).sort();
    if (els.length === 1) return els[0];
    const g = els.some(e => METALS.includes(e)) ? els.map(e => n[e]).reduce(gcd) : 1;
    return els.map(e => e + (n[e] / g > 1 ? n[e] / g : '')).join('');
  }
  const kinds = p => new Set(p.atoms.map(a => a[0])).size;
  // The two questions.
  function classify(parts) { const subs = new Set(parts.map(signature)); return subs.size > 1 ? 'mixture' : kinds(parts[0]) > 1 ? 'compound' : 'element'; }

  // A block of a solid. Joined patterns are one particle; metals are one particle for each atom.
  function block(key, cols, rows, rand) {
    const s = SOLID[key], d = 2 * Math.max(...s.els.map(e => EL[e].r)) * (s.joined ? 0.94 : s.some ? 0.92 : 1.02), at = [], joins = [];
    const total = cols * rows, tin = new Set(); if (s.some) while (tin.size < Math.round(total * 0.14)) tin.add(Math.floor((rand || Math.random)() * total));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * cols + i, hex = s.joined ? 0 : (j % 2) * d / 2; at.push([s.joined ? s.els[(i + j) % 2] : tin.has(k) ? 'Sn' : s.els[0], (i - (cols - 1) / 2) * d + hex - (s.joined ? 0 : d / 4), (j - (rows - 1) / 2) * d * (s.joined ? 1 : 0.87)]); if (s.joined && i) joins.push([k - 1, k]); if (s.joined && j) joins.push([k - cols, k]); }
    return s.joined ? [{ atoms: at, joins }] : at.map(a => ({ atoms: [[a[0], 0, 0]], joins: [], x: a[1], y: a[2] }));
  }

  // ---- pictures to sort ----
  const G = (...sp) => ({ sp, state: 'gas' }), L = (...sp) => ({ sp, state: 'liquid' }), Z = solid => ({ solid, state: 'solid' });
  const LEVELS = [
    { name: 'The basics', tip: 'Are any atoms joined?', element: [G('He'), G('Ne'), Z('Cu'), Z('Fe')], compound: [L('H2O'), G('CO2'), G('CH4'), G('NH3')], mixture: [G('He', 'Ne')] },
    { name: 'Joined, but to what?', tip: 'Atoms can join to their own kind.', element: [G('O2'), G('N2'), G('H2'), G('Cl2')], compound: [G('CO2'), G('H2O'), G('NH3'), G('CH4')], mixture: [G('O2', 'N2'), G('H2', 'He'), G('N2', 'Ne')] },
    { name: 'Mixtures with compounds in them', tip: 'Check every particle, not only one.', element: [G('O2'), G('N2'), G('Cl2')], compound: [G('H2O'), G('CO2'), G('NH3')], mixture: [G('O2', 'H2O'), G('CO2', 'H2O'), G('CH4', 'CO2'), G('N2', 'CO2'), G('H2', 'NH3')] },
    { name: 'Tricky ones', tip: 'Solid, liquid or gas doesn’t matter. Only the atoms and joins do.', element: [Z('Cu'), { sp: ['N2'], state: 'liquid' }, { sp: ['O2'], state: 'liquid' }], compound: [Z('NaCl'), Z('FeS'), { sp: ['H2O'], state: 'both' }], mixture: [Z('bronze'), G('N2', 'O2', 'Ar', 'CO2'), L('H2O', 'NH3')] },
  ];
  const shuffle = (a, rand) => { const b = [...a]; for (let j = b.length - 1; j > 0; j--) { const k = Math.floor(rand() * (j + 1)); [b[j], b[k]] = [b[k], b[j]]; } return b; };
  // Six pictures: two of each answer, in any order.
  function set(level, rand) { rand = rand || Math.random; const l = LEVELS[level], out = []; ['element', 'compound', 'mixture'].forEach(a => { const c = shuffle(l[a], rand); [0, 1].forEach(i => out.push({ ...c[i % c.length], answer: a })); }); return shuffle(out, rand); }
  const another = (level, answer, rand) => ({ ...shuffle(LEVELS[level][answer], rand || Math.random)[0], answer });
  const COUNT = { 1: 10, 2: 6 };
  // The particles in a picture (positions come later).
  function particles(pic, rand) { if (pic.solid) return block(pic.solid, 9, 6, rand); const n = COUNT[pic.sp.length] + (pic.state === 'gas' ? 0 : pic.sp.length > 1 ? 7 : 14); return pic.sp.flatMap(k => Array.from({ length: pic.sp.length > 3 && k !== 'N2' ? 3 : pic.sp.length > 3 ? 8 : n }, () => ({ ...SUB[k].p, key: k }))); }
  const nameOf = pic => (pic.solid ? SOLID[pic.solid].name : pic.sp.map(k => SUB[k].name).join(pic.sp.length > 2 ? ', ' : ' and '));
  const formulaOf = pic => (pic.solid ? SOLID[pic.solid].f : pic.sp.map(k => SUB[k].f).join(pic.sp.length > 2 ? ', ' : ' and '));

  // ---- draw your own ----
  const TASKS = [
    { key: 'el', ask: 'an element made of <b>joined</b> atoms', want: s => s.answer === 'element' && s.joined, miss: 'Use only one kind of atom, and join them in pairs.' },
    { key: 'co', ask: 'a <b>compound</b>', want: s => s.answer === 'compound', miss: 'Every particle needs the same recipe, with two different atoms joined.' },
    { key: 'ee', ask: 'a <b>mixture of two elements</b>', want: s => s.answer === 'mixture' && s.subs === 2 && s.compounds === 0, miss: 'Use two kinds of atom, and don’t join different kinds together.' },
    { key: 'ec', ask: 'a <b>mixture of an element and a compound</b>', want: s => s.answer === 'mixture' && s.subs === 2 && s.compounds === 1, miss: 'You need two kinds of particle. One has only one kind of atom. The other has two kinds of atom joined.' },
    { key: 'cc', ask: 'a <b>mixture of two compounds</b>', want: s => s.answer === 'mixture' && s.subs === 2 && s.compounds === 2, miss: 'You need two kinds of particle. Both need two kinds of atom joined.' },
  ];
  // atoms: [element, x, y], joins: [i, j]. Splits a drawing into its particles.
  function split(atoms, joins) {
    const id = atoms.map((_, i) => i), find = i => (id[i] === i ? i : (id[i] = find(id[i]))); joins.forEach(([a, b]) => { id[find(a)] = find(b); });
    const by = {}; atoms.forEach((a, i) => { (by[find(i)] = by[find(i)] || []).push(i); });
    return Object.values(by).map(ids => ({ ids, atoms: ids.map(i => atoms[i]), joins: joins.filter(j => ids.includes(j[0])).map(j => j.map(i => ids.indexOf(i))) }));
  }
  const REAL = new Set(Object.values(SUB).map(s => signature(s.p)).concat(['CO', 'H2O2', 'NO', 'NO2', 'N2O', 'C2H6', 'C2H4', 'C2H2', 'C3H8', 'N2H4', 'CHN']).map(f => canon(f)));
  function canon(f) { return (f.match(/[A-Z][a-z]?\d*/g) || []).sort().join(''); }
  function mark(task, atoms, joins) {
    const parts = split(atoms, joins); if (parts.length < 2) return { ok: false, why: 'Draw at least two particles, so that we can see what they have in common.' };
    const by = {}; parts.forEach(p => { const s = signature(p); (by[s] = by[s] || []).push(p); }); const subs = Object.keys(by), comp = subs.filter(s => kinds(by[s][0]) > 1);
    const s = { answer: classify(parts), subs: subs.length, compounds: comp.length, joined: parts.every(p => p.atoms.length > 1) };
    const t = TASKS.find(q => q.key === task), ok = t.want(s);
    return { ok, ...s, real: comp.every(c => REAL.has(canon(c))), why: ok ? '' : `You have drawn ${s.answer === 'element' ? `an element${s.joined ? '' : ' with loose atoms'}` : s.answer === 'compound' ? 'a compound' : s.subs > 2 ? `a mixture of ${s.subs} substances` : `a mixture of ${['two elements', 'an element and a compound', 'two compounds'][s.compounds]}`}. ${t.miss}` };
  }

  // ---- iron and sulfur ----
  const SAMPLES = ['iron', 'sulfur', 'stirred', 'heated'], TESTS = ['look', 'magnet', 'water'];
  const FACT = {
    iron: { look: 'grey', magnet: 'all', water: 'sinks' }, sulfur: { look: 'yellow', magnet: 'none', water: 'sinks' },
    stirred: { look: 'specks', magnet: 'some', water: 'sinks' }, heated: { look: 'black', magnet: 'none', water: 'sinks' },
  };
  const INSIDE = { iron: 'iron', sulfur: 'sulfur', stirred: 'both', heated: 'both' }; // what was put in. Atoms are never lost.
  // A student’s model: atoms iron | sulfur | both, order patches | even, join no | yes. What would it do in the two tests?
  function behave(c) { if (c.atoms !== 'both') return { look: 'same', magnet: c.atoms === 'iron' ? 'all' : 'none' }; return { look: c.order === 'patches' ? 'specks' : 'same', magnet: c.join === 'no' ? 'some' : c.order === 'even' ? 'none' : 'drag' }; }
  function judge(sample, c) { const got = behave(c), want = { look: FACT[sample].look === 'specks' ? 'specks' : 'same', magnet: FACT[sample].magnet }; const pass = got.look === want.look && got.magnet === want.magnet, atoms = c.atoms === INSIDE[sample]; return { got, want, pass, atoms, ok: pass && atoms }; }

  // ---- hydrogen and oxygen: 2 H2 + O2 -> 2 H2O ----
  function burn(h, o) { const n = Math.min(Math.floor(h / 2), o); return { water: 2 * n, h: h - 2 * n, o: o - n }; }

  // ---- mystery samples ----
  // not: which answers this result rules out. hint: it points at an answer without proving it.
  const ALL = ['element', 'compound', 'mixture'], MT = { look: 'Look closely', magnet: 'Magnet', water: 'Add water and filter', heat: 'Heat it', elec: 'Pass electricity through' };
  const same = 'It looks the same all the way through.', noMag = 'Nothing moved.';
  const MIX = ['element', 'compound'];
  const MYSTERY = [
    { key: 'A', look0: 'a dull powder', answer: 'mixture', is: 'iron filings and sulfur', r: { look: ['You can see grey specks and yellow specks.', MIX], magnet: ['The grey bits jump to the magnet. The yellow bits stay behind.', MIX], water: ['Nothing dissolves. It all stays in the filter.', []], heat: ['It glows, and turns into something black. A reaction happened, so you can’t tell what it was like before.', []], elec: ['Loose powder doesn’t carry the current well. Nothing happens.', []] } },
    { key: 'B', look0: 'a clear liquid', answer: 'compound', is: 'pure water', r: { look: [same, []], magnet: [noMag, []], water: ['It mixes in and goes straight through the filter.', []], heat: ['It all boils away at one steady temperature, 100 °C. Nothing is left behind.', ['mixture']], elec: ['It slowly splits into two different gases.', ['element']] } },
    { key: 'C', look0: 'a clear liquid', answer: 'mixture', is: 'salt water', r: { look: [same, []], magnet: [noMag, []], water: ['It mixes in and goes straight through the filter.', []], heat: ['Steam comes off, the temperature creeps up, and a white solid is left behind.', MIX], elec: ['Bubbles of two different gases form.', ['element']] } },
    { key: 'D', look0: 'a shiny red-brown solid', answer: 'element', is: 'copper', r: { look: [same, []], magnet: [noMag, []], water: ['It doesn’t dissolve.', []], heat: ['It all melts at one steady temperature, 1085 °C.', ['mixture']], elec: ['The current flows easily. Nothing new is made.', [], 'element']  } },
    { key: 'E', look0: 'white crystals', answer: 'compound', is: 'table salt', r: { look: [same, []], magnet: [noMag, []], water: ['It all dissolves and goes through the filter.', []], heat: ['It all melts at one steady temperature, 801 °C.', ['mixture']], elec: ['Your teacher melts it first. It splits into a silvery metal and a green gas.', ['element']] } },
    { key: 'F', look0: 'a white powder', answer: 'mixture', is: 'salt and fine white sand', r: { look: ['White grains. It is hard to tell if they are all the same.', []], magnet: [noMag, []], water: ['Some of it dissolves. Some of it stays in the filter.', MIX], heat: ['Part of it melts. Part of it is still solid.', MIX], elec: ['The solid powder doesn’t let the current through.', []] } },
  ];
  const BUDGET = 3;
  // What do the tests so far allow? sure: proved | likely: points one way | open
  function evidence(m, tests) {
    const out = new Set(), points = new Set(); tests.forEach(t => { const r = m.r[t]; r[1].forEach(x => out.add(x)); if (r[2]) points.add(r[2]); });
    const left = ALL.filter(a => !out.has(a)); if (left.length === 1) return { left, level: 'sure', best: left[0] };
    if (left.length === 2 && [...points].some(p => left.includes(p))) return { left, level: 'likely', best: [...points][0] };
    return { left, level: 'open' };
  }
  return { EL, SUB, SOLID, LEVELS, TASKS, SAMPLES, TESTS, FACT, MT, MYSTERY, BUDGET, signature, classify, kinds, block, set, another, particles, nameOf, formulaOf, split, mark, behave, judge, burn, evidence, shuffle };
});
