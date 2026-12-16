// The combustion lab's incomplete-combustion part (#incomplete): choose a flame, watch it, test its products, see where
// the carbon goes, and work with the complete, partial and incomplete equations for its fuel. Also shares the flame
// drawing with the other parts (CombustionDraw).
(function () {
  const { el, svg } = LabKit;
  const M = CombustionModel;
  const SITE = 'https://senior-science-website.pages.dev/chemistry/year-12/organic-chemistry/alcohols/#combustion-complete-and-incomplete'; // site-link
  const store = LabKit.safeStore('combustion');
  const ORDER = ['bunsen', 'cooktop', 'camping', 'spirit', 'candle', 'wood'];
  const TESTS = [['tile', 'Hold a cold white tile in the flame'], ['beaker', 'Hold a cold, dry beaker above the flame'],
                 ['limewater', 'Draw the gases through limewater'], ['co', 'Read the carbon monoxide meter']];
  const SHARE_PAINT = { complete: '#0072b2', partial: '#e69f00', incomplete: '#1a1a1a' };   // DIAGRAM-STYLE palette
  const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  let state = store.get('state');
  if (!state || typeof state !== 'object' || !M.SOURCES[state.source]) state = { source: 'bunsen', air: 0, results: {}, last: '', balance: false, typed: {} };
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

  // ---- the flame drawing ---------------------------------------------------------------------------------------
  const W = 320, H = 360;
  const FLAME_LOOK = {
    yellow: [{ fill: '#ffcf3a', opacity: 0.95, w: 1, h: 1 }, { fill: '#ff9a1f', opacity: 0.55, w: 0.55, h: 0.6 }, { fill: '#3d6df2', opacity: 0.7, w: 0.45, h: 0.14 }],
    'blue-tipped': [{ fill: '#6fa3ff', opacity: 0.55, w: 1, h: 1 }, { fill: '#ffcf3a', opacity: 0.85, w: 0.55, h: 1, tip: true }, { fill: '#2b55d6', opacity: 0.85, w: 0.55, h: 0.45 }],
    blue: [{ fill: '#7fb0ff', opacity: 0.5, w: 1, h: 1 }, { fill: '#2b55d6', opacity: 0.9, w: 0.55, h: 0.45 }],
    'pale-blue': [{ fill: '#a9c8ff', opacity: 0.45, w: 1, h: 1 }, { fill: '#5d86e8', opacity: 0.6, w: 0.5, h: 0.4 }],
    orange: [{ fill: '#ff8a1f', opacity: 0.9, w: 1, h: 1 }, { fill: '#ffc93a', opacity: 0.85, w: 0.6, h: 0.65 }],
  };

  function tongue(cx, baseY, w, h, t, seed, tipOnly) {
    const sway = Math.sin(t * 6 + seed) * w * 0.18 + Math.sin(t * 13 + seed * 2) * w * 0.06;
    const hh = h * (1 + Math.sin(t * 9 + seed * 3) * 0.06);
    const tipX = cx + sway, tipY = baseY - hh;
    const y0 = tipOnly ? baseY - hh * 0.62 : baseY, half = tipOnly ? w * 0.22 : w / 2;
    return `M${cx - half},${y0} C${cx - half},${y0 - hh * 0.35} ${tipX - w * 0.12},${tipY + hh * 0.2} ${tipX},${tipY} `
         + `C${tipX + w * 0.12},${tipY + hh * 0.2} ${cx + half},${y0 - hh * 0.35} ${cx + half},${y0} Z`;
  }

  // Where each flame sits, and how big, for each source.
  function flameSpots(f) {
    if (f.key === 'bunsen') return f.look === 'yellow' ? [[160, 200, 34, 150]] : f.look === 'blue-tipped' ? [[160, 200, 30, 115]] : [[160, 200, 28, 95]];
    if (f.key === 'cooktop') return [-60, -36, -12, 12, 36, 60].map(dx => [160 + dx, 268 - Math.abs(dx) * 0.08, 12, 26]);
    if (f.key === 'camping') return [-40, -20, 0, 20, 40].map(dx => [160 + dx, 214, 14, 34]);
    if (f.key === 'spirit') return [[160, 232, 18, 52]];
    if (f.key === 'jet') return [[160, 214, 24, 92]];
    if (f.key === 'candle') return [[160, 186, 22, 70]];
    return [[130, 262, 46, 120], [168, 262, 52, 150], [205, 262, 44, 110]];
  }

  function apparatus(f) {
    const grey = '#8c96a3', dark = '#4a525c';
    switch (f.key) {
      case 'bunsen': {
        const open = 4 + 16 * f.air;
        return [svg('rect', { x: 110, y: 320, width: 100, height: 14, rx: 3, fill: grey, stroke: dark }),
          svg('rect', { x: 148, y: 200, width: 24, height: 122, fill: '#b8c0ca', stroke: dark }),
          svg('rect', { x: 144, y: 278, width: 32, height: 22, fill: '#9aa4b0', stroke: dark }),
          svg('rect', { x: 160 - open / 2, y: 283, width: open, height: 12, fill: '#20262d' }),
          svg('rect', { x: 210, y: 322, width: 70, height: 6, fill: '#e69f00' })];
      }
      case 'cooktop':
        return [svg('rect', { x: 30, y: 280, width: 260, height: 24, rx: 4, fill: '#2d333b' }),
          svg('ellipse', { cx: 160, cy: 270, rx: 72, ry: 14, fill: '#5a626d', stroke: '#20262d' }),
          svg('ellipse', { cx: 160, cy: 268, rx: 40, ry: 7, fill: '#3b424b' })];
      case 'camping':
        return [svg('rect', { x: 120, y: 240, width: 80, height: 92, rx: 14, fill: '#c0392b', stroke: '#6e1f17' }),
          svg('rect', { x: 150, y: 224, width: 20, height: 18, fill: grey, stroke: dark }),
          svg('ellipse', { cx: 160, cy: 216, rx: 52, ry: 9, fill: '#7a838e', stroke: dark })];
      case 'spirit':
        return [svg('path', { d: 'M120,330 L120,262 Q120,250 140,248 L180,248 Q200,250 200,262 L200,330 Z', fill: '#dfeefa', stroke: dark, opacity: 0.9 }),
          svg('rect', { x: 122, y: 280, width: 76, height: 48, fill: '#b9dcf3', opacity: 0.8 }),
          svg('rect', { x: 150, y: 236, width: 20, height: 14, fill: grey, stroke: dark }),
          svg('line', { x1: 160, y1: 236, x2: 160, y2: 228, stroke: '#333', 'stroke-width': 3 })];
      case 'jet':
        return [svg('rect', { x: 120, y: 320, width: 80, height: 14, rx: 3, fill: grey, stroke: dark }),
          svg('rect', { x: 152, y: 214, width: 16, height: 108, fill: '#b8c0ca', stroke: dark }),
          svg('rect', { x: 200, y: 322, width: 80, height: 6, fill: '#e69f00' })];
      case 'candle':
        return [svg('rect', { x: 140, y: 196, width: 40, height: 136, rx: 4, fill: '#f6efd8', stroke: '#b3a678' }),
          svg('line', { x1: 160, y1: 196, x2: 160, y2: 184, stroke: '#222', 'stroke-width': 2.5 })];
      default:
        return [svg('rect', { x: 70, y: 290, width: 180, height: 26, rx: 12, fill: '#7a4a24', stroke: '#3d2410', transform: 'rotate(-12 160 303)' }),
          svg('rect', { x: 70, y: 290, width: 180, height: 26, rx: 12, fill: '#8b5a2b', stroke: '#3d2410', transform: 'rotate(12 160 303)' }),
          svg('ellipse', { cx: 160, cy: 312, rx: 70, ry: 10, fill: '#c0392b', opacity: 0.7 })];
    }
  }

  let frame = null;
  function flameDrawing(f) {
    const look = FLAME_LOOK[f.look];
    const layers = look.map(() => svg('g', {}));
    const smoke = svg('g', {});
    const label = f.label || `${rowName(f)}: ${f.words}`;
    const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'flame-drawing', role: 'img', 'aria-label': label },
      svg('rect', { width: W, height: H, fill: '#eef3f8', rx: 8 }), smoke, apparatus(f), layers);
    const spots = flameSpots(f);
    const smoky = f.shares.incomplete >= 0.03 || f.key === 'wood';
    const puffs = smoky ? Array.from({ length: f.key === 'wood' ? 14 : 5 }, (_, i) => ({ seed: i * 1.7, spot: spots[i % spots.length] })) : [];
    function paint(t) {
      look.forEach((layer, li) => layers[li].replaceChildren(...spots.map(([cx, y, w, h], si) =>
        svg('path', { d: tongue(cx, y, w * layer.w, h * layer.h, t, si * 2.1 + li, layer.tip), fill: layer.fill, opacity: layer.opacity }))));
      smoke.replaceChildren(...puffs.map(p => {
        const life = ((t * 0.35 + p.seed * 0.13) % 1);
        const [cx, y, , h] = p.spot;
        return svg('circle', { cx: cx + Math.sin(t * 2 + p.seed) * 10 + life * 14, cy: y - h - life * (y - h - 10), r: 3 + life * (f.key === 'wood' ? 16 : 6),
                               fill: f.key === 'wood' ? '#8a8f96' : '#3a3a3a', opacity: (1 - life) * (f.key === 'wood' ? 0.45 : 0.35) });
      }));
    }
    if (frame) cancelAnimationFrame(frame);
    if (reduceMotion || (f.paused !== undefined ? f.paused : state.paused)) paint(0.4);
    else {
      const start = performance.now();
      const step = now => { if (!root.isConnected) return; paint((now - start) / 1000); frame = requestAnimationFrame(step); };
      paint(0); frame = requestAnimationFrame(step);
    }
    return root;
  }

  // ---- panels --------------------------------------------------------------------------------------------------
  function sourcePicker() {
    return el('fieldset', { class: 'sources' }, el('legend', {}, 'Choose a flame'),
      ORDER.map(k => el('label', { class: 'choice' },
        el('input', { type: 'radio', name: 'source', value: k, checked: state.source === k, onchange: () => { state.source = k; state.last = ''; save(); draw(); } }),
        ' ', M.SOURCES[k].name)));
  }

  function airControl(f) {
    if (!f.adjustable) return null;
    const value = el('output', { id: 'air-words', for: 'air' }, M.airWords(f.air));
    return el('div', { class: 'field' }, el('label', { for: 'air' }, 'Air hole (turn the collar)'),
      el('input', { id: 'air', type: 'range', min: 0, max: 100, step: 5, value: Math.round(f.air * 100),
        oninput: event => { state.air = Number(event.target.value) / 100; value.textContent = M.airWords(state.air); },
        onchange: () => { state.last = ''; save(); draw(); } }), value);
  }

  function runTest(f, test) {
    const fns = { tile: M.tileTest, beaker: M.beakerTest, limewater: M.limewaterTest, co: M.coTest };
    const seen = fns[test](f);
    const k = rowKey(f);
    state.results[k] = { ...(state.results[k] || { name: rowName(f), flame: f.words }), [test]: seen, order: state.results[k] ? state.results[k].order : Object.keys(state.results).length };
    state.last = seen;
    save(); draw();
  }

  function carbonBar(f) {
    const e = M.flameEnergy(f);
    const fuel = M.FUELS[f.fuel];
    return el('section', { class: 'panel' }, el('h2', {}, 'Where the carbon goes'),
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
    if (!state.balance) {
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
      el('button', { type: 'button', onclick: check }, 'Check'), out);
  }

  function equations(f) {
    const fuel = M.FUELS[f.fuel];
    return el('section', { class: 'panel' }, el('h2', {}, `The equations for ${fuel.name}`),
      el('p', { class: 'aside' }, `Fuel: ${fuel.note}.`),
      el('label', { class: 'choice' }, el('input', { type: 'checkbox', id: 'balance', checked: state.balance, onchange: event => { state.balance = event.target.checked; save(); draw(); } }),
        ' Balance them yourself'),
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
    root.replaceChildren(
      el('div', { class: 'topbar' }, el('button', { type: 'button', onclick: () => { location.hash = ''; } }, 'Back to start')),
      el('h1', {}, 'Incomplete combustion: comparing flames'),
      el('p', { class: 'notice' }, 'This is a simulation, not measured data. Do not report its results as results from a real practical.'),
      el('p', { class: 'lead' }, 'Compare flames, test what they make, and link what you see to the equations for complete, partial and incomplete combustion.'),
      sourcePicker(),
      el('div', { class: 'bench-row' },
        el('div', { class: 'flame-box' }, flameDrawing(f),
          reduceMotion ? null : el('button', { type: 'button', id: 'pause', onclick: () => { state.paused = !state.paused; save(); draw(); } }, state.paused ? 'Play the animation' : 'Pause the animation')),
        el('div', { class: 'controls' },
          el('h2', {}, rowName(f)),
          airControl(f),
          el('p', { id: 'flame-words' }, f.words, ` About ${f.tempC.toLocaleString('en-AU')} °C at its hottest.`),
          el('div', { class: 'test-buttons' }, TESTS.map(([k, label]) => el('button', { type: 'button', id: `test-${k}`, onclick: () => runTest(f, k) }, label))),
          el('p', { class: 'observation', role: 'status', id: 'seen' }, state.last || 'Choose a test to see what happens.'))),
      carbonBar(f),
      equations(f),
      resultsTable(),
      questions(),
      el('div', { class: 'buttons' },
        el('button', { type: 'button', onclick: () => LabKit.download('combustion-results.csv', LabKit.toCSV(csvRows()), 'text/csv') }, 'Download results (CSV)'),
        el('button', { type: 'button', onclick: () => window.print() }, 'Print or save as PDF'),
        el('button', { type: 'button', id: 'clear', onclick: () => { state.results = {}; state.last = ''; state.typed = {}; save(); draw(); } }, 'Clear my results')),
      el('p', { class: 'aside' }, el('a', { href: SITE, target: '_blank', rel: 'noopener' }, 'Back to complete and incomplete combustion on the Stage 6 Science Companion site')));
    if (focusId) { const t = document.getElementById(focusId); if (t) t.focus({ preventScroll: true }); }
    window.scrollTo(0, scroll);
  }

  globalThis.CombustionDraw = { formula, flameDrawing, mdBold, reduceMotion };
  globalThis.CombustionScreens = Object.assign(globalThis.CombustionScreens || {}, {
    incomplete(app) {
      root = app;
      try { draw(); } catch (error) { store.remove('state'); state = { source: 'bunsen', air: 0, results: {}, last: '', balance: false, typed: {} }; draw(); }
    },
  });
})();
