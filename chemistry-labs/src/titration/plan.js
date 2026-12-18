// Planning the standard solution: the balanced equation, the mole ratio and the mass to weigh, worked out by the
// student before they weigh anything. Notation follows the Stage 6 site: n = CV, C = n/V, n = m/MM, m = n × MM.
//
// Learn checks every line as it is typed and only lets the walkthrough move on when the plan is right.
// Perform and the advanced option show the same boxes but say nothing about them until the student submits;
// the review then compares the plan with the right plan for the substance and acid the student actually had.
// "Values only" (Perform and advanced) asks just for the key numbers, with no steps laid out.
//
//   state.plan = {coef: {r0, r1, p0, ...}, coefFor, ratioAcid, ratioStd, nAcid, nStd, c, nTotal, mm, mass}  (all text)
//   state.scaffold = 'steps' | 'values'
(function () {
  const { el } = LabKit;
  const ACID_C = 0.1, TITRE_L = 0.025, ALIQUOT_L = 0.025, FLASK_L = 0.250;
  const TOLERANCE = 0.02;          // Learn accepts a value within 2%, so 1.3 g and 106 g/mol are fine
  const GOOD = 'Good: ', NOT = 'Not quite: ';

  const SALTS = { hcl: 'NaCl', hno3: 'NaNO₃', h2so4: 'Na₂SO₄' };
  const STANDARDS = {
    na2co3: { formula: 'Na₂CO₃', name: 'anhydrous sodium carbonate' },
    'na2co3-10h2o': { formula: 'Na₂CO₃·10H₂O', name: 'sodium carbonate decahydrate' },
    naoh: { formula: 'NaOH', name: 'sodium hydroxide' },
    hcl: { formula: 'HCl', name: 'concentrated hydrochloric acid' },
  };

  function molarMassOf(substance) {
    const m = { na2co3: Chem.molarMass('Na2CO3'), naoh: Chem.molarMass('NaOH'), hcl: Chem.molarMass('HCl'),
      'na2co3-10h2o': Chem.molarMass('Na2CO3') + 10 * Chem.molarMass('H2O') }[substance];
    return m === undefined ? null : Number(m.toFixed(2));
  }

  // The reaction between the standard and the acid, with the right coefficients. HCl as a standard has no reaction.
  function chemistryOf(substance, acidKey) {
    const acid = TitrationModel.reagentsOf({ acid: acidKey }).acid;
    const std = STANDARDS[substance] || STANDARDS.na2co3;
    const salt = SALTS[acidKey] || 'NaCl';
    const di = acid.protons === 2;
    const sp = (formula, coef) => ({ formula, coef });
    let reactants = null, products = null;
    if (substance === 'na2co3' || substance === 'na2co3-10h2o') {
      reactants = [sp(std.formula, 1), sp(acid.formula, di ? 1 : 2)];
      products = [sp(salt, di ? 1 : 2), sp('H₂O', substance === 'na2co3' ? 1 : 11), sp('CO₂', 1)];
    } else if (substance === 'naoh') {
      reactants = [sp('NaOH', di ? 2 : 1), sp(acid.formula, 1)];
      products = [sp(salt, 1), sp('H₂O', di ? 2 : 1)];
    }
    const ratio = reactants ? { acid: reactants[1].coef, std: reactants[0].coef } : null;
    return { substance, std, acid, reactants, products, ratio, mm: molarMassOf(substance) };
  }

  // The right plan for a titre of about 25 mL of 0.1 mol/L acid.
  function correctPlan(chem) {
    if (!chem.ratio) return { mm: chem.mm };
    const nAcid = ACID_C * TITRE_L;
    const nStd = nAcid * chem.ratio.std / chem.ratio.acid;
    const c = nStd / ALIQUOT_L;
    const nTotal = c * FLASK_L;
    return { ratioAcid: chem.ratio.acid, ratioStd: chem.ratio.std, nAcid, nStd, c, nTotal, mm: chem.mm, mass: nTotal * chem.mm };
  }

  // About how many mL of 0.1 mol/L acid one 25.00 mL portion needs, for a mass of this substance in 250.0 mL.
  function expectedTitreMl(chem, massG) {
    if (!chem.ratio || !(massG > 0)) return null;
    const nStd = massG / chem.mm / FLASK_L * ALIQUOT_L;
    return nStd * chem.ratio.acid / chem.ratio.std / ACID_C * 1000;
  }

  const emptyPlan = () => ({ coef: {}, coefFor: '', ratioAcid: '', ratioStd: '', nAcid: '', nStd: '', c: '', nTotal: '', mm: '', mass: '' });

  // Saved states from before planning existed get an empty plan.
  function ensure(state) {
    const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
    if (!object(state.plan)) state.plan = emptyPlan();
    if (!object(state.plan.coef)) state.plan.coef = {};
    for (const [key, value] of Object.entries(emptyPlan())) if (typeof state.plan[key] !== typeof value) state.plan[key] = value;
    if (state.scaffold !== 'values') state.scaffold = 'steps';
    if (typeof state.notes !== 'string') state.notes = '';
    return state;
  }

  const num = text => Calc.parseNumber(text).value;
  const close = (value, target) => value !== undefined && target !== undefined && Math.abs(value - target) <= Math.abs(target) * TOLERANCE + 1e-12;
  const coefValue = text => (String(text || '').trim() === '' ? 1 : Number(String(text).trim()));     // a blank coefficient means 1
  const sig = (x, n = 3) => (x === null || x === undefined || !Number.isFinite(x) ? '' : Number(x.toPrecision(n)).toString());

  function chemOfState(state) {
    return chemistryOf(state.picks.substance, TitrationModel.reagentsOf(state.reagents).acidKey);
  }

  const coefKeys = chem => [...chem.reactants.map((_, i) => `r${i}`), ...chem.products.map((_, i) => `p${i}`)];
  const species = chem => [...chem.reactants, ...chem.products];
  function balanced(state, chem) {
    if (!chem.reactants || state.plan.coefFor !== chem.substance + '|' + chem.acid.formula) return false;
    return coefKeys(chem).every((key, i) => coefValue(state.plan.coef[key]) === species(chem)[i].coef);
  }

  // The numbered lines of the plan. `of(p)` gives the value a line should have from the student's own earlier lines.
  function lines(chem, values) {
    const S = chem.std.formula, A = chem.acid.formula;
    const all = [
      { key: 'nAcid', label: `n(${A}) in a 25 mL titre of 0.1 mol/L acid: n = CV`, unit: 'mol', example: '0.0025' },
      { key: 'nStd', label: `n(${S}) in each 25.00 mL portion, using the mole ratio`, unit: 'mol', example: '0.00125',
        of: (p, ratio) => (p.nAcid !== undefined && ratio ? p.nAcid * ratio.std / ratio.acid : undefined) },
      { key: 'c', label: values ? `Concentration of ${S} you are aiming for` : `C(${S}) of the standard solution: C = n/V`, unit: 'mol/L', example: '0.050',
        of: p => (p.nStd !== undefined ? p.nStd / ALIQUOT_L : undefined) },
      { key: 'nTotal', label: `n(${S}) in the 250.0 mL flask: n = CV`, unit: 'mol', example: '0.0125',
        of: p => (p.c !== undefined ? p.c * FLASK_L : undefined) },
      { key: 'mm', label: `MM(${S}), the molar mass`, unit: 'g/mol', example: '105.99' },
      { key: 'mass', label: values ? `Mass of ${S} you plan to weigh` : `Mass to weigh: m = n × MM`, unit: 'g', example: '1.32',
        of: p => (p.nTotal !== undefined && p.mm !== undefined ? p.nTotal * p.mm : undefined) },
    ];
    return values ? all.filter(line => line.key === 'c' || line.key === 'mass') : all;
  }

  // ---- Learn's coach, one note per line ---------------------------------------------------------------------------------
  function coachFor(state, chem, key) {
    const p = state.plan, right = correctPlan(chem);
    const S = chem.std.formula, A = chem.acid.formula;
    if (key === 'equation') {
      const typed = coefKeys(chem).some(k => String(p.coef[k] || '').trim() !== '') && p.coefFor === chem.substance + '|' + chem.acid.formula;
      if (!typed) return 'Type a number in front of each formula. A blank box counts as 1.';
      return balanced(state, chem) ? GOOD + `every atom is balanced: 1 ${S} reacts with 2 ${A}.`
        : NOT + `count each kind of atom on both sides. Two Na on the left need two Na on the right, in ${chem.products[0].formula}.`;
    }
    if (key === 'ratio') {
      if (p.ratioAcid === '' && p.ratioStd === '') return '';
      const a = num(p.ratioAcid), s = num(p.ratioStd);
      return a !== undefined && s !== undefined && Math.abs(a * right.ratioStd - s * right.ratioAcid) < 1e-9
        ? GOOD + `the ratio comes straight from the coefficients: n(${A}) : n(${S}) = 2 : 1.`
        : NOT + `read the coefficients in front of ${A} and ${S} in your balanced equation.`;
    }
    const text = p[key];
    if (String(text || '').trim() === '') return '';
    const value = num(text);
    if (value === undefined) return 'Enter a number such as ' + lines(chem, false).find(l => l.key === key).example;
    if (close(value, right[key])) {
      return GOOD + {
        nAcid: `0.1 × 0.025 = 0.0025 mol of ${A}.`,
        nStd: `half as many moles of ${S} as ${A}: 0.0025 ÷ 2 = 0.00125 mol.`,
        c: `0.00125 mol in 0.02500 L is 0.050 mol/L.`,
        nTotal: `the whole 250.0 mL flask holds ten portions: 0.050 × 0.2500 = 0.0125 mol.`,
        mm: `2 × 22.99 + 12.01 + 3 × 16.00 = ${chem.mm} g/mol.`,
        mass: `0.0125 × ${chem.mm} = ${sig(right.mass)} g. Weigh about this much, and record what the balance shows.`,
      }[key];
    }
    return NOT + {
      nAcid: 'use n = CV with C = 0.1 mol/L and V in litres: 25 mL is 0.025 L.',
      nStd: `the ratio is 2 ${A} to 1 ${S}, so divide the moles of ${A} by 2.`,
      c: 'use C = n/V, with the portion’s volume in litres: 25.00 mL is 0.02500 L.',
      nTotal: 'use n = CV for the whole flask: 250.0 mL is 0.2500 L.',
      mm: `add the atomic masses: Na 22.99, C 12.01, O 16.00, and count each atom in ${S}.`,
      mass: `use m = n × MM, with the moles for the whole flask and the molar mass.`,
    }[key];
  }

  // Learn may move on only when the whole plan is right.
  function isCorrect(state) {
    const chem = chemOfState(state);
    if (!chem.ratio || !balanced(state, chem)) return false;
    const right = correctPlan(chem), p = state.plan;
    const a = num(p.ratioAcid), s = num(p.ratioStd);
    if (!(a !== undefined && s !== undefined && Math.abs(a * right.ratioStd - s * right.ratioAcid) < 1e-9)) return false;
    return ['nAcid', 'nStd', 'c', 'nTotal', 'mm', 'mass'].every(key => close(num(p[key]), right[key]));
  }

  // ---- the plan on the screen -----------------------------------------------------------------------------------------------
  // hooks.coach present = Learn (checked as typed, always step by step). Otherwise nothing here depends on the answers.
  function block(state, hooks) {
    ensure(state);
    const learn = Boolean(hooks.coach);
    const substance = state.picks.substance;
    if (learn && substance !== 'na2co3') return null;
    if (!substance) {
      return el('fieldset', { class: 'plan-calc' }, el('legend', {}, 'Plan your mass'),
        el('p', { class: 'aside' }, 'Choose a substance first, then plan how much of it to weigh.'));
    }
    const chem = chemOfState(state);
    const values = !learn && state.scaffold === 'values';
    const p = state.plan;
    const changed = () => { hooks.save(); hooks.refreshAll(); };
    const note = key => (learn ? el('p', { class: 'coach', role: 'status', 'data-for': `plan-${key}` }, '') : null);
    if (learn) {
      hooks.refresh(() => {
        for (const key of ['equation', 'ratio', ...lines(chem, false).map(l => l.key)]) {
          const node = document.querySelector(`[data-for="plan-${key}"]`);
          if (node) node.textContent = coachFor(state, chem, key);
        }
        const callout = document.querySelector('.ratio-callout');
        if (callout) callout.hidden = !balanced(state, chem);
      });
    }

    const equation = () => {
      if (!chem.reactants) {
        return el('p', { class: 'equation' }, `${chem.std.formula} + ${chem.acid.formula} → ?`);
      }
      const tag = chem.substance + '|' + chem.acid.formula;
      if (p.coefFor !== tag) { p.coef = {}; p.coefFor = tag; }
      const box = (key, formula) => el('input', { type: 'text', inputmode: 'numeric', class: 'coef', value: p.coef[key] || '', autocomplete: 'off',
        'aria-label': `Coefficient of ${formula}${key[0] === 'p' ? ' (product)' : ''}`, size: 2, maxlength: 3,
        oninput: event => { p.coef[key] = event.target.value; changed(); } });
      const side = (list, prefix) => list.flatMap((s, i) => [i ? el('span', { class: 'plus' }, ' + ') : null, box(prefix + i, s.formula), el('span', { class: 'formula' }, s.formula)]).filter(Boolean);
      return el('p', { class: 'equation' }, ...side(chem.reactants, 'r'), el('span', { class: 'arrow' }, ' → '), ...side(chem.products, 'p'));
    };

    const field = line => {
      const id = `plan-${line.key}`;
      return el('div', { class: 'plan-line' },
        el('label', { for: id }, line.label),
        el('span', { class: 'plan-input' },
          el('input', { id, type: 'text', inputmode: 'decimal', value: p[line.key], autocomplete: 'off',
            oninput: event => { p[line.key] = event.target.value; changed(); } }),
          el('span', { class: 'unit' }, line.unit)),
        note(line.key));
    };

    const ratioLine = () => el('div', { class: 'plan-line' },
      el('span', { class: 'label-text', id: 'plan-ratio-label' }, `Mole ratio n(${chem.acid.formula}) : n(${chem.std.formula})`),
      el('span', { class: 'plan-input ratio' },
        el('input', { type: 'text', inputmode: 'numeric', value: p.ratioAcid, autocomplete: 'off', size: 2, 'aria-label': `Mole ratio: ${chem.acid.formula} part`,
          oninput: event => { p.ratioAcid = event.target.value; changed(); } }),
        el('span', {}, ' : '),
        el('input', { type: 'text', inputmode: 'numeric', value: p.ratioStd, autocomplete: 'off', size: 2, 'aria-label': `Mole ratio: ${chem.std.formula} part`,
          oninput: event => { p.ratioStd = event.target.value; changed(); } })),
      note('ratio'));

    // Learn's picture of the ratio: one carbonate for every two acid particles.
    const callout = () => el('div', { class: 'ratio-callout', hidden: !balanced(state, chem) },
      el('div', { class: 'ratio-side' }, el('span', { class: 'ratio-dot std' }, chem.std.formula), el('span', { class: 'ratio-word' }, `1 ${chem.std.formula}`)),
      el('span', { class: 'ratio-react' }, 'reacts with'),
      el('div', { class: 'ratio-side' }, el('span', { class: 'ratio-dot acid' }, chem.acid.formula), el('span', { class: 'ratio-dot acid' }, chem.acid.formula),
        el('span', { class: 'ratio-word' }, `2 ${chem.acid.formula}`)),
      el('p', { class: 'ratio-sum' }, `n(${chem.std.formula}) = n(${chem.acid.formula}) ÷ 2`));

    if (values) {
      return el('fieldset', { class: 'plan-calc' }, el('legend', {}, 'Plan your mass'),
        el('p', { class: 'aside' }, 'Values only: do the working your own way, then enter the two key numbers.'),
        lines(chem, true).map(field));
    }
    return el('fieldset', { class: 'plan-calc' }, el('legend', {}, 'Plan your mass'),
      el('p', { class: 'aside' }, learn
        ? 'Aim for a titre of about 25 mL. Work down the lines: each one uses the line before.'
        : 'Aim for a titre of about 25 mL. Fill in what you can: nothing here is checked until you submit.'),
      el('div', { class: 'plan-line' }, el('span', { class: 'label-text' }, 'Balance the equation'), equation(), note('equation')),
      learn ? callout() : null,
      ratioLine(),
      lines(chem, false).map(field));
  }

  // Perform and advanced: how much help with the calculations.
  function scaffoldChoice(state, hooks) {
    ensure(state);
    const option = (value, label) => el('label', { class: 'choice' },
      el('input', { type: 'radio', name: 'scaffold', value, checked: state.scaffold === value,
        onchange: () => { state.scaffold = value; hooks.save(); hooks.redraw(); } }), ' ', label);
    return el('fieldset', { class: 'scaffold' }, el('legend', {}, 'Calculation help'),
      option('steps', 'Step by step: the page lays out each line of the plan'),
      option('values', 'Values only: just the key numbers, no steps (advanced)'));
  }

  // A place to type working, kept with the results but never marked.
  function scratchPad(state, hooks) {
    ensure(state);
    return el('details', { class: 'scratch-pad', open: Boolean(state.padOpen || state.notes),
      ontoggle: event => { state.padOpen = event.target.open; hooks.save(); } },
      el('summary', {}, 'Scratch pad for your working (not marked)'),
      el('label', { for: 'scratch', class: 'aside' }, 'No paper handy? Type your working here. It is kept with your results, and you can carry on in the Working box at the end. A spreadsheet also makes a handy calculator and a neat place to record your readings.'),
      el('textarea', { id: 'scratch', rows: 5, oninput: event => { state.notes = event.target.value; hooks.save(); } }, state.notes));
  }

  // ---- after submitting -----------------------------------------------------------------------------------------------
  const show = (x, unit) => (x === undefined || x === null || !Number.isFinite(x) ? '' : `${sig(x, 4)}${unit ? ' ' + unit : ''}`);
  const equationText = (list, coefs) => list.map((s, i) => `${coefs[i] === 1 ? '' : coefs[i]}${s.formula}`).join(' + ');
  function writtenEquation(state, chem) {
    const keys = coefKeys(chem);
    const typed = keys.map(k => String(state.plan.coef[k] || '').trim());
    if (state.plan.coefFor !== chem.substance + '|' + chem.acid.formula || typed.every(t => t === '')) return null;
    const c = keys.map(k => coefValue(state.plan.coef[k]));
    return `${equationText(chem.reactants, c.slice(0, chem.reactants.length))} → ${equationText(chem.products, c.slice(chem.reactants.length))}`;
  }
  const rightEquation = chem => `${equationText(chem.reactants, chem.reactants.map(s => s.coef))} → ${equationText(chem.products, chem.products.map(s => s.coef))}`;

  // Each line: what the student typed, what it would be from their own earlier lines, and the right value for their choices.
  function compareLines(state, chem) {
    ensure(state);
    const p = state.plan, values = state.scaffold === 'values';
    const typed = Object.fromEntries(['nAcid', 'nStd', 'c', 'nTotal', 'mm', 'mass'].map(k => [k, num(p[k])]));
    const a = num(p.ratioAcid), s = num(p.ratioStd);
    const ratio = a > 0 && s > 0 ? { acid: a, std: s } : chem.ratio;
    const right = correctPlan(chem);
    return lines(chem, values).map(line => {
      const from = values || !line.of ? undefined : line.of(typed, ratio);
      const mine = typed[line.key];
      const words = mine === undefined ? 'left blank'
        : right[line.key] !== undefined && close(mine, right[line.key]) ? 'matches'
          : from !== undefined && close(mine, from) ? 'follows from your line above'
            : right[line.key] === undefined ? '' : 'differs';
      return { key: line.key, label: line.label, unit: line.unit, typed: p[line.key], from, right: right[line.key], words };
    });
  }

  function reviewSection(state, choices) {
    ensure(state);
    const chem = chemistryOf(choices.standard.substance, TitrationModel.reagentsOf(choices).acidKey);
    const values = state.scaffold === 'values';
    const weighed = choices.standard.weighedG;
    const fromWeighed = expectedTitreMl(chem, weighed);
    const fromPlan = expectedTitreMl(chem, num(state.plan.mass));
    const rows = compareLines(state, chem);
    const written = values ? null : writtenEquation(state, chem);
    const ratio = values || (state.plan.ratioAcid === '' && state.plan.ratioStd === '') ? null : `${state.plan.ratioAcid || '?'} : ${state.plan.ratioStd || '?'}`;
    return el('section', { class: 'review-step plan-review' },
      el('h3', {}, 'Your plan for the standard solution'),
      el('p', {}, `You chose ${chem.std.name}, and your acid was ${chem.acid.name}. ${values ? 'You planned with values only.' : ''}`),
      chem.reactants
        ? el('ul', { class: 'steps-list' },
          values ? null : el('li', {}, `Your equation: ${written || 'left blank'}. Balanced: ${rightEquation(chem)}.`),
          values ? null : el('li', {}, `Your mole ratio n(${chem.acid.formula}) : n(${chem.std.formula}): ${ratio || 'left blank'}. From the equation: ${chem.ratio.acid} : ${chem.ratio.std}.`))
        : el('p', {}, `Hydrochloric acid can’t standardise an acid: ${chem.std.formula} and ${chem.acid.formula} don’t react, so there is no equation or mole ratio to plan with.`),
      el('div', { class: 'table-wrap' }, el('table', { class: 'plan-table' },
        el('caption', {}, 'Your numbers against the right plan for your substance and acid'),
        el('thead', {}, el('tr', {}, ['Line', 'You wrote', 'From your line above', 'Right value', ''].map(h => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, rows.map(r => el('tr', {},
          el('th', { scope: 'row' }, `${r.label} (${r.unit})`),
          el('td', {}, String(r.typed || '').trim() || '—'),
          el('td', {}, show(r.from) || '—'),
          el('td', {}, (r.key === 'mm' && r.right ? r.right.toFixed(2) : show(r.right)) || '—'),
          el('td', {}, r.words)))))),
      chem.ratio ? el('p', {},
        fromPlan !== null ? `Your planned ${sig(num(state.plan.mass), 3)} g would need about ${fromPlan.toFixed(1)} mL of 0.1 mol/L acid per portion. ` : '',
        weighed > 0 ? `The ${weighed.toFixed(3)} g you weighed needs about ${fromWeighed.toFixed(1)} mL. ` : '',
        'A titre between 20 and 30 mL is easy to read accurately.') : null);
  }

  function reportRows(state, choices) {
    ensure(state);
    const chem = chemistryOf(choices.standard.substance, TitrationModel.reagentsOf(choices).acidKey);
    const rows = [[''], ['Your plan', state.scaffold === 'values' ? 'values only' : 'step by step']];
    if (chem.reactants && state.scaffold !== 'values') {
      rows.push(['Your equation', writtenEquation(state, chem) || '', 'Balanced', rightEquation(chem)]);
      rows.push(['Your mole ratio (acid : standard)', `${state.plan.ratioAcid} : ${state.plan.ratioStd}`, 'From the equation', `${chem.ratio.acid} : ${chem.ratio.std}`]);
    }
    rows.push(['Line', 'You wrote', 'From your line above', 'Right value', 'Unit', '']);
    for (const r of compareLines(state, chem)) rows.push([r.label, r.typed, show(r.from), r.key === 'mm' && r.right ? r.right.toFixed(2) : show(r.right), r.unit, r.words]);
    return rows;
  }

  globalThis.TitrationPlan = { chemistryOf, correctPlan, expectedTitreMl, ensure, block, scaffoldChoice, scratchPad, isCorrect,
                               reviewSection, reportRows, emptyPlan };
})();
