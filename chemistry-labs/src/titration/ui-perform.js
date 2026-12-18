// Perform mode: the student makes every decision and is told nothing about them until they submit.
// Nothing on these screens depends on whether a choice was a good one. Only the student's own choices
// and observations (readings, colours) vary, and those are marked data-observed.
//
// The stage pieces take (state, hooks) rather than a Perform-only state, so Learn can reuse them:
//   state = {code, stage, picks, weighedG, weighed, level, filled, runs, delivered, ranOut, glassDone, answers, notes, submitted}
//   plus, for the advanced option (variant 'vinegar'), dilLevel and dilFilled, and a third titration (step 4).
//   hooks = {redraw(), save(), refresh(fn)} and, for Learn only, coach(state, key) -> text | null and allow(state, stage) -> boolean
(function () {
  const { el, safeStore } = LabKit;
  // Perform and the advanced option keep their own saved states and codes.
  const storeFor = variant => LabApp.store(variant === 'vinegar' ? 'advanced' : 'perform');
  const storeOf = state => storeFor(state.variant);
  const BURETTE_ML = 50;
  const MARK_ML = 250;
  // Each lab code starts the volumetric flask a little differently (235.35 to 238.50 mL, in drops), so big pours never
  // land exactly on the mark: near the end, a student has to switch to 1 mL, 0.2 mL and single drops.
  const startLevel = (code, key) => 235.35 + Math.floor(LabKit.seededRandom(`${code}|${key}`)() * 64) * 0.05;
  const MAX_RUNS = 6;
  // The unknown acid and base for this run (Perform: picked from the lab code; Learn: HCl and NaOH).
  const names = state => TitrationModel.reagentsOf(state.reagents);
  const isVinegar = state => state.variant === 'vinegar';
  const stepsOf = state => (isVinegar(state) ? [2, 3, 4] : [2, 3]);
  const lastStage = state => stepsOf(state).length + 2;
  const stageTitles = state => (isVinegar(state)
    ? ['Make the standard solution', 'Standardise the hydrochloric acid', 'Standardise the sodium hydroxide',
       'Dilute the vinegar and titrate it', 'Calculate and submit']
    : ['Make the standard solution', `Standardise the ${names(state).acid.name}`,
       `Find the concentration of the ${names(state).base.name}`, 'Calculate and submit']);

  const OPTIONS = {
    substance: [['na2co3', 'Anhydrous sodium carbonate'], ['naoh', 'Sodium hydroxide pellets'],
                ['na2co3-10h2o', 'Sodium carbonate decahydrate'], ['hcl', 'Concentrated hydrochloric acid']],
    yesNo: [['yes', 'Yes'], ['no', 'No']],
    burette: [['titrant', 'The solution it will hold'], ['water', 'Distilled water'], ['nothing', 'Nothing']],
    pipette: [['solution', 'The solution it will deliver'], ['water', 'Distilled water'], ['nothing', 'Nothing']],
    flask: [['water', 'Distilled water'], ['solution', 'The solution'], ['nothing', 'Nothing']],
    vinegarPipette: [['solution', 'Vinegar'], ['water', 'Distilled water'], ['nothing', 'Nothing']],
    volumetric: [['water', 'Distilled water'], ['vinegar', 'Vinegar'], ['nothing', 'Nothing']],
    indicator: [['methylOrange', 'Methyl orange'], ['bromothymolBlue', 'Bromothymol blue'], ['phenolphthalein', 'Phenolphthalein']],
  };

  function emptyPicks(variant) {
    const picks = { substance: null, dry: null, rinseBeaker: null };
    if (variant === 'vinegar') Object.assign(picks, { 'd.pipette': null, 'd.volumetric': null });
    for (const n of variant === 'vinegar' ? [2, 3, 4] : [2, 3]) Object.assign(picks, { [`s${n}.burette`]: null, [`s${n}.funnel`]: null, [`s${n}.air`]: null,
      [`s${n}.pipette`]: null, [`s${n}.flask`]: null, [`s${n}.indicator`]: null });
    return picks;
  }

  function newState(code, reagents, variant) {
    const state = {
      code, reagents: variant === 'vinegar' ? { acid: 'hcl', base: 'naoh' } : reagents || TitrationModel.pickReagents(code),
      stage: 1, picks: emptyPicks(variant), weighedG: '', weighed: null, weighTried: false, weighCount: 0, level: startLevel(code, 'level'), filled: false,
      runs: { 2: [], 3: [] }, delivered: { 2: 0, 3: 0 }, ranOut: { 2: false, 3: false }, glassDone: { 2: false, 3: false },
      answers: { standard: '', hcl: '', naoh: '' }, notes: '', submitted: false,
      plan: TitrationPlan.emptyPlan(), scaffold: 'steps',
    };
    if (variant === 'vinegar') {
      Object.assign(state, { variant, dilLevel: startLevel(code, 'dilLevel'), dilFilled: false });
      Object.assign(state.runs, { 4: [] }); Object.assign(state.delivered, { 4: 0 });
      Object.assign(state.ranOut, { 4: false }); Object.assign(state.glassDone, { 4: false });
      state.answers.vinegar = '';
    }
    return state;
  }

  // A saved state is used only if it has the shape these screens need; anything else starts afresh.
  function usable(saved, code, firstStage, variant) {
    const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
    if (!object(saved) || (saved.variant || null) !== (variant || null)) return false;
    const steps = stepsOf(saved);
    return LabKit.normaliseCode(saved.code) === LabKit.normaliseCode(code)
      && Number.isInteger(saved.stage) && saved.stage >= firstStage && saved.stage <= lastStage(saved)
      && object(saved.picks) && object(saved.runs) && steps.every(n => Array.isArray(saved.runs[n]) && saved.runs[n].every(object))
      && object(saved.delivered) && object(saved.ranOut) && object(saved.glassDone) && object(saved.answers)
      && typeof saved.level === 'number' && Number.isFinite(saved.level)
      && (!isVinegar(saved) || (typeof saved.dilLevel === 'number' && Number.isFinite(saved.dilLevel)));
  }

  // ---- from the screens to the model's `choices` ------------------------------------------------------------
  function readingText(text) {
    return Calc.parseNumber(text, { allowZero: true });
  }

  const fillOf = level => {
    const diff = level - MARK_ML;
    return Math.abs(diff) <= 0.10 ? 'mark' : diff > 0 ? { overMl: diff } : { underMl: -diff };
  };

  function buildChoices(state) {
    const p = state.picks;
    const fill = fillOf(state.level);
    const r = names(state);
    const choices = {
      acid: r.acidKey, base: r.baseKey,
      standard: { substance: p.substance || 'na2co3', weighedG: state.weighed, dried: p.dry === 'yes',
                  beakerRinsedIn: p.rinseBeaker === 'yes', fill },
      steps: {},
    };
    if (isVinegar(state)) {
      choices.vinegar = { pipette: { rinsedWith: p['d.pipette'] || 'solution' }, volumetric: { rinsedWith: p['d.volumetric'] || 'water' },
                          fill: fillOf(state.dilLevel) };
    }
    for (const n of stepsOf(state)) {
      const finished = state.runs[n].filter(r => r.finished);
      const last = finished[finished.length - 1];
      let stopAtMl = 0, readError = 0;
      if (last) {
        stopAtMl = last.trueDelivered;
        const model = TitrationModel.step(state.code, { ...choices, steps: { ...choices.steps, [n]: glasswareOf(state, n, 0, 0) } }, n);
        if (model.readingFor) {
          const shown = displayedReading(model.readingFor(stopAtMl));
          const initial = readingText(last.initial), final = readingText(last.final);
          if (initial.value !== undefined && final.value !== undefined) readError = (final.value - initial.value) - shown;
        }
      }
      choices.steps[n] = glasswareOf(state, n, stopAtMl, readError);
    }
    return choices;
  }

  function glasswareOf(state, n, stopAtMl, readError) {
    const p = state.picks;
    return {
      indicator: p[`s${n}.indicator`] || 'methylOrange', stopAtMl, readError,
      burette: { rinsedWith: p[`s${n}.burette`] || 'titrant', bubbleRemoved: p[`s${n}.air`] === 'yes', funnelLeftIn: p[`s${n}.funnel`] === 'no' },
      pipette: { rinsedWith: p[`s${n}.pipette`] || 'solution' },
      flask: { rinsedWith: p[`s${n}.flask`] || 'water' },
    };
  }

  const displayedReading = ml => Math.round(ml / 0.05) * 0.05;
  const fixed2 = x => (Math.round(x * 100) / 100).toFixed(2);

  // ---- small building blocks ------------------------------------------------------------------------------------
  function message(forKey, text) {
    return el('span', { class: 'note-text', 'data-for': forKey, role: 'status' }, text || '');
  }

  // Learn's coach note for a decision, shown right beside it. Perform passes no coach, so nothing is added there.
  function coachNote(state, hooks, key) {
    if (!hooks.coach) return null;
    return el('p', { class: 'coach', role: 'status', 'data-for': key }, hooks.coach(state, key) || '');
  }

  function radioGroup(state, hooks, { legend, key, options }) {
    return el('fieldset', {},
      el('legend', {}, legend),
      options.map(([value, label]) => el('label', { class: 'choice' },
        el('input', { type: 'radio', name: key, value, checked: state.picks[key] === value,
          onchange: () => { state.picks[key] = value; hooks.save(); hooks.redraw(); } }),
        ' ', label)),
      coachNote(state, hooks, key));
  }

  const allPicked = (state, keys) => keys.every(k => state.picks[k] !== null && state.picks[k] !== undefined);

  // Filling a 250.0 mL volumetric flask to the mark: levelKey and filledKey name where the state keeps it.
  function flaskFiller(state, hooks, levelKey, filledKey) {
    const add = (ml, label) => el('button', { type: 'button', disabled: state[filledKey], onclick: () => {
      state[levelKey] = Math.min(state[levelKey] + ml, MARK_ML + 10); hooks.save(); hooks.redraw(); } }, label);
    return el('div', { class: 'flask-fill' },
      TitrationFX.volumetric(state, levelKey, filledKey),
      el('div', { class: 'buttons' },
        add(5, 'Add 5 mL'), add(1, 'Add 1 mL'), add(0.2, 'Add 0.2 mL'), add(0.05, 'Add 1 drop'),
        el('button', { type: 'button', onclick: () => { state[levelKey] = startLevel(state.code, levelKey); state[filledKey] = false; hooks.save(); hooks.redraw(); } }, 'Start the flask again'),
        el('button', { type: 'button', disabled: state[filledKey], onclick: () => { state[filledKey] = true; hooks.save(); hooks.redraw(); } }, 'Stopper and mix')),
      coachNote(state, hooks, 'fill'));
  }

  // ---- stage 1: the standard solution ----------------------------------------------------------------------------
  function standardStage(state, hooks) {
    TitrationPlan.ensure(state);
    // The mass box starts with the mass the student planned, until they weigh something.
    const planned = () => String(state.plan.mass || '').trim();
    const mass = el('input', { id: 'mass', type: 'text', inputmode: 'decimal', value: state.weighedG || planned(), autocomplete: 'off' });
    let prefilled = state.weighedG ? null : planned();
    hooks.refresh(() => {
      if (!state.weighedG && prefilled !== null && mass.value === prefilled) { mass.value = planned(); prefilled = planned(); }
    });
    const massMessage = message('mass', state.weighTried && state.weighed === null
      ? 'Nothing weighed on the balance. Enter a mass above zero, such as 1.300.' : '');
    const balance = el('output', { class: 'balance', 'data-observed': 'balance' }, state.weighed === null ? '0.000 g' : `${state.weighed.toFixed(3)} g`);
    // By hand you can't weigh out an exact mass: the balance shows what actually went into the beaker.
    const weigh = () => {
      const parsed = Calc.parseNumber(mass.value);
      state.weighCount = (state.weighCount || 0) + 1;
      state.weighed = parsed.value === undefined ? null : TitrationModel.balanceReading(state.code, state.weighCount, parsed.value);
      state.weighTried = true;
      state.weighedG = mass.value;
      hooks.save();
      hooks.redraw();
    };
    const proceed = el('button', { type: 'button', class: 'primary', onclick: () => { state.stage = 2; hooks.save(); hooks.redraw(); } }, 'Continue');
    hooks.refresh(() => {
      proceed.disabled = !(allPicked(state, ['substance', 'dry', 'rinseBeaker']) && state.weighed !== null && state.filled)
        || Boolean(hooks.allow && !hooks.allow(state, 'standard'));
    });
    return el('section', { class: 'stage' },
      el('p', { class: 'lead' }, `Make 250.0 mL of a standard solution, then use it to standardise the ${names(state).acid.name}.`),
      el('p', { class: 'plan', 'data-plan': names(state).acidKey },
        `Your unknown acid is ${names(state).acid.name} (${names(state).acid.formula}), about 0.1 mol L⁻¹. `,
        'You will titrate 25.00 mL portions of your standard solution with it, and you want each titre to be between 20 and 30 mL. ',
        'Choose a substance for your standard, and work out the mass to weigh for 250.0 mL.'),
      hooks.coach ? null : TitrationPlan.scaffoldChoice(state, hooks),
      el('div', { class: 'bench picture-bench' },
        el('div', { class: 'picture-col' }, TitrationFX.standardPreview(state)),
        el('div', { class: 'stage' },
          radioGroup(state, hooks, { legend: 'Substance for the standard solution', key: 'substance', options: OPTIONS.substance }),
          radioGroup(state, hooks, { legend: 'Dry the solid first?', key: 'dry', options: OPTIONS.yesNo }),
          TitrationPlan.block(state, hooks),
          el('div', { class: 'field' }, el('label', { for: 'mass' }, 'Mass to weigh (g)'), mass,
            el('div', { class: 'row' }, el('button', { type: 'button', onclick: weigh }, 'Weigh'), balance), massMessage,
            el('p', { class: 'aside' }, 'You can’t weigh out an exact mass by hand, so the balance shows how much you actually weighed. Record the balance reading, and use it in your calculations.'),
            coachNote(state, hooks, 'mass')),
          radioGroup(state, hooks, { legend: 'Rinse the beaker into the flask?', key: 'rinseBeaker', options: OPTIONS.yesNo }))),
      flaskFiller(state, hooks, 'level', 'filled'),
      el('div', { class: 'nav' }, proceed));
  }

  // ---- stages 2 and 3: glassware, then the titration bench ------------------------------------------------------------
  const contents = (state, n) => (n === 2
    ? { burette: `unknown ${names(state).acid.name}`, flask: '25.00 mL of your standard solution' }
    : n === 3 ? { burette: `your standardised ${names(state).acid.name}`, flask: `25.00 mL of the unknown ${names(state).base.name}` }
      : { burette: `your standardised ${names(state).base.name}`, flask: '25.00 mL of your diluted vinegar' });

  // The advanced option's dilution, made before the third titration is set up.
  function dilutionPart(state, hooks) {
    return [
      el('h3', {}, 'Dilute the vinegar'),
      el('p', { class: 'plan' }, 'Vinegar is too concentrated to titrate directly: it would need a titre of over 200 mL. ',
        'Pipette 25.00 mL of the vinegar into a 250.0 mL volumetric flask and make it up to the mark with distilled water.'),
      radioGroup(state, hooks, { legend: 'Rinse the pipette for the vinegar with', key: 'd.pipette', options: OPTIONS.vinegarPipette }),
      radioGroup(state, hooks, { legend: 'Rinse the volumetric flask with', key: 'd.volumetric', options: OPTIONS.volumetric }),
      flaskFiller(state, hooks, 'dilLevel', 'dilFilled'),
      el('h3', {}, 'Set up the titration'),
    ];
  }

  function glasswareStage(state, n, hooks) {
    const keys = ['burette', 'funnel', 'air', 'pipette', 'flask', 'indicator'].map(k => `s${n}.${k}`);
    if (n === 4) keys.push('d.pipette', 'd.volumetric');
    const go = el('button', { type: 'button', class: 'primary', onclick: () => { state.glassDone[n] = true;
      if (state.runs[n].length === 0) state.runs[n].push({ initial: '', final: '', trueDelivered: null, finished: false });
      hooks.save(); hooks.redraw(); } }, 'Set up the titration');
    hooks.refresh(() => { go.disabled = !allPicked(state, keys) || (n === 4 && !state.dilFilled) || Boolean(hooks.allow && !hooks.allow(state, 'glassware')); });
    return el('section', { class: 'stage' },
      n === 4 ? dilutionPart(state, hooks) : null,
      el('p', { class: 'lead' }, `In the burette: ${contents(state, n).burette}. In the flask: ${contents(state, n).flask}.`),
      el('div', { class: 'bench picture-bench' },
        el('div', { class: 'picture-col' }, TitrationFX.glasswarePreview(state, n)),
        el('div', { class: 'stage' },
          radioGroup(state, hooks, { legend: 'Rinse the burette with', key: `s${n}.burette`, options: OPTIONS.burette }),
          radioGroup(state, hooks, { legend: 'After filling the burette, remove the funnel?', key: `s${n}.funnel`, options: OPTIONS.yesNo }),
          radioGroup(state, hooks, { legend: 'Run titrant through the nozzle to remove air?', key: `s${n}.air`, options: OPTIONS.yesNo }),
          radioGroup(state, hooks, { legend: 'Rinse the pipette with', key: `s${n}.pipette`, options: OPTIONS.pipette }),
          radioGroup(state, hooks, { legend: 'Rinse the conical flask with', key: `s${n}.flask`, options: OPTIONS.flask }),
          radioGroup(state, hooks, { legend: 'Indicator', key: `s${n}.indicator`, options: OPTIONS.indicator }))),
      el('div', { class: 'nav' }, el('button', { type: 'button', onclick: () => { state.stage = n - 1; hooks.save(); hooks.redraw(); } }, 'Back'), go));
  }

  function runLabel(index) {
    return index === 0 ? 'Rough' : `Trial ${index}`;
  }

  function benchStage(state, n, hooks) {
    const choices = buildChoices(state);
    const model = TitrationModel.step(state.code, choices, n);
    const runs = state.runs[n];
    const current = runs[runs.length - 1];
    const delivered = state.delivered[n];
    const reading = model.readingFor ? displayedReading(model.readingFor(delivered)) : 0;
    const colour = model.colourAt ? model.colourAt(delivered) : { css: '#ffffff', words: 'colourless' };

    const addButton = (ml, label) => el('button', { type: 'button', disabled: current.finished, onclick: () => {
      if (delivered + ml > BURETTE_ML + 1e-9) { state.delivered[n] = BURETTE_ML; state.ranOut[n] = true; }
      else state.delivered[n] = Number((delivered + ml).toFixed(3));
      hooks.save(); hooks.redraw(); } }, label);

    const rows = runs.map((run, index) => {
      const label = runLabel(index);
      const box = (field, text) => el('input', { type: 'text', inputmode: 'decimal', value: run[field], autocomplete: 'off',
        'aria-label': `${label} ${text} reading (mL)`, disabled: !run.finished,
        oninput: event => { run[field] = event.target.value; hooks.save(); hooks.refreshAll(); } });
      return el('tr', {},
        el('th', { scope: 'row' }, label),
        el('td', {}, box('initial', 'initial'), message(`${label} initial reading (mL)`)),
        el('td', {}, box('final', 'final'), message(`${label} final reading (mL)`)),
        el('td', {}, el('output', { 'data-observed': 'titre', 'data-titre': index }, '')));
    });

    const finish = el('button', { type: 'button', disabled: current.finished || delivered === 0, onclick: () => {
      current.finished = true; current.trueDelivered = delivered; hooks.save(); hooks.redraw(); } }, 'Finish this titration');
    const another = el('button', { type: 'button', disabled: !current.finished || runs.length >= MAX_RUNS, onclick: () => {
      runs.push({ initial: '', final: '', trueDelivered: null, finished: false });
      state.delivered[n] = 0; state.ranOut[n] = false; hooks.save(); hooks.redraw(); } }, 'Start another titration');
    const refill = el('button', { type: 'button', disabled: current.finished, onclick: () => {
      state.delivered[n] = 0; state.ranOut[n] = false; hooks.save(); hooks.redraw(); } }, 'Refill the burette');
    const proceed = el('button', { type: 'button', class: 'primary', onclick: () => { state.stage = n + 1; hooks.save(); hooks.redraw(); } }, 'Continue');

    hooks.refresh(() => {
      let ready = runs.some(r => r.finished);
      runs.forEach((run, index) => {
        const label = runLabel(index);
        const initial = readingText(run.initial), final = readingText(run.final);
        const initialMsg = app().querySelector(`[data-for="${label} initial reading (mL)"]`);
        const finalMsg = app().querySelector(`[data-for="${label} final reading (mL)"]`);
        const bad = parsed => parsed.invalid ? 'Enter a number such as 12.35' : '';
        if (initialMsg) initialMsg.textContent = run.finished ? bad(initial) : '';
        if (finalMsg) finalMsg.textContent = run.finished ? bad(final) : '';
        const output = app().querySelector(`[data-titre="${index}"]`);
        const titre = initial.value !== undefined && final.value !== undefined ? final.value - initial.value : null;
        if (output) output.textContent = titre === null ? '' : `${fixed2(titre)} mL`;
        if (run.finished && (titre === null || titre <= 0)) ready = false;
      });
      proceed.disabled = !ready;
    });

    return el('section', { class: 'stage' },
      el('p', { class: 'lead' }, `In the burette: ${contents(state, n).burette}. In the flask: ${contents(state, n).flask}.`),
      el('div', { class: 'bench' },
        el('div', { class: 'picture-col' },
          el('div', { class: 'apparatus-row' }, ...TitrationFX.bench(state, n, reading, colour, model, glasswareOf(state, n, 0, 0).burette)),
          TitrationFX.toolbar()),
        el('div', { class: 'controls' },
          el('p', {}, 'Burette reading: ', el('strong', { id: 'burette-reading', 'data-observed': 'reading' }, `${fixed2(reading)} mL`)),
          el('p', { id: 'flask-colour', 'aria-live': 'polite', 'data-observed': 'colour', 'data-colour': colour.words },
            'The solution in the flask is ', el('strong', {}, colour.words), '.'),
          state.ranOut[n] ? el('p', { role: 'status', 'data-observed': 'ran-out' }, 'Burette ran out. Refill it and start this titration again.') : null,
          el('div', { class: 'buttons' }, addButton(1.00, 'Add 1.00 mL'), addButton(0.10, 'Add 0.10 mL'), addButton(0.05, 'Add 1 drop (0.05 mL)'), refill),
          coachNote(state, hooks, 'bench'))),
      el('div', { class: 'table-wrap' },
        el('table', { class: 'results' },
          el('caption', {}, 'Your results'),
          el('thead', {}, el('tr', {}, el('th', {}, 'Titration'), el('th', {}, 'Initial reading (mL)'), el('th', {}, 'Final reading (mL)'), el('th', {}, 'Titre'))),
          el('tbody', {}, rows))),
      el('div', { class: 'buttons' }, finish, another),
      el('div', { class: 'nav' }, el('button', { type: 'button', onclick: () => { state.glassDone[n] = false; hooks.save(); hooks.redraw(); } }, 'Back'), proceed));
  }

  // What the student has to work with: their own plan, balance reading and titres, gathered in one place.
  // Every value is the student's own, so each is marked data-observed.
  function numbersSoFar(state) {
    TitrationPlan.ensure(state);
    const substance = OPTIONS.substance.find(([key]) => key === state.picks.substance);
    const row = (label, value) => el('tr', {}, el('th', { scope: 'row' }, label), el('td', { 'data-observed': 'so-far' }, value));
    const titreRows = stepsOf(state).map(n => {
      const titres = state.runs[n].filter(run => run.finished).map(run => {
        const initial = readingText(run.initial), final = readingText(run.final);
        return initial.value !== undefined && final.value !== undefined ? `${fixed2(final.value - initial.value)} mL` : '?';
      });
      return row(`Titres, step ${n}`, titres.join(', ') || 'none recorded');
    });
    return el('div', { class: 'table-wrap' }, el('table', { class: 'plan-table so-far' },
      el('caption', {}, 'Your numbers so far'),
      el('tbody', {},
        row('Standard', substance ? substance[1] : 'not chosen'),
        row('Concentration you planned (mol/L)', String(state.plan.c || '').trim() || 'not entered'),
        row('Mass on the balance (g)', state.weighed === null ? 'nothing weighed' : state.weighed.toFixed(3)),
        titreRows)));
  }

  // ---- stage 4: the answers ------------------------------------------------------------------------------------------------
  function answersStage(state, hooks) {
    const fields = [['standard', 'Concentration of your standard solution (mol/L)'],
                    ['hcl', `Concentration of the ${names(state).acid.name} (mol/L)`],
                    ['naoh', `Concentration of the ${names(state).base.name} (mol/L)`]];
    if (isVinegar(state)) fields.push(['vinegar', 'Concentration of ethanoic acid in the vinegar, before dilution (mol/L)']);
    const submit = el('button', { type: 'button', class: 'primary', onclick: () => {
      state.submitted = true; hooks.save(); hooks.redraw(); } }, 'Submit my answers');
    hooks.refresh(() => {
      let ready = true;
      for (const [key] of fields) {
        const parsed = Calc.parseNumber(state.answers[key]);
        const msg = app().querySelector(`[data-for="${key}"]`);
        if (msg) msg.textContent = parsed.invalid ? 'Enter a number such as 0.1068' : '';
        if (parsed.value === undefined) ready = false;
      }
      submit.disabled = !ready;
    });
    return el('section', { class: 'stage' },
      el('p', { class: 'lead' }, `Write your working in the box, then enter your ${fields.length === 4 ? 'four' : 'three'} concentrations. Give each as a number.`),
      numbersSoFar(state),
      fields.map(([key, label]) => el('div', { class: 'field' },
        el('label', { for: `answer-${key}` }, label),
        el('input', { id: `answer-${key}`, type: 'text', inputmode: 'decimal', value: state.answers[key], autocomplete: 'off',
          oninput: event => { state.answers[key] = event.target.value; hooks.save(); hooks.refreshAll(); } }),
        message(key))),
      el('div', { class: 'field wide' }, el('label', { for: 'working' }, 'Working'),
        el('textarea', { id: 'working', rows: 6, oninput: event => { state.notes = event.target.value; hooks.save(); } }, state.notes),
        el('p', { class: 'aside' }, 'Anything you typed in the scratch pad is here too. It is kept with your results, but not marked.')),
      el('div', { class: 'nav' }, el('button', { type: 'button', onclick: () => { state.stage = lastStage(state) - 1; hooks.save(); hooks.redraw(); } }, 'Back'), submit));
  }

  // ---- the screen -------------------------------------------------------------------------------------------------------------
  let appElement = null;
  const app = () => appElement;
  const useRoot = root => { appElement = root; };       // Learn draws these same stages into its own screen

  function stageNode(state, hooks) {
    if (state.stage === 1) return [standardStage(state, hooks), TitrationPlan.scratchPad(state, hooks)];
    if (stepsOf(state).includes(state.stage)) {
      return [state.glassDone[state.stage] ? benchStage(state, state.stage, hooks) : glasswareStage(state, state.stage, hooks),
        TitrationPlan.scratchPad(state, hooks)];
    }
    return answersStage(state, hooks);
  }

  function performScreen(root, variant) {
    appElement = root;
    const store = storeFor(variant);
    const fresh = () => newState(savedCode, undefined, variant);
    const savedCode = store.get('code') || '';
    const saved = store.get('state');
    const state = usable(saved, savedCode, 1, variant) ? saved : fresh();
    if (!state.reagents) state.reagents = TitrationModel.pickReagents(savedCode);
    TitrationPlan.ensure(state);
    const refreshers = [];
    const hooks = {
      save: () => store.set('state', state),
      refresh: fn => refreshers.push(fn),
      refreshAll: () => refreshers.forEach(fn => fn()),
      redraw: () => safeDraw(),
    };

    function draw() {
      const active = document.activeElement;
      const focusId = active && active.dataset ? active.dataset.focusId : null;
      const scroll = window.scrollY;
      refreshers.length = 0;
      root.replaceChildren(
        el('div', { class: 'topbar' },
          el('button', { type: 'button', onclick: () => LabApp.show('start') }, 'Back to start'),
          el('button', { type: 'button', onclick: () => { store.remove('state'); Object.assign(state, fresh()); hooks.save(); draw(); } }, 'Start again')),
        el('h1', {}, variant === 'vinegar' ? 'Advanced: the ethanoic acid in vinegar' : 'Perform a titration'),
        el('p', { class: 'notice' }, `Lab code: ${savedCode || '(none)'}. This is a simulation, not measured data.`),
        ...[].concat(state.submitted && LabPerform.reviewView
          ? LabPerform.reviewView(state, hooks)
          : [el('ol', { class: 'progress' }, stageTitles(state).map((title, index) =>
              el('li', { 'aria-current': state.stage === index + 1 ? 'step' : null }, title))),
             el('h2', {}, `Step ${state.stage}: ${stageTitles(state)[state.stage - 1]}`),
             stageNode(state, hooks)]).flat());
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
    // If anything in a saved state still trips the screen, forget it and start again rather than leave a blank page.
    function safeDraw() {
      try {
        draw();
      } catch (error) {
        store.remove('state');
        for (const key of Object.keys(state)) delete state[key];
        Object.assign(state, fresh());
        draw();
      }
    }
    safeDraw();
  }

  globalThis.LabPerform = { newState, buildChoices, standardStage, glasswareStage, benchStage, answersStage, reviewView: null,
                            radioGroup, OPTIONS, useRoot, readingText, usable, names, stepsOf, storeOf };
  LabApp.register('perform', root => performScreen(root));
  LabApp.register('advanced', root => performScreen(root, 'vinegar'));
})();
