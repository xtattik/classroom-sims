// The titration curves explorer: one screen. Pick a titration and an indicator, add base, and watch the pH graph and
// the flask. A demonstration, not a skill practice: the concentrations are fixed, and the feedback explains why going
// slowly near the end point, and choosing the right indicator, matter.
(function () {
  const { el, svg } = LabKit;
  const SITE_PAGE = 'https://senior-science-website.pages.dev/chemistry/year-12/acid-base-reactions/quantitative-analysis/#titration-curves'; // site-link

  const ACID_ML = 25.00, CONC = 0.100, EQUIV_ML = 25.00, MAX_ML = 50.00;

  const PAIRS = {
    strongStrong: { label: 'Strong acid + strong base', names: 'hydrochloric acid + sodium hydroxide', acid: 'hydrochloric acid', base: 'sodium hydroxide', acidStrength: 'strong', baseStrength: 'strong' },
    weakStrong: { label: 'Weak acid + strong base', names: 'ethanoic acid + sodium hydroxide', acid: 'ethanoic acid', base: 'sodium hydroxide', acidStrength: 'weak', baseStrength: 'strong' },
    strongWeak: { label: 'Strong acid + weak base', names: 'hydrochloric acid + ammonia', acid: 'hydrochloric acid', base: 'ammonia', acidStrength: 'strong', baseStrength: 'weak' },
    weakWeak: { label: 'Weak acid + weak base', names: 'ethanoic acid + ammonia', acid: 'ethanoic acid', base: 'ammonia', acidStrength: 'weak', baseStrength: 'weak' },
  };
  const INDICATOR_NAMES = ['methylOrange', 'bromothymolBlue', 'phenolphthalein'];

  const fmt = v => v.toFixed(2);
  const ph1 = v => v.toFixed(1);
  const HALO = { 'paint-order': 'stroke', stroke: '#ffffff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
  const ORANGE = '#e69f00', BLUE = '#0072b2', INK = '#1a1a1a', GRID = '#e5e5e5';

  const state = { pair: 'strongStrong', indicator: 'phenolphthalein', added: 0, points: [[0, null]], changeAt: null, lastStep: null,
                  showCurve: false, showEquivalence: false };

  // Curves and colour-change volumes are worked out once per titration and indicator.
  const cache = {};
  function curveFor(pair) {
    if (!cache[pair]) {
      const p = PAIRS[pair];
      cache[pair] = Chem.acidBaseCurve({
        acid: { strength: p.acidStrength, ka: Chem.KA.ethanoicAcid, concentration: CONC, volumeMl: ACID_ML },
        base: { strength: p.baseStrength, kaConjugate: Chem.KA.ammonium, concentration: CONC } });
    }
    return cache[pair];
  }
  function changeFor(pair, indicator) {
    const key = pair + ':' + indicator;
    if (!cache[key]) cache[key] = Chem.colourChangeMl(curveFor(pair), indicator, { maxMl: MAX_ML });
    return cache[key];
  }

  function reset() {
    const curve = curveFor(state.pair);
    state.added = 0;
    state.points = [[0, curve(0)]];
    state.changeAt = null;
    state.lastStep = null;
    state.lastStepAtChange = null;
  }

  function add(ml) {
    const curve = curveFor(state.pair);
    const step = Math.min(ml, MAX_ML - state.added);
    if (step <= 0) return;
    const before = Chem.indicatorColour(state.indicator, curve(state.added)).words;
    state.added = Math.round((state.added + step) * 100) / 100;
    const pH = curve(state.added);
    state.points.push([state.added, pH]);
    state.lastStep = step;
    if (state.changeAt === null && Chem.indicatorColour(state.indicator, pH).words !== before) {
      state.changeAt = state.added;
      state.lastStepAtChange = step;
    }
  }

  // ---- the graph ----
  function graph() {
    const curve = curveFor(state.pair), ind = Chem.INDICATORS[state.indicator];
    const W = 560, H = 340, L = 46, R = 14, T = 14, B = 42;
    const x = v => L + (v / MAX_ML) * (W - L - R);
    const y = p => T + (1 - p / 14) * (H - T - B);
    const parts = [];
    for (let p = 0; p <= 14; p += 2) {
      parts.push(svg('line', { x1: L, x2: W - R, y1: y(p), y2: y(p), stroke: GRID, 'stroke-width': 1 }),
        svg('text', { x: L - 6, y: y(p) + 4, 'text-anchor': 'end', 'font-size': 12, fill: INK }, String(p)));
    }
    for (let v = 0; v <= MAX_ML; v += 5) {
      parts.push(svg('line', { x1: x(v), x2: x(v), y1: T, y2: H - B, stroke: GRID, 'stroke-width': 1 }),
        svg('text', { x: x(v), y: H - B + 16, 'text-anchor': 'middle', 'font-size': 12, fill: INK }, String(v)));
    }
    // the indicator's colour-change range, shaded in its middle colour
    const mid = Chem.indicatorColour(state.indicator, (ind.low + ind.high) / 2).css;
    parts.push(svg('rect', { x: L, y: y(ind.high), width: W - L - R, height: y(ind.low) - y(ind.high), fill: mid, opacity: 0.35 }),
      svg('text', { x: W - R - 6, y: y(ind.high) - 4, 'text-anchor': 'end', 'font-size': 12, fill: INK, ...HALO },
        `${ind.label} changes colour here (pH ${ph1(ind.low)}–${ph1(ind.high)})`));
    if (state.showCurve) {
      const pts = [];
      for (let v = 0; v <= MAX_ML + 1e-9; v += 0.1) pts.push(`${x(v).toFixed(1)},${y(curve(v)).toFixed(1)}`);
      parts.push(svg('polyline', { points: pts.join(' '), fill: 'none', stroke: '#888888', 'stroke-width': 2, 'stroke-dasharray': '6 4' }));
    }
    if (state.showEquivalence) {
      const eq = curve(EQUIV_ML);
      parts.push(svg('line', { x1: x(EQUIV_ML), x2: x(EQUIV_ML), y1: T, y2: H - B, stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }),
        svg('circle', { cx: x(EQUIV_ML), cy: y(eq), r: 5, fill: INK }),
        svg('text', { x: x(EQUIV_ML) + 8, y: y(eq) + 16, 'font-size': 12, 'font-weight': 'bold', fill: INK, ...HALO }, `equivalence point, pH ${eq.toFixed(2)}`));
    }
    if (state.changeAt !== null) {
      parts.push(svg('line', { x1: x(state.changeAt), x2: x(state.changeAt), y1: T, y2: H - B, stroke: ORANGE, 'stroke-width': 2.5 }),
        svg('text', { x: x(state.changeAt) + (state.changeAt < 10 ? 6 : -6), y: T + 14, 'text-anchor': state.changeAt < 10 ? 'start' : 'end', 'font-size': 12, 'font-weight': 'bold', fill: '#8f5e00', ...HALO }, 'colour changed'));
    }
    const pts = state.points.map(([v, p]) => `${x(v).toFixed(1)},${y(p).toFixed(1)}`);
    if (pts.length > 1) parts.push(svg('polyline', { points: pts.join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 3 }));
    for (const [v, p] of state.points) parts.push(svg('circle', { cx: x(v), cy: y(p), r: 3.5, fill: BLUE }));
    parts.push(svg('line', { x1: L, x2: L, y1: T, y2: H - B, stroke: INK, 'stroke-width': 2 }),
      svg('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, stroke: INK, 'stroke-width': 2 }),
      svg('text', { x: (L + W - R) / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': 13, fill: INK }, 'Volume of base added (mL)'),
      svg('text', { x: 14, y: (T + H - B) / 2, 'text-anchor': 'middle', 'font-size': 13, fill: INK, transform: `rotate(-90 14 ${(T + H - B) / 2})` }, 'pH'));
    const last = state.points[state.points.length - 1];
    return svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', id: 'ph-graph',
      'aria-label': `Graph of pH against volume of base added. ${state.points.length} readings so far; the latest is pH ${last[1].toFixed(2)} at ${fmt(last[0])} mL. The shaded band is where ${ind.label.toLowerCase()} changes colour, pH ${ph1(ind.low)} to ${ph1(ind.high)}.` }, parts);
  }

  // ---- what happened ----
  function feedback() {
    const curve = curveFor(state.pair), ind = Chem.INDICATORS[state.indicator];
    if (state.changeAt === null) {
      if (state.added >= MAX_ML) return [el('p', {}, 'The burette is empty. Press Start again to have another go.')];
      if (state.added === 0) return [el('p', {}, 'Add sodium hydroxide or ammonia from the burette, and watch the flask and the graph. Try big additions first, then start again and use drops near the end point.')];
      return [el('p', {}, 'Keep adding base. Watch for the first change of colour in the flask.')];
    }
    const out = [];
    const start = Chem.indicatorColour(state.indicator, curve(0)).words;
    const now = Chem.indicatorColour(state.indicator, curve(state.changeAt)).words;
    out.push(el('p', {}, `The flask changed from ${start} to ${now} when you had added ${fmt(state.changeAt)} mL. Your last addition before that was ${fmt(state.lastStepAtChange)} mL.`));
    const dropChange = curve(EQUIV_ML + 0.025) - curve(EQUIV_ML - 0.025);
    if (state.lastStepAtChange >= 0.5) {
      out.push(el('p', {}, `Adding ${fmt(state.lastStepAtChange)} mL at a time, you could have gone up to ${fmt(state.lastStepAtChange)} mL past the moment the colour changed. ` +
        `Near the equivalence point of this titration, a single drop (0.05 mL) changes the pH by about ${dropChange.toFixed(1)} units. That is why you slow down to single drops as the colour starts to change.`));
    } else if (state.lastStepAtChange <= 0.1) {
      out.push(el('p', {}, 'You were adding drops when the colour changed, so you stopped within a drop of the change: that is how a real titration is finished.'));
    }
    const eq = curve(EQUIV_ML), change = changeFor(state.pair, state.indicator);
    const first = change.first, spread = (change.full === null ? MAX_ML : change.full) - first;
    const diff = first - EQUIV_ML, gap = Math.abs(diff), way = diff < 0 ? 'early' : 'late';
    const range = `${ind.label} changes colour between pH ${ph1(ind.low)} and ${ph1(ind.high)}, and the pH at the equivalence point is ${eq.toFixed(2)}.`;
    const inRange = eq >= ind.low && eq <= ind.high;
    let verdict;
    if (gap <= 0.10 && spread <= 0.10) {
      verdict = `${range} ${ind.label} is a suitable indicator here: its colour changes within a drop or two of the equivalence point.` +
        (inRange ? '' : ` The equivalence pH isn't inside its range, but the pH jumps so steeply here (pH ${ph1(curve(EQUIV_ML - 0.05))} to ${ph1(curve(EQUIV_ML + 0.05))} in two drops) that it passes right through the range at the equivalence point.`);
    } else if (inRange) {
      verdict = `${range} Its range does contain the equivalence pH, but the pH rises so slowly here that the colour starts to change about ${gap.toFixed(1)} mL ${way}, and keeps changing over several drops.`;
    } else if (gap <= 0.30 && spread <= 0.30) {
      verdict = `${range} Its colour starts to change about ${gap.toFixed(2)} mL ${way}: close, and the steep jump hides most of the difference, but an indicator whose range contains pH ${eq.toFixed(2)} would be better.`;
    } else {
      verdict = `${range} So it is not a suitable indicator for this titration: its colour starts to change at about ${fmt(first)} mL, ${gap.toFixed(1)} mL too ${way}.`;
    }
    out.push(el('p', {}, verdict));
    if (spread > 0.5) {
      out.push(el('p', {}, `The colour also changes gradually, over about ${spread >= MAX_ML - first - 0.01 ? 'many' : spread.toFixed(1)} mL, so there's no sharp moment to stop.` +
        (state.pair === 'weakWeak' ? ' A weak acid with a weak base has no steep jump at the equivalence point, so no indicator gives a sharp end point. That is why these titrations are avoided.' : '')));
    }
    return out;
  }

  // ---- the page ----
  function start(app) {
    const live = el('div', { id: 'live' });
    const radioGroup = (legend, name, options, current, onChange) => el('fieldset', {},
      el('legend', {}, legend),
      ...options.map(([value, text, aside]) => el('label', { class: 'choice' },
        el('input', { type: 'radio', name, value, checked: value === current, onchange: () => onChange(value) }),
        el('span', {}, text, aside ? el('span', { class: 'aside', style: 'display:block' }, aside) : null))));

    const pairs = radioGroup('Titration', 'pair', Object.entries(PAIRS).map(([k, p]) => [k, p.label, p.names]), state.pair,
      v => { state.pair = v; reset(); update(); });
    const indicators = radioGroup('Indicator', 'indicator', INDICATOR_NAMES.map(n => [n, Chem.INDICATORS[n].label,
      `changes colour at pH ${ph1(Chem.INDICATORS[n].low)}–${ph1(Chem.INDICATORS[n].high)}`]), state.indicator,
      v => { state.indicator = v; reset(); update(); });

    const addButton = (ml, text) => el('button', { type: 'button', 'data-add': ml, onclick: () => { add(ml); update(); } }, text);
    const toggle = (key, text) => el('label', {},
      el('input', { type: 'checkbox', checked: state[key], onchange: e => { state[key] = e.target.checked; update(); } }), text);

    app.append(
      el('h1', { text: 'Titration curves explorer' }),
      el('p', { class: 'lead' }, 'See what the pH does as you titrate an acid with a base, for strong and weak acids and bases. Watch why you slow down near the end point, and why the indicator has to suit the titration.'),
      el('p', { class: 'notice' }, 'This is a simulation, not measured data. The pH is worked out from the chemistry, as a pH probe would show it.'),
      el('div', { class: 'explorer' },
        el('div', { class: 'choices' },
          pairs, indicators,
          el('p', { class: 'given' }, 'In the flask: 25.00 mL of 0.100 mol L⁻¹ acid, with a few drops of indicator. In the burette: 0.100 mol L⁻¹ base.'),
          ),
        live),
      el('h2', { text: 'Things to try' }),
      el('ol', { class: 'try-list' },
        el('li', {}, 'Strong acid + strong base with phenolphthalein: add 5.00 mL at a time and see where the colour changes. Start again, add 1.00 mL at a time up to 24 mL, then single drops. Where did you stop each time?'),
        el('li', {}, 'Weak acid + strong base with methyl orange. When does the colour change? Then try phenolphthalein.'),
        el('li', {}, 'Strong acid + weak base with phenolphthalein, then with methyl orange.'),
        el('li', {}, 'Weak acid + weak base with each indicator. Why are these titrations avoided?'),
        el('li', {}, 'Tick Show the equivalence point. For each titration, which indicator\'s shaded band contains the equivalence point?')),
      el('p', { class: 'aside' }, el('a', { href: SITE_PAGE, target: '_blank', rel: 'noopener' }, 'Titration curves on the Stage 6 Science Companion site')));

    // The parts that change are built once and updated in place, so keyboard focus is never lost.
    const benchArea = el('div', { class: 'apparatus-row' });
    const flaskText = el('dd', {}), addedText = el('dd', { id: 'added' });
    const phText = el('dd', { id: 'ph-reading', 'aria-live': 'polite' });
    const colourText = el('dd', { id: 'flask-colour', 'aria-live': 'polite' });
    const graphArea = el('div', { class: 'graph-area' });
    const feedbackArea = el('div', { class: 'feedback', id: 'feedback', 'aria-live': 'polite' });
    live.append(benchArea,
      el('dl', { class: 'readings' },
        el('dt', {}, 'In the flask'), flaskText, el('dt', {}, 'Base added'), addedText,
        el('dt', {}, 'pH probe'), phText, el('dt', {}, 'Flask colour'), colourText),
      el('div', { class: 'buttons add-buttons' }, addButton(5.00, 'Add 5.00 mL'), addButton(1.00, 'Add 1.00 mL'), addButton(0.10, 'Add 0.10 mL'),
        addButton(0.05, 'Add 1 drop (0.05 mL)'), el('button', { type: 'button', onclick: () => { reset(); update(); } }, 'Start again')),
      el('div', { class: 'graph' }, graphArea,
        el('div', { class: 'toggles' }, toggle('showCurve', 'Show the full curve'), toggle('showEquivalence', 'Show the equivalence point'))),
      feedbackArea);

    function update() {
      const curve = curveFor(state.pair);
      const pH = curve(state.added);
      const colour = Chem.indicatorColour(state.indicator, pH);
      const p = PAIRS[state.pair];
      app.querySelectorAll('[data-add]').forEach(b => { b.disabled = state.added >= MAX_ML; });
      benchArea.replaceChildren(Bench.buretteView(state.added, colour.css), Bench.flaskView(colour.css, true));
      flaskText.textContent = `25.00 mL of ${p.acid}`;
      addedText.textContent = `${fmt(state.added)} mL of ${p.base}`;
      if (phText.textContent !== pH.toFixed(2)) phText.textContent = pH.toFixed(2);
      if (colourText.textContent !== colour.words) colourText.textContent = colour.words;
      colourText.dataset.colour = colour.words;
      graphArea.replaceChildren(graph());
      feedbackArea.replaceChildren(...feedback());
    }

    reset();
    update();
  }

  globalThis.CurvesExplorer = { PAIRS, state, curveFor, changeFor };
  start(document.getElementById('app'));
})();
