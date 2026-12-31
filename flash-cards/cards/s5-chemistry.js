// COPY: edit this in teacher-tools/lesson-starter, then run flash-cards/sync-cards.js
// Stage 5 Chemistry starter questions, written from the Stage 5 site pages. How to add cards: ../README.md
(function () {
  const { unit, recall, explain, calc, num, round, frac, table, graph, shells, alkane, nuclide } = typeof module !== 'undefined' ? require('./engine.js') : window.STARTER;
  const B = 'Chemistry', S = 5;
  const sub = s => s.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
  // unbalanced, balanced, type. The tests check that every one of these balances.
  const EQUATIONS = [
    ['H2 + O2 → H2O', '2H2 + O2 → 2H2O', 'Synthesis'], ['Mg + O2 → MgO', '2Mg + O2 → 2MgO', 'Synthesis'],
    ['Na + Cl2 → NaCl', '2Na + Cl2 → 2NaCl', 'Synthesis'], ['Al + Cl2 → AlCl3', '2Al + 3Cl2 → 2AlCl3', 'Synthesis'],
    ['N2 + H2 → NH3', 'N2 + 3H2 → 2NH3', 'Synthesis'], ['H2O2 → H2O + O2', '2H2O2 → 2H2O + O2', 'Decomposition'],
    ['Cu + AgNO3 → Cu(NO3)2 + Ag', 'Cu + 2AgNO3 → Cu(NO3)2 + 2Ag', 'Displacement'], ['Al + CuCl2 → AlCl3 + Cu', '2Al + 3CuCl2 → 2AlCl3 + 3Cu', 'Displacement'],
    ['HCl + Mg(OH)2 → MgCl2 + H2O', '2HCl + Mg(OH)2 → MgCl2 + 2H2O', 'Neutralisation'], ['H2SO4 + NaOH → Na2SO4 + H2O', 'H2SO4 + 2NaOH → Na2SO4 + 2H2O', 'Neutralisation']
  ];
  const METALS = ['magnesium', 'zinc', 'iron', 'lead', 'copper', 'silver']; // most to least reactive
  const cap = s => s[0].toUpperCase() + s.slice(1);

  // --- Atoms and formulas ---
  const ELEMENTS = [['H', 'hydrogen'], ['He', 'helium'], ['Li', 'lithium'], ['Be', 'beryllium'], ['B', 'boron'], ['C', 'carbon'], ['N', 'nitrogen'], ['O', 'oxygen'], ['F', 'fluorine'], ['Ne', 'neon'], ['Na', 'sodium'], ['Mg', 'magnesium'], ['Al', 'aluminium'], ['Si', 'silicon'], ['P', 'phosphorus'], ['S', 'sulfur'], ['Cl', 'chlorine'], ['Ar', 'argon'], ['K', 'potassium'], ['Ca', 'calcium']];
  const config = z => { const out = []; for (const size of [2, 8, 8, 2]) if (z > 0) { out.push(Math.min(z, size)); z -= size; } return out; };
  const charge = q => `<sup>${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}</sup>`;
  // Ions that form from single atoms: atomic number, charge, ion name
  const IONS = [[3, 1, 'lithium'], [8, -2, 'oxide'], [9, -1, 'fluoride'], [11, 1, 'sodium'], [12, 2, 'magnesium'], [13, 3, 'aluminium'], [16, -2, 'sulfide'], [17, -1, 'chloride'], [19, 1, 'potassium'], [20, 2, 'calcium']];
  const METAL_IONS = [['sodium', 'Na', 1], ['potassium', 'K', 1], ['magnesium', 'Mg', 2], ['calcium', 'Ca', 2], ['zinc', 'Zn', 2], ['aluminium', 'Al', 3]];
  const NONMETAL_IONS = [['chloride', 'Cl', -1], ['bromide', 'Br', -1], ['fluoride', 'F', -1], ['oxide', 'O', -2]];
  const GROUP_IONS = [['hydroxide', 'OH', -1], ['nitrate', 'NO3', -1], ['sulfate', 'SO4', -2]];
  const ion = ([, s, q]) => sub(s) + charge(q);
  // How many of each ion balance the charges, and the formula they make
  function compound(m, n) {
    let a = 1, b = 1; while (a * m[2] !== -b * n[2]) a * m[2] < -b * n[2] ? a++ : b++;
    const group = GROUP_IONS.includes(n) && b > 1;
    return { a, b, formula: m[1] + (a > 1 ? a : '') + (group ? `(${n[1]})` : n[1]) + (b > 1 ? b : '') };
  }
  const balance = (m, n) => { const { a, b, formula } = compound(m, n); return [`The ions are ${ion(m)} and ${ion(n)}.`, `Balance the charges: ${a} × ${ion(m)} with ${b} × ${ion(n)}.`, `<b>${sub(formula)}</b>`]; };

  unit({ id: 's5-atoms', stage: S, branch: B, title: 'Atoms and bonding', page: 'chemistry/atoms-and-bonding/', cards: [
    recall('How many electrons can each of the first <b>three shells</b> hold (first 20 elements)?', '<b>2, 8, 8</b>', 'Fill them from the inside out.'),
    recall('Name the three types of bonding, and what sort of elements each one joins.', '<b>Ionic</b>: metal + non-metal.', '<b>Covalent</b>: non-metal + non-metal.', '<b>Metallic</b>: metal atoms.'),
    recall('What is the difference between a <b>cation</b> and an <b>anion</b>?', 'Cation: <b>positive</b>, formed by <b>losing</b> electrons.', 'Anion: <b>negative</b>, formed by <b>gaining</b> electrons.'),
    recall('What happens to the electrons in an <b>ionic</b> bond? What about a <b>covalent</b> bond?', 'Ionic: they are <b>transferred</b> from the metal to the non-metal.', 'Covalent: they are <b>shared</b> in pairs.'),
    recall('What does <b>valency</b> mean?', 'The number of electrons an atom needs to <b>lose, gain or share</b> to get a full outer shell.'),
    recall('Name the seven elements that go around in pairs (<b>diatomic</b> molecules).', '<b>H<sub>2</sub>, N<sub>2</sub>, F<sub>2</sub>, O<sub>2</sub>, I<sub>2</sub>, Cl<sub>2</sub>, Br<sub>2</sub></b>', 'Have No Fear Of Ice Cold Brews.'),
    explain('Why do <b>noble gases</b> hardly ever react?', 'Their outer shell is <b>already full</b>, so they are stable.', 'They don’t need to lose, gain or share electrons.'),
    explain('An atom <b>loses</b> an electron. Why does it become positive?', 'Electrons are negative.', 'Now it has <b>more protons than electrons</b>, so the overall charge is positive.'),
    explain('Solid salt doesn’t conduct electricity, but salt water does. Why?', 'In the solid, the ions are <b>locked in place</b>.', 'When dissolved, the ions are <b>free to move</b> and carry the current.'),
    explain('Why do metals conduct electricity, even when solid?', 'Their outer electrons form a <b>“sea” that is free to move</b> through the metal.', 'Moving charges make a current.'),
    explain('Salt melts at 801 °C, but ice melts at 0 °C. Why such a big difference?', 'Salt has strong attractions between <b>all</b> its ions.', 'Water <b>molecules</b> are only weakly attracted to each other, so they separate easily.'),
    explain('When water boils, do the bonds between hydrogen and oxygen break?', '<b>No.</b> Boiling only separates the <b>molecules</b> from each other.', 'Steam is still H<sub>2</sub>O.'),
    calc(r => { const z = r.int(3, 20), [s, n] = ELEMENTS[z - 1], c = config(z); return [`Write the electron configuration of <b>${n}</b> (atomic number ${z}).`, `${z} electrons, filled from the inside out.`, `<b>${c.join(', ')}</b>`, `Check: ${c.join(' + ')} = ${z}`]; }),
    calc(r => { const z = r.pick([6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19, 20]), [s, n] = ELEMENTS[z - 1], c = config(z); return [`Which element is this neutral atom?${shells(c)}`, `${c.join(' + ')} = ${z} electrons, so it has ${z} protons.`, `Atomic number ${z} is <b>${n}, ${s}</b>.`]; }),
    calc(r => { const [z, q, name] = r.pick(IONS), [s, n] = ELEMENTS[z - 1], c = config(z), k = Math.abs(q); return [`What ion does <b>${n}</b> (${c.join(', ')}) form?`, `It ${q > 0 ? 'loses' : 'gains'} ${k} electron${k > 1 ? 's' : ''} to get a full outer shell.`, `${z} protons and ${z - q} electrons.`, `<b>${s}${charge(q)}</b>, the ${name} ion`]; }),
    calc(r => { const [z, q] = r.pick(IONS), [s, n] = ELEMENTS[z - 1]; return [`An ion has <b>${z} protons</b> and <b>${z - q} electrons</b>. What is its charge?`, `Protons are positive and electrons are negative.`, `${Math.abs(q)} more ${q > 0 ? 'positive' : 'negative'}${Math.abs(q) > 1 ? 's' : ''}, so the charge is <b>${Math.abs(q)}${q > 0 ? '+' : '−'}</b>.`, `It is ${s}${charge(q)}.`]; }),
    calc(r => {
      const [melt, solid, melted, type, why] = r.pick([[r.pick([772, 801, 993]), 'No', 'Yes', 'Ionic', 'It only conducts once its ions can move.'], [r.pick([80, 114, 146]), 'No', 'No', 'Covalent molecules', 'It melts easily and never conducts.'], [r.pick([660, 1085, 1538]), 'Yes', 'Yes', 'Metallic', 'It conducts even as a solid.']]);
      return [`What type of bonding does this substance have?${table([['Melting point', 'Conducts as a solid?', 'Conducts when melted?'], [melt + ' °C', solid, melted]], 'data')}`, `<b>${type}</b>`, why];
    }),
    recall('What is an <b>ion</b>?', 'An atom that has <b>lost or gained electrons</b>, so it has a charge.'),
    recall('What is a <b>covalent bond</b>?', 'A <b>shared pair</b> of electrons between two non-metal atoms.'),
    recall('What is an <b>ionic bond</b>?', 'The <b>attraction</b> between positive and negative ions.'),
    recall('What is a <b>metallic bond</b>?', 'The attraction between <b>positive metal ions</b> and a “sea” of <b>free electrons</b>.'),
    recall('What is a <b>lattice</b>?', 'A regular, <b>repeating 3D pattern</b> of particles.', 'Salt and metals are both lattices.'),
    recall('How many outer electrons do elements in Groups <b>1, 2, 17 and 18</b> have?', 'Group 1: <b>1</b>. Group 2: <b>2</b>.', 'Group 17: <b>7</b>. Group 18: <b>8</b> (helium has 2).'),
    recall('What do <b>malleable</b> and <b>ductile</b> mean?', 'Malleable: can be <b>hammered into shape</b>.', 'Ductile: can be <b>pulled into a wire</b>.'),
    recall('What does an <b>electron dot diagram</b> show?', 'Only the <b>outer shell electrons</b>, as dots around the symbol.'),
    recall('How does the name of a non-metal change when it becomes an ion?', 'The ending becomes <b>-ide</b>.', 'Example: chlorine → <b>chloride</b>'),
    explain('Why do atoms <b>bond</b>?', 'To get a <b>full outer shell</b>, like a noble gas.', 'They lose, gain or share electrons.'),
    explain('Why does chlorine form a <b>1−</b> ion?', 'It has <b>7</b> outer electrons (2, 8, 7).', 'It gains <b>1</b> to fill the shell, so it has one more electron than protons.'),
    explain('Why do elements in the <b>same group</b> react in similar ways?', 'They have the <b>same number of outer electrons</b>.'),
    explain('Hit a salt crystal and it shatters. Hit copper and it bends. Why?', 'In salt, the layers slip and <b>like charges line up and repel</b>.', 'In copper, the layers slide, and the free electrons still hold them together.'),
    explain('Why does sugar water <b>not</b> conduct electricity, when salt water does?', 'Sugar is covalent, so it dissolves as <b>neutral molecules</b>.', 'Salt gives <b>ions</b>, which carry the charge.'),
    explain('Carbon is in Group 14. Why does it share electrons instead of losing them?', 'It has 4 outer electrons.', 'Losing or gaining <b>4</b> takes too much energy, so it <b>shares</b>.'),
    explain('Umbrellas can model bonding. Which type is it when two people <b>share one</b> umbrella?', '<b>Covalent</b>, because the electrons are shared.', 'Ionic is like giving yours away. Metallic is a pool that anyone can use.'),
    explain('Why are saucepans and wires made from <b>metals</b>?', 'Free electrons carry <b>heat</b> and <b>electricity</b> easily.', 'Metals also bend into shape without breaking.'),
    calc(r => { const p = r.pick([['magnesium and oxygen', 'Ionic', 'metal + non-metal'], ['carbon and hydrogen', 'Covalent', 'non-metal + non-metal'], ['copper and zinc', 'Metallic', 'metal + metal'], ['sodium and fluorine', 'Ionic', 'metal + non-metal'], ['sulfur and oxygen', 'Covalent', 'non-metal + non-metal'], ['nitrogen and hydrogen', 'Covalent', 'non-metal + non-metal']]); return [`What type of bonding would you expect between <b>${p[0]}</b>?`, `<b>${p[1]}</b>`, `They are ${p[2]}.`]; }),
    calc(r => { const p = r.pick([['hydrogen', 1, 1], ['oxygen', 6, 2], ['nitrogen', 5, 3], ['carbon', 4, 4], ['chlorine', 7, 1]]), full = p[0] === 'hydrogen' ? 2 : 8; return [`${cap(p[0])} has ${p[1]} outer electron${p[1] > 1 ? 's' : ''}. How many covalent bonds does it usually make?`, `A full shell needs ${full}: ${full} − ${p[1]} = ${p[2]}`, `<b>${p[2]} bond${p[2] > 1 ? 's' : ''}</b>`]; })
  ] });

  unit({ id: 's5-formulas', stage: S, branch: B, title: 'Chemical formulas and naming', page: 'chemistry/formulas-and-naming/', cards: [
    recall('What do the letters and the small numbers in a formula tell you?', 'Letters: which <b>elements</b> are in it.', 'Small numbers: <b>how many atoms</b> of the element just before them.'),
    recall('What is a <b>polyatomic ion</b>? Name one.', 'A <b>group of atoms with a charge</b> that stays together.', 'Hydroxide OH<sup>−</sup>, nitrate NO<sub>3</sub><sup>−</sup>, sulfate SO<sub>4</sub><sup>2−</sup>, carbonate CO<sub>3</sub><sup>2−</sup>, ammonium NH<sub>4</sub><sup>+</sup>.'),
    recall('How do you name an ionic compound such as NaCl?', 'Metal first, then the non-metal ending in <b>‑ide</b>.', '<b>sodium chloride</b>'),
    recall('What numbers do these prefixes mean?<br>di‑, tri‑, tetra‑, penta‑, hexa‑', '<b>2, 3, 4, 5, 6</b>'),
    recall('What does the <b>(III)</b> in iron(III) oxide tell you?', 'The iron ion has a charge of <b>3+</b>.', 'Iron can form more than one ion, so we need to say which.'),
    recall('Give the formulas of <b>water, ammonia</b> and <b>methane</b>.', '<b>H<sub>2</sub>O, NH<sub>3</sub>, CH<sub>4</sub></b>'),
    explain('How many carbon atoms are in CO<sub>2</sub>? How do you know?', '<b>One.</b> The 2 only applies to the symbol <b>just before it</b>.', 'So there are 2 oxygens and 1 carbon.'),
    explain('Why is it Ca(OH)<sub>2</sub> and not CaOH<sub>2</sub>?', 'Ca<sup>2+</sup> needs <b>two whole OH<sup>−</sup></b> ions.', 'Without brackets, the 2 would only count the hydrogen.'),
    explain('CO<sub>2</sub> is carbon <b>di</b>oxide, but MgCl<sub>2</sub> is just magnesium chloride. Why?', 'Prefixes are only for <b>covalent</b> compounds.', 'In ionic compounds, the charges already decide how many ions there are.'),
    explain('A student writes magnesium oxide as Mg<sub>2</sub>O<sub>2</sub>. What should they fix?', 'Simplify to the smallest whole numbers: <b>MgO</b>.', 'One Mg<sup>2+</sup> already balances one O<sup>2−</sup>.'),
    explain('Why does every ionic formula have no overall charge?', 'The positive and negative charges <b>add up to zero</b>.', 'That is how we work out how many of each ion we need.'),
    calc(r => { const m = r.pick(METAL_IONS), n = r.pick(NONMETAL_IONS); return [`Write the formula of <b>${m[0]} ${n[0]}</b>.`, ...balance(m, n)]; }),
    calc(r => { const m = r.pick([...METAL_IONS, ['copper(II)', 'Cu', 2], ['iron(III)', 'Fe', 3]]), n = r.pick(GROUP_IONS); return [`Write the formula of <b>${m[0]} ${n[0]}</b>.<br><small>${cap(n[0])} is ${ion(n)}.</small>`, ...balance(m, n)]; }),
    calc(r => { const m = r.pick(METAL_IONS), n = r.pick([...NONMETAL_IONS, ...GROUP_IONS]); return [`Name this compound: <b>${sub(compound(m, n).formula)}</b>`, `<b>${m[0]} ${n[0]}</b>`, 'It is ionic, so there are no prefixes.']; }),
    calc(r => { const [f, n] = r.pick([['CO', 'carbon monoxide'], ['SO2', 'sulfur dioxide'], ['SO3', 'sulfur trioxide'], ['N2O4', 'dinitrogen tetroxide'], ['CCl4', 'carbon tetrachloride'], ['PCl3', 'phosphorus trichloride'], ['P2O5', 'diphosphorus pentoxide'], ['SF6', 'sulfur hexafluoride'], ['CS2', 'carbon disulfide']]); return r.pick([0, 1]) ? [`Name this compound: <b>${sub(f)}</b>`, 'Both are non-metals, so use prefixes.', `<b>${n}</b>`] : [`Write the formula of <b>${n}</b>.`, 'The prefixes give the numbers.', `<b>${sub(f)}</b>`]; }),
    calc(r => { const [f, n] = r.pick([['Mg(NO3)2', { Mg: 1, N: 2, O: 6 }], ['(NH4)2S', { N: 2, H: 8, S: 1 }], ['Al2(SO4)3', { Al: 2, S: 3, O: 12 }], ['Na2CO3', { Na: 2, C: 1, O: 3 }], ['Ca(OH)2', { Ca: 1, O: 2, H: 2 }], ['Fe(OH)3', { Fe: 1, O: 3, H: 3 }]]), v = Object.values(n); return [`How many atoms are in one unit of <b>${sub(f)}</b>?`, Object.entries(n).map(([e, c]) => `${c} ${e}`).join(', '), `${v.join(' + ')} = <b>${v.reduce((a, b) => a + b)} atoms</b>`]; }),
    recall('What is a <b>subscript</b>?', 'The <b>small, low number</b> after a symbol.', 'It tells you how many of that atom there are.'),
    recall('Give the formula and charge of the <b>hydroxide</b> ion and the <b>nitrate</b> ion.', 'Hydroxide: <b>OH<sup>−</sup></b>', 'Nitrate: <b>NO<sub>3</sub><sup>−</sup></b>'),
    recall('Give the formula and charge of the <b>sulfate</b> ion and the <b>carbonate</b> ion.', 'Sulfate: <b>SO<sub>4</sub><sup>2−</sup></b>', 'Carbonate: <b>CO<sub>3</sub><sup>2−</sup></b>'),
    recall('Give the formula and charge of the <b>ammonium</b> ion. What is unusual about it?', '<b>NH<sub>4</sub><sup>+</sup></b>', 'It is <b>positive</b>, but has no metal in it.'),
    recall('What do the formulas <b>HCl</b>, <b>H<sub>2</sub>SO<sub>4</sub></b> and <b>HNO<sub>3</sub></b> stand for?', '<b>Hydrochloric</b> acid, <b>sulfuric</b> acid and <b>nitric</b> acid'),
    recall('How do you name a <b>covalent</b> compound such as N<sub>2</sub>O<sub>4</sub>?', 'Use <b>prefixes</b> for the numbers, and end in -ide.', '<b>Dinitrogen tetroxide</b>'),
    recall('In a formula, what does it mean if there is <b>no number</b> after a symbol?', 'There is just <b>one</b> of that atom.'),
    recall('What does <b>IUPAC</b> do?', 'It sets the <b>rules for naming chemicals</b>, so that everyone uses the same names.'),
    recall('Which charge does each metal ion have: <b>sodium, magnesium, aluminium</b>?', 'Na<sup>+</sup>, Mg<sup>2+</sup>, Al<sup>3+</sup>', 'They match Groups 1, 2 and 13.'),
    explain('When do you need <b>brackets</b> in a formula?', 'When there is <b>more than one</b> of the same polyatomic ion.', 'Example: Mg(NO<sub>3</sub>)<sub>2</sub>'),
    explain('Is CO<sub>2</sub> ionic or covalent? How can you tell?', '<b>Covalent.</b>', 'Carbon and oxygen are both <b>non-metals</b>.'),
    explain('Why does copper chloride need a <b>Roman numeral</b> in its name?', 'Copper can form <b>Cu<sup>+</sup></b> or <b>Cu<sup>2+</sup></b>.', 'The numeral tells you which one it is.'),
    explain('A student names CO “carbon oxide”. Why is this not clear enough?', 'It could mean <b>CO</b> or <b>CO<sub>2</sub></b>.', 'The right name is carbon <b>mon</b>oxide. One is poisonous, so it matters.'),
    explain('What is the difference between <b>sulfide</b> and <b>sulfate</b>?', 'Sulfide is <b>S<sup>2−</sup></b>: just sulfur.', 'Sulfate is <b>SO<sub>4</sub><sup>2−</sup></b>: sulfur and oxygen.'),
    explain('How does the <b>criss-cross</b> shortcut work for Al<sup>3+</sup> and O<sup>2−</sup>?', 'Each ion’s charge number becomes the <b>other one’s subscript</b>.', '<b>Al<sub>2</sub>O<sub>3</sub></b>. Simplify the numbers if you can.'),
    explain('What is the difference between <b>2O</b> and <b>O<sub>2</sub></b>?', '2O: two <b>separate</b> oxygen atoms.', 'O<sub>2</sub>: two oxygen atoms <b>joined</b> in one molecule.'),
    calc(r => { const p = r.pick([['phosphorus trichloride', 'PCl3', 'tri- means 3'], ['carbon tetrachloride', 'CCl4', 'tetra- means 4'], ['sulfur hexafluoride', 'SF6', 'hexa- means 6'], ['nitrogen dioxide', 'NO2', 'di- means 2'], ['dinitrogen monoxide', 'N2O', 'di- means 2 and mono- means 1'], ['phosphorus pentachloride', 'PCl5', 'penta- means 5']]); return [`Write the formula of <b>${p[0]}</b>.`, `${p[2]}.`, `<b>${sub(p[1])}</b>`]; }),
    calc(r => { const p = r.pick([['calcium carbonate', 'CaCO3', 'Ca is 2+ and CO3 is 2−'], ['sodium carbonate', 'Na2CO3', 'Na is 1+ and CO3 is 2−'], ['potassium sulfide', 'K2S', 'K is 1+ and S is 2−'], ['ammonium chloride', 'NH4Cl', 'NH4 is 1+ and Cl is 1−'], ['silver nitrate', 'AgNO3', 'Ag is 1+ and NO3 is 1−'], ['copper(II) sulfate', 'CuSO4', 'Cu is 2+ and SO4 is 2−']]); return [`Write the formula of <b>${p[0]}</b>.`, `${sub(p[2])}. The charges must balance.`, `<b>${sub(p[1])}</b>`]; }),
    calc(r => { const p = r.pick([['NaCl', 'Ionic', 'sodium is a metal'], ['CO2', 'Covalent', 'both are non-metals'], ['MgO', 'Ionic', 'magnesium is a metal'], ['NH3', 'Covalent', 'both are non-metals'], ['CaCl2', 'Ionic', 'calcium is a metal'], ['SO2', 'Covalent', 'both are non-metals']]); return [`Is <b>${sub(p[0])}</b> ionic or covalent? Does its name need prefixes like di-?`, `<b>${p[1]}</b>, because ${p[2]}.`, p[1] === 'Ionic' ? 'Its name has <b>no prefixes</b>.' : 'Covalent names <b>use prefixes</b> (a few, like ammonia, have common names).']; })
  ] });

  unit({ id: 's5-reactions', stage: S, branch: B, title: 'Chemical reactions and equations', page: 'chemistry/chemical-reactions/', equations: EQUATIONS, cards: [
    recall('State the <b>law of conservation of mass</b>.', 'In a chemical reaction, the total mass of the products <b>equals</b> the total mass of the reactants.', 'Atoms are rearranged, not made or destroyed.'),
    recall('Which are the <b>reactants</b> and which is the <b>product</b>?<br>magnesium + oxygen → magnesium oxide', 'Reactants: <b>magnesium and oxygen</b>.', 'Product: <b>magnesium oxide</b>.'),
    recall('What do <b>(s)</b>, <b>(l)</b>, <b>(g)</b> and <b>(aq)</b> mean?', 'Solid, liquid, gas and <b>aqueous</b> (dissolved in water).'),
    recall('What is made when an <b>acid</b> reacts with a <b>base</b>? Name this type of reaction.', 'A <b>salt</b> and <b>water</b>.', 'It is a <b>neutralisation</b> reaction.'),
    recall('What is the difference between <b>synthesis</b> and <b>decomposition</b>?', 'Synthesis: substances <b>join</b> to make one (A + B → AB).', 'Decomposition: one substance <b>breaks down</b> (AB → A + B).'),
    recall('What happens in a <b>displacement</b> reaction?', 'A <b>more reactive</b> metal pushes a less reactive metal out of its compound.'),
    explain('Steel wool gets <b>heavier</b> when it burns in an open dish. Why?', 'Iron joins with <b>oxygen from the air</b>.', 'The extra mass is the mass of that oxygen.'),
    explain('Vinegar and bicarb soda fizz in an open beaker, and the mass goes down. Was mass destroyed?', '<b>No.</b> Carbon dioxide gas <b>escaped</b> into the air.', 'In a sealed bottle, the mass would stay the same.'),
    explain('To balance an equation, why can’t you change H<sub>2</sub>O to H<sub>2</sub>O<sub>2</sub>?', 'That makes a <b>different substance</b> (hydrogen peroxide).', 'Only change the big numbers <b>in front</b> of formulas.'),
    explain('Wood burns and leaves only a little ash. Where did the rest of the mass go?', 'Atoms in the wood joined with oxygen to make <b>gases</b>: carbon dioxide and water vapour.', 'They escaped into the air.'),
    explain('An iron nail sits in blue copper sulfate solution. What would you see, and why?', 'Brown <b>copper</b> coats the nail, and the blue colour fades.', 'Iron is more reactive than copper, so it <b>displaces</b> it.'),
    explain('Write a word equation: when zinc is added to copper sulfate solution, copper and zinc sulfate form.', '<b>zinc + copper sulfate → copper + zinc sulfate</b>'),
    calc(r => { const e = r.pick(EQUATIONS); return [`Balance this equation:<br>${sub(e[0])}`, `<b>${sub(e[1])}</b>`, `It is a <b>${e[2].toLowerCase()}</b> reaction.`, 'Check: count each type of atom on both sides.']; }),
    calc(r => { const k = r.int(1, 5), m = num(2.4 * k), o = num(1.6 * k), t = num(4 * k); return [`${m} g of magnesium burns to make ${t} g of magnesium oxide. What mass of oxygen joined it?`, `${m} + oxygen = ${t}`, `${t} − ${m} = <b>${o} g</b>`]; }),
    calc(r => { const k = r.int(1, 5), a = num(12.4 * k), b = num(8 * k); return [`${a} g of copper carbonate is heated and leaves ${b} g of copper oxide. What mass of carbon dioxide escaped?`, `${a} = ${b} + carbon dioxide`, `${a} − ${b} = <b>${num(4.4 * k)} g</b>`]; }),
    calc(r => { const [f, n] = r.pick([['Ca(OH)2', { calcium: 1, oxygen: 2, hydrogen: 2 }], ['Cu(NO3)2', { copper: 1, nitrogen: 2, oxygen: 6 }], ['H2SO4', { hydrogen: 2, sulfur: 1, oxygen: 4 }], ['CuSO4', { copper: 1, sulfur: 1, oxygen: 4 }]]), k = r.int(2, 3); return [`How many atoms of each element are in ${k}${sub(f)}?`, `Multiply the whole formula by ${k}.`, `<b>${Object.entries(n).map(([e, c]) => `${c * k} ${e}`).join(', ')}</b>`]; }),
    calc(r => { let i = r.int(0, 5), j = r.int(0, 5); if (i === j) j = (j + 1) % 6; const a = METALS[i], b = METALS[j]; return [`Will ${a} react with ${b} nitrate solution? If so, what is made?<br><small>Most reactive: Mg &gt; Zn &gt; Fe &gt; Pb &gt; Cu &gt; Ag</small>`, ...(i < j ? [`<b>Yes.</b> ${cap(a)} is more reactive than ${b}.`, `It makes <b>${a} nitrate and ${b}</b>.`] : [`<b>No reaction.</b>`, `${cap(a)} is less reactive than ${b}, so it can’t push it out.`])]; }),
    recall('What is a <b>coefficient</b> in an equation?', 'The <b>big number in front</b> of a formula.', 'It is the only number you can change when you balance.'),
    recall('What is the difference between an <b>open</b> and a <b>closed</b> system?', 'Open: substances <b>can get in or out</b>.', 'Closed: <b>sealed</b>, so the mass stays the same.'),
    recall('Name the four main <b>types of reaction</b> you have studied.', '<b>Synthesis, decomposition</b>,', '<b>displacement and neutralisation</b>'),
    recall('What does the <b>reactivity series</b> show?', 'Metals listed from <b>most to least reactive</b>.', 'It helps you to predict displacement reactions.'),
    recall('Which gas turns <b>limewater milky</b>?', '<b>Carbon dioxide</b>'),
    recall('How do you test for <b>hydrogen</b> and <b>oxygen</b> gas?', 'Hydrogen: a lit splint makes a <b>pop</b>.', 'Oxygen: a glowing splint <b>relights</b>.'),
    recall('What are the products when a <b>metal carbonate</b> is heated?', 'A <b>metal oxide</b> and <b>carbon dioxide</b>'),
    recall('What does the <b>Haber process</b> make, and what from?', '<b>Ammonia</b>, from nitrogen and hydrogen.', 'Most of it goes into fertiliser.'),
    recall('What does the <b>⇌</b> arrow mean?', 'The reaction is <b>reversible</b>.', 'It can go both ways.'),
    recall('What do you see when <b>magnesium</b> burns? What is the product?', 'A very <b>bright white light</b>. Don’t look straight at it.', 'White powder: <b>magnesium oxide</b>.'),
    explain('A sealed bag holds vinegar and bicarb soda. It puffs up, but its mass stays the same. Why?', 'The <b>carbon dioxide</b> is trapped inside.', 'No atoms can get in or out.'),
    explain('Copper is put in zinc sulfate solution. Will it react?', '<b>No.</b> Copper is <b>less reactive</b> than zinc.', 'It can’t push the zinc out.'),
    explain('Why must a chemical equation be <b>balanced</b>?', 'Atoms are <b>not made or destroyed</b>.', 'So each side must have the same number of each type of atom.'),
    explain('Why is making ammonia the usual way bad for the climate?', 'Its hydrogen comes from <b>natural gas</b>, which releases <b>carbon dioxide</b>.', 'Green hydrogen, made with renewable energy, could fix this.'),
    explain('Green copper carbonate turns black when heated. What type of reaction is this? Why?', '<b>Decomposition.</b>', 'One substance breaks into two: <b>copper oxide</b> and carbon dioxide.'),
    explain('Gold is found as pure metal, but iron is found in ores. Why?', 'Gold is very <b>unreactive</b>, so it doesn’t join with other elements.', 'Iron reacts with oxygen to make iron oxides.'),
    calc(r => { const p = r.pick([['2Na + Cl2 → 2NaCl', 'Synthesis', 'Two substances join to make one.'], ['CaCO3 → CaO + CO2', 'Decomposition', 'One substance breaks down into two.'], ['Zn + CuSO4 → ZnSO4 + Cu', 'Displacement', 'Zinc pushes copper out of its compound.'], ['HCl + NaOH → NaCl + H2O', 'Neutralisation', 'An acid and a base make a salt and water.'], ['2H2O2 → 2H2O + O2', 'Decomposition', 'One substance breaks down into two.'], ['Mg + 2AgNO3 → Mg(NO3)2 + 2Ag', 'Displacement', 'Magnesium pushes silver out of its compound.']]); return [`What type of reaction is this?<br><b>${sub(p[0])}</b>`, `<b>${p[1]}</b>`, p[2]]; }),
    calc(r => { const a = r.int(10, 40), b = r.int(10, 40), c = r.int(5, a + b - 5); return [`${a} g of A reacts completely with ${b} g of B. They make ${c} g of C and some D. What mass of D is made?`, `Total mass in = ${a} + ${b} = ${a + b} g`, `${a + b} − ${c} = <b>${a + b - c} g</b>`]; })
  ] });

  const BASES = ['sodium', 'potassium', 'calcium', 'magnesium', 'lithium'], ACIDS = [['hydrochloric', 'chloride'], ['sulfuric', 'sulfate'], ['nitric', 'nitrate']];
  const PH = [['lemon juice', 2], ['vinegar', 3], ['black coffee', 5], ['pure water', 7], ['sea water', 8], ['bicarb soda', 9], ['soap', 10], ['drain cleaner', 14]];
  unit({ id: 's5-acids', stage: S, branch: B, title: 'Acids, bases and pH', page: 'chemistry/acids-and-bases/', cards: [
    recall('On the pH scale, where are <b>acids</b>, <b>bases</b> and <b>neutral</b> substances?', 'Acids: <b>below 7</b>. Neutral: <b>7</b>. Bases: <b>above 7</b>.'),
    recall('What colour does <b>litmus</b> go in an acid? In a base?', '<b>Red</b> in acid, <b>blue</b> in base.'),
    recall('Complete the word equation:<br>acid + base → ?', '<b>salt + water</b>', 'This is <b>neutralisation</b>.'),
    recall('Which ion do acids have lots of? What about bases?', 'Acids: <b>hydrogen ions, H<sup>+</sup></b>.', 'Bases: <b>hydroxide ions, OH<sup>−</sup></b>, or they react with H<sup>+</sup>.'),
    recall('What is an <b>alkali</b>?', 'A base that <b>dissolves in water</b>, such as sodium hydroxide.'),
    recall('Name an acid and a base you could find at home.', 'Acids: <b>lemon juice, vinegar</b>, soft drink.', 'Bases: <b>bicarb soda, soap</b>, toothpaste, drain cleaner.'),
    explain('What is the difference between a <b>strong</b> acid and a <b>concentrated</b> acid?', 'Strong: it <b>releases its H<sup>+</sup> ions easily</b>.', 'Concentrated: there is <b>a lot of acid</b> in the water.'),
    explain('“Bases are safe, because soap is a base.” What is wrong with this?', '<b>Strong bases</b>, such as drain cleaner, can burn skin and eyes as badly as strong acids.'),
    explain('Universal indicator or litmus: which tells you more, and why?', '<b>Universal indicator.</b> It has a different colour for each pH.', 'Litmus only tells you acid or base.'),
    explain('Why do antacid tablets help with indigestion?', 'They contain a <b>base</b>.', 'It <b>neutralises</b> the extra stomach acid.'),
    explain('You add base to acid drop by drop. Why does the pH hardly change at first, then jump?', 'At first there is <b>plenty of acid left</b>.', 'Near neutral, very little is left, so one drop makes a big difference.'),
    explain('A farmer’s soil is too acidic. What could they add, and why does it work?', '<b>Lime or crushed limestone.</b>', 'These are bases, so they neutralise some of the acid and the pH rises.'),
    calc(r => { const lo = r.int(1, 5), k = r.int(1, 4), t = 10 ** k; return [`Solution A has a pH of ${lo}. Solution B has a pH of ${lo + k}. How many times more acidic is A?`, `${lo + k} − ${lo} = ${k} step${k > 1 ? 's' : ''}`, `Each step is 10 times${k > 1 ? `: ${Array(k).fill(10).join(' × ')}` : '.'}`, `<b>${num(t)} times</b>`]; }),
    calc(r => { const [a, s] = r.pick(ACIDS), m = r.pick(BASES); return [`Complete the word equation:<br>${a} acid + ${m} hydroxide → ?`, `The metal is ${m}. ${cap(a)} acid makes a ${s}.`, `<b>${m} ${s} + water</b>`]; }),
    calc(r => { const [a, s] = r.pick(ACIDS), m = r.pick(BASES); return [`Which acid and which base would you mix to make <b>${m} ${s}</b>?`, `<b>${cap(a)} acid</b> and <b>${m} hydroxide</b>`, `A ${s} comes from ${a} acid.`]; }),
    calc(r => { const [n, p] = r.pick(PH), litmus = p < 7 ? 'red' : 'blue'; return [`${cap(n)} has a pH of about ${p}. Is it an acid, a base or neutral? What does it do to litmus paper?`, `<b>${p < 7 ? 'Acid' : p > 7 ? 'Base' : 'Neutral'}</b>, because its pH is ${p < 7 ? 'below 7' : p > 7 ? 'above 7' : '7'}.`, p === 7 ? 'Litmus paper <b>doesn’t change</b> colour.' : `Litmus paper turns <b>${litmus}</b>.`]; }),
    calc(r => { const l = r.shuffle(PH).slice(0, 4), o = l.slice().sort((a, b) => a[1] - b[1]); return [`Put these in order, from most acidic to most basic:<br>${l.map(x => x[0]).join(', ')}`, `<b>${o.map(x => x[0]).join(', ')}</b>`, `pH: about ${o.map(x => x[1]).join(', ')}`]; }),
    recall('What is an <b>indicator</b>?', 'A substance that <b>changes colour with pH</b>.', 'Examples: litmus and red cabbage juice.'),
    recall('In chemistry, what is a <b>salt</b>?', 'An <b>ionic compound</b> made when an acid reacts with a base.', 'Table salt is just one example.'),
    recall('What does <b>corrosive</b> mean?', 'Able to <b>damage skin</b> and other materials.'),
    recall('Which salt does each acid make: <b>hydrochloric, sulfuric, nitric</b>?', 'Hydrochloric: <b>chloride</b>. Sulfuric: <b>sulfate</b>.', 'Nitric: <b>nitrate</b>.'),
    recall('Complete the word equation:<br>acid + metal → ?', 'acid + metal → <b>salt + hydrogen</b>'),
    recall('Complete the word equation:<br>acid + carbonate → ?', 'acid + carbonate → <b>salt + water + carbon dioxide</b>'),
    recall('What colour is <b>universal indicator</b> in a strong acid, in a neutral solution and in a strong base?', 'Strong acid: <b>red</b>. Neutral: <b>green</b>.', 'Strong base: <b>purple</b>.'),
    recall('Give two properties of <b>acids</b> and two of <b>bases</b>.', 'Acids: taste <b>sour</b>, and turn litmus <b>red</b>.', 'Bases: feel <b>soapy</b>, and turn litmus <b>blue</b>. (Never taste or touch lab chemicals.)'),
    recall('What is the most <b>accurate</b> way to measure pH?', 'A <b>pH meter</b> or probe.', 'You need to calibrate it first.'),
    recall('What do <b>dilute</b> and <b>concentrated</b> mean for an acid?', 'Dilute: <b>a little acid</b> in lots of water.', 'Concentrated: <b>a lot of acid</b> in the water.'),
    explain('Acid is spilled on a lab bench. Why do we put <b>bicarb soda</b> on it?', 'It is a <b>weak base</b>, so it neutralises the acid.', 'It is safer than a strong base, which could burn you.'),
    explain('How does <b>toothpaste</b> protect your teeth from acid?', 'It is slightly <b>basic</b>.', 'It neutralises the acid that bacteria make.'),
    explain('Why does <b>acid rain</b> damage marble statues?', 'Marble is <b>calcium carbonate</b>.', 'It reacts with the acid to make a salt, water and carbon dioxide, so it slowly wears away.'),
    explain('A solution is pH 7 after you mix an acid and a base. Is it pure water?', '<b>No.</b> It also has a <b>salt</b> dissolved in it.', 'Neutral doesn’t mean pure.'),
    explain('A bee sting and a spill of acid on your skin: why rinse with <b>lots of water</b> and not a strong base?', 'Water <b>dilutes</b> it and washes it away.', 'A strong base is corrosive too, so it would do more harm.'),
    explain('Magnesium fizzes in acid. What is the gas, and how do you test for it?', '<b>Hydrogen</b>', 'A lit splint makes a <b>pop</b>.'),
    explain('How could you make an indicator at home?', 'Chop and boil <b>red cabbage</b>, then keep the coloured water.', 'It goes red in acid and green or yellow in a strong base.'),
    calc(r => { const m = r.pick(['magnesium', 'zinc', 'iron']), [a, s] = r.pick([['hydrochloric', 'chloride'], ['sulfuric', 'sulfate']]); return [`Complete the word equation:<br>${m} + ${a} acid → ?`, 'acid + metal → salt + hydrogen', `<b>${m} ${s} + hydrogen</b>`]; }),
    calc(r => { const m = r.pick(['calcium', 'sodium', 'magnesium', 'copper']), [a, s] = r.pick([['hydrochloric', 'chloride'], ['nitric', 'nitrate']]); return [`Complete the word equation:<br>${m} carbonate + ${a} acid → ?`, 'acid + carbonate → salt + water + carbon dioxide', `<b>${m} ${s} + water + carbon dioxide</b>`]; }),
    calc(r => { const v = r.pick([10, 15, 20, 25]), k = r.pick([2, 3]); return [`${v} mL of acid needs ${v * 2} mL of base to neutralise it. How much base would ${v * k} mL of the same acid need?`, `There is ${k} times as much acid: ${v * 2} × ${k}`, `<b>${v * 2 * k} mL</b>`]; })
  ] });

  unit({ id: 's5-rates', stage: S, branch: B, title: 'Rates of reaction', page: 'chemistry/rates-of-reaction/', cards: [
    recall('Name four things that can speed up a reaction.', 'Higher <b>temperature</b>, higher <b>concentration</b>, more <b>surface area</b>, or a <b>catalyst</b>.'),
    recall('What two things must happen for particles to react?', 'They must <b>collide</b>.', 'They must collide with <b>enough energy</b>.'),
    recall('What is <b>activation energy</b>?', 'The <b>minimum energy</b> that colliding particles need to react.'),
    recall('What is a <b>catalyst</b>?', 'A substance that speeds up a reaction <b>without being used up</b>.'),
    recall('Name two things you could measure to find the rate of a reaction.', 'The <b>volume of gas</b> made each second, or the <b>mass lost</b> as gas escapes.', 'The time to change colour or go cloudy also works.'),
    explain('Why does milk last longer in the fridge? Use collision theory.', 'Particles move <b>more slowly</b> when they are colder.', 'They collide less often and with less energy, so <b>fewer collisions are successful</b>.'),
    explain('Why does a crushed tablet react faster than a whole one?', 'Crushing gives it more <b>surface area</b>.', 'More particles are exposed, so there are <b>more collisions each second</b>.'),
    explain('Why does magnesium fizz faster in concentrated acid?', 'There are <b>more acid particles in the same space</b>.', 'They collide with the magnesium <b>more often</b>.'),
    explain('Heating makes reactions faster in two ways. What are they?', 'Particles collide <b>more often</b>.', 'They collide with <b>more energy</b>, so more collisions are successful. This matters most.'),
    explain('A graph of gas volume against time starts steep, then goes flat. What does each part mean?', 'Steep: the reaction is <b>fast</b>, with lots of reactant particles.', 'Flat: it has <b>stopped</b>, because a reactant has run out.'),
    explain('Why can flour dust explode when a pile of flour won’t?', 'Dust has a huge <b>surface area</b> mixed with oxygen.', 'A huge number of collisions happen at once.'),
    explain('You test how temperature changes the rate of a reaction. Name two things to keep the same.', 'Any two: <b>concentration</b> of acid, <b>volume</b> of acid, <b>size</b> of the solid, or stirring.'),
    calc(r => { const v = r.pick([0.5, 1.5, 2, 2.5, 3]), t = r.int(20, 60, 10); return [`A reaction makes ${num(v * t)} mL of gas in ${t} s. What is the average rate?`, `rate = ${frac('volume', 'time')} = ${frac(num(v * t), t)}`, `<b>${v} mL/s</b>`]; }),
    calc(r => { const a = r.pick([1.5, 2, 2.5]), ta = r.int(20, 30, 10), b = r.pick([0.5, 1]), tb = r.int(60, 100, 20); return [`Reaction A makes ${num(a * ta)} mL of gas in ${ta} s. Reaction B makes ${num(b * tb)} mL in ${tb} s. Which is faster?`, `A: ${num(a * ta)} ÷ ${ta} = ${a} mL/s`, `B: ${num(b * tb)} ÷ ${tb} = ${b} mL/s`, '<b>A is faster.</b>']; }),
    calc(r => { const t = r.pick([80, 120, 160]), n = r.int(1, 3), T = 20 + 10 * n; return [`At 20 °C a reaction takes ${t} s. Every 10 °C rise halves the time. How long does it take at ${T} °C?`, `${n} rise${n > 1 ? 's' : ''} of 10 °C, so halve it ${n === 1 ? 'once' : n === 2 ? 'twice' : 'three times'}.`, `<b>${t / 2 ** n} s</b>`]; }),
    recall('What does <b>rate of reaction</b> mean?', '<b>How fast</b> reactants are used up or products are made.'),
    recall('What does <b>concentration</b> mean?', '<b>How much</b> of a substance is dissolved in a set volume.'),
    recall('What is an <b>enzyme</b>?', 'A <b>catalyst made by living things</b>.', 'Enzymes in your gut help to digest food.'),
    recall('What does <b>collision theory</b> say?', 'Particles must <b>collide</b>, with <b>enough energy</b>, to react.'),
    recall('On a rate graph, what does a <b>steeper</b> line mean?', 'A <b>faster</b> reaction.'),
    recall('How do you make the <b>surface area</b> of a solid bigger?', 'Cut, crush or grind it into <b>smaller pieces</b>.'),
    recall('Give an example of a very <b>slow</b> reaction and a very <b>fast</b> one.', 'Slow: iron <b>rusting</b>.', 'Fast: an <b>explosion</b>.'),
    recall('In a fair test, what are the <b>independent</b> and <b>dependent</b> variables?', 'Independent: what you <b>change</b>.', 'Dependent: what you <b>measure</b>.'),
    explain('How does a <b>catalyst</b> speed up a reaction?', 'It gives the reaction an easier path with a <b>lower activation energy</b>.', 'So more collisions are successful.'),
    explain('A reaction uses 2 g of catalyst. How much is left at the end?', '<b>2 g</b>', 'A catalyst is <b>not used up</b>.'),
    explain('Two reactions use the same amounts, but one is hotter. Why do their graphs finish at the <b>same height</b>?', 'The same amounts of reactants make the <b>same amount of product</b>.', 'The hot one just gets there sooner.'),
    explain('Do <b>all</b> collisions between particles cause a reaction?', '<b>No.</b> Many don’t have enough energy.', 'The particles just bounce off each other.'),
    explain('Why do factories use catalysts instead of just heating things more?', 'The reaction runs fast at a <b>lower temperature</b>.', 'This saves <b>fuel and money</b>. The catalyst can be used again.'),
    explain('Why do we <b>paint</b> iron bridges?', 'Paint keeps <b>oxygen and water</b> away from the iron.', 'Particles that can’t collide can’t react, so it doesn’t rust.'),
    explain('Squashing gases closer together speeds up their reaction. Why?', 'There are <b>more particles in the same space</b>.', 'So they collide more often.'),
    explain('Why does a reaction <b>slow down</b> as time passes?', 'The reactants are being <b>used up</b>.', 'Fewer particles are left, so there are fewer collisions.'),
    explain('Small sticks catch fire more easily than a big log. Why?', 'They have <b>more surface area</b> for their size.', 'More wood touches the oxygen in the air.'),
    explain('Why do you <b>repeat</b> a rate experiment and find the average?', 'It makes your results <b>more reliable</b>.', 'It also helps you to spot a result that doesn’t fit.'),
    calc(r => { const a = r.int(18, 60), d = r.int(1, 3); const t = r.shuffle([a - d, a, a + d]); return [`Three trials take ${t[0]} s, ${t[1]} s and ${t[2]} s. What is the average time?`, `${t.join(' + ')} = ${3 * a}`, `${3 * a} ÷ 3 = <b>${a} s</b>`]; }),
    calc(r => { const p = r.pick([['You use warmer acid.', 'Faster', 'Particles move faster and collide harder and more often.'], ['You add water to the acid.', 'Slower', 'The acid is less concentrated, so there are fewer collisions.'], ['You grind the marble chips into powder.', 'Faster', 'There is more surface area.'], ['You use one big lump of marble instead of chips.', 'Slower', 'There is less surface area.'], ['You add a catalyst.', 'Faster', 'It lowers the activation energy.'], ['You put the beaker in ice water.', 'Slower', 'Particles move more slowly, so fewer collisions have enough energy.']]); return [`Marble chips react with acid. <b>${p[0]}</b> Is the reaction faster or slower?`, `<b>${p[1]}</b>`, p[2]]; })
  ] });

  // --- Carbon compounds ---
  const ALKANES = ['methane', 'ethane', 'propane', 'butane', 'pentane', 'hexane', 'heptane', 'octane'], BOIL = [-162, -89, -42, -1, 36, 69, 98, 126];
  const alk = n => `C${n > 1 ? n : ''}H${2 * n + 2}`, prefix = n => ALKANES[n - 1].slice(0, -3);
  const COMBUSTION = [1, 3, 5, 7].map(n => [`${alk(n)} + O2 → CO2 + H2O`, `${alk(n)} + ${(3 * n + 1) / 2}O2 → ${n > 1 ? n : ''}CO2 + ${n + 1}H2O`, n]);
  unit({ id: 's5-organic', stage: S, branch: B, title: 'Hydrocarbons and organic chemistry', page: 'chemistry/organic-chemistry/', equations: COMBUSTION, cards: [
    recall('What is a <b>hydrocarbon</b>?', 'A compound made of <b>hydrogen and carbon only</b>.'),
    recall('What are the first four alkanes, and how many carbons does each have?', '<b>Methane 1, ethane 2, propane 3, butane 4.</b>', 'Monkeys Eat Peanut Butter.'),
    recall('What is the general formula of an <b>alkane</b>?', '<b>C<sub>n</sub>H<sub>2n+2</sub></b>', 'Double the carbons, then add 2.'),
    recall('What are the products of <b>complete</b> combustion? What about <b>incomplete</b>?', 'Complete: <b>carbon dioxide and water</b>.', 'Incomplete: <b>carbon monoxide or soot</b>, and water.'),
    recall('How many bonds does a <b>carbon</b> atom make? What about <b>hydrogen</b>?', 'Carbon makes <b>4</b>. Hydrogen makes <b>1</b>.'),
    recall('Name three things made from <b>crude oil</b>.', 'Any three: <b>petrol, diesel, LPG, kerosene, bitumen, plastics</b>.'),
    explain('Which of these are organic?<br>CH<sub>4</sub>, CO<sub>2</sub>, C<sub>2</sub>H<sub>5</sub>OH, CaCO<sub>3</sub>', '<b>CH<sub>4</sub> and C<sub>2</sub>H<sub>5</sub>OH.</b>', 'They have carbon joined to hydrogen. The others have carbon but are counted as inorganic.'),
    explain('In a fractionating column, why do small molecules come off near the <b>top</b>?', 'They have <b>low boiling points</b>, and the column is coolest at the top.', 'They stay a gas until they reach the cooler part.'),
    explain('Hexane is a liquid at room temperature, but ethane is a gas. Why?', 'Hexane’s molecules are <b>longer</b>, so they attract each other more strongly.', 'It takes more heat to separate them.'),
    explain('A gas heater burns with a <b>yellow</b> flame. Why is that dangerous?', 'It isn’t getting enough oxygen, so combustion is <b>incomplete</b>.', 'It can make <b>carbon monoxide</b>, a poisonous gas you can’t see or smell.'),
    explain('Bitumen is used on roads, but petrol is used in cars. Link this to their molecules.', 'Bitumen has <b>very long chains</b>: thick, sticky and hard to light.', 'Petrol has <b>shorter chains</b>: runny, and it lights easily.'),
    explain('Draw the structural formula of <b>propane</b>.', `${alkane(3)}`, 'C<sub>3</sub>H<sub>8</sub>. Every carbon has 4 bonds.'),
    calc(r => { const n = r.int(1, 8); return [`What is the formula of <b>${ALKANES[n - 1]}</b>?`, `<b>${prefix(n)}‑</b> means ${n} carbon${n > 1 ? 's' : ''}.`, `Hydrogens: 2 × ${n} + 2 = ${2 * n + 2}`, `<b>${sub(alk(n))}</b>`]; }),
    calc(r => { const n = r.int(2, 6); return [`Name this molecule.${alkane(n)}`, `${n} carbons: <b>${prefix(n)}‑</b>. Single bonds only: <b>‑ane</b>.`, `<b>${cap(ALKANES[n - 1])}</b>, ${sub(alk(n))}`]; }),
    calc(r => { const [raw, done, n] = r.pick(COMBUSTION), o = (3 * n + 1) / 2; return [`Balance the complete combustion of ${ALKANES[n - 1]}:<br>${sub(raw)}`, `Carbon: ${n}. Hydrogen: ${2 * n + 2} ÷ 2 = ${n + 1} H<sub>2</sub>O.`, `Oxygen last: ${2 * n} + ${n + 1} = ${3 * n + 1}, so ${o} O<sub>2</sub>.`, `<b>${sub(done)}</b>`]; }),
    calc(r => { const n = r.int(3, 8), b = BOIL[n - 1], gas = b < 25; return [`${cap(ALKANES[n - 1])} boils at ${num(b)} °C. Is it a gas or a liquid in a 25 °C room?`, `25 °C is <b>${gas ? 'above' : 'below'}</b> its boiling point.`, `It is a <b>${gas ? 'gas' : 'liquid'}</b>.`]; }),
    recall('What is an <b>organic</b> compound?', 'A compound based on <b>carbon</b>, usually joined to hydrogen.', 'Examples: methane, sugar and plastics.'),
    recall('What is <b>crude oil</b>? What did it form from?', 'A <b>mixture of hydrocarbons</b>.', 'It formed from <b>ancient sea organisms</b>.'),
    recall('How does <b>fractional distillation</b> separate crude oil?', 'By <b>boiling point</b>.', 'Each part (fraction) condenses at a different height.'),
    recall('What does the ending <b>-ane</b> tell you?', 'The molecule is an <b>alkane</b>.', 'It has only <b>single bonds</b> between its carbons.'),
    recall('What does a <b>structural formula</b> show?', '<b>Every atom</b> and <b>every bond</b> in a molecule.'),
    recall('What do <b>meth-, eth-, prop-</b> and <b>but-</b> mean?', '<b>1, 2, 3</b> and <b>4</b> carbon atoms'),
    recall('What do <b>pent-, hex-, hept-</b> and <b>oct-</b> mean?', '<b>5, 6, 7</b> and <b>8</b> carbon atoms'),
    recall('What does an <b>alkene</b> have that an alkane doesn’t?', 'A <b>double bond</b> between two carbon atoms.', 'Example: ethene.'),
    recall('What colour is the flame in <b>complete</b> and <b>incomplete</b> combustion?', 'Complete: <b>blue</b>.', 'Incomplete: smoky <b>yellow</b>.'),
    recall('Name three <b>fossil fuels</b>.', '<b>Coal, oil and natural gas</b>'),
    explain('Why is <b>carbon monoxide</b> called a silent killer?', 'It is poisonous, but has <b>no colour and no smell</b>.', 'An alarm can warn you.'),
    explain('Carbon dioxide has carbon in it. Why isn’t it an organic compound?', 'It has <b>no carbon–hydrogen bonds</b>.', 'A few simple carbon compounds are counted as inorganic.'),
    explain('Why can carbon make so many <b>different</b> compounds?', 'Each atom makes <b>4 bonds</b>.', 'Carbon atoms can join to each other in long chains, branches and rings.'),
    explain('You should never use a barbecue <b>inside a tent</b>. Why?', 'There isn’t enough fresh <b>oxygen</b>.', 'Incomplete combustion makes poisonous <b>carbon monoxide</b>.'),
    explain('Is a zigzag carbon chain a different molecule from a straight one with the same carbons?', '<b>No</b>, if you can trace all the carbons in one line.', 'Real chains bend all the time.'),
    explain('How did crude oil help to save <b>whales</b>?', '<b>Kerosene</b> from oil replaced <b>whale oil</b> in lamps.'),
    explain('Why are many countries moving from petrol cars to electric ones? Give two reasons.', 'Burning petrol adds <b>carbon dioxide</b> to the air.', 'Crude oil is <b>limited</b> and will run out.'),
    calc(r => { const n = r.int(1, 8); return [`An alkane has ${2 * n + 2} hydrogen atoms. How many carbon atoms does it have? Name it.`, `H = 2 × C + 2, so C = (${2 * n + 2} − 2) ÷ 2 = ${n}`, `<b>${cap(ALKANES[n - 1])}</b>`]; }),
    calc(r => { const p = r.pick([['a gas used in barbecues', 'Refinery gas (LPG)', 'very short'], ['a runny liquid that evaporates easily, for cars', 'Petrol', 'short'], ['a thicker fuel for trucks', 'Diesel', 'medium'], ['nearly solid, sticky and waterproof, for roads', 'Bitumen', 'very long']]); return [`Which part of crude oil is this: <b>${p[0]}</b>? Are its chains short or long?`, `<b>${p[1]}</b>`, `Its chains are ${p[2]}.`]; }),
    calc(r => { const n = r.int(1, 6); return [`One molecule of ${ALKANES[n - 1]}, ${sub(alk(n))}, burns completely. How many molecules of CO<sub>2</sub> and H<sub>2</sub>O does it make?`, `Each carbon makes one CO<sub>2</sub>: <b>${n}</b>`, `Every 2 hydrogens make one H<sub>2</sub>O: ${2 * n + 2} ÷ 2 = <b>${n + 1}</b>`]; })
  ] });

  unit({ id: 's5-polymers', stage: S, branch: B, title: 'Polymers and plastics', page: 'chemistry/polymers/', cards: [
    recall('What is a <b>polymer</b>? What is a <b>monomer</b>?', 'Monomer: a <b>small molecule</b>.', 'Polymer: a <b>very long molecule</b> made of many monomers joined in a chain.'),
    recall('Name two <b>natural</b> polymers and two <b>synthetic</b> polymers.', 'Natural: <b>cellulose, starch, protein, rubber, DNA</b>.', 'Synthetic: <b>polyethylene, PVC, nylon, polystyrene</b>.'),
    recall('What does <b>biodegradable</b> mean?', 'It can be broken down by <b>microorganisms</b>, such as bacteria and fungi.'),
    recall('What is a <b>microplastic</b>? Name one source.', 'A piece of plastic <b>smaller than 5 mm</b>.', 'From broken-down litter, clothing fibres or tyre wear.'),
    recall('What is the raw material for most plastics? Is it renewable?', '<b>Crude oil and natural gas.</b>', 'They are <b>non-renewable</b>.'),
    recall('The monomer is <b>propene</b>. What is the polymer called?', '<b>Polypropene</b> (also called polypropylene).', 'It is “poly” + the monomer’s name.'),
    explain('What happens to the <b>double bond</b> when ethene becomes polyethene?', 'It <b>opens up</b> and links to the next monomer.', 'This is addition polymerisation.'),
    explain('A saucepan handle must stay hard when hot. Thermoplastic or thermosetting plastic?', '<b>Thermosetting.</b> Its chains are <b>cross-linked</b>, so they can’t slide past each other.', 'A thermoplastic would soften.'),
    explain('Why don’t plastics conduct electricity?', 'They have <b>covalent bonds</b>.', 'There are no free electrons or ions to carry a current.'),
    explain('Why do most plastics last for hundreds of years?', 'Microorganisms <b>can’t digest</b> their long, strong carbon chains.', 'They just break into smaller and smaller pieces.'),
    explain('Why can a seabird have more plastic in its body than the fish it eats?', 'It eats <b>many</b> fish and collects the plastic from all of them.', 'This is <b>bioaccumulation</b>.'),
    explain('Is a cotton bag always better than a plastic bag?', '<b>Only if you use it many times.</b> Growing cotton takes a lot of water and land.', 'Look at the whole <b>life cycle</b>.'),
    explain('Cling wrap is made from LDPE. Link its structure, property and use.', 'Its <b>branched chains can’t pack closely</b>, so it is <b>soft and stretchy</b>.', 'That makes it good for wrapping food.'),
    calc(r => { const t = r.pick([80, 120, 160, 200]), p = r.pick([15, 20, 25, 35, 45]), n = t * p / 100; return [`A survey finds ${n} wrappers in ${t} pieces of plastic. What percentage are wrappers?`, `${frac(n, t)} × 100`, `<b>${p}%</b>`]; }),
    calc(r => { const s = r.pick([5, 8, 10, 20]), p = r.pick([10, 15, 25, 40, 60]), l = round(s * p / 100, 3); return [`A bag has a mass of ${s} g. After 6 weeks in soil it is ${num(s - l)} g. What percentage did it lose?`, `Mass lost: ${s} − ${num(s - l)} = ${num(l)} g`, `${frac(num(l), s)} × 100 = <b>${p}%</b>`]; }),
    calc(r => { const a = r.int(2, 5), b = r.int(20, 60, 10), c = r.int(10, 30, 10); return [`Each plankton holds ${a} pieces of plastic. A small fish eats ${b} plankton. A big fish eats ${c} small fish. How many pieces could the big fish collect?`, `Small fish: ${b} × ${a} = ${b * a}`, `Big fish: ${c} × ${b * a} = <b>${num(c * b * a)} pieces</b>`]; }),
    recall('What does <b>synthetic</b> mean?', '<b>Made by people</b>, not found in nature.'),
    recall('What is <b>addition polymerisation</b>?', 'Small molecules with a <b>double bond</b> join into a <b>long chain</b>.', 'Example: ethene makes polyethene.'),
    recall('What is the difference between a <b>thermoplastic</b> and a <b>thermosetting</b> plastic?', 'Thermoplastic: <b>softens</b> when heated, so you can remould it.', 'Thermosetting: <b>sets hard</b> and can’t be remelted.'),
    recall('What is a <b>bioplastic</b>? Give an example.', 'A plastic made from <b>plants</b>.', 'Example: PLA, made from corn.'),
    recall('What is <b>bioaccumulation</b>?', 'When a substance <b>builds up</b> in a living thing over time.'),
    recall('What is the <b>life cycle</b> of a product?', 'All its stages, from <b>raw materials</b> to <b>disposal</b>.'),
    recall('Name the plastic used for each: <b>drink bottles, water pipes, milk bottles</b>.', 'Drink bottles: <b>PET</b>. Water pipes: <b>PVC</b>.', 'Milk bottles: <b>HDPE</b>.'),
    recall('Name three useful properties of most plastics.', '<b>Light, waterproof</b> and good <b>insulators</b>.', 'They are also cheap and easy to mould.'),
    recall('Which four natural things are <b>polymers</b>: cotton, salt, wool, starch, water, hair?', '<b>Cotton, wool, starch and hair</b>'),
    explain('Are all polymers <b>plastics</b>?', '<b>No.</b> Cotton, wool, starch and DNA are natural polymers.'),
    explain('Why can’t a <b>thermosetting</b> plastic be melted and recycled?', 'Its chains are joined by strong <b>cross-links</b>.', 'Heating makes it burn or char, not melt.'),
    explain('HDPE is stiff, but LDPE is stretchy. Both are polyethene. Why the difference?', 'HDPE chains are straight and <b>pack closely</b>.', 'LDPE chains have <b>branches</b>, so they stay further apart.'),
    explain('A bag says “degradable”. Why might it still be bad for the environment?', 'It may only break into <b>microplastics</b>.', 'Look for bags that are truly compostable.'),
    explain('Give one good point and one bad point of <b>bioplastics</b>.', 'Good: they come from a <b>renewable</b> source.', 'Bad: the crops need <b>land, water and fertiliser</b>.'),
    explain('Why is <b>polystyrene foam</b> a good coffee cup?', 'It is full of <b>trapped air</b>, so it is a good <b>insulator</b>.', 'But it is hard to recycle and breaks into small pieces.'),
    explain('Why is it hard to recycle a mix of different plastics together?', 'They have <b>different melting points and properties</b>.', 'They must be sorted first, using the codes.'),
    explain('You bury samples of paper and plastic to compare how they break down. Name two things to keep the same.', 'The <b>size</b> of each sample and the <b>type of soil</b>.', 'Also moisture, temperature and time.'),
    calc(r => { const n = r.pick([50, 100, 200]), k = r.int(2, 9) * 10; return [`A cotton bag takes as much energy to make as ${n} plastic bags. You use it ${n + k} times. Was it better than using a new plastic bag each time?`, `It breaks even after ${n} uses.`, `<b>Yes</b>, because ${n + k} is more than ${n}.`]; }),
    calc(r => { const p = r.pick([['ethene', 'polyethene'], ['styrene', 'polystyrene'], ['vinyl chloride', 'polyvinyl chloride (PVC)'], ['propene', 'polypropene']]); return [`Which polymer is made from <b>${p[0]}</b>?`, `<b>${p[1][0].toUpperCase() + p[1].slice(1)}</b>`, 'Put <b>poly-</b> in front of the monomer.']; })
  ] });

  // Parent and daughter nuclei: mass number, atomic number, symbol, daughter symbol
  const ALPHA = [[238, 92, 'U', 'Th'], [210, 84, 'Po', 'Pb'], [226, 88, 'Ra', 'Rn'], [241, 95, 'Am', 'Np'], [222, 86, 'Rn', 'Po'], [232, 90, 'Th', 'Ra'], [239, 94, 'Pu', 'U']];
  const BETA = [[14, 6, 'C', 'N'], [90, 38, 'Sr', 'Y'], [131, 53, 'I', 'Xe'], [60, 27, 'Co', 'Ni'], [137, 55, 'Cs', 'Ba'], [32, 15, 'P', 'S']];
  const halve = (x, n) => Array.from({ length: n + 1 }, (_, i) => num(x / 2 ** i)).join(' → '), alphaP = nuclide(4, 2, 'He'), betaP = nuclide(0, -1, 'e');
  unit({ id: 's5-nuclear', stage: S, branch: B, title: 'Radioactivity and nuclear reactions', page: 'chemistry/nuclear-reactions/', cards: [
    recall('What are <b>isotopes</b>?', 'Atoms of the <b>same element</b> with different numbers of <b>neutrons</b>.'),
    recall('What are <b>alpha</b>, <b>beta</b> and <b>gamma</b> radiation made of?', 'Alpha: <b>2 protons and 2 neutrons</b>.', 'Beta: a fast <b>electron</b>.', 'Gamma: a high-energy <b>wave</b>.'),
    recall('What stops <b>alpha</b>, <b>beta</b> and <b>gamma</b> radiation?', 'Alpha: <b>paper</b> or skin.', 'Beta: a few mm of <b>aluminium</b>.', 'Gamma: reduced by thick <b>lead or concrete</b>.'),
    recall('What does <b>half-life</b> mean?', 'The time for <b>half</b> of the radioactive atoms in a sample to decay.'),
    recall('What is the difference between nuclear <b>fission</b> and <b>fusion</b>?', 'Fission: a large nucleus <b>splits</b>.', 'Fusion: small nuclei <b>join</b>. This powers the Sun.'),
    recall('Name one use of radioisotopes in <b>medicine</b> and one at <b>home or in industry</b>.', 'Medicine: <b>tracers</b> for scans, or treating cancer.', 'Home or industry: <b>smoke detectors</b>, sterilising, checking thickness.'),
    explain('In <b>beta decay</b>, why does the atomic number go up by 1?', 'A <b>neutron turns into a proton</b> and an electron.', 'The nucleus keeps the extra proton. The electron shoots out.'),
    explain('Alpha is stopped by paper. So why is swallowing an alpha source so dangerous?', 'Inside the body, nothing blocks it.', 'It is the <b>most ionising</b> type, so it badly damages nearby cells.'),
    explain('Half of a sample decays in 1 day. Will it all be gone after 2 days?', '<b>No.</b> Each half-life removes half of <b>what is left</b>.', 'After 2 days, a quarter remains.'),
    explain('Technetium-99m gives off gamma and has a 6 hour half-life. Why is it good for body scans?', '<b>Gamma</b> can get out of the body to the camera.', 'A <b>short half-life</b> means it is soon gone.'),
    explain('What is a <b>chain reaction</b> in nuclear fission?', 'Each split releases <b>2 or 3 neutrons</b>.', 'They hit more nuclei and split them too.'),
    explain('Give one good point and one problem with nuclear power.', 'Good: <b>no carbon dioxide while running</b>, and it works in any weather.', 'Problem: <b>waste stays dangerous for thousands of years</b>, and it is slow and costly to build.'),
    calc(r => { const [m, z, s] = r.pick([[235, 92, 'U'], [238, 92, 'U'], [131, 53, 'I'], [60, 27, 'Co'], [14, 6, 'C'], [241, 95, 'Am'], [226, 88, 'Ra'], [40, 19, 'K']]); return [`How many protons and neutrons are in ${nuclide(m, z, s)}?`, `The bottom number is the protons: <b>${z}</b>`, `Neutrons: ${m} − ${z} = <b>${m - z}</b>`]; }),
    calc(r => { const [m, z, s, d] = r.pick(ALPHA); return [`Complete this <b>alpha decay</b>:<br>${nuclide(m, z, s)} → ? + ${alphaP}`, `Top: ${m} − 4 = ${m - 4}. Bottom: ${z} − 2 = ${z - 2}.`, `Element ${z - 2} is ${d}: <b>${nuclide(m - 4, z - 2, d)}</b>`]; }),
    calc(r => { const [m, z, s, d] = r.pick(BETA); return [`Complete this <b>beta decay</b>:<br>${nuclide(m, z, s)} → ? + ${betaP}`, `Top stays ${m}. Bottom goes up by 1: ${z} + 1 = ${z + 1}.`, `Element ${z + 1} is ${d}: <b>${nuclide(m, z + 1, d)}</b>`]; }),
    calc(r => { const [T, u] = r.pick([[8, 'days'], [6, 'hours'], [5, 'years'], [3, 'days'], [30, 'years']]), n = r.int(2, 4), x = r.pick([5, 10, 15, 20]); return [`A sample has a half-life of ${T} ${u}. You start with ${x * 2 ** n} g. How much is left after ${T * n} ${u}?`, `${T * n} ÷ ${T} = ${n} half-lives`, halve(x * 2 ** n, n), `<b>${x} g</b>`]; }),
    calc(r => { const T = r.pick([2, 3, 5, 6, 8]), n = r.int(2, 4), x = r.pick([5, 10, 15, 20]); return [`A sample drops from ${x * 2 ** n} to ${x} counts per second in ${T * n} hours. What is its half-life?`, `${halve(x * 2 ** n, n)} is ${n} half-lives.`, `${T * n} ÷ ${n} = <b>${T} hours</b>`]; }),
    calc(r => { const T = r.pick([2, 4, 5, 10]), top = r.pick([40, 80, 160]); return [`What is the half-life of this sample?${graph(Array.from({ length: 25 }, (_, i) => [round(i * T / 8, 3), round(top / 2 ** (i / 8), 2)]), 'time (days)', 'mass (g)', T / 2, top / 4)}`, `Half of ${top} g is ${top / 2} g.`, `Go across from ${top / 2} g to the curve, then down: <b>${T} days</b>.`]; }),
    calc(r => { const n = r.int(1, 4), p = 100 / 2 ** n; return [`A bone has ${num(p)}% of its original carbon-14. The half-life is 5700 years. How old is it?`, `${halve(100, n)} is ${n} half-li${n > 1 ? 'ves' : 'fe'}.`, `${n} × 5700 = <b>${num(n * 5700)} years</b>`]; }),
    recall('What is a <b>radioisotope</b>?', 'An isotope with an <b>unstable nucleus</b>.', 'It gives out radiation.'),
    recall('What does <b>ionising</b> radiation do?', 'It can <b>knock electrons off atoms</b>.', 'This can damage living cells.'),
    recall('Put alpha, beta and gamma in order from most to least <b>penetrating</b>.', '<b>Gamma, beta, alpha</b>'),
    recall('What is the <b>charge</b> on alpha, beta and gamma radiation?', 'Alpha: <b>+2</b>. Beta: <b>−1</b>. Gamma: <b>0</b>.'),
    recall('In alpha decay, how do the mass number and atomic number change?', 'Mass number: <b>down by 4</b>.', 'Atomic number: <b>down by 2</b>.'),
    recall('What is a <b>tracer</b>?', 'A radioisotope that doctors or scientists can <b>follow</b> through a body or a river.'),
    recall('Where does <b>fusion</b> happen naturally?', 'In the <b>Sun</b> and other stars.'),
    recall('Which radiation is used in <b>smoke detectors</b>? Why?', '<b>Alpha</b>', 'Smoke blocks it easily, and this sets off the alarm.'),
    recall('What is <b>carbon dating</b> used for?', 'Finding the age of things that <b>were once alive</b>.', 'It uses the half-life of carbon-14.'),
    explain('Why are some nuclei <b>unstable</b>?', 'They have <b>too many particles</b>, or the wrong balance of neutrons and protons.', 'All elements heavier than lead are unstable.'),
    explain('Carbon-12 and carbon-14 react in the same way. Why?', 'They have the same number of <b>protons and electrons</b>.', 'Only their neutrons are different.'),
    explain('Why can’t you use carbon dating on a <b>rock</b>?', 'Rocks were <b>never alive</b>, so they didn’t take in carbon-14 from food or air.', 'Most are also far too old.'),
    explain('A paper factory uses <b>beta</b> to measure how thick the paper is. Why not alpha or gamma?', 'Paper <b>stops all</b> the alpha, and gamma <b>goes straight through</b>.', 'Beta is partly absorbed, so small changes show up.'),
    explain('Why do hospital workers stand behind a screen or leave the room for radiation treatment?', 'They work with it <b>every day</b>, so the damage could build up.', 'Distance, shielding and less time all cut the dose.'),
    explain('Do nuclear power stations give off <b>carbon dioxide</b> while they run?', '<b>No.</b> They split nuclei. They don’t burn fuel.', 'Mining and building do release some.'),
    explain('How is a <b>nuclear</b> reaction different from a chemical reaction?', 'Nuclear: the <b>nucleus</b> changes, so new elements can form.', 'Chemical: only the <b>electrons</b> are involved.'),
    explain('Gamma rays can sterilise bandages inside a <b>sealed packet</b>. How?', 'Gamma <b>passes through</b> the packet.', 'It kills the bacteria inside.'),
    explain('Why doesn’t food treated with gamma rays become radioactive?', 'The rays <b>pass through</b> and are gone.', 'No radioactive material is left in the food.'),
    calc(r => { const n = r.int(1, 4); return [`What fraction of a radioactive sample is left after <b>${n}</b> half-li${n > 1 ? 'ves' : 'fe'}?`, `Halve it ${n} time${n > 1 ? 's' : ''}.`, `<b>1/${2 ** n}</b>, or ${num(100 / 2 ** n)}%`]; })
  ] });
})();
