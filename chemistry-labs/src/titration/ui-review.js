// The review screen: shown after "Submit my answers". Everything here is about what the student did, never a grade.
(function () {
  const { el, download, toCSV } = LabKit;
  const SITE_BASE = 'https://senior-science-website.pages.dev/chemistry/year-12/acid-base-reactions/'; // site-link
  const KIND_WORDS = { fault: 'Affected your result', harmless: 'No effect', fine: 'Done properly' };

  function titreOfRun(run) {
    const initial = Calc.parseNumber(run.initial, { allowZero: true });
    const final = Calc.parseNumber(run.final, { allowZero: true });
    return initial.value !== undefined && final.value !== undefined ? Number((final.value - initial.value).toFixed(2)) : null;
  }

  // The titres the student wrote down: final reading minus initial reading, for each finished run.
  function titresOf(state, n) {
    return state.runs[n].filter(run => run.finished).map(titreOfRun).filter(titre => titre !== null && titre > 0);
  }

  function percentWords(percent) {
    return percent === null ? 'not worked out' : `${percent >= 0 ? '+' : '-'}${Math.abs(percent).toFixed(1)}%`;
  }

  // "Zoë, Year 12" -> "zoe-year-12", for the name of the downloaded file.
  function slug(text) {
    return String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  }

  function reviewView(state) {
    const store = LabPerform.storeOf(state);
    const choices = LabPerform.buildChoices(state);
    const titres = Object.fromEntries(LabPerform.stepsOf(state).map(n => [n, titresOf(state, n)]));
    const result = TitrationReview.review(state.code, choices, state.answers, titres);
    const label = index => (index === 0 ? 'Rough' : `Trial ${index}`);

    const identity = () => `${state.name ? `Name: ${state.name} · ` : ''}Lab code: ${state.code || '(none)'}`;
    const reportId = el('p', { id: 'report-id', class: 'report-id' }, identity());
    const nameBox = el('input', { id: 'student-name', type: 'text', value: state.name || '', autocomplete: 'name', maxlength: '60',
      oninput: event => { state.name = event.target.value; store.set('state', state); reportId.textContent = identity(); } });

    const summary = el('table', { class: 'summary' },
      el('caption', {}, 'Your answers against the true values'),
      el('thead', {}, el('tr', {}, ['Quantity', 'Your answer (mol/L)', 'True value (mol/L)', 'Difference', 'Last three titres concordant']
        .map(heading => el('th', { scope: 'col' }, heading)))),
      el('tbody', {}, result.steps.map(step => el('tr', {},
        el('th', { scope: 'row' }, `Step ${step.which}: ${step.quantity}`),
        el('td', {}, step.typed === null ? 'no answer' : String(step.typed)),
        el('td', {}, String(step.trueValue)),
        el('td', {}, step.percentDifference === null ? '' : percentWords(step.percentDifference)),
        el('td', {}, step.concordant ? 'Yes' : `No (${step.titreCount} recorded)`)))));

    const readings = n => {
      const runs = state.runs[n].filter(run => run.finished);
      if (runs.length === 0) return null;
      return el('div', { class: 'table-wrap' }, el('table', { class: 'readings' },
        el('caption', {}, `Your readings, step ${n}`),
        el('thead', {}, el('tr', {}, ['Titration', 'Initial reading (mL)', 'Final reading (mL)', 'Titre (mL)'].map(h => el('th', { scope: 'col' }, h)))),
        el('tbody', {}, runs.map((run, index) => {
          const titre = titreOfRun(run);
          return el('tr', {}, el('th', { scope: 'row' }, label(index)), el('td', {}, run.initial), el('td', {}, run.final), el('td', {}, titre === null ? '' : titre.toFixed(2)));
        }))));
    };

    const timeline = step => el('section', { class: 'review-step' },
      el('h3', {}, `Step ${step.which}: ${step.quantity}`),
      step.carried && step.carried.direction !== 'none'
        ? el('p', { class: 'carried' }, step.which === 3
          ? `Carried over from Step 2: your standardised acid was about ${Math.abs(step.carried.percent).toFixed(1)}% ${step.carried.direction}, so your ${step.quantity} answer is about ${Math.abs(step.carried.percent).toFixed(1)}% ${step.carried.direction} because of it.`
          : `Carried over from Steps 2 and 3: your standardised sodium hydroxide made your vinegar answer about ${Math.abs(step.carried.percent).toFixed(1)}% ${step.carried.direction}.`)
        : null,
      step.titreNote ? el('p', { class: 'carried titre-note' }, step.titreNote) : null,
      el('ol', { class: 'timeline' }, step.items.map(item => el('li', { class: `decision kind-${item.kind}` },
        el('p', {}, el('strong', {}, item.decision), ' (you chose: ', item.chose, ') ',
          el('span', { class: 'badge' }, KIND_WORDS[item.kind])),
        el('p', {}, item.explanation),
        item.kind === 'fault' || item.kind === 'harmless' ? el('p', { class: 'aside' },
          el('a', { href: SITE_BASE + item.link, target: '_blank', rel: 'noopener' }, 'Read more on the site')) : null))));

    const extras = () => ({ name: state.name, runs: state.runs, notes: state.notes });
    const rows = () => TitrationReview.reportRows(state.code, choices, state.answers, result, extras());
    const fileName = () => `titration-results-${slug(state.name) || slug(state.code) || 'lab'}.csv`;
    return [
      el('h2', {}, 'Your review'),
      el('p', { class: 'lead' }, 'Here is what each of your decisions did to your answers. Nothing was marked while you worked.'),
      reportId,
      el('div', { class: 'field' }, el('label', { for: 'student-name' }, 'Your name (optional)'), nameBox,
        el('p', { class: 'aside' }, 'It goes on the printed report and in the spreadsheet, and nowhere else. It stays on this device.')),
      el('div', { class: 'table-wrap' }, summary),
      LabPerform.stepsOf(state).map(readings),
      state.notes ? el('section', { class: 'review-step' }, el('h3', {}, 'Your working'), el('p', { class: 'working' }, state.notes)) : null,
      result.steps.map(timeline),
      el('div', { class: 'buttons' },
        el('button', { type: 'button', onclick: () => { store.remove('state'); LabApp.render(); } }, 'Try again with the same unknowns'),
        el('button', { type: 'button', onclick: () => {
          store.set('code', 'lab-' + Math.random().toString(36).slice(2, 8)); store.remove('state'); LabApp.render(); } }, 'New unknowns'),
        el('button', { type: 'button', onclick: () => download(fileName(), toCSV(rows()), 'text/csv') }, 'Download results (CSV)'),
        el('button', { type: 'button', onclick: () => window.print() }, 'Print or save as PDF')),
    ].flat().filter(Boolean);
  }

  LabPerform.reviewView = reviewView;
})();
