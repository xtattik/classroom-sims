// Learn mode: the same bench as Perform, with a coach beside every decision. A wrong choice is flagged at once,
// in words, and the walkthrough only moves on when the choices are right.
(function () {
  const { el, svg, safeStore } = LabKit;
  const store = LabApp.store('learn');
  const STEPS = ['The primary standard', 'Make the standard solution', 'Rinse and fill the burette', 'Reach the end point', 'Calculate'];
  const RHYME = 'Long and thin? Rinse with what goes within. Round or fat? Water rinses that!';
  const P = () => LabPerform;

  // ---- the coach -------------------------------------------------------------------------------------------------
  const GOOD = 'Good: ', NOT = 'Not quite: ';
  const ADVICE = {
    substance: {
      na2co3: GOOD + 'anhydrous sodium carbonate is pure, stable in air once dried, and has a high molar mass, so a weighed mass gives an exact number of moles.',
      naoh: NOT + 'sodium hydroxide absorbs water and carbon dioxide from the air, so the mass you weigh is not all NaOH.',
      'na2co3-10h2o': NOT + 'the decahydrate loses water to the air, so you cannot be sure how many moles the mass gives.',
      hcl: NOT + 'HCl gas escapes, so the concentration drifts, and an acid cannot standardise an acid.',
    },
    dry: { yes: GOOD + 'drying removes the water carbonate soaks up from the air.', no: NOT + 'undried carbonate carries water, so part of the mass is not carbonate.' },
    rinseBeaker: { yes: GOOD + 'rinsing carries every bit of the solid into the flask.', no: NOT + 'some solid stays on the beaker, so the flask holds less than you weighed.' },
    's2.burette': { titrant: GOOD + 'the burette now holds only the solution you want. Long and thin? Rinse with what goes within.',
      water: NOT + 'water left on the walls dilutes the solution you pour in. Long and thin? Rinse with what goes within.',
      nothing: NOT + 'a burette is wet from washing, and that water dilutes the solution. Long and thin? Rinse with what goes within.' },
    's2.funnel': { yes: GOOD + 'a funnel left in the burette can drip while you titrate.', no: NOT + 'a funnel left in the burette drips into it, so the level rises and your final reading is too low.' },
    's2.air': { yes: GOOD + 'with the air gone, the reading matches the liquid delivered.', no: NOT + 'an air bubble leaves as you titrate, so the reading overstates the volume delivered.' },
    's2.pipette': { solution: GOOD + 'the pipette holds only the solution it will deliver. Long and thin? Rinse with what goes within.',
      water: NOT + 'water left inside dilutes the aliquot. Long and thin? Rinse with what goes within.',
      nothing: NOT + 'a pipette is wet from washing, and that water dilutes the aliquot. Long and thin? Rinse with what goes within.' },
    's2.flask': { water: GOOD + 'water in the flask does not change the moles you pipette in. Round or fat? Water rinses that!',
      nothing: GOOD + 'a dry flask works too: water in a conical flask makes no difference. Round or fat? Water rinses that!',
      solution: NOT + 'rinsing the flask with the solution leaves extra moles behind, so you would need more titrant.' },
    's2.indicator': { methylOrange: GOOD + 'the second equivalence point is near pH 4, inside methyl orange\'s range (3.1 to 4.4).',
      bromothymolBlue: NOT + 'bromothymol blue changes near pH 7, well before the equivalence point near pH 4.',
      phenolphthalein: NOT + 'phenolphthalein changes between pH 8.3 and 10, so it ends the titration at about half the acid needed.' },
  };

  function weighedOk(state) {
    return state.weighed !== null && state.weighed >= 1.0 && state.weighed <= 1.6;
  }
  const onTheMark = state => Math.abs(state.level - 250) <= 0.10;

  function titreOf(run) {
    const initial = P().readingText(run.initial), final = P().readingText(run.final);
    return initial.value !== undefined && final.value !== undefined && final.value > initial.value ? Number((final.value - initial.value).toFixed(2)) : null;
  }

  // Which titres to use: skip the rough one, then take the last two that agree within 0.10 mL.
  function titreForCalc(state) {
    const done = state.runs[2].filter(run => run.finished).map(titreOf).filter(t => t !== null);
    const accurate = done.length > 1 ? done.slice(1) : done;
    if (accurate.length === 0) return null;
    for (let i = accurate.length - 1; i > 0; i--) {
      if (Math.abs(accurate[i] - accurate[i - 1]) <= 0.10 + 1e-9) return { titre: (accurate[i] + accurate[i - 1]) / 2, concordant: true };
    }
    return { titre: accurate[accurate.length - 1], concordant: false };
  }

  function coach(state, key) {
    const picks = state.picks;
    if (key === 'mass') {
      if (state.weighed === null) return '';
      const why = ' Your plan above shows where the 1.32 g comes from. The balance shows a little more or less than you aimed for, '
        + 'because you can’t weigh out an exact mass by hand: record what it shows.';
      return weighedOk(state) ? GOOD + 'about 1.3 g of carbonate in 250 mL needs a titre near 23 mL, a sensible amount of acid.' + why
        : NOT + 'with this mass the titre would be too small or too large. About 1.3 g gives a titre near 23 mL.' + why;
    }
    if (key === 'fill') {
      const diff = state.level - 250;
      if (diff > 0.10) return NOT + `the meniscus is ${diff.toFixed(1)} mL over the mark. Start the flask again.`;
      if (diff < -0.10) return 'Keep adding water. Use the drop button near the mark. The bottom of the meniscus must sit on the line.';
      return GOOD + 'the bottom of the meniscus is on the mark. Stopper and mix.';
    }
    if (key === 'bench') return benchCoach(state);
    const table = ADVICE[key] && ADVICE[key];
    return table && picks[key] ? table[picks[key]] || '' : '';
  }

  function benchCoach(state) {
    const choices = P().buildChoices(state);
    const model = TitrationModel.step(state.code, choices, 2);
    const runs = state.runs[2];
    const current = runs[runs.length - 1];
    if (!model.colourAt) return '';
    const start = model.colourAt(0).words;
    const words = model.colourAt(state.delivered[2]).words;
    const atEnd = words !== start && words !== 'faint pink';
    const finished = runs.filter(run => run.finished).map(titreOf).filter(t => t !== null);
    if (current.finished && finished.length >= 2) {
      const [a, b] = finished.slice(-2);
      return Math.abs(a - b) <= 0.10 + 1e-9
        ? GOOD + `your last two titres (${a.toFixed(2)} and ${b.toFixed(2)} mL) agree within 0.10 mL: they are concordant. Press Continue to calculate.`
        : NOT + `your last two titres differ by ${Math.abs(a - b).toFixed(2)} mL. Do another titration until two agree within 0.10 mL.`;
    }
    if (current.finished) return 'The rough titre shows roughly where the end point is. Start another titration, adding single drops as you near it.';
    if (state.delivered[2] === 0) return 'Add titrant 1.00 mL at a time for a rough titration. When the colour starts to change, slow down. Then do accurate titrations adding drops near the end point.';
    if (atEnd) return GOOD + 'the colour has changed: that is the end point. Press Finish this titration, then type your initial and final readings.';
    return 'Keep adding titrant. Slow down to single drops as the colour starts to change.';
  }

  function allow(state, stage) {
    const p = state.picks;
    if (stage === 'standard') {
      return p.substance === 'na2co3' && p.dry === 'yes' && p.rinseBeaker === 'yes' && TitrationPlan.isCorrect(state) && weighedOk(state) && onTheMark(state);
    }
    if (stage === 'glassware') {
      return p['s2.burette'] === 'titrant' && p['s2.funnel'] === 'yes' && p['s2.air'] === 'yes' && p['s2.pipette'] === 'solution'
        && ['water', 'nothing'].includes(p['s2.flask']) && p['s2.indicator'] === 'methylOrange';
    }
    return true;
  }

  // ---- the titration curve ----------------------------------------------------------------------------------------------
  function curveView(state, hooks) {
    const choices = P().buildChoices(state);
    const std = TitrationModel.standard(state.code, choices);
    const hclC = TitrationModel.unknowns(state.code).hclC;
    const spec = { flask: { kind: 'carbonate', concentration: std.trueC, volumeMl: 25 }, burette: { kind: 'strongAcid', concentration: hclC } };
    const curve = Chem.titrationCurve(spec);
    const second = 2 * std.trueC * 25 / hclC, first = second / 2;
    const indicator = state.picks['s2.indicator'] || 'methylOrange';
    const end = Chem.endPointMl(curve, indicator, { maxMl: 80, stepMl: 0.02 });
    const xMax = Math.ceil(second * 1.4 / 5) * 5, width = 520, height = 260, left = 44, bottom = 36, top = 12;
    const x = ml => left + (ml / xMax) * (width - left - 12);
    const y = pH => top + (1 - pH / 14) * (height - top - bottom);
    let path = '';
    for (let v = 0; v <= xMax + 1e-9; v += 0.25) path += `${path ? 'L' : 'M'}${x(v).toFixed(1)} ${y(curve(v)).toFixed(1)} `;
    const band = Chem.INDICATORS[indicator];
    const line = (ml, colour, dash) => svg('line', { x1: x(ml), x2: x(ml), y1: top, y2: height - bottom, stroke: colour, 'stroke-width': 2, 'stroke-dasharray': dash });
    const picture = svg('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'pH against volume of acid added, with the equivalence points and the indicator end point marked' },
      band ? svg('rect', { x: left, y: y(band.high), width: width - left - 12, height: y(band.low) - y(band.high), fill: '#f0e442', opacity: 0.35 }) : null,
      svg('line', { x1: left, x2: left, y1: top, y2: height - bottom, stroke: '#1a1a1a' }),
      svg('line', { x1: left, x2: width - 12, y1: height - bottom, y2: height - bottom, stroke: '#1a1a1a' }),
      svg('path', { d: path, fill: 'none', stroke: '#0072b2', 'stroke-width': 3 }),
      line(first, '#999999', '4 4'), line(second, '#555555', '6 4'),
      end === null ? null : line(end, '#d55e00', null),
      ...[0, 7, 14].map(pH => svg('text', { x: left - 6, y: y(pH) + 4, 'font-size': 11, 'text-anchor': 'end', fill: '#1a1a1a' }, String(pH))),
      ...Array.from({ length: Math.floor(xMax / 10) + 1 }, (_, i) => i * 10).map(ml =>
        svg('text', { x: x(ml), y: height - bottom + 14, 'font-size': 11, 'text-anchor': 'middle', fill: '#1a1a1a' }, String(ml))),
      svg('text', { x: 6, y: top + 10, 'font-size': 12, fill: '#1a1a1a' }, 'pH'),
      svg('text', { x: width - 90, y: height - 10, 'font-size': 12, fill: '#1a1a1a' }, 'acid added (mL)'));
    const fmt = ml => `${ml.toFixed(1)} mL`;
    return el('section', { class: 'curve' },
      el('h3', {}, 'The titration curve'),
      el('p', {}, 'Sodium carbonate takes two steps with acid. The shaded band is the pH range where your indicator changes colour. The end point is where you would stop.'),
      picture,
      el('dl', { class: 'curve-key' },
        el('dt', {}, 'Second equivalence point (grey dashed line)'), el('dd', { id: 'eq-point' }, fmt(second)),
        el('dt', {}, 'End point with this indicator (orange line)'), el('dd', { id: 'end-point' }, end === null ? 'no colour change' : fmt(end))),
      P().radioGroup(state, hooks, { legend: 'Try another indicator', key: 's2.indicator', options: P().OPTIONS.indicator }));
  }

  // ---- the calculation ----------------------------------------------------------------------------------------------------
  function calcStage(state, hooks) {
    const choices = P().buildChoices(state);
    const std = TitrationModel.standard(state.code, choices);
    const used = titreForCalc(state);
    const nStandard = std.assumedC * 0.025;
    const nHcl = 2 * nStandard;
    const result = used ? nHcl / (used.titre / 1000) : null;
    const truth = TitrationModel.unknowns(state.code).hclC;
    const answer = el('input', { id: 'answer-hcl', type: 'text', inputmode: 'decimal', autocomplete: 'off', value: state.answers.hcl,
      oninput: event => { state.answers.hcl = event.target.value; hooks.save(); hooks.refreshAll(); } });
    const note = el('p', { class: 'coach', role: 'status', 'data-for': 'answer' }, '');
    hooks.refresh(() => {
      const parsed = Calc.parseNumber(state.answers.hcl);
      if (result === null || parsed.empty) { note.textContent = ''; return; }
      if (parsed.invalid) { note.textContent = 'Enter a number such as 0.1068'; return; }
      if (Math.abs(parsed.value - result) / result <= 0.01) {
        const gap = ((result - truth) / truth) * 100;
        note.textContent = `Good: your answer matches what your readings give (${result.toPrecision(4)} mol/L). The unknown acid was really ${truth} mol/L, so your result was ${Math.abs(gap).toFixed(1)}% ${gap >= 0 ? 'high' : 'low'}. In Perform mode you can find out what caused a difference like that.`;
      } else {
        note.textContent = `Check your working: the steps above give ${result.toPrecision(4)} mol/L from your readings.`;
      }
    });
    return el('section', { class: 'stage' },
      el('p', { class: 'lead' }, 'Turn your titre into a concentration, in the same four steps as the worked example on the site.'),
      used === null ? el('p', {}, 'Finish a titration first.') : el('ol', { class: 'steps-list' },
        el('li', {}, 'Use the equation you balanced in your plan: 1 Na₂CO₃ reacts with 2 HCl.'),
        el('li', {}, `Moles of standard in the 25.00 mL aliquot: n = C × V = ${std.assumedC.toPrecision(4)} × 0.02500 = ${nStandard.toPrecision(4)} mol`),
        el('li', {}, `Mole ratio: n(HCl) = 2 × ${nStandard.toPrecision(4)} = ${nHcl.toPrecision(4)} mol`),
        el('li', {}, `Concentration of the HCl: C = n ÷ V, using the titre ${used.titre.toFixed(2)} mL${used.concordant ? ' (the average of two concordant titres)' : ''}: `,
          el('strong', { id: 'calc-result' }, `Your readings give ${result.toPrecision(4)} mol/L`))),
      el('div', { class: 'field' }, el('label', { for: 'answer-hcl' }, 'Concentration of the hydrochloric acid (mol/L)'), answer, note),
      el('div', { class: 'nav' }, el('button', { type: 'button', onclick: () => { state.stage = 2; hooks.save(); hooks.redraw(); } }, 'Back')));
  }

  // ---- the screen -------------------------------------------------------------------------------------------------------------
  function stepNumber(state) {
    if (state.stage === 0) return 1;
    if (state.stage === 1) return 2;
    if (state.stage === 2) return state.glassDone[2] ? 4 : 3;
    return 5;
  }

  const INTRO = {
    1: 'A titration finds an unknown concentration by reacting it with a solution of known concentration. Everything depends on knowing one concentration exactly, so that solution is made from a primary standard: a substance pure and stable enough that its mass tells you exactly how many moles you have.',
    2: 'Each choice is checked as you make it, and you can only continue when they are all right. Plan the mass before you weigh: balance the equation, find the mole ratio, then work down to the mass.',
    3: 'Glassware must hold only what you want it to. Choose how to prepare each piece.',
    4: 'Do a rough titration first, then accurate ones. Near the colour change, add single drops.',
    5: '',
  };

  function learnScreen(root) {
    P().useRoot(root);
    const savedCode = store.get('code') || '';
    const saved = store.get('state');
    const state = TitrationPlan.ensure(P().usable(saved, savedCode, 0) ? saved : Object.assign(P().newState(savedCode, { acid: 'hcl', base: 'naoh' }), { stage: 0 }));
    const refreshers = [];
    const hooks = {
      save: () => store.set('state', state),
      refresh: fn => refreshers.push(fn),
      refreshAll: () => refreshers.forEach(fn => fn()),
      redraw: () => safeDraw(),
      coach, allow,
    };

    function body() {
      if (state.stage === 0) {
        return el('section', { class: 'stage' },
          el('ul', { class: 'steps-list' },
            el('li', {}, 'Pure: you can trust the mass is all the substance.'),
            el('li', {}, 'Stable: it does not absorb water or react with the air once dried.'),
            el('li', {}, 'A high molar mass: weighing errors then matter less.')),
          el('p', {}, 'Anhydrous sodium carbonate is the usual primary standard for acids. You will use it to find the concentration of a hydrochloric acid solution.'),
          el('button', { type: 'button', class: 'primary', onclick: () => { state.stage = 1; hooks.save(); draw(); } }, 'Start the walkthrough'));
      }
      if (state.stage === 1) return P().standardStage(state, hooks);
      if (state.stage === 2 && !state.glassDone[2]) {
        return [el('p', { class: 'rhyme' }, RHYME), P().glasswareStage(state, 2, hooks)];
      }
      if (state.stage === 2) return [P().benchStage(state, 2, hooks), curveView(state, hooks)];
      return calcStage(state, hooks);
    }

    function draw() {
      const active = document.activeElement;
      const focusId = active && active.dataset ? active.dataset.focusId : null;
      const scroll = window.scrollY;
      refreshers.length = 0;
      const step = stepNumber(state);
      root.replaceChildren(
        el('div', { class: 'topbar' },
          el('button', { type: 'button', onclick: () => LabApp.show('start') }, 'Back to start'),
          el('button', { type: 'button', onclick: () => { store.remove('state'); LabApp.render(); } }, 'Start again')),
        el('h1', {}, 'Learn how to titrate'),
        el('p', { class: 'notice' }, `Lab code: ${savedCode || '(none)'}. This is a simulation, not measured data.`),
        el('ol', { class: 'progress' }, STEPS.map((title, index) => el('li', { 'aria-current': step === index + 1 ? 'step' : null }, title))),
        el('h2', {}, `Step ${step}: ${STEPS[step - 1]}`),
        ...(INTRO[step] ? [el('p', { class: 'lead' }, INTRO[step])] : []),        // replaceChildren turns null into the text "null"
        ...[].concat(body()).flat());
      root.querySelectorAll('button, input, textarea, select').forEach(node => {
        node.dataset.focusId = [node.tagName, node.getAttribute('aria-label') || node.name || node.id || '', node.type === 'radio' ? node.value : node.textContent.trim()].join('|');
      });
      hooks.refreshAll();
      if (focusId) {
        const target = [...root.querySelectorAll('[data-focus-id]')].find(node => node.dataset.focusId === focusId);
        if (target) target.focus({ preventScroll: true });
      }
      window.scrollTo(0, scroll);
    }
    function safeDraw() {
      try {
        draw();
      } catch (error) {
        store.remove('state');
        for (const key of Object.keys(state)) delete state[key];
        Object.assign(state, P().newState(savedCode, { acid: 'hcl', base: 'naoh' }), { stage: 0 });
        draw();
      }
    }
    safeDraw();
  }

  LabApp.register('learn', learnScreen);
})();
