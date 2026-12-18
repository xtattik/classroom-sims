// The combustion lab's complete-combustion part (#complete): clean flames for a range of fuels, their products,
// the balanced equation (or balance it yourself), and the energy each fuel releases per mole and per gram.
(function () {
  const { el } = LabKit;
  const M = CombustionModel;
  const store = LabKit.safeStore('combustion:complete');
  const ORDER = ['hydrogen', 'methane', 'propane', 'butane', 'octane', 'methanol', 'ethanol', 'propanol'];
  const fresh = () => ({ fuel: 'methane', results: {}, last: '', reveal: false, typed: {}, paused: false, daylight: false, labels: false, activeTest: '' });
  let state = store.get('state');
  if (!state || typeof state !== 'object' || !M.COMPLETE_FUELS[state.fuel]) state = fresh();
  const save = () => store.set('state', state);
  let root = null;
  const fmt = (x, d) => x.toLocaleString('en-AU', { minimumFractionDigits: d, maximumFractionDigits: d });

  function eqSpan(formulaText, coefs) {
    const { formula } = CombustionDraw;
    const [a, b, c, d] = coefs;
    const k = n => (n === 1 ? '' : `${n} `);
    return el('span', { class: 'eq' }, k(a), formula(formulaText), ' + ', k(b), formula('O2'), ' → ',
      c ? [k(c), formula('CO2'), ' + '] : null, k(d), formula('H2O'));
  }

  function equation(key) {
    const f = M.COMPLETE_FUELS[key];
    const { formula } = CombustionDraw;
    if (state.reveal) return el('p', { id: 'complete-eq' }, eqSpan(f.formula, M.completeCoefficients(f.formula)));
    const typed = state.typed[key] || ['', '', '', ''];
    const box = i => el('input', { type: 'text', inputmode: 'numeric', class: 'coef', id: `complete-${key}-${i}`, 'aria-label': `Coefficient ${i + 1}`,
      value: typed[i], oninput: event => { typed[i] = event.target.value; state.typed[key] = typed; save(); } });
    const out = el('span', { class: 'check', role: 'status', id: `complete-${key}-check` });
    const check = () => {
      const r = M.checkComplete(f.formula, typed.map(x => (x.trim() === '' ? NaN : Number(x))));
      out.textContent = { ok: '✓ Balanced, in the smallest whole numbers.', 'not-lowest': 'Balanced, but divide every coefficient by a common factor.',
                          unbalanced: '✗ Not balanced yet: count each element on both sides.', whole: 'Use whole numbers (0 if a product isn\'t made).' }[r];
      out.dataset.result = r;
    };
    return el('p', {}, el('span', { class: 'eq' }, box(0), formula(f.formula), ' + ', box(1), formula('O2'), ' → ', box(2), formula('CO2'), ' + ', box(3), formula('H2O')),
      el('button', { type: 'button', onclick: check }, 'Check my attempt'), out);
  }

  function run(key, test) {
    const f = M.COMPLETE_FUELS[key], e = M.fuelEnergy(key), hasC = M.completeCoefficients(f.formula)[2] > 0;
    const seen = {
      limewater: hasC ? 'The limewater turns milky (carbon dioxide).' : 'The limewater stays clear: no carbon dioxide (hydrogen contains no carbon).',
      beaker: 'Droplets of water form on the cold beaker. Cobalt chloride paper turns from blue to pink.',
      tile: 'No black mark: no soot.',
      heat: `Burning 1.00 g of ${f.name} under 500 g of water (no heat lost) raises its temperature by ${fmt(e.kJg * 1000 / (500 * 4.18), 1)} °C.`,
    }[test];
    const row = state.results[key] || { order: Object.keys(state.results).length };
    row[test] = seen;
    state.results[key] = row;
    state.last = seen;
    state.activeTest = test;
    save(); draw();
  }

  const QUESTIONS = [
    ['Why does hydrogen leave the limewater clear, when every other fuel turns it milky?',
     'Hydrogen contains no carbon, so its only product is water: 2H₂ + O₂ → 2H₂O. The other fuels all contain carbon, which ends up as carbon dioxide in complete combustion.'],
    ['Which fuel releases the most energy per mole, and which per gram? Why are the two lists in a different order?',
     'Per mole, octane releases the most (5470 kJ), because each molecule is big and has many bonds to form into CO₂ and H₂O. Per gram, hydrogen releases the most (about 142 kJ/g), because its molecules are so light. Comparing per gram is fairer when you carry or store a fuel by mass.'],
    ['Describe the pattern in ΔHc for methane, propane and butane, and explain it.',
     'Each extra CH₂ group adds roughly the same amount, about 650 kJ/mol. Each CH₂ adds one more CO₂ and one more H₂O to the products, so it adds about the same energy each time.'],
    ['Ethanol releases less energy per gram than octane. Suggest why.',
     'Ethanol already contains an oxygen atom: it is partly oxidised already, so it has less left to release. That oxygen also adds mass without adding energy, so the energy per gram is lower.'],
    ['Write the balanced equation for the complete combustion of propan-1-ol.',
     '2C₃H₇OH + 9O₂ → 6CO₂ + 8H₂O. Balance C (3), then H (8 H makes 4 H₂O), then count O, remembering the O already in the alcohol, and double to clear the half.'],
  ];

  function draw() {
    const { mdBold, reduceMotion, formula } = CombustionDraw;
    const key = state.fuel, f = M.COMPLETE_FUELS[key], e = M.fuelEnergy(key);
    const hasC = M.completeCoefficients(f.formula)[2] > 0;
    const active = document.activeElement, focusId = active && active.id, scroll = window.scrollY;
    const drawing = CombustionFX.createFlameStage({
      flame: { key: f.burner, look: f.look, shares: { incomplete: 0 }, words: f.words },
      paused: Boolean(state.paused),
      daylight: Boolean(state.daylight),
      labels: Boolean(state.labels),
      activeTest: state.activeTest || '',
      hasCarbon: hasC,
      deltaT: fmt(e.kJg * 1000 / (500 * 4.18), 1),
      label: `${f.name} burning: ${f.words}`,
    });
    const rows = Object.entries(state.results).sort((a, b) => a[1].order - b[1].order);
    root.replaceChildren(
      el('div', { class: 'topbar' }, el('button', { type: 'button', onclick: () => { location.hash = ''; } }, 'Back to start')),
      el('h1', {}, 'Complete combustion of fuels'),
      el('p', { class: 'notice' }, 'This is a simulation, not measured data. Do not report its results as results from a real practical.'),
      el('p', { class: 'lead' }, 'With plenty of oxygen, a fuel burns completely: all its carbon becomes carbon dioxide and all its hydrogen becomes water. Compare the products and the energy released.'),
      el('fieldset', { class: 'sources' }, el('legend', {}, 'Choose a fuel'),
        ORDER.map(k => el('label', { class: 'choice' }, el('input', { type: 'radio', name: 'fuel', value: k, checked: key === k,
          onchange: () => { state.fuel = k; state.last = ''; state.activeTest = ''; save(); draw(); } }), ' ', M.COMPLETE_FUELS[k].name, ' (', formula(M.COMPLETE_FUELS[k].formula), ')'))),
      el('div', { class: 'bench-row' },
        el('div', { class: 'flame-box' }, drawing,
          el('div', { class: 'stage-toolbar' },
            reduceMotion ? null : el('button', { type: 'button', id: 'pause', 'aria-pressed': String(Boolean(state.paused)),
              onclick: () => { state.paused = !state.paused; save(); draw(); } }, state.paused ? 'Play' : 'Pause'),
            el('button', { type: 'button', id: 'light-toggle', 'aria-pressed': String(Boolean(state.daylight)),
              onclick: () => { state.daylight = !state.daylight; save(); draw(); } }, state.daylight ? 'Room light: Daylight' : 'Room light: Dim'),
            el('button', { type: 'button', id: 'labels-toggle', 'aria-pressed': String(Boolean(state.labels)),
              onclick: () => { state.labels = !state.labels; save(); draw(); } }, state.labels ? 'Labels: On' : 'Labels: Off'))),
        el('div', { class: 'controls' },
          el('h2', {}, `${f.name[0].toUpperCase()}${f.name.slice(1)} (${f.family === 'Other' ? 'element' : f.family.toLowerCase().replace(/s$/, '')})`),
          el('p', { id: 'flame-words' }, f.words),
          el('div', { class: 'test-buttons' },
            [['tile', 'Hold a cold white tile in the flame'], ['beaker', 'Hold a cold, dry beaker above the flame'],
             ['limewater', 'Draw the gases through limewater'], ['heat', 'Burn 1.00 g to heat 500 g of water']]
              .map(([t, label]) => el('button', { type: 'button', id: `test-${t}`, onclick: () => run(key, t) }, label))),
          el('p', { class: 'observation', role: 'status', id: 'seen' }, state.last || 'Choose a test to see what happens.'))),
      el('section', { class: 'panel' }, el('h2', {}, 'The equation'),
        el('p', { class: 'reveal-row' }, el('button', { type: 'button', id: 'reveal', 'aria-pressed': String(Boolean(state.reveal)), onclick: () => { state.reveal = !state.reveal; save(); draw(); } },
          state.reveal ? 'Hide the answer and balance it myself' : 'Show the correct equation')),
        equation(key),
        el('table', { class: 'summary', id: 'energy-table' }, el('tbody', {},
          el('tr', {}, el('th', { scope: 'row' }, 'Enthalpy of combustion, ΔHc'), el('td', {}, `−${fmt(e.kJmol, 0)} kJ/mol`)),
          el('tr', {}, el('th', { scope: 'row' }, 'Molar mass'), el('td', {}, `${fmt(e.molarMass, 2)} g/mol`)),
          el('tr', {}, el('th', { scope: 'row' }, 'Energy released per gram'), el('td', {}, `${fmt(e.kJg, 1)} kJ/g`)),
          el('tr', {}, el('th', { scope: 'row' }, 'Oxygen needed'), el('td', {}, `${fmt(e.oxygenPerMole, 1)} mol O₂ per mole of fuel`)))),
        el('p', { class: 'aside' }, 'ΔHc values are for complete combustion to liquid water, as in school data tables.')),
      el('section', { class: 'panel' }, el('h2', {}, 'Your results'),
        el('div', { class: 'table-wrap' }, el('table', { class: 'results', id: 'results' },
          el('thead', {}, el('tr', {}, ['Fuel', 'White tile', 'Cold beaker', 'Limewater', '1.00 g heating 500 g of water'].map(h => el('th', { scope: 'col' }, h)))),
          el('tbody', {}, rows.length ? rows.map(([k, r]) => el('tr', {}, el('th', { scope: 'row' }, M.COMPLETE_FUELS[k].name),
            ['tile', 'beaker', 'limewater', 'heat'].map(t => el('td', {}, r[t] || '')))) : el('tr', {}, el('td', { colspan: 5 }, 'Choose a fuel and run a test.')))))),
      el('section', { class: 'panel' }, el('h2', {}, 'Questions'),
        el('ol', {}, QUESTIONS.map(([q, a]) => el('li', {}, el('p', {}, q), el('details', {}, el('summary', {}, 'Answer'), el('p', {}, mdBold(a))))))),
      el('div', { class: 'buttons' },
        el('button', { type: 'button', onclick: () => LabKit.download('complete-combustion.csv', LabKit.toCSV([['Virtual combustion lab: complete combustion'], ['Simulation, not measured data'], [],
          ['Fuel', 'White tile', 'Cold beaker', 'Limewater', 'Heating 500 g of water'], ...rows.map(([k, r]) => [M.COMPLETE_FUELS[k].name, r.tile || '', r.beaker || '', r.limewater || '', r.heat || ''])]), 'text/csv') },
          'Download results (CSV)'),
        el('button', { type: 'button', onclick: () => window.print() }, 'Print or save as PDF'),
        el('button', { type: 'button', id: 'clear', onclick: () => { state.results = {}; state.last = ''; state.activeTest = ''; state.typed = {}; save(); draw(); } }, 'Clear my results')));
    if (focusId) { const t = document.getElementById(focusId); if (t) t.focus({ preventScroll: true }); }
    window.scrollTo(0, scroll);
  }

  globalThis.CombustionScreens = Object.assign(globalThis.CombustionScreens || {}, {
    complete(app) { root = app; try { draw(); } catch (error) { state = fresh(); save(); draw(); } },
  });
})();
