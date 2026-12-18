// The combustion lab's incomplete-combustion part (#incomplete): choose a flame, watch it, test its products, see where
// the carbon goes, and work with the complete, partial and incomplete equations for its fuel. Also shares formulas
// and markdown helpers via CombustionDraw.
(function () {
  const { el } = LabKit;
  const M = CombustionModel;
  const SITE = 'https://senior-science-website.pages.dev/chemistry/year-12/organic-chemistry/alcohols/#combustion-complete-and-incomplete'; // site-link
  const store = LabKit.safeStore('combustion');
  const ORDER = ['bunsen', 'cooktop', 'camping', 'spirit', 'candle', 'wood'];
  const TESTS = [['tile', 'Hold a cold white tile in the flame'], ['beaker', 'Hold a cold, dry beaker above the flame'],
                 ['limewater', 'Draw the gases through limewater'], ['co', 'Read the carbon monoxide meter']];
  const SHARE_PAINT = { complete: '#0072b2', partial: '#e69f00', incomplete: '#1a1a1a' };   // DIAGRAM-STYLE palette
  const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  let state = store.get('state');
  if (!state || typeof state !== 'object' || !M.SOURCES[state.source]) state = { source: 'bunsen', air: 0, results: {}, last: '', reveal: false, typed: {}, daylight: false, labels: false, activeTest: '' };
  const save = () => store.set('state', state);
  const current = () => M.flame(state.source, state.air);
  const rowKey = f => f.adjustable ? `bunsen-${M.airWords(f.air)}` : f.key;
  const rowName = f => f.adjustable ? `Bunsen burner, air hole ${M.airWords(f.air)}` : f.name;

  // ---- formulas ------------------------------------------------------------------------------------------------
  function formula(text) {
    const span = el('span', { class: 'formula' });
    text.split(/(\d+)/).forEach((part, i) => { if (part) span.append(i % 2 ? el('sub', {}, part) : part); });
    return span;
  }

  let activeStage = null;

  // ---- panels --------------------------------------------------------------------------------------------------
  function sourcePicker() {
    return el('fieldset', { class: 'sources' }, el('legend', {}, 'Choose a flame'),
      ORDER.map(k => el('label', { class: 'choice' },
        el('input', { type: 'radio', name: 'source', value: k, checked: state.source === k,
          onchange: () => { state.source = k; state.last = ''; state.activeTest = ''; save(); draw(); } }),
        ' ', M.SOURCES[k].name)));
  }

  function airControl(f) {
    if (!f.adjustable) return null;
    const value = el('output', { id: 'air-words', for: 'air' }, M.airWords(f.air));
    return el('div', { class: 'field' }, el('label', { for: 'air' }, 'Air hole (turn the collar)'),
      el('input', { id: 'air', type: 'range', min: 0, max: 100, step: 5, value: Math.round(f.air * 100),
        oninput: event => {
          state.air = Number(event.target.value) / 100;
          state.activeTest = '';
          const nf = current();
          value.textContent = M.airWords(state.air);
          const heading = document.getElementById('flame-title');
          if (heading) heading.textContent = rowName(nf);
          const words = document.getElementById('flame-words');
          if (words) words.textContent = `${nf.words} About ${nf.tempC.toLocaleString('en-AU')} °C at its hottest.`;
          const seen = document.getElementById('seen');
          if (seen && state.last) { state.last = ''; seen.textContent = 'Choose a test to see what happens.'; }
          const barWrap = document.getElementById('carbon-panel');
          if (barWrap) barWrap.replaceWith(carbonBar(nf));
          if (activeStage) {
            activeStage.update({
              flame: nf,
              activeTest: '',
              coPpm: M.coPpm(nf),
              label: `${rowName(nf)}: ${nf.words}`,
            });
          }
        },
        onchange: () => { save(); draw(); } }), value);   // a full redraw on release keeps every part in step
  }

  function runTest(f, test) {
    const fns = { tile: M.tileTest, beaker: M.beakerTest, limewater: M.limewaterTest, co: M.coTest };
    const seen = fns[test](f);
    const k = rowKey(f);
    state.results[k] = { ...(state.results[k] || { name: rowName(f), flame: f.words }), [test]: seen, order: state.results[k] ? state.results[k].order : Object.keys(state.results).length };
    state.last = seen;
    state.activeTest = test;
    save(); draw();
  }

  function carbonBar(f) {
    const e = M.flameEnergy(f);
    const fuel = M.FUELS[f.fuel];
    return el('section', { class: 'panel', id: 'carbon-panel' }, el('h2', {}, 'Where the carbon goes'),
      el('div', { class: 'share-bar', role: 'img', 'aria-label': 'Out of every 100 carbon atoms: ' + M.KINDS.map(k => `${Math.round(f.shares[k] * 100)} to ${{ complete: 'carbon dioxide', partial: 'carbon monoxide', incomplete: 'soot' }[k]}`).join(', ') },
        M.KINDS.map(k => f.shares[k] > 0 ? el('span', { style: `width:${f.shares[k] * 100}%;background:${SHARE_PAINT[k]}` }) : null)),
      el('ul', { class: 'share-key' }, M.KINDS.map(k => el('li', { 'data-kind': k },
        el('span', { class: 'swatch', style: `background:${SHARE_PAINT[k]}` }),
        `${Math.round(f.shares[k] * 100)} of every 100 carbon atoms → `, formula(M.PRODUCT[k]),
        ` (${k} combustion)`))),
      el('p', {}, f.shares.complete < 0.99 ? 'This flame makes a blend of carbon products, not just one.' : 'This flame is very close to complete combustion.'),
      el('p', { id: 'energy' }, `Energy released: about ${Math.round(e.kJ).toLocaleString('en-AU')} kJ per mole of ${fuel.name}, which is ${Math.round(e.percent)}% of what complete combustion would release (${fuel.dHc.toLocaleString('en-AU')} kJ${fuel.approx ? ', approximately' : ''}).`),
      el('p', { class: 'aside' }, 'The share of each product in each flame is illustrative: real flames are not evenly mixed, so these are chosen to match what each flame is seen to do. The equations and the energy per route are real chemistry.'));
  }

  function equationRow(fuelKey, kind) {
    const [a, b, c, d] = M.EQUATIONS[fuelKey][kind];
    const fuel = M.FUELS[fuelKey].formula, product = M.PRODUCT[kind];
    const kJ = M.energyPerMole(fuelKey, kind);
    const perMole = el('span', { class: 'aside' }, ` Releases about ${Math.round(kJ).toLocaleString('en-AU')} kJ per mole of fuel.`);
    if (state.reveal) {
      const coef = n => n === 1 ? '' : `${n} `;
      return el('li', { class: 'equation', 'data-kind': kind }, el('strong', {}, M.KIND_WORDS[kind] + ': '),
        el('span', { class: 'eq' }, coef(a), formula(fuel), b ? [' + ', coef(b), formula('O2')] : null, ' → ', coef(c), formula(product), ' + ', coef(d), formula('H2O')),
        b === 0 ? el('span', { class: 'aside' }, ' No oxygen is needed: heating wood without air chars it into charcoal.') : null, perMole);
    }
    const id = `${fuelKey}-${kind}`;
    const typed = state.typed[id] || ['', '', '', ''];
    const box = i => el('input', { type: 'text', inputmode: 'numeric', class: 'coef', id: `${id}-${i}`, 'aria-label': `Coefficient ${i + 1} in ${M.KIND_WORDS[kind].toLowerCase()}`,
      value: typed[i], oninput: event => { typed[i] = event.target.value; state.typed[id] = typed; save(); } });
    const out = el('span', { class: 'check', role: 'status', id: `${id}-check` });
    const check = () => {
      const nums = typed.map(t => t.trim() === '' ? NaN : Number(t));
      const r = M.checkCoefficients(fuelKey, kind, nums);
      out.textContent = { ok: '✓ Balanced, in the smallest whole numbers.', 'not-lowest': 'Balanced, but divide every coefficient by a common factor.',
                          unbalanced: '✗ Not balanced yet: count each element on both sides.', whole: 'Use whole numbers (0 if a substance isn\'t needed).' }[r];
      out.dataset.result = r;
    };
    return el('li', { class: 'equation', 'data-kind': kind }, el('strong', {}, M.KIND_WORDS[kind] + ': '),
      el('span', { class: 'eq' }, box(0), formula(fuel), ' + ', box(1), formula('O2'), ' → ', box(2), formula(product), ' + ', box(3), formula('H2O')),
      el('button', { type: 'button', onclick: check }, 'Check my attempt'), out, perMole);
  }

  function equations(f) {
    const fuel = M.FUELS[f.fuel];
    return el('section', { class: 'panel' }, el('h2', {}, `The equations for ${fuel.name}`),
      el('p', { class: 'aside' }, `Fuel: ${fuel.note}.`),
      el('p', { class: 'reveal-row' }, el('button', { type: 'button', id: 'reveal', 'aria-pressed': String(Boolean(state.reveal)), onclick: () => { state.reveal = !state.reveal; save(); draw(); } },
          state.reveal ? 'Hide the answer and balance it myself' : 'Show the correct equation')),
      el('ol', { class: 'equations' }, M.KINDS.map(k => equationRow(f.fuel, k))),
      el('div', { class: 'blend-note', id: 'blend-note' }, el('h3', {}, 'A sliding scale, not three separate reactions'),
        el('p', {}, 'Each equation above shows one "pure" route on its own, so you can see its products. A real flame is a blend: apart from a clean, complete flame, it rarely makes only carbon monoxide or only soot. It usually makes two or three carbon products at once, and the exact blend depends on conditions that are hard to predict (how well the fuel and air mix, the temperature, draughts). Even the same fuel can give quite different results. For example, methane with less and less oxygen:'),
        el('ul', { class: 'blends' }, M.BLENDS.map(b => el('li', {}, el('span', { class: 'eq' },
          b.left.flatMap(([n, s], i) => [i ? ' + ' : '', `${n} `, formula(s)]), ' → ', b.right.flatMap(([n, s], i) => [i ? ' + ' : '', `${n} `, formula(s)])),
          el('br'), el('span', { class: 'aside' }, b.words))))),
      el('p', { class: 'aside' }, 'Partial combustion (making carbon monoxide) and incomplete combustion (making soot) are both called "incomplete combustion" in the syllabus. Here they are named separately so you can see each product.'));
  }

  function resultsTable() {
    const rows = Object.values(state.results).sort((a, b) => a.order - b.order);
    return el('section', { class: 'panel' }, el('h2', {}, 'Your results'),
      el('div', { class: 'table-wrap' }, el('table', { class: 'results', id: 'results' },
        el('thead', {}, el('tr', {}, ['Flame', 'White tile (soot)', 'Cold beaker (water)', 'Limewater (CO₂)', 'CO meter'].map(h => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, rows.length ? rows.map(r => el('tr', {}, el('th', { scope: 'row' }, r.name),
          ['tile', 'beaker', 'limewater', 'co'].map(t => el('td', {}, r[t] || '')))) : el('tr', {}, el('td', { colspan: 5 }, 'Choose a flame and run a test.'))))));
  }

  const QUESTIONS = [
    ['Compare the Bunsen burner with the air hole closed and open: the flame, the products, and why they differ.',
     'Closed: a tall, yellow, luminous flame that leaves soot on a cold tile and makes more carbon monoxide. Open: a roaring blue flame with no soot. With the air hole open, air mixes with the gas **before** it burns, so there is enough oxygen for complete combustion. With it closed, the gas only meets oxygen at the edge of the flame, so some carbon is left as soot or carbon monoxide.'],
    ['Why is a luminous (yellow) flame yellow?',
     'It contains tiny particles of unburnt carbon (soot). They are heated until they glow yellow, like the filament of an old light bulb. The same particles are what blacken a cold tile held in the flame.'],
    ['Why does a Bunsen burner with the air hole open heat a beaker faster, and keep it clean?',
     'Complete combustion releases the most energy per mole of fuel (for methane 890 kJ, compared with about 607 kJ making carbon monoxide and 496 kJ making soot), and the blue flame is hotter. No soot forms, so the beaker isn\'t blackened.'],
    ['A camping stove burns with a clean blue flame. Why is it still dangerous to use one inside a closed tent?',
     'In a closed space the stove uses up the oxygen, so combustion becomes partial and makes much more carbon monoxide. Carbon monoxide is colourless and odourless, and it stops the blood carrying oxygen, so people can be poisoned without noticing.'],
    ['Write the equation for the partial combustion of butane, and explain why it releases less energy than complete combustion.',
     '2C₄H₁₀ + 9O₂ → 8CO + 10H₂O. Less oxygen reacts, and the strong C=O bonds in CO₂ are not all formed: each CO could still release 283 kJ/mol if it burned on to CO₂. So the 8 carbon atoms release 8 × 283 = 2264 kJ less for every 2 mol of butane.'],
    ['Why does a wood fire make smoke and ash, when a gas flame doesn\'t?',
     'Wood is a solid mixture, not a pure fuel. Heating it releases many different gases, and not all of them burn completely in the flame, so they leave as smoke (with soot and carbon monoxide). Wood also contains minerals that don\'t burn, which are left behind as ash.'],
    ['A sooty candle flame is called "incomplete combustion". Why doesn\'t an equation making only soot describe it well? Write one balanced equation for methane making CO₂, CO and C in the ratio 2 : 1 : 1.',
     'Combustion is a **sliding scale**: a real flame makes a blend of carbon products at the same time, here mostly CO₂ with some CO and some soot, so a soot-only equation shows just one part of what happens. For methane: 8CH₄ + 13O₂ → 4CO₂ + 2CO + 2C + 16H₂O (C: 8 = 4 + 2 + 2; H: 32 = 32; O: 26 = 8 + 2 + 16).'],
  ];
  const mdBold = text => text.split(/\*\*(.+?)\*\*/).map((part, i) => i % 2 ? el('strong', {}, part) : part);

  function questions() {
    return el('section', { class: 'panel' }, el('h2', {}, 'Questions'),
      el('ol', {}, QUESTIONS.map(([q, a]) => el('li', {}, el('p', {}, q), el('details', {}, el('summary', {}, 'Answer'), el('p', {}, mdBold(a)))))));
  }

  function csvRows() {
    const rows = [['Virtual combustion lab'], ['Simulation, not measured data'], [], ['Flame', 'White tile (soot)', 'Cold beaker (water)', 'Limewater (CO2)', 'CO meter']];
    Object.values(state.results).sort((a, b) => a.order - b.order).forEach(r => rows.push([r.name, r.tile || '', r.beaker || '', r.limewater || '', r.co || '']));
    return rows;
  }

  // ---- the page ------------------------------------------------------------------------------------------------
  let root = null;
  function draw() {
    const active = document.activeElement, focusId = active && active.id, scroll = window.scrollY;
    const f = current();
    activeStage = CombustionFX.createFlameStage({
      flame: f,
      paused: Boolean(state.paused),
      daylight: Boolean(state.daylight),
      labels: Boolean(state.labels),
      activeTest: state.activeTest || '',
      hasCarbon: true,
      coPpm: M.coPpm(f),
      label: `${rowName(f)}: ${f.words}`,
    });
    root.replaceChildren(
      el('div', { class: 'topbar' }, el('button', { type: 'button', onclick: () => { location.hash = ''; } }, 'Back to start')),
      el('h1', {}, 'Incomplete combustion: comparing flames'),
      el('p', { class: 'notice' }, 'This is a simulation, not measured data. Do not report its results as results from a real practical.'),
      el('p', { class: 'lead' }, 'Compare flames, test what they make, and link what you see to the equations for complete, partial and incomplete combustion.'),
      sourcePicker(),
      el('div', { class: 'bench-row' },
        el('div', { class: 'flame-box' }, activeStage,
          el('div', { class: 'stage-toolbar' },
            reduceMotion ? null : el('button', { type: 'button', id: 'pause', 'aria-pressed': String(Boolean(state.paused)),
              onclick: () => { state.paused = !state.paused; save(); draw(); } }, state.paused ? 'Play' : 'Pause'),
            el('button', { type: 'button', id: 'light-toggle', 'aria-pressed': String(Boolean(state.daylight)),
              onclick: () => { state.daylight = !state.daylight; save(); draw(); } }, state.daylight ? 'Room light: Daylight' : 'Room light: Dim'),
            el('button', { type: 'button', id: 'labels-toggle', 'aria-pressed': String(Boolean(state.labels)),
              onclick: () => { state.labels = !state.labels; save(); draw(); } }, state.labels ? 'Labels: On' : 'Labels: Off'))),
        el('div', { class: 'controls' },
          el('h2', { id: 'flame-title' }, rowName(f)),
          airControl(f),
          el('p', { id: 'flame-words' }, f.words, ` About ${f.tempC.toLocaleString('en-AU')} °C at its hottest.`),
          el('div', { class: 'test-buttons' }, TESTS.map(([k, label]) => el('button', { type: 'button', id: `test-${k}`, onclick: () => runTest(current(), k) }, label))),
          el('p', { class: 'observation', role: 'status', id: 'seen' }, state.last || 'Choose a test to see what happens.'))),
      carbonBar(f),
      equations(f),
      resultsTable(),
      questions(),
      el('div', { class: 'buttons' },
        el('button', { type: 'button', onclick: () => LabKit.download('combustion-results.csv', LabKit.toCSV(csvRows()), 'text/csv') }, 'Download results (CSV)'),
        el('button', { type: 'button', onclick: () => window.print() }, 'Print or save as PDF'),
        el('button', { type: 'button', id: 'clear', onclick: () => { state.results = {}; state.last = ''; state.activeTest = ''; state.typed = {}; save(); draw(); } }, 'Clear my results')),
      el('p', { class: 'aside' }, el('a', { href: SITE, target: '_blank', rel: 'noopener' }, 'Back to complete and incomplete combustion on the Stage 6 Science Companion site')));
    if (focusId) { const t = document.getElementById(focusId); if (t) t.focus({ preventScroll: true }); }
    window.scrollTo(0, scroll);
  }

  globalThis.CombustionDraw = { formula, mdBold, reduceMotion };
  globalThis.CombustionScreens = Object.assign(globalThis.CombustionScreens || {}, {
    incomplete(app) {
      root = app;
      try { draw(); } catch (error) { store.remove('state'); state = { source: 'bunsen', air: 0, results: {}, last: '', reveal: false, typed: {}, daylight: false, labels: false, activeTest: '' }; draw(); }
    },
  });
})();
