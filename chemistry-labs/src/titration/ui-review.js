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

  // Which titre a careful student uses: skip the rough one, then average the last two that agree within 0.10 mL
  // (the same rule as Learn mode). Without two that agree, the last accurate titre.
  function titreForWorking(titres) {
    const accurate = titres.length > 1 ? titres.slice(1) : titres;
    if (accurate.length === 0) return null;
    for (let i = accurate.length - 1; i > 0; i--) {
      if (Math.abs(accurate[i] - accurate[i - 1]) <= 0.10 + 1e-9) {
        return { titre: (accurate[i] + accurate[i - 1]) / 2, words: `the average of your concordant titres ${accurate[i - 1].toFixed(2)} and ${accurate[i].toFixed(2)} mL` };
      }
    }
    const last = accurate[accurate.length - 1];
    return { titre: last, words: `your last titre, ${last.toFixed(2)} mL (no two accurate titres agreed within 0.10 mL)` };
  }

  // "Check your working": the calculation done from the student's OWN readings, shown only after they submit,
  // so they can compare it with their working. It is folded away until they open it.
  function workingCheck(state, choices) {
    const p4 = x => x.toPrecision(4);
    const std = TitrationModel.standard(state.code, choices);
    if (!std || std.error) return null;
    const reagents = TitrationModel.reagentsOf(choices);
    const acid = reagents.acid, base = reagents.base;
    const substance = choices.standard && choices.standard.substance;
    const carbonate = substance === 'na2co3' || substance === 'na2co3-10h2o';
    const stdName = { 'na2co3': 'Na₂CO₃', 'na2co3-10h2o': 'Na₂CO₃·10H₂O', naoh: 'NaOH', hcl: 'HCl' }[substance] || 'standard';
    const ratio = (carbonate ? 2 : 1) / acid.protons;
    const sections = [];

    const used2 = titreForWorking(titresOf(state, 2));
    if (used2 === null) return null;
    const nStd = std.assumedC * 0.025;
    const nAcid = ratio * nStd;
    const cAcid = nAcid / (used2.titre / 1000);
    sections.push(el('div', {}, el('h4', {}, `Step 2: ${acid.name}`), el('ol', { class: 'steps-list' },
      el('li', {}, `Moles of ${stdName} in the 25.00 mL aliquot: n = C × V = ${p4(std.assumedC)} × 0.02500 = ${p4(nStd)} mol`),
      el('li', {}, `Mole ratio ${acid.formula} : ${stdName} = ${ratio >= 1 ? `${ratio} : 1` : `1 : ${1 / ratio}`}${acid.protons === 2 ? ' (each H₂SO₄ gives two H⁺)' : ''}, so n(${acid.formula}) = ${p4(nAcid)} mol`),
      el('li', {}, `Titre: ${used2.words}`),
      el('li', {}, `C(${acid.formula}) = n ÷ V = ${p4(nAcid)} ÷ ${(used2.titre / 1000).toFixed(5)} = `, el('strong', {}, `${p4(cAcid)} mol/L`)))));

    const steps = TitrationModel.stepsOf(choices);
    let cBase = null;
    if (steps.includes(3)) {
      const used3 = titreForWorking(titresOf(state, 3));
      if (used3 !== null) {
        const nA = cAcid * used3.titre / 1000;
        const nB = acid.protons * nA;
        cBase = nB / 0.025;
        sections.push(el('div', {}, el('h4', {}, `Step 3: ${base.name}`), el('ol', { class: 'steps-list' },
          el('li', {}, `Titre of ${acid.formula}: ${used3.words}`),
          el('li', {}, `Moles of ${acid.formula}: n = C × V = ${p4(cAcid)} × ${(used3.titre / 1000).toFixed(5)} = ${p4(nA)} mol (using the Step 2 value from your readings)`),
          el('li', {}, `Mole ratio ${base.formula} : ${acid.formula} = ${acid.protons} : 1, so n(${base.formula}) = ${p4(nB)} mol`),
          el('li', {}, `C(${base.formula}) = n ÷ V = ${p4(nB)} ÷ 0.02500 = `, el('strong', {}, `${p4(cBase)} mol/L`)))));
      }
    }
    if (steps.includes(4) && cBase !== null) {
      const used4 = titreForWorking(titresOf(state, 4));
      if (used4 !== null) {
        const nB = cBase * used4.titre / 1000;
        const cDiluted = nB / 0.025;
        const cVinegar = cDiluted * TitrationModel.DILUTION;
        sections.push(el('div', {}, el('h4', {}, 'Step 4: ethanoic acid in the vinegar'), el('ol', { class: 'steps-list' },
          el('li', {}, `Titre of NaOH: ${used4.words}`),
          el('li', {}, `Moles of NaOH: n = ${p4(cBase)} × ${(used4.titre / 1000).toFixed(5)} = ${p4(nB)} mol, which equals n(CH₃COOH) (1 : 1)`),
          el('li', {}, `Diluted vinegar: C = ${p4(nB)} ÷ 0.02500 = ${p4(cDiluted)} mol/L`),
          el('li', {}, `Undo the dilution (25.00 mL made up to 250.0 mL, ×${TitrationModel.DILUTION}): `, el('strong', {}, `${p4(cVinegar)} mol/L`)))));
      }
    }
    return el('details', { class: 'review-step working-check' },
      el('summary', {}, el('strong', {}, 'Check your working: the calculation from your own readings')),
      el('p', { class: 'aside' }, 'This uses the numbers you recorded, so it shows what your readings give, not the true value. If your answer is different, compare each line with your working.'),
      sections);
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
    const rows = () => TitrationReview.reportRows(state.code, choices, state.answers, result, extras()).concat(TitrationPlan.reportRows(state, choices));
    const fileName = () => `titration-results-${slug(state.name) || slug(state.code) || 'lab'}.csv`;
    return [
      el('h2', {}, 'Your review'),
      el('p', { class: 'lead' }, 'Here is what each of your decisions did to your answers. Nothing was marked while you worked.'),
      reportId,
      el('div', { class: 'field' }, el('label', { for: 'student-name' }, 'Your name (optional)'), nameBox,
        el('p', { class: 'aside' }, 'It goes on the printed report and in the spreadsheet, and nowhere else. It stays on this device.')),
      el('div', { class: 'table-wrap' }, summary),
      LabPerform.stepsOf(state).map(readings),
      TitrationPlan.reviewSection(state, choices),
      state.notes ? el('section', { class: 'review-step' }, el('h3', {}, 'Your working'), el('p', { class: 'working' }, state.notes)) : null,
      workingCheck(state, choices),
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
