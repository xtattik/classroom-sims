// The back titration lab's screens: start, perform (set up, bench, answer), review, and the teacher view.
// As in the titration lab's Perform mode, nothing on the screens depends on whether a choice was a good one:
// only the student's own choices and observations (readings, colours, what is in the flask) vary.
(function () {
  const { el } = LabKit;
  const SITE = 'https://senior-science-website.pages.dev/chemistry/year-12/acid-base-reactions/'; // site-link
  const BURETTE_ML = 50;
  const MAX_SAMPLES = 4;
  const store = LabKit.safeStore('back-titration:perform');
  const KIND_WORDS = { fault: 'Affected your result', harmless: 'No effect', fine: 'Done properly' };

  const OPTIONS = {
    burette: [['titrant', 'The solution it will hold'], ['water', 'Distilled water'], ['nothing', 'Nothing']],
    pipette: [['acid', 'The hydrochloric acid'], ['water', 'Distilled water'], ['nothing', 'Nothing']],
    flask: [['water', 'Distilled water'], ['acid', 'The hydrochloric acid'], ['nothing', 'Nothing']],
    indicator: [['methylOrange', 'Methyl orange'], ['bromothymolBlue', 'Bromothymol blue'], ['phenolphthalein', 'Phenolphthalein']],
    yesNo: [['yes', 'Yes'], ['no', 'No']],
  };
  const PICKS = ['burette', 'funnel', 'air', 'pipette', 'flask', 'indicator', 'warm', 'cool'];

  const newSample = () => ({ target: '', massG: null, weighTried: false, reacted: false, delivered: 0, ranOut: false,
                             finished: false, trueDelivered: null, initial: '', final: '' });
  function newState(code) {
    return { code, stage: 1, picks: Object.fromEntries(PICKS.map(k => [k, null])), weighCount: 0,
             samples: [newSample()], answer: '', notes: '', submitted: false, name: '' };
  }
  function usable(saved, code) {
    const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
    return object(saved) && LabKit.normaliseCode(saved.code) === LabKit.normaliseCode(code)
      && [1, 2, 3].includes(saved.stage) && object(saved.picks) && Array.isArray(saved.samples)
      && saved.samples.length >= 1 && saved.samples.every(object);
  }

  const reading = text => Calc.parseNumber(text, { allowZero: true });
  const displayed = ml => Math.round(ml / 0.05) * 0.05;
  const fixed2 = x => (Math.round(x * 100) / 100).toFixed(2);
  const titreOf = s => {
    const i = reading(s.initial), f = reading(s.final);
    return i.value !== undefined && f.value !== undefined ? Number((f.value - i.value).toFixed(2)) : null;
  };

  function prepOf(state) {
    const p = state.picks;
    return { burette: { rinsedWith: p.burette || 'titrant', bubbleRemoved: p.air === 'yes', funnelLeftIn: p.funnel === 'no' },
             pipette: { rinsedWith: p.pipette || 'acid' }, flask: { rinsedWith: p.flask || 'water' },
             indicator: p.indicator || 'phenolphthalein', warmed: p.warm === 'yes', cooled: p.cool === 'yes' };
  }

  // From the screens to the model's choices: finished samples only, with any misreading of the burette.
  function buildChoices(state) {
    const choices = { prep: prepOf(state), samples: [] };
    for (const s of state.samples.filter(x => x.finished && x.massG !== null)) {
      const model = BackModel.sample(state.code, choices, s.massG);
      const titre = titreOf(s);
      const shown = displayed(model.readingFor(s.trueDelivered));
      choices.samples.push({ massG: s.massG, stopAtMl: s.trueDelivered, readError: titre === null ? 0 : titre - shown });
    }
    return choices;
  }

  // ---- drawing -------------------------------------------------------------------------------------------------
  let root = null, state = null, refreshers = [];
  const save = () => store.set('state', state);
  const refreshAll = () => refreshers.forEach(fn => fn());
  const change = fn => () => { fn(); save(); draw(); };

  function radioGroup(legend, key, options) {
    return el('fieldset', {}, el('legend', {}, legend),
      options.map(([value, label]) => el('label', { class: 'choice' },
        el('input', { type: 'radio', name: key, value, checked: state.picks[key] === value,
          onchange: change(() => { state.picks[key] = value; }) }), ' ', label)));
  }
  const message = (key, text) => el('span', { class: 'note-text', 'data-for': key, role: 'status' }, text || '');

  function setupStage() {
    const g = BackModel.givens(state.code);
    const go = el('button', { type: 'button', class: 'primary', onclick: change(() => { state.stage = 2; }) }, 'Go to the bench');
    refreshers.push(() => { go.disabled = !PICKS.every(k => state.picks[k] !== null); });
    return el('section', { class: 'stage' },
      el('p', { class: 'lead' }, 'Find the percentage by mass of calcium carbonate in crushed eggshell, by a back titration.'),
      el('p', { class: 'plan' },
        `For each sample you weigh some eggshell into a conical flask and pipette in 50.00 mL of standardised hydrochloric acid, ${g.hclC.toFixed(4)} mol L⁻¹. `,
        `When the reaction has finished, you titrate the HCl left over with standardised sodium hydroxide, ${g.naohC.toFixed(4)} mol L⁻¹, from the burette. `,
        'Eggshell is mostly calcium carbonate. Work out a mass of eggshell that leaves the HCl in excess and needs a titre between 15 and 35 mL.'),
      el('h3', {}, 'The reaction'),
      radioGroup('Rinse the pipette for the HCl with', 'pipette', OPTIONS.pipette),
      radioGroup('Rinse the conical flasks with', 'flask', OPTIONS.flask),
      radioGroup('Warm the flask gently until the fizzing stops?', 'warm', OPTIONS.yesNo),
      radioGroup('Cool the flask to room temperature before titrating?', 'cool', OPTIONS.yesNo),
      el('h3', {}, 'The titration'),
      radioGroup('Rinse the burette with', 'burette', OPTIONS.burette),
      radioGroup('After filling the burette, remove the funnel?', 'funnel', OPTIONS.yesNo),
      radioGroup('Run titrant through the nozzle to remove air?', 'air', OPTIONS.yesNo),
      radioGroup('Indicator', 'indicator', OPTIONS.indicator),
      el('div', { class: 'nav' }, go));
  }

  function weighPart(s, index) {
    const mass = el('input', { id: 'mass', type: 'text', inputmode: 'decimal', value: s.target, autocomplete: 'off' });
    const weigh = change(() => {
      const parsed = Calc.parseNumber(mass.value);
      state.weighCount += 1;
      s.target = mass.value;
      s.weighTried = true;
      s.massG = parsed.value === undefined ? null : BackModel.balanceReading(state.code, state.weighCount, parsed.value);
    });
    const react = el('button', { type: 'button', class: 'primary', disabled: s.massG === null, onclick: change(() => { s.reacted = true; }) }, 'Add the HCl');
    return el('div', { class: 'stage' },
      el('h3', {}, `Sample ${index + 1}: weigh the eggshell`),
      el('div', { class: 'field' }, el('label', { for: 'mass' }, 'Mass of eggshell to weigh (g)'), mass,
        el('div', { class: 'row' }, el('button', { type: 'button', onclick: weigh }, 'Weigh'),
          el('output', { class: 'balance', 'data-observed': 'balance' }, s.massG === null ? '0.000 g' : `${s.massG.toFixed(3)} g`)),
        message('mass', s.weighTried && s.massG === null ? 'Nothing weighed on the balance. Enter a mass above zero, such as 0.400.' : ''),
        el('p', { class: 'aside' }, 'The balance shows how much you actually weighed. It is recorded in your results table.')),
      el('div', { class: 'nav' }, react));
  }

  // What the student would see in the flask once the acid is in and their chosen steps are done.
  function flaskWords(s) {
    const prep = prepOf(state);
    const f = BackModel.flaskOf(state.code, { prep }, s.massG);
    const words = ['You pipetted 50.00 mL of hydrochloric acid onto the eggshell and swirled.'];
    words.push(prep.warmed ? 'You warmed the flask gently until the fizzing stopped.' : 'You did not warm the flask.');
    words.push(prep.cooled ? 'You cooled it to room temperature.' : 'The flask is still warm.');
    const seen = [];
    if (!f.inExcess) seen.push('Some white solid is still in the flask, and nothing is fizzing.');
    else if (!prep.warmed) seen.push('A few bits of eggshell are still fizzing slowly.');
    else seen.push('The eggshell has dissolved, apart from a few flecks of membrane.');
    return el('p', {}, words.join(' '), ' ', el('span', { 'data-observed': 'flask-contents' }, seen.join(' ')));
  }

  function benchPart(s, index) {
    const prep = prepOf(state);
    const model = BackModel.sample(state.code, { prep }, s.massG);
    const shown = displayed(model.readingFor(s.delivered));
    const colour = model.colourAt(s.delivered);
    const add = (ml, label) => el('button', { type: 'button', disabled: s.finished, onclick: change(() => {
      if (s.delivered + ml > BURETTE_ML + 1e-9) { s.delivered = BURETTE_ML; s.ranOut = true; }
      else s.delivered = Number((s.delivered + ml).toFixed(3));
    }) }, label);
    return el('div', { class: 'stage' },
      el('h3', {}, `Sample ${index + 1}: titrate the leftover HCl`),
      flaskWords(s),
      el('div', { class: 'bench' },
        el('div', { class: 'apparatus-row' }, Bench.buretteView(shown, colour.css), Bench.flaskView(colour.css, true)),
        el('div', { class: 'controls' },
          el('p', {}, 'Burette reading: ', el('strong', { id: 'burette-reading', 'data-observed': 'reading' }, `${fixed2(shown)} mL`)),
          el('p', { id: 'flask-colour', 'aria-live': 'polite', 'data-observed': 'colour', 'data-colour': colour.words },
            'The solution in the flask is ', el('strong', {}, colour.words), '.'),
          s.ranOut ? el('p', { role: 'status', 'data-observed': 'ran-out' }, 'Burette ran out. Refill it and start this titration again.') : null,
          el('div', { class: 'buttons' }, add(1.00, 'Add 1.00 mL'), add(0.10, 'Add 0.10 mL'), add(0.05, 'Add 1 drop (0.05 mL)'),
            el('button', { type: 'button', disabled: s.finished, onclick: change(() => { s.delivered = 0; s.ranOut = false; }) }, 'Refill the burette')),
          el('div', { class: 'buttons' }, el('button', { type: 'button', disabled: s.finished || s.delivered === 0,
            onclick: change(() => { s.finished = true; s.trueDelivered = s.delivered; }) }, 'Finish this titration')))));
  }

  function resultsTable() {
    const rows = state.samples.map((s, index) => {
      const label = `Sample ${index + 1}`;
      const box = (field, words) => el('input', { type: 'text', inputmode: 'decimal', value: s[field], autocomplete: 'off',
        'aria-label': `${label} ${words} reading (mL)`, disabled: !s.finished,
        oninput: event => { s[field] = event.target.value; save(); refreshAll(); } });
      return el('tr', {}, el('th', { scope: 'row' }, label),
        el('td', {}, el('output', { 'data-observed': 'mass' }, s.massG === null ? '' : s.massG.toFixed(3))),
        el('td', {}, box('initial', 'initial'), message(`${label} initial`)),
        el('td', {}, box('final', 'final'), message(`${label} final`)),
        el('td', {}, el('output', { 'data-observed': 'titre', 'data-titre': index }, '')));
    });
    return el('div', { class: 'table-wrap' }, el('table', { class: 'results' },
      el('caption', {}, 'Your results'),
      el('thead', {}, el('tr', {}, ['Sample', 'Mass of eggshell (g)', 'Initial reading (mL)', 'Final reading (mL)', 'Titre'].map(h => el('th', { scope: 'col' }, h)))),
      el('tbody', {}, rows)));
  }

  function benchStage() {
    const s = state.samples[state.samples.length - 1];
    const index = state.samples.length - 1;
    const another = el('button', { type: 'button', disabled: !s.finished || state.samples.length >= MAX_SAMPLES,
      onclick: change(() => { state.samples.push(newSample()); }) }, 'Weigh another sample');
    const proceed = el('button', { type: 'button', class: 'primary', onclick: change(() => { state.stage = 3; }) }, 'Continue');
    refreshers.push(() => {
      let ready = state.samples.some(x => x.finished);
      state.samples.forEach((x, i) => {
        const label = `Sample ${i + 1}`;
        const bad = parsed => (parsed.invalid ? 'Enter a number such as 12.35' : '');
        const initialMsg = root.querySelector(`[data-for="${label} initial"]`), finalMsg = root.querySelector(`[data-for="${label} final"]`);
        if (initialMsg) initialMsg.textContent = x.finished ? bad(reading(x.initial)) : '';
        if (finalMsg) finalMsg.textContent = x.finished ? bad(reading(x.final)) : '';
        const titre = titreOf(x);
        const out = root.querySelector(`[data-titre="${i}"]`);
        if (out) out.textContent = titre === null ? '' : `${fixed2(titre)} mL`;
        if (x.finished && (titre === null || titre < 0)) ready = false;
      });
      proceed.disabled = !ready;
    });
    return el('section', { class: 'stage' },
      s.reacted ? benchPart(s, index) : weighPart(s, index),
      resultsTable(),
      el('p', { class: 'aside' }, 'Each sample has its own mass, so the titres will differ. Work out the percentage for each sample and average them.'),
      el('div', { class: 'buttons' }, another),
      el('div', { class: 'nav' }, el('button', { type: 'button', onclick: change(() => { state.stage = 1; }) }, 'Back'), proceed));
  }

  function answerStage() {
    const submit = el('button', { type: 'button', class: 'primary', onclick: change(() => { state.submitted = true; }) }, 'Submit my answer');
    refreshers.push(() => {
      const parsed = Calc.parseNumber(state.answer);
      const msg = root.querySelector('[data-for="answer"]');
      if (msg) msg.textContent = parsed.invalid ? 'Enter a number such as 93.5' : '';
      submit.disabled = parsed.value === undefined;
    });
    return el('section', { class: 'stage' },
      el('p', { class: 'lead' }, 'Write your working in the box, then enter the percentage of calcium carbonate: the average of your samples.'),
      el('div', { class: 'field' }, el('label', { for: 'answer' }, 'Calcium carbonate in the eggshell (% by mass)'),
        el('input', { id: 'answer', type: 'text', inputmode: 'decimal', value: state.answer, autocomplete: 'off',
          oninput: event => { state.answer = event.target.value; save(); refreshAll(); } }), message('answer')),
      el('div', { class: 'field wide' }, el('label', { for: 'working' }, 'Working'),
        el('textarea', { id: 'working', rows: 8, oninput: event => { state.notes = event.target.value; save(); } }, state.notes)),
      el('div', { class: 'nav' }, el('button', { type: 'button', onclick: change(() => { state.stage = 2; }) }, 'Back'), submit));
  }

  // ---- the review ----------------------------------------------------------------------------------------------
  // "Check your working": the calculation from the student's OWN readings, for each sample, shown only after they
  // submit and folded away until they open it.
  function workingCheck(g, runs) {
    const usable = runs.filter(r => r.titre !== null && r.titre > 0);
    if (usable.length === 0) return null;
    const p4 = x => x.toPrecision(4);
    const M = Chem.molarMass('CaCO3');
    const percents = [];
    const blocks = usable.map((r, i) => {
      const nTotal = g.hclC * 0.05000;
      const nLeft = g.naohC * r.titre / 1000;
      const nReacted = nTotal - nLeft;
      const nCarb = nReacted / 2;
      const mass = nCarb * M;
      const percent = mass / Number(r.massG) * 100;
      percents.push(percent);
      return el('div', {}, el('h4', {}, `Sample ${runs.indexOf(r) + 1} (${r.massG} g, titre ${r.titre.toFixed(2)} mL)`), el('ol', { class: 'steps-list' },
        el('li', {}, `HCl added: n = ${g.hclC} × 0.05000 = ${p4(nTotal)} mol`),
        el('li', {}, `HCl left over = NaOH used (1 : 1): n = ${g.naohC} × ${(r.titre / 1000).toFixed(5)} = ${p4(nLeft)} mol`),
        el('li', {}, `HCl that reacted with the eggshell: ${p4(nTotal)} − ${p4(nLeft)} = ${p4(nReacted)} mol`),
        el('li', {}, `CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂, so n(CaCO₃) = ${p4(nReacted)} ÷ 2 = ${p4(nCarb)} mol`),
        el('li', {}, `Mass of CaCO₃: m = n × MM = ${p4(nCarb)} × ${M.toFixed(2)} = ${p4(mass)} g`),
        el('li', {}, `Percentage: ${p4(mass)} ÷ ${r.massG} × 100 = `, el('strong', {}, `${percent.toFixed(1)}%`))));
    });
    const mean = percents.reduce((a, b) => a + b, 0) / percents.length;
    return el('details', { class: 'review-step working-check' },
      el('summary', {}, el('strong', {}, 'Check your working: the calculation from your own readings')),
      el('p', { class: 'aside' }, 'This uses the numbers you recorded, so it shows what your readings give, not the true value. If your answer is different, compare each line with your working.'),
      blocks,
      percents.length > 1 ? el('p', {}, `Average of your samples: `, el('strong', {}, `${mean.toFixed(1)}%`)) : null);
  }

  function reviewView() {
    const choices = buildChoices(state);
    const finished = state.samples.filter(s => s.finished);
    const titres = finished.map(titreOf).filter(t => t !== null);
    const typed = Calc.parseNumber(state.answer).value;
    const result = BackReview.review(state.code, choices, typed === undefined ? null : typed, titres);
    const g = BackModel.givens(state.code);
    const identity = () => `${state.name ? `Name: ${state.name} · ` : ''}Lab code: ${state.code || '(none)'}`;
    const reportId = el('p', { id: 'report-id', class: 'report-id' }, identity());
    const runs = finished.map(s => ({ massG: s.massG.toFixed(3), initial: s.initial, final: s.final, titre: titreOf(s) }));
    const rows = () => BackReview.reportRows(state.code, choices, result, { name: state.name, runs, notes: state.notes });
    return [
      el('h2', {}, 'Your review'),
      el('p', { class: 'lead' }, 'Here is what each of your decisions did to your answer. Nothing was marked while you worked.'),
      reportId,
      el('div', { class: 'field' }, el('label', { for: 'student-name' }, 'Your name (optional)'),
        el('input', { id: 'student-name', type: 'text', value: state.name, maxlength: '60', autocomplete: 'name',
          oninput: event => { state.name = event.target.value; save(); reportId.textContent = identity(); } })),
      el('div', { class: 'table-wrap' }, el('table', { class: 'summary' },
        el('caption', {}, 'Your answer against the true value'),
        el('thead', {}, el('tr', {}, ['Quantity', 'Your answer', 'True value', 'Difference'].map(h => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, el('tr', {}, el('th', { scope: 'row' }, 'Calcium carbonate in the eggshell (% by mass)'),
          el('td', {}, result.typed === null ? 'no answer' : String(result.typed)), el('td', {}, g.percent.toFixed(1)),
          el('td', {}, result.difference === null ? '' : `${result.difference >= 0 ? '+' : '-'}${Math.abs(result.difference).toFixed(1)} points`))))),
      el('div', { class: 'table-wrap' }, el('table', { class: 'readings' },
        el('caption', {}, 'Your samples'),
        el('thead', {}, el('tr', {}, ['Sample', 'Mass (g)', 'Initial (mL)', 'Final (mL)', 'Titre (mL)', 'From your readings (%)'].map(h => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, runs.map((r, i) => el('tr', {}, el('th', { scope: 'row' }, String(i + 1)), el('td', {}, r.massG), el('td', {}, r.initial),
          el('td', {}, r.final), el('td', {}, r.titre === null ? '' : r.titre.toFixed(2)),
          el('td', {}, result.perSample[i] === null || result.perSample[i] === undefined ? '' : result.perSample[i].toFixed(1))))))),
      result.titreNote ? el('p', { class: 'carried titre-note' }, result.titreNote) : null,
      state.notes ? el('section', { class: 'review-step' }, el('h3', {}, 'Your working'), el('p', { class: 'working' }, state.notes)) : null,
      workingCheck(g, runs),
      el('section', { class: 'review-step' }, el('h3', {}, 'Your decisions'),
        el('ol', { class: 'timeline' }, result.items.map(item => el('li', { class: `decision kind-${item.kind}` },
          el('p', {}, el('strong', {}, item.decision), ' (you chose: ', item.chose, ') ', el('span', { class: 'badge' }, KIND_WORDS[item.kind])),
          el('p', {}, item.explanation),
          item.kind === 'fault' || item.kind === 'harmless' ? el('p', { class: 'aside' },
            el('a', { href: SITE + item.link, target: '_blank', rel: 'noopener' }, 'Read more on the site')) : null)))),
      el('div', { class: 'buttons' },
        el('button', { type: 'button', onclick: () => { store.remove('state'); render(); } }, 'Try again with the same eggshell'),
        el('button', { type: 'button', onclick: () => { store.set('code', 'lab-' + Math.random().toString(36).slice(2, 8)); store.remove('state'); render(); } }, 'New eggshell'),
        el('button', { type: 'button', onclick: () => LabKit.download(`back-titration-${(state.code || 'lab').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.csv`, LabKit.toCSV(rows()), 'text/csv') }, 'Download results (CSV)'),
        el('button', { type: 'button', onclick: () => window.print() }, 'Print or save as PDF')),
    ].filter(Boolean);
  }

  const TITLES = ['Set up', 'Weigh, react and titrate', 'Calculate and submit'];

  function draw() {
    const active = document.activeElement;
    const focusId = active && active.dataset ? active.dataset.focusId : null;
    const scroll = window.scrollY;
    refreshers = [];
    root.replaceChildren(
      el('div', { class: 'topbar' },
        el('button', { type: 'button', onclick: () => show('start') }, 'Back to start'),
        el('button', { type: 'button', onclick: () => { store.remove('state'); state = newState(state.code); save(); draw(); } }, 'Start again')),
      el('h1', {}, 'Back titration: calcium carbonate in eggshell'),
      el('p', { class: 'notice' }, `Lab code: ${state.code || '(none)'}. This is a simulation, not measured data.`),
      ...(state.submitted ? reviewView()
        : [el('ol', { class: 'progress' }, TITLES.map((t, i) => el('li', { 'aria-current': state.stage === i + 1 ? 'step' : null }, t))),
           el('h2', {}, `Step ${state.stage}: ${TITLES[state.stage - 1]}`),
           state.stage === 1 ? setupStage() : state.stage === 2 ? benchStage() : answerStage()]));
    root.querySelectorAll('button, input, textarea').forEach(node => {
      node.dataset.focusId = [node.tagName, node.getAttribute('aria-label') || node.name || node.id || '', node.type === 'radio' ? node.value : node.textContent.trim()].join('|');
    });
    refreshAll();
    if (focusId) {
      const target = [...root.querySelectorAll('[data-focus-id]')].find(node => node.dataset.focusId === focusId);
      if (target) target.focus({ preventScroll: true });
    }
    window.scrollTo(0, scroll);
  }

  function performScreen(app) {
    root = app;
    const code = store.get('code') || '';
    const saved = store.get('state');
    state = usable(saved, code) ? saved : newState(code);
    try { draw(); } catch (error) { store.remove('state'); state = newState(code); draw(); }
  }

  // ---- start and teacher ---------------------------------------------------------------------------------------
  function startScreen(app) {
    const code = el('input', { id: 'lab-code', type: 'text', value: store.get('code') || '', autocomplete: 'off', maxlength: '60' });
    app.append(
      el('h1', {}, 'Virtual back titration lab'),
      el('p', { class: 'lead' }, 'Find the percentage of calcium carbonate in eggshell: react weighed samples with an excess of hydrochloric acid, then titrate the acid left over with sodium hydroxide.'),
      el('div', { class: 'field' }, el('label', { for: 'lab-code' }, 'Lab code'), code,
        el('p', { class: 'aside' }, 'Choose any code word you like. If you get interrupted, come back on this device and type the same word to carry on. The same word always gives the same eggshell and solutions.')),
      el('div', { class: 'nav' }, el('button', { type: 'button', class: 'primary', onclick: () => { store.set('code', code.value); show('perform'); } }, 'Start the back titration')),
      el('p', { class: 'notice' }, 'This is a simulation, not measured data. Do not report its numbers as results from a real practical.'),
      el('p', { class: 'aside' }, el('a', { href: SITE + 'quantitative-analysis/#part-b-a-back-titration', target: '_blank', rel: 'noopener' }, 'Back to Part B on the Stage 6 Science Companion site')));
  }

  function teacherScreen(app) {
    const input = el('input', { id: 'teacher-code', type: 'text', value: store.get('code') || '', autocomplete: 'off' });
    const values = el('dl', { class: 'teacher-values' });
    const showValues = () => {
      const g = BackModel.givens(input.value);
      const careful = BackModel.studentAnswer(input.value, BackModel.carefulChoices(input.value)).mean;
      const row = (key, label, value) => [el('dt', {}, label), el('dd', {}, el('output', { 'data-key': key }, value))];
      values.replaceChildren(
        ...row('hclC', 'Standardised HCl given to students (mol/L)', g.hclC.toFixed(4)),
        ...row('naohC', 'Standardised NaOH given to students (mol/L)', g.naohC.toFixed(4)),
        ...row('percent', 'Calcium carbonate in the eggshell: true value (% by mass)', g.percent.toFixed(1)),
        ...row('careful', 'A careful run with three samples of about 0.40 g gives (%)', careful === null ? '' : careful.toFixed(1)));
    };
    input.addEventListener('input', showValues);
    app.append(
      el('button', { type: 'button', onclick: () => show('start') }, 'Back to start'),
      el('h1', {}, 'Teacher view'),
      el('p', { class: 'notice' }, 'This is not secret: a student who looks inside the file can find it. These labs are for learning and review, not for graded assessment.'),
      el('div', { class: 'field' }, el('label', { for: 'teacher-code' }, 'Lab code'), input), values);
    showValues();
  }

  // ---- the router ----------------------------------------------------------------------------------------------
  const SCREENS = { start: startScreen, perform: performScreen, teacher: teacherScreen };
  const current = () => { const f = location.hash.replace('#', '').toLowerCase(); return SCREENS[f] ? f : 'start'; };
  function render() {
    const app = document.getElementById('app');
    document.body.dataset.mode = current();
    app.replaceChildren();
    SCREENS[current()](app);
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function show(name) { location.hash = name === 'start' ? '' : name; render(); }

  window.addEventListener('hashchange', () => { if (document.body.dataset.mode !== current()) render(); });
  globalThis.BackLab = { buildChoices, newState };
  render();
})();
