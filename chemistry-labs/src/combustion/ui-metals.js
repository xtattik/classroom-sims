// The combustion lab's metals part (#metals): heat a metal in a Bunsen flame, watch it burn (or not), and test the
// oxide it makes: its mass, and what it does in water with universal indicator.
(function () {
  const { el } = LabKit;
  const M = CombustionModel;
  const store = LabKit.safeStore('combustion:metals');
  const fresh = () => ({ metal: 'magnesium', phase: 'ready', results: {}, last: '', reveal: false, typed: {}, labels: false, activeTest: '' });
  let state = store.get('state');
  if (!state || typeof state !== 'object' || !M.METALS[state.metal]) state = fresh();
  if (state.phase === 'burning') state.phase = 'done';
  const save = () => store.set('state', state);
  let root = null, timer = null;
  const INDICATOR = { 7: 'green (about pH 7)', 10: 'blue (about pH 10)', 12: 'purple (about pH 12)', 13: 'purple (about pH 13)' };
  const INDICATOR_HEX = { 7: '#3c9a48', 10: '#3b6fd1', 12: '#6c3c9c', 13: '#5b2a8c' };
  // Only the surface of a piece of copper foil reacts: about a tenth of it.
  const massAfter = key => 1 + (M.oxideMass(key, 1) - 1) * (key === 'copper' ? 0.1 : 1);

  function picture(m, key) {
    const label = state.phase === 'burning' ? `The ${m.name} is burning: ${m.burn}`
      : state.phase === 'done' ? `Left in the tongs: ${m.productLook}.`
      : `A sample of ${m.name} held in tongs above a Bunsen burner.`;
    return CombustionFX.createMetalStage({ metal: m, metalKey: key, phase: state.phase, labels: Boolean(state.labels), daylight: Boolean(state.daylight), label });
  }

  function equation(key) {
    const { formula } = CombustionDraw;
    const m = M.METALS[key], [a, b, c] = m.eq;
    const k = n => (n === 1 ? '' : `${n} `);
    if (state.reveal) return el('p', { id: 'metal-eq' }, el('span', { class: 'eq' }, k(a), formula(m.symbol), ' + ', k(b), formula('O2'), ' → ', k(c), formula(m.oxide)));
    const typed = state.typed[key] || ['', '', ''];
    const box = i => el('input', { type: 'text', inputmode: 'numeric', class: 'coef', id: `metal-${key}-${i}`, 'aria-label': `Coefficient ${i + 1}`,
      value: typed[i], oninput: event => { typed[i] = event.target.value; state.typed[key] = typed; save(); } });
    const out = el('span', { class: 'check', role: 'status', id: `metal-${key}-check` });
    const check = () => {
      const r = M.checkMetal(key, typed.map(x => (x.trim() === '' ? NaN : Number(x))));
      out.textContent = { ok: '✓ Balanced, in the smallest whole numbers.', 'not-lowest': 'Balanced, but divide every coefficient by a common factor.',
                          unbalanced: '✗ Not balanced yet: count each element on both sides.', whole: 'Use whole numbers of 1 or more.' }[r];
      out.dataset.result = r;
    };
    return el('p', {}, el('span', { class: 'eq' }, box(0), formula(m.symbol), ' + ', box(1), formula('O2'), ' → ', box(2), formula(m.oxide)),
      el('button', { type: 'button', onclick: check }, 'Check my attempt'), out);
  }

  function record(key, field, text) {
    const row = state.results[key] || { order: Object.keys(state.results).length };
    row[field] = text;
    state.results[key] = row;
    state.last = text;
  }

  function heat() {
    const key = state.metal, m = M.METALS[key];
    state.phase = 'burning';
    state.activeTest = '';
    record(key, 'burn', m.burn);
    save(); draw();
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (state.metal !== key) return;
      state.phase = 'done';
      record(key, 'product', `Left behind: ${m.productLook}.`);
      save();
      if (location.hash.toLowerCase() === '#metals') draw();     // the student may have left this part
    }, CombustionDraw.reduceMotion ? 50 : 2400);
  }

  const QUESTIONS = [
    ['Write the equation for magnesium burning, and explain why the product weighs more than the magnesium did.',
     '2Mg + O₂ → 2MgO. The magnesium combines with oxygen from the air. That oxygen wasn\'t weighed at the start, but it is part of the product, so the mass goes up (1.00 g of magnesium makes 1.66 g of magnesium oxide). Mass is still conserved: the air lost the same mass of oxygen.'],
    ['Put sodium, magnesium, iron and copper in order of how vigorously they burn. How does this match the activity series?',
     'Sodium > magnesium > iron > copper (copper doesn\'t burn at all; it only forms a black oxide on its surface). This is the same order as the activity series: the more reactive the metal, the more readily it gives up electrons to oxygen.'],
    ['Aluminium is high in the activity series, but a sheet of foil doesn\'t burn in a Bunsen flame. Aluminium powder does. Explain both.',
     'Aluminium foil is covered by a thin, tough layer of aluminium oxide, which stops oxygen reaching the metal. Powder has an enormous surface area, and each tiny grain heats up quickly, so it burns in a shower of sparks.'],
    ['The oxides of sodium, calcium and magnesium turn universal indicator blue or purple, but the others leave it green. Explain.',
     'Metal oxides are **basic**. Sodium and calcium oxides react with water to form soluble hydroxides (NaOH, Ca(OH)₂), so the solution is strongly basic; magnesium hydroxide is only slightly soluble, so it is weakly basic. The other oxides don\'t dissolve, so they can\'t change the pH of the water.'],
    ['Burning steel wool and rusting both make iron oxides. How are they different?',
     'Burning is fast, needs a flame, and makes mostly black Fe₃O₄ (3Fe + 2O₂ → Fe₃O₄). Rusting is slow, needs water as well as oxygen, and makes orange-brown hydrated iron(III) oxide, Fe₂O₃. Both are oxidation of iron, and both increase the mass.'],
  ];

  function visualReadout(key, m, done) {
    if (!done) return null;
    if (state.activeTest === 'mass') {
      return el('div', { class: 'visual-readout', 'aria-hidden': 'true' },
        el('span', { class: 'balance' }, `Before: 1.00 g`),
        el('span', {}, '→'),
        el('span', { class: 'balance' }, `After: ${massAfter(key).toFixed(2)} g`));
    }
    if (state.activeTest === 'water') {
      const { svg } = LabKit;
      const beaker = svg('svg', { viewBox: '0 0 36 42', width: 28, height: 32 },
        svg('path', { d: 'M6 4 L30 4 L30 34 Q30 38 26 38 L10 38 Q6 38 6 34 Z', fill: '#e8f1f8', stroke: '#4a5565', 'stroke-width': 2 }),
        svg('path', { d: 'M7.5 16 L28.5 16 L28.5 34 Q28.5 36.5 26 36.5 L10 36.5 Q7.5 36.5 7.5 34 Z', fill: INDICATOR_HEX[m.pH] }));
      return el('div', { class: 'visual-readout', 'aria-hidden': 'true' },
        el('span', { class: 'ph-beaker' }, beaker, `Universal indicator: ${INDICATOR[m.pH]}`));
    }
    return null;
  }

  function draw() {
    const { mdBold, formula } = CombustionDraw;
    const key = state.metal, m = M.METALS[key];
    const active = document.activeElement, focusId = active && active.id, scroll = window.scrollY;
    const done = state.phase === 'done';
    const rows = Object.entries(state.results).sort((a, b) => a[1].order - b[1].order);
    root.replaceChildren(
      el('div', { class: 'topbar' }, el('button', { type: 'button', onclick: () => { location.hash = ''; } }, 'Back to start')),
      el('h1', {}, 'Combustion of metals'),
      el('p', { class: 'notice' }, 'This is a simulation, not measured data. Do not report its results as results from a real practical.'),
      el('p', { class: 'lead' }, 'Metals burn in oxygen to form metal oxides. Heat each one in a Bunsen flame, watch what happens, and test the oxide it makes. The metals are listed in activity series order, most reactive first.'),
      el('fieldset', { class: 'sources' }, el('legend', {}, 'Choose a metal'),
        M.METAL_ORDER.map(k => el('label', { class: 'choice' }, el('input', { type: 'radio', name: 'metal', value: k, checked: key === k,
          onchange: () => { clearTimeout(timer); state.metal = k; state.phase = 'ready'; state.last = ''; state.activeTest = ''; save(); draw(); } }), ' ', M.METALS[k].name))),
      el('div', { class: 'bench-row' },
        el('div', { class: 'flame-box' }, picture(m, key),
          el('div', { class: 'stage-toolbar' },
            el('button', { type: 'button', id: 'light-toggle', 'aria-pressed': String(Boolean(state.daylight)),
              onclick: () => { state.daylight = !state.daylight; save(); draw(); } }, state.daylight ? 'Room light: Daylight' : 'Room light: Dim'),
            el('button', { type: 'button', id: 'labels-toggle', 'aria-pressed': String(Boolean(state.labels)),
              onclick: () => { state.labels = !state.labels; save(); draw(); } }, state.labels ? 'Labels: On' : 'Labels: Off'))),
        el('div', { class: 'controls' },
          el('h2', {}, `${m.name[0].toUpperCase()}${m.name.slice(1)}`, m.demo ? el('span', { class: 'badge demo' }, 'Teacher demonstration only') : null),
          el('p', {}, `The sample: ${m.sample}.`),
          el('div', { class: 'test-buttons' },
            el('button', { type: 'button', id: 'heat', disabled: state.phase === 'burning', onclick: heat }, done ? 'Heat a fresh sample' : 'Heat it in the flame'),
            el('button', { type: 'button', id: 'test-mass', disabled: !done, onclick: () => { state.activeTest = 'mass'; record(key, 'mass', `1.00 g of ${m.name} before; ${massAfter(key).toFixed(2)} g after.`); save(); draw(); } }, 'Weigh before and after'),
            el('button', { type: 'button', id: 'test-water', disabled: !done, onclick: () => { state.activeTest = 'water'; record(key, 'water', `${m.water} Universal indicator: ${INDICATOR[m.pH]}.`); save(); draw(); } },
              'Add the product to water with universal indicator')),
          el('p', { class: 'observation', role: 'status', id: 'seen' }, state.last || 'Choose Heat it in the flame.'),
          visualReadout(key, m, done),
          m.note ? el('p', { class: 'aside' }, m.note) : null)),
      el('section', { class: 'panel' }, el('h2', {}, 'The equation'),
        el('p', { class: 'reveal-row' }, el('button', { type: 'button', id: 'reveal', 'aria-pressed': String(Boolean(state.reveal)), onclick: () => { state.reveal = !state.reveal; save(); draw(); } },
          state.reveal ? 'Hide the answer and balance it myself' : 'Show the correct equation')),
        equation(key),
        el('p', { class: 'aside' }, 'The product is ', m.oxideName, ' (', formula(m.oxide), '). The metal is oxidised: it loses electrons to oxygen.')),
      el('section', { class: 'panel' }, el('h2', {}, 'Your results'),
        el('div', { class: 'table-wrap' }, el('table', { class: 'results', id: 'results' },
          el('thead', {}, el('tr', {}, ['Metal', 'In the flame', 'Product', 'Mass', 'In water with indicator'].map(h => el('th', { scope: 'col' }, h)))),
          el('tbody', {}, rows.length ? rows.map(([k, r]) => el('tr', {}, el('th', { scope: 'row' }, M.METALS[k].name),
            ['burn', 'product', 'mass', 'water'].map(t => el('td', {}, r[t] || '')))) : el('tr', {}, el('td', { colspan: 5 }, 'Choose a metal and heat it.')))))),
      el('section', { class: 'panel' }, el('h2', {}, 'Questions'),
        el('ol', {}, QUESTIONS.map(([q, a]) => el('li', {}, el('p', {}, q), el('details', {}, el('summary', {}, 'Answer'), el('p', {}, mdBold(a))))))),
      el('div', { class: 'buttons' },
        el('button', { type: 'button', onclick: () => LabKit.download('metal-combustion.csv', LabKit.toCSV([['Virtual combustion lab: metals'], ['Simulation, not measured data'], [],
          ['Metal', 'In the flame', 'Product', 'Mass', 'In water with indicator'], ...rows.map(([k, r]) => [M.METALS[k].name, r.burn || '', r.product || '', r.mass || '', r.water || ''])]), 'text/csv') },
          'Download results (CSV)'),
        el('button', { type: 'button', onclick: () => window.print() }, 'Print or save as PDF'),
        el('button', { type: 'button', id: 'clear', onclick: () => { state = fresh(); save(); draw(); } }, 'Clear my results')));
    if (focusId) { const t = document.getElementById(focusId); if (t) t.focus({ preventScroll: true }); }
    window.scrollTo(0, scroll);
  }

  globalThis.CombustionScreens = Object.assign(globalThis.CombustionScreens || {}, {
    metals(app) { root = app; try { draw(); } catch (error) { state = fresh(); save(); draw(); } },
  });
})();
