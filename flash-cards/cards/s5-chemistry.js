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
    })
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
    calc(r => { const [f, n] = r.pick([['Mg(NO3)2', { Mg: 1, N: 2, O: 6 }], ['(NH4)2S', { N: 2, H: 8, S: 1 }], ['Al2(SO4)3', { Al: 2, S: 3, O: 12 }], ['Na2CO3', { Na: 2, C: 1, O: 3 }], ['Ca(OH)2', { Ca: 1, O: 2, H: 2 }], ['Fe(OH)3', { Fe: 1, O: 3, H: 3 }]]), v = Object.values(n); return [`How many atoms are in one unit of <b>${sub(f)}</b>?`, Object.entries(n).map(([e, c]) => `${c} ${e}`).join(', '), `${v.join(' + ')} = <b>${v.reduce((a, b) => a + b)} atoms</b>`]; })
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
    calc(r => { let i = r.int(0, 5), j = r.int(0, 5); if (i === j) j = (j + 1) % 6; const a = METALS[i], b = METALS[j]; return [`Will ${a} react with ${b} nitrate solution? If so, what is made?<br><small>Most reactive: Mg &gt; Zn &gt; Fe &gt; Pb &gt; Cu &gt; Ag</small>`, ...(i < j ? [`<b>Yes.</b> ${cap(a)} is more reactive than ${b}.`, `It makes <b>${a} nitrate and ${b}</b>.`] : [`<b>No reaction.</b>`, `${cap(a)} is less reactive than ${b}, so it can’t push it out.`])]; })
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
    calc(r => { const l = r.shuffle(PH).slice(0, 4), o = l.slice().sort((a, b) => a[1] - b[1]); return [`Put these in order, from most acidic to most basic:<br>${l.map(x => x[0]).join(', ')}`, `<b>${o.map(x => x[0]).join(', ')}</b>`, `pH: about ${o.map(x => x[1]).join(', ')}`]; })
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
    calc(r => { const t = r.pick([80, 120, 160]), n = r.int(1, 3), T = 20 + 10 * n; return [`At 20 °C a reaction takes ${t} s. Every 10 °C rise halves the time. How long does it take at ${T} °C?`, `${n} rise${n > 1 ? 's' : ''} of 10 °C, so halve it ${n === 1 ? 'once' : n === 2 ? 'twice' : 'three times'}.`, `<b>${t / 2 ** n} s</b>`]; })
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
    calc(r => { const n = r.int(3, 8), b = BOIL[n - 1], gas = b < 25; return [`${cap(ALKANES[n - 1])} boils at ${num(b)} °C. Is it a gas or a liquid in a 25 °C room?`, `25 °C is <b>${gas ? 'above' : 'below'}</b> its boiling point.`, `It is a <b>${gas ? 'gas' : 'liquid'}</b>.`]; })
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
    calc(r => { const a = r.int(2, 5), b = r.int(20, 60, 10), c = r.int(10, 30, 10); return [`Each plankton holds ${a} pieces of plastic. A small fish eats ${b} plankton. A big fish eats ${c} small fish. How many pieces could the big fish collect?`, `Small fish: ${b} × ${a} = ${b * a}`, `Big fish: ${c} × ${b * a} = <b>${num(c * b * a)} pieces</b>`]; })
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
    calc(r => { const n = r.int(1, 4), p = 100 / 2 ** n; return [`A bone has ${num(p)}% of its original carbon-14. The half-life is 5700 years. How old is it?`, `${halve(100, n)} is ${n} half-li${n > 1 ? 'ves' : 'fe'}.`, `${n} × 5700 = <b>${num(n * 5700)} years</b>`]; })
  ] });
})();
