// The solubility lab's screens: start, the two spotting-tile grids (#predict for Year 11, #rules for Year 12),
// the unknown solution (#unknown, Year 12 Part B) and the teacher view (#teacher).
// In the unknown, nothing on screen depends on whether a test was a good choice until the answer is submitted:
// the student only ever sees what they would see in the tube.
(function () {
  const { el, svg } = LabKit;
  const SITE = 'https://senior-science-website.pages.dev/chemistry/'; // site-link
  const KSP = 'https://classroom-sims.xtattik.workers.dev/ksp-lab/?mode=start'; // site-link
  const LINKS = {
    predict: 'year-11/chemical-reactions/classifying-chemical-reactions/#practical-2-predicting-precipitates-with-the-solubility-rules',
    rules: 'year-12/equilibrium/solution-equilibria/#part-a-constructing-solubility-rules',
    unknown: 'year-12/equilibrium/solution-equilibria/#part-b-identifying-two-unknown-ions',
  };
  const M = SolModel;

  // Drawn colours for what the student sees (always given in words as well).
  const PAINT = {
    white: '#f7f7f7', cream: '#efe2bd', 'pale yellow': '#f2e68c', yellow: '#efcf2f', 'pale yellow-white': '#f5efc9', brown: '#6e4426',
    'red-brown': '#a3502a', 'pale blue': '#a9d8f2', 'blue-green': '#3b9e95', 'dark green': '#3f5a33', 'pale green-grey': '#b7c4a6',
    'pale green-white': '#e4edd6', 'off-white': '#ece6da', 'deep red': '#8e1b1b',
    colourless: '#eaf4fb', blue: '#4f9fe0', 'pale green': '#cfe9bd', 'yellow-orange': '#e6a33c',
    red: '#d1352b', orange: '#ec8a25', green: '#3c9a48', purple: '#6c3c9c',
  };
  function ion(text) {                                  // Ag+ -> Ag<sup>+</sup>, CO3^2- -> CO<sub>3</sub><sup>2-</sup>
    const span = el('span', { class: 'ion' });
    const m = text.match(/^(.*?)\^?(\d?[+-])$/);
    const body = m ? m[1] : text, charge = m ? m[2] : '';
    body.split(/(\d+)/).forEach((part, i) => { if (part) span.append(i % 2 ? el('sub', {}, part) : part); });
    if (charge) span.append(el('sup', {}, charge.replace('-', '−')));
    return span;
  }

  // ---- drawings -------------------------------------------------------------------------------------------------
  function well(result) {
    const liquid = result.kind === 'redox' || result.kind === 'complex' ? PAINT[result.colour] : '#eaf4fb';
    const solidColour = result.kind === 'redox' ? result.solidColour : result.colour;
    const dots = [];
    if (M.precipitates(result)) {
      const n = result.kind === 'faint' ? 5 : 16;
      for (let k = 0; k < n; k++) {
        const angle = k * 2.399, r = 3 + (k * 7) % 11;
        dots.push(svg('circle', { cx: 22 + r * Math.cos(angle), cy: 22 + r * Math.sin(angle), r: result.kind === 'faint' ? 1.6 : 2.6,
                                  fill: PAINT[solidColour], stroke: '#888', 'stroke-width': 0.4 }));
      }
    }
    return svg('svg', { viewBox: '0 0 44 44', width: 44, height: 44, 'aria-hidden': 'true', class: 'well' },
      svg('circle', { cx: 22, cy: 22, r: 20, fill: '#ffffff', stroke: '#777', 'stroke-width': 1.5 }),
      svg('circle', { cx: 22, cy: 22, r: 16, fill: liquid, stroke: '#bbb', 'stroke-width': 0.8 }), dots);
  }

  function tube(t) {
    const liquid = t.indicator ? PAINT[t.indicator] : PAINT[t.colour] || PAINT.colourless;
    const solids = t.solids.map((s, k) => svg('rect', { x: 34, y: 176 - 10 * (k + 1), width: 32, height: 10, fill: PAINT[s.colour], stroke: '#888', 'stroke-width': 0.6 }));
    return svg('svg', { viewBox: '0 0 100 200', width: 90, height: 180, role: 'img', id: 'tube',
                        'aria-label': `Test tube: ${t.indicator ? t.indicator + ' (indicator)' : t.colour} solution` + (t.solids.length ? `, with ${t.solids.map(s => s.colour).join(' and ')} solid at the bottom` : '') },
      svg('path', { d: 'M30 20 V170 a20 20 0 0 0 40 0 V20', fill: '#ffffff', stroke: '#444', 'stroke-width': 2 }),
      svg('path', { d: 'M32 80 V170 a18 18 0 0 0 36 0 V80 Z', fill: liquid, opacity: 0.85 }),
      solids,
      svg('line', { x1: 24, y1: 20, x2: 76, y2: 20, stroke: '#444', 'stroke-width': 2 }));
  }

  // ---- shared bits ----------------------------------------------------------------------------------------------
  let root = null;
  const stores = { predict: LabKit.safeStore('solubility:predict'), rules: LabKit.safeStore('solubility:rules'), unknown: LabKit.safeStore('solubility:unknown') };
  const slug = text => (text || 'lab').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const key = (c, a) => `${c}-${a}`;
  function redraw(fn) {
    const active = document.activeElement;
    const focusId = active && active.id;
    const scroll = window.scrollY;
    root.replaceChildren(...fn());
    if (focusId) { const t = document.getElementById(focusId); if (t) t.focus({ preventScroll: true }); }
    window.scrollTo(0, scroll);
  }
  const topbar = (again) => el('div', { class: 'topbar' },
    el('button', { type: 'button', onclick: () => show('start') }, 'Back to start'),
    el('button', { type: 'button', onclick: again }, 'Start again'));
  const notice = () => el('p', { class: 'notice' }, 'This is a simulation, not measured data. Do not report its results as results from a real practical.');
  const siteLink = (mode, words) => el('p', { class: 'aside' }, el('a', { href: SITE + LINKS[mode], target: '_blank', rel: 'noopener' }, words));

  // ---- the grids ------------------------------------------------------------------------------------------------
  function gridScreen(app, mode) {
    root = app;
    const grid = M.GRIDS[mode];
    const store = stores[mode];
    const fresh = () => ({ predictions: {}, locked: mode !== 'predict', mixed: {}, rules: {}, compared: false, last: '' });
    let state = store.get('state');
    if (!state || typeof state !== 'object' || typeof state.mixed !== 'object') state = fresh();
    const save = () => store.set('state', state);
    const cells = grid.cations.flatMap(([c]) => grid.anions.map(([a]) => [c, a]));
    const allPredicted = () => cells.every(([c, a]) => state.predictions[key(c, a)]);
    const allMixed = () => cells.every(([c, a]) => state.mixed[key(c, a)]);
    const solutionName = (list, k) => list.find(x => x[0] === k)[1];

    function head() {
      return el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, ''),
        grid.anions.map(([a, name]) => el('th', { scope: 'col' }, name, el('br'), ion(M.ANIONS[a].ion)))));
    }

    function predictTable() {
      return el('div', { class: 'table-wrap' }, el('table', { class: 'grid' },
        el('caption', {}, 'Your predictions: P (precipitate) or N (no precipitate)'), head(),
        el('tbody', {}, grid.cations.map(([c, name]) => el('tr', {}, el('th', { scope: 'row' }, name, el('br'), ion(M.CATIONS[c].ion)),
          grid.anions.map(([a, aname]) => el('td', {},
            el('select', { id: `predict-${key(c, a)}`, 'aria-label': `Prediction for ${name} with ${aname.toLowerCase()}`, disabled: state.locked,
              onchange: event => { state.predictions[key(c, a)] = event.target.value; save(); redraw(build); } },
              el('option', { value: '' }, '–'),
              ['P', 'N'].map(v => el('option', { value: v, selected: state.predictions[key(c, a)] === v }, v))))))))));
    }

    function mixTable() {
      return el('div', { class: 'table-wrap' }, el('table', { class: 'grid' },
        el('caption', {}, 'The spotting tile: 3 drops of each solution in a well'), head(),
        el('tbody', {}, grid.cations.map(([c, name]) => el('tr', {}, el('th', { scope: 'row' }, name, el('br'), ion(M.CATIONS[c].ion)),
          grid.anions.map(([a, aname]) => {
            const k = key(c, a);
            if (!state.mixed[k]) {
              return el('td', {}, el('button', { type: 'button', class: 'mix', id: `mix-${k}`, disabled: !state.locked,
                'aria-label': `Mix ${name.toLowerCase()} with ${aname.toLowerCase()}`,
                onclick: () => { state.mixed[k] = true; state.last = `${name} + ${aname.toLowerCase()}: ${M.mix(c, a).words}`; save(); redraw(build); } }, 'Mix'));
            }
            const r = M.mix(c, a);
            return el('td', { class: `mixed kind-${r.kind}`, 'data-cell': k, 'data-kind': r.kind }, well(r), el('span', { class: 'cell-words' }, M.shortWords(r)));
          }))))));
    }

    function compareTable() {
      let matched = 0;
      const rows = grid.cations.map(([c, name]) => el('tr', {}, el('th', { scope: 'row' }, name),
        grid.anions.map(([a]) => {
          const r = M.mix(c, a), p = state.predictions[key(c, a)], said = M.rulesSay(c, a);
          const saw = M.precipitates(r) ? 'P' : 'N';
          const ok = p === saw || said === 'slightly soluble';
          if (ok) matched += 1;
          return el('td', { 'data-match': ok ? 'yes' : 'no' }, `You: ${p}. Saw: ${saw}.`, el('br'), el('span', { class: 'aside' }, `Rules: ${said}`),
            el('span', { class: 'match' }, ok ? ' ✓ matches' : ' ✗ differs'));
        })));
      return [el('h3', {}, 'Your predictions against what you saw'),
        el('p', { id: 'match-count' }, `${matched} of ${cells.length} predictions matched what you saw. (For a slightly soluble salt, either prediction counts.)`),
        el('div', { class: 'table-wrap' }, el('table', { class: 'grid compare' }, head(), el('tbody', {}, rows)))];
    }

    const RULE_TEXT = {
      cl: 'Chlorides are soluble, except with silver (and lead).', br: 'Bromides are soluble, except with silver (and lead).',
      i: 'Iodides are soluble, except with silver (and lead). Copper(II) and iron(III) also oxidise iodide to brown iodine.',
      oh: 'Hydroxides are insoluble, except Group 1, ammonium and barium. Calcium hydroxide is slightly soluble.',
      ac: 'Acetates are soluble. (Iron(III) and acetate form a deep red solution, not a precipitate.)',
      co3: 'Carbonates are insoluble, except Group 1 and ammonium.',
      so4: 'Sulfates are soluble, except barium, lead, calcium and strontium. Silver sulfate is only slightly soluble.',
      po4: 'Phosphates are insoluble, except Group 1 and ammonium.',
    };
    function rulesPart() {
      return [el('h3', {}, 'Write your solubility rules'),
        el('p', {}, 'Use your results to write one rule for each anion, in the form "…are soluble, except…" or "…are insoluble, except…".'),
        grid.anions.map(([a, aname]) => el('div', { class: 'field wide' },
          el('label', { for: `rule-${a}` }, `${M.ANIONS[a].name[0].toUpperCase() + M.ANIONS[a].name.slice(1)} (from ${aname.toLowerCase()})`),
          el('textarea', { id: `rule-${a}`, rows: 2, oninput: event => { state.rules[a] = event.target.value; save(); } }, state.rules[a] || ''),
          state.compared ? el('p', { class: 'rule-answer' }, el('strong', {}, 'The site\'s rule: '), RULE_TEXT[a]) : null)),
        state.compared ? el('div', { class: 'review-step' },
          el('h3', {}, 'Why some results are unclear'),
          el('p', {}, 'Calcium hydroxide (Ksp 5.02 × 10⁻⁶), calcium sulfate (4.93 × 10⁻⁵) and silver sulfate (1.20 × 10⁻⁵) are only slightly soluble. Mixing 0.1 mol/L solutions makes Q only a little bigger than Ksp, so only a faint cloudiness forms, slowly. With more dilute solutions, nothing would form. Rules that sort salts into "soluble" and "insoluble" hide this.'),
          el('p', {}, 'Copper(II) and iron(III) ions oxidise iodide ions to iodine, which is brown in solution. That is a redox reaction, not just a precipitation, so simple solubility rules can\'t predict it.'))
          : el('div', { class: 'nav' }, el('button', { type: 'button', class: 'primary', id: 'compare', disabled: !allMixed(),
            onclick: () => { state.compared = true; save(); redraw(build); } }, 'Compare with the site\'s rules'))];
    }

    function csvRows() {
      const rows = [['Virtual solubility lab: ' + grid.title], ['Simulation, not measured data'], [],
        ['Cation solution', 'Anion solution', ...(mode === 'predict' ? ['Prediction'] : []), 'Observation', 'Solubility rules say']];
      for (const [c, cname] of grid.cations) for (const [a, aname] of grid.anions) {
        const k = key(c, a);
        rows.push([cname, aname, ...(mode === 'predict' ? [state.predictions[k] || ''] : []), state.mixed[k] ? M.mix(c, a).words : 'not mixed', M.rulesSay(c, a)]);
      }
      if (mode === 'rules') { rows.push([]); grid.anions.forEach(([a]) => rows.push([`My rule: ${M.ANIONS[a].name}`, state.rules[a] || ''])); }
      return rows;
    }

    function build() {
      const done = allMixed();
      return [
        topbar(() => { state = fresh(); save(); redraw(build); }),
        el('h1', {}, mode === 'predict' ? 'Predicting precipitates with the solubility rules' : 'Constructing solubility rules'),
        notice(),
        el('p', { class: 'plan' }, mode === 'predict'
          ? 'Use the solubility rules to predict which pairs of solutions form a precipitate. Lock in your predictions, then mix each pair on the spotting tile and compare.'
          : 'Mix each cation solution with each anion solution on the spotting tile, and record what you see. Then use your results to write a solubility rule for each anion.'),
        mode === 'predict' ? predictTable() : null,
        mode === 'predict' && !state.locked ? el('div', { class: 'nav' }, el('button', { type: 'button', class: 'primary', id: 'lock', disabled: !allPredicted(),
          onclick: () => { state.locked = true; save(); redraw(build); } }, 'Lock in my predictions')) : null,
        state.locked ? mixTable() : null,
        state.locked ? el('p', { class: 'observation', role: 'status', id: 'last-mix' }, state.last || 'Choose Mix in a square to add 3 drops of each solution to that well.') : null,
        state.locked && !done ? el('div', { class: 'nav' }, el('button', { type: 'button', id: 'mix-all', onclick: () => {
          cells.forEach(([c, a]) => { state.mixed[key(c, a)] = true; }); state.last = 'All the pairs are mixed.'; save(); redraw(build); } }, 'Mix all the rest')) : null,
        done && mode === 'predict' ? compareTable() : null,
        done && mode === 'rules' ? rulesPart() : null,
        el('div', { class: 'buttons' },
          el('button', { type: 'button', onclick: () => LabKit.download(`solubility-${mode}.csv`, LabKit.toCSV(csvRows()), 'text/csv') }, 'Download results (CSV)'),
          el('button', { type: 'button', onclick: () => window.print() }, 'Print or save as PDF')),
        siteLink(mode, mode === 'predict' ? 'Back to Practical 2 on the Stage 6 Science Companion site' : 'Back to Part A on the Stage 6 Science Companion site'),
      ].flat(Infinity).filter(Boolean);
    }
    redraw(build);
  }

  // ---- the unknown ----------------------------------------------------------------------------------------------
  const ACTIONS = [
    ['hno3', 'Add dilute nitric acid'], ['hcl', 'Add dilute hydrochloric acid'], ['h2so4', 'Add dilute sulfuric acid'],
    ['naoh', 'Add sodium hydroxide'], ['bano3', 'Add barium nitrate'], ['agno3', 'Add silver nitrate'],
    ['indicator', 'Add universal indicator'], ['warm', 'Warm gently and waft'],
  ];
  const actionName = k => k === 'fresh' ? 'Fresh sample' : k === 'flame' ? 'Flame test' : ACTIONS.find(a => a[0] === k)[1];

  function unknownScreen(app) {
    root = app;
    const store = stores.unknown;
    const code = store.get('code') || '';
    const unknown = M.unknownFor(code);
    const fresh = () => ({ code, samples: [[]], answer: { cation: '', anion: '' }, evidence: '', submitted: false });
    let state = store.get('state');
    if (!state || LabKit.normaliseCode(state.code) !== LabKit.normaliseCode(code) || !Array.isArray(state.samples)) state = fresh();
    const save = () => store.set('state', state);

    // Replay a sample's steps on a fresh tube, so the tube always matches the record.
    function replay(steps) {
      const t = M.newTube(unknown);
      for (const step of steps) {
        if (step.action === 'warm') M.warmAndSmell(t);
        else if (step.action !== 'flame') M.addReagent(t, step.action);
      }
      return t;
    }
    const current = () => state.samples[state.samples.length - 1];

    function act(action) {
      const steps = current();
      let seen;
      if (action === 'flame') {
        if (steps.length) state.samples.push([]);
        seen = [M.flameTest(unknown)];
        current().push({ action, seen });
        state.samples.push([]);
      } else {
        const t = replay(steps);
        seen = action === 'warm' ? [M.warmAndSmell(t)] : M.addReagent(t, action);
        steps.push({ action, seen });
      }
      save(); redraw(build);
    }

    function bench() {
      const t = replay(current());
      return el('section', { class: 'stage' },
        el('h2', {}, `Sample ${state.samples.length}`),
        el('div', { class: 'tube-row' }, tube(t),
          el('div', { class: 'shelf' },
            el('p', { class: 'aside' }, 'Each button adds a few drops (sodium hydroxide: until the mixture is basic) to the sample in the tube.'),
            el('div', { class: 'shelf-buttons' }, ACTIONS.map(([k, label]) => el('button', { type: 'button', id: `act-${k}`, onclick: () => act(k) }, label))),
            el('div', { class: 'shelf-buttons' },
              el('button', { type: 'button', id: 'act-fresh', disabled: !current().length, onclick: () => { state.samples.push([]); save(); redraw(build); } }, 'Take a fresh sample'),
              el('button', { type: 'button', id: 'act-flame', onclick: () => act('flame') }, 'Flame test (a fresh sample)')))),
        el('p', { class: 'observation', role: 'status', id: 'last-seen' },
          current().length ? current()[current().length - 1].seen.join(' ') : `A fresh sample of the unknown: a ${M.CATIONS[unknown.cation].solution} solution.`));
    }

    function logTable() {
      const rows = [];
      state.samples.forEach((steps, i) => steps.forEach((s, j) => rows.push(el('tr', {},
        el('td', {}, j === 0 ? String(i + 1) : ''), el('td', {}, actionName(s.action)), el('td', {}, s.seen.join(' '))))));
      return el('div', { class: 'table-wrap' }, el('table', { class: 'results', id: 'log' },
        el('caption', {}, 'Your tests'),
        el('thead', {}, el('tr', {}, ['Sample', 'What you did', 'What you saw'].map(h => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, rows.length ? rows : el('tr', {}, el('td', { colspan: 3 }, 'No tests yet.')))));
    }

    function answerForm() {
      const pick = (name, list, label) => el('div', { class: 'field' }, el('label', { for: `answer-${name}` }, label),
        el('select', { id: `answer-${name}`, onchange: event => { state.answer[name] = event.target.value; save(); redraw(build); } },
          el('option', { value: '' }, 'Choose…'),
          Object.entries(list).map(([k, v]) => el('option', { value: k, selected: state.answer[name] === k }, `${v.name} (${v.ion.replace('^', '')})`))));
      return el('section', { class: 'stage' }, el('h2', {}, 'Your identification'),
        pick('cation', M.CATIONS, 'The cation is'), pick('anion', M.ANIONS, 'The anion is'),
        el('div', { class: 'field wide' }, el('label', { for: 'evidence' }, 'Your evidence (which tests, and what you saw)'),
          el('textarea', { id: 'evidence', rows: 4, oninput: event => { state.evidence = event.target.value; save(); } }, state.evidence)),
        el('div', { class: 'nav' }, el('button', { type: 'button', class: 'primary', id: 'submit', disabled: !state.answer.cation || !state.answer.anion,
          onclick: () => { state.submitted = true; save(); redraw(build); } }, 'Submit my answer')));
    }

    function reviewPart() {
      const right = { cation: state.answer.cation === unknown.cation, anion: state.answer.anion === unknown.anion };
      const used = state.samples.filter(s => s.length).length;
      const did = new Set(state.samples.flat().map(s => s.action));
      const notes = [];
      if (unknown.cation === 'ca' && !did.has('flame')) notes.push('Calcium gives only a faint white cloudiness with sodium hydroxide and with sulfuric acid, so a flame test (orange-red) is the clearest confirmation.');
      if (unknown.cation === 'ba' && !did.has('flame')) notes.push('A pale green flame confirms barium.');
      if (['cl', 'br', 'i'].includes(unknown.anion) && did.has('agno3') && !state.samples.some(s => { const i = s.findIndex(x => x.action === 'agno3'); return i > 0 && s.slice(0, i).some(x => ['hno3', 'hcl', 'h2so4'].includes(x.action)); }))
        notes.push('Acidify with dilute nitric acid before adding silver nitrate, so carbonate, phosphate or hydroxide can\'t give a precipitate too.');
      if (did.has('hcl') && state.samples.some(s => { const i = s.findIndex(x => x.action === 'hcl'); return i >= 0 && s.slice(i + 1).some(x => x.action === 'agno3'); }))
        notes.push('Adding hydrochloric acid puts chloride ions into the tube, so a precipitate with silver nitrate afterwards can\'t show chloride in the unknown. Use nitric acid to acidify for the halide test.');
      if (did.has('h2so4') && state.samples.some(s => { const i = s.findIndex(x => x.action === 'h2so4'); return i >= 0 && s.slice(i + 1).some(x => x.action === 'bano3'); }))
        notes.push('Adding sulfuric acid puts sulfate ions into the tube, so a precipitate with barium nitrate afterwards can\'t show sulfate in the unknown.');
      const name = (list, k) => `${list[k].name} (${list[k].ion.replace('^', '')})`;
      return el('section', { class: 'stage review' },
        el('h2', {}, 'Review'),
        el('div', { class: 'table-wrap' }, el('table', { class: 'summary', id: 'verdict' },
          el('thead', {}, el('tr', {}, ['', 'Your answer', 'The unknown contained'].map(h => el('th', { scope: 'col' }, h)))),
          el('tbody', {},
            el('tr', { 'data-right': String(right.cation) }, el('th', { scope: 'row' }, 'Cation'), el('td', {}, name(M.CATIONS, state.answer.cation), right.cation ? ' ✓' : ' ✗'), el('td', {}, name(M.CATIONS, unknown.cation))),
            el('tr', { 'data-right': String(right.anion) }, el('th', { scope: 'row' }, 'Anion'), el('td', {}, name(M.ANIONS, state.answer.anion), right.anion ? ' ✓' : ' ✗'), el('td', {}, name(M.ANIONS, unknown.anion)))))),
        el('p', {}, `You used ${used} sample${used === 1 ? '' : 's'} of the unknown.`),
        state.evidence ? el('div', { class: 'review-step' }, el('h3', {}, 'Your evidence'), el('p', { class: 'working' }, state.evidence)) : null,
        notes.length ? el('div', { class: 'review-step' }, el('h3', {}, 'About your tests'), el('ul', {}, notes.map(n => el('li', {}, n)))) : null,
        el('div', { class: 'review-step' }, el('h3', {}, 'A sequence that identifies any of these unknowns'), el('ol', {}, M.MODEL_SEQUENCE.map(s => el('li', {}, s)))),
        el('div', { class: 'buttons' },
          el('button', { type: 'button', onclick: () => { state = fresh(); save(); redraw(build); } }, 'Try again with the same unknown'),
          el('button', { type: 'button', onclick: () => { store.set('code', 'lab-' + Math.random().toString(36).slice(2, 8)); store.remove('state'); render(); } }, 'New unknown')));
    }

    function csvRows() {
      const rows = [['Virtual solubility lab: identifying an unknown'], ['Simulation, not measured data'], ['Lab code', code], [], ['Sample', 'What I did', 'What I saw']];
      state.samples.forEach((steps, i) => steps.forEach(s => rows.push([i + 1, actionName(s.action), s.seen.join(' ')])));
      rows.push([], ['My cation', state.answer.cation ? M.CATIONS[state.answer.cation].name : ''], ['My anion', state.answer.anion ? M.ANIONS[state.answer.anion].name : ''], ['My evidence', state.evidence]);
      if (state.submitted) rows.push(['The unknown contained', `${M.CATIONS[unknown.cation].name} and ${M.ANIONS[unknown.anion].name}`]);
      return rows;
    }

    function build() {
      return [
        topbar(() => { state = fresh(); save(); redraw(build); }),
        el('h1', {}, 'Identifying two unknown ions'),
        el('p', { class: 'notice' }, `Lab code: ${code || '(none)'}. This is a simulation, not measured data.`),
        el('p', { class: 'plan' }, 'Your unknown solution contains one cation (barium, calcium, silver, copper(II), iron(II) or iron(III)) and one anion (chloride, bromide, iodide, hydroxide, acetate, carbonate, sulfate or phosphate). Plan your tests, then carry them out on samples of the unknown. You can take as many fresh samples as you need.'),
        state.submitted ? null : bench(),
        logTable(),
        state.submitted ? reviewPart() : answerForm(),
        el('div', { class: 'buttons' },
          el('button', { type: 'button', onclick: () => LabKit.download(`solubility-unknown-${slug(code)}.csv`, LabKit.toCSV(csvRows()), 'text/csv') }, 'Download results (CSV)'),
          el('button', { type: 'button', onclick: () => window.print() }, 'Print or save as PDF')),
        siteLink('unknown', 'Back to Part B on the Stage 6 Science Companion site'),
      ].flat(Infinity).filter(Boolean);
    }
    redraw(build);
  }

  // ---- start and teacher ----------------------------------------------------------------------------------------
  function startScreen(app) {
    const code = el('input', { id: 'lab-code', type: 'text', value: stores.unknown.get('code') || '', autocomplete: 'off', maxlength: '60' });
    app.append(
      el('h1', {}, 'Virtual solubility lab'),
      el('p', { class: 'lead' }, 'Mix solutions on a spotting tile to see which pairs of ions form a precipitate, and use what you learn to identify the ions in an unknown solution.'),
      el('div', { class: 'cards' },
        el('section', { class: 'card' }, el('h2', {}, 'Predicting precipitates'), el('p', {}, 'Year 11 Chemical Reactions. Predict with the solubility rules, then test 5 metal solutions against 4 sodium compounds.'),
          el('button', { type: 'button', class: 'primary', onclick: () => show('predict') }, 'Start predicting')),
        el('section', { class: 'card' }, el('h2', {}, 'Constructing solubility rules'), el('p', {}, 'Year 12 Equilibrium, Part A. Test 6 cations against 8 anions, then write your own rules.'),
          el('button', { type: 'button', class: 'primary', onclick: () => show('rules') }, 'Start the grid')),
        el('section', { class: 'card' }, el('h2', {}, 'Identifying an unknown'), el('p', {}, 'Year 12 Equilibrium, Part B. Find the cation and anion in an unknown solution.'),
          el('div', { class: 'field' }, el('label', { for: 'lab-code' }, 'Lab code'), code,
            el('p', { class: 'aside' }, 'Any word you like. The same word always gives the same unknown, so you can come back to it.')),
          el('button', { type: 'button', class: 'primary', onclick: () => { stores.unknown.set('code', code.value); show('unknown'); } }, 'Start the unknown')),
        el('section', { class: 'card' }, el('h2', {}, 'Using Ksp'), el('p', {}, 'Year 12 Equilibrium. The rules say “insoluble”, but how much really dissolves? Mix weak and strong solutions and use Ksp to tell if a solid will form.'),
          el('p', {}, el('a', { href: KSP, target: '_blank', rel: 'noopener' }, 'Open Will It Precipitate? (new tab)')))),
      notice());
  }

  function teacherScreen(app) {
    const input = el('input', { id: 'teacher-code', type: 'text', value: stores.unknown.get('code') || '', autocomplete: 'off' });
    const out = el('dl', { class: 'teacher-values' });
    const showValues = () => {
      const u = M.unknownFor(input.value);
      out.replaceChildren(el('dt', {}, 'The unknown contains'),
        el('dd', {}, el('output', { 'data-key': 'unknown' }, `${M.CATIONS[u.cation].name} and ${M.ANIONS[u.anion].name}`)));
    };
    input.addEventListener('input', showValues);
    app.append(el('button', { type: 'button', onclick: () => show('start') }, 'Back to start'), el('h1', {}, 'Teacher view'),
      el('p', { class: 'notice' }, 'This is not secret: a student who looks inside the file can find it. These labs are for learning and review, not for graded assessment.'),
      el('div', { class: 'field' }, el('label', { for: 'teacher-code' }, 'Lab code'), input), out);
    showValues();
  }

  // ---- the router -------------------------------------------------------------------------------------------------
  const SCREENS = { start: startScreen, predict: app => gridScreen(app, 'predict'), rules: app => gridScreen(app, 'rules'), unknown: unknownScreen, teacher: teacherScreen };
  const here = () => { const f = location.hash.replace('#', '').toLowerCase(); return SCREENS[f] ? f : 'start'; };
  function render() {
    const app = document.getElementById('app');
    document.body.dataset.mode = here();
    app.replaceChildren();
    SCREENS[here()](app);
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function show(name) { location.hash = name === 'start' ? '' : name; render(); }
  window.addEventListener('hashchange', () => { if (document.body.dataset.mode !== here()) render(); });
  render();
})();
