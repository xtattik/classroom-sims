// The combustion lab's metals part (#metals): heat a metal in a Bunsen flame, watch it burn (or not), and test the
// oxide it makes: its mass, and what it does in water with universal indicator.
(function () {
  const { el, svg } = LabKit;
  const M = CombustionModel;
  const store = LabKit.safeStore('combustion:metals');
  const fresh = () => ({ metal: 'magnesium', phase: 'ready', results: {}, last: '', balance: false, typed: {} });
  let state = store.get('state');
  if (!state || typeof state !== 'object' || !M.METALS[state.metal]) state = fresh();
  if (state.phase === 'burning') state.phase = 'done';
  const save = () => store.set('state', state);
  let root = null, frame = null, timer = null;
  const INDICATOR = { 7: 'green (about pH 7)', 10: 'blue (about pH 10)', 12: 'purple (about pH 12)', 13: 'purple (about pH 13)' };
  const INDICATOR_HEX = { 7: '#3c9a48', 10: '#3b6fd1', 12: '#6c3c9c', 13: '#5b2a8c' };
  // Only the surface of a piece of copper foil reacts: about a tenth of it.
  const massAfter = key => 1 + (M.oxideMass(key, 1) - 1) * (key === 'copper' ? 0.1 : 1);

  function picture(m) {
    const { reduceMotion } = CombustionDraw;
    const sparks = svg('g', {});
    const sampleColour = state.phase === 'done' ? m.productHex : '#a9b0b8';
    const burning = state.phase === 'burning';
    const glowColour = m.flameHex || '#ff5a1f';
    const root = svg('svg', { viewBox: '0 0 320 300', class: 'flame-drawing', role: 'img',
      'aria-label': burning ? `The ${m.name} is burning: ${m.burn}` : state.phase === 'done' ? `Left in the tongs: ${m.productLook}.` : `A sample of ${m.name} held in tongs above a Bunsen burner.` },
      svg('rect', { width: 320, height: 300, fill: '#eef3f8', rx: 8 }),
      svg('rect', { x: 60, y: 270, width: 90, height: 12, rx: 3, fill: '#8c96a3', stroke: '#4a525c' }),
      svg('rect', { x: 94, y: 170, width: 22, height: 102, fill: '#b8c0ca', stroke: '#4a525c' }),
      svg('path', { d: 'M93,170 C93,140 105,110 105,92 C105,110 117,140 117,170 Z', fill: '#7fb0ff', opacity: 0.6 }),
      svg('path', { d: 'M99,170 C99,155 105,140 105,132 C105,140 111,155 111,170 Z', fill: '#2b55d6', opacity: 0.85 }),
      svg('line', { x1: 112, y1: 122, x2: 290, y2: 60, stroke: '#555', 'stroke-width': 4, 'stroke-linecap': 'round' }),
      svg('line', { x1: 112, y1: 128, x2: 290, y2: 72, stroke: '#555', 'stroke-width': 4, 'stroke-linecap': 'round' }),
      burning ? svg('circle', { cx: 106, cy: 124, r: 34, fill: glowColour, opacity: 0.55 }) : null,
      burning ? svg('circle', { cx: 106, cy: 124, r: 16, fill: glowColour, opacity: 0.95 }) : null,
      svg('rect', { x: 94, y: 118, width: 22, height: 12, rx: 2, fill: burning ? (m.flameHex ? '#ffffff' : '#ff6a2a') : sampleColour, stroke: '#555' }),
      sparks);
    const paint = t => {
      if (!burning || !m.flameHex) { sparks.replaceChildren(); return; }
      sparks.replaceChildren(...Array.from({ length: 22 }, (_, i) => {
        const a = i * 2.39 + t * 3, r = 20 + ((t * 90 + i * 17) % 60);
        return svg('line', { x1: 106 + Math.cos(a) * (r - 8), y1: 124 + Math.sin(a) * (r - 8), x2: 106 + Math.cos(a) * r, y2: 124 + Math.sin(a) * r,
                             stroke: glowColour, 'stroke-width': 2, opacity: 0.9 });
      }));
    };
    if (frame) cancelAnimationFrame(frame);
    if (reduceMotion || !burning) paint(0.3);
    else { const start = performance.now(); const step = now => { if (!root.isConnected) return; paint((now - start) / 1000); frame = requestAnimationFrame(step); }; frame = requestAnimationFrame(step); }
    return root;
  }

  function equation(key) {
    const { formula } = CombustionDraw;
    const m = M.METALS[key], [a, b, c] = m.eq;
    const k = n => (n === 1 ? '' : `${n} `);
    if (!state.balance) return el('p', { id: 'metal-eq' }, el('span', { class: 'eq' }, k(a), formula(m.symbol), ' + ', k(b), formula('O2'), ' → ', k(c), formula(m.oxide)));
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
      el('button', { type: 'button', onclick: check }, 'Check'), out);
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
    record(key, 'burn', m.burn);
    save(); draw();
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (state.metal !== key) return;
      state.phase = 'done';
      record(key, 'product', `Left behind: ${m.productLook}.`);
      save();
      if (location.hash.toLowerCase() === '#metals') draw();     // the student may have left this part
    }, CombustionDraw.reduceMotion ? 50 : 2200);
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
          onchange: () => { clearTimeout(timer); state.metal = k; state.phase = 'ready'; state.last = ''; save(); draw(); } }), ' ', M.METALS[k].name))),
      el('div', { class: 'bench-row' },
        el('div', { class: 'flame-box' }, picture(m)),
        el('div', { class: 'controls' },
          el('h2', {}, `${m.name[0].toUpperCase()}${m.name.slice(1)}`, m.demo ? el('span', { class: 'badge demo' }, 'Teacher demonstration only') : null),
          el('p', {}, `The sample: ${m.sample}.`),
          el('div', { class: 'test-buttons' },
            el('button', { type: 'button', id: 'heat', disabled: state.phase === 'burning', onclick: heat }, done ? 'Heat a fresh sample' : 'Heat it in the flame'),
            el('button', { type: 'button', id: 'test-mass', disabled: !done, onclick: () => { record(key, 'mass', `1.00 g of ${m.name} before; ${massAfter(key).toFixed(2)} g after.`); save(); draw(); } }, 'Weigh before and after'),
            el('button', { type: 'button', id: 'test-water', disabled: !done, onclick: () => { record(key, 'water', `${m.water} Universal indicator: ${INDICATOR[m.pH]}.`); save(); draw(); } },
              'Add the product to water with universal indicator')),
          el('p', { class: 'observation', role: 'status', id: 'seen' }, state.last || 'Choose Heat it in the flame.'),
          done && state.last.includes('Universal indicator') ? el('p', { class: 'aside' }, el('span', { class: 'swatch', style: `background:${INDICATOR_HEX[m.pH]}` }), ' the indicator colour') : null,
          m.note ? el('p', { class: 'aside' }, m.note) : null)),
      el('section', { class: 'panel' }, el('h2', {}, 'The equation'),
        el('label', { class: 'choice' }, el('input', { type: 'checkbox', id: 'balance', checked: state.balance, onchange: ev => { state.balance = ev.target.checked; save(); draw(); } }), ' Balance it yourself'),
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
