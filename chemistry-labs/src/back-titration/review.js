// The review after "Submit": for each decision, the model replays every sample with only that decision corrected,
// and the change in the average percentage is that decision's effect. Nothing is guessed.
(function () {
  const DROP_ML = 0.05;
  const NO_EFFECT = 0.15;                  // percentage points: below this, a decision made no measurable difference
  const SAFE_MASS_G = 0.400;               // what a corrected sample would have weighed
  const TITRE_RANGE_ML = [15, 35];
  const LINKS = {
    back: 'quantitative-analysis/#back-titrations',
    technique: 'quantitative-analysis/#doing-a-titration-accurately',
    indicator: 'quantitative-analysis/#equivalence-point-and-end-point',
  };
  const M = () => globalThis.BackModel;
  const roundDrop = x => Number((Math.round(x / DROP_ML) * DROP_ML).toFixed(2));
  const RINSE = { titrant: 'the sodium hydroxide', acid: 'the hydrochloric acid', water: 'distilled water', nothing: 'nothing' };

  function offsetsOf(code, choices) {
    return choices.samples.map(st => {
      const end = M().sample(code, choices, st.massG).trueEndMl;
      return end === null || end === undefined ? 0 : Number((st.stopAtMl - roundDrop(end)).toFixed(2));
    });
  }

  // Each sample stopped at the colour change wherever the apparatus now puts it, keeping the student's own over- or undershoot.
  function replay(code, choices, offsets) {
    const copy = structuredClone(choices);
    copy.samples.forEach((st, i) => {
      const end = M().sample(code, copy, st.massG).trueEndMl;
      if (end !== null && end !== undefined) st.stopAtMl = Math.max(0, Number((roundDrop(end) + offsets[i]).toFixed(2)));
    });
    return M().studentAnswer(code, copy).mean;
  }

  const DECISIONS = [
    { id: 'excess', label: 'Mass of eggshell: was the HCl in excess?', link: LINKS.back,
      chose: (c, code) => {
        const short = c.samples.filter(st => !M().flaskOf(code, c, st.massG).inExcess).length;
        return short ? `${short} of ${c.samples.length} samples too heavy` : 'every sample left HCl over';
      },
      isFault: (c, code) => c.samples.some(st => !M().flaskOf(code, c, st.massG).inExcess),
      fix: (c, code) => { c.samples.forEach(st => { if (!M().flaskOf(code, c, st.massG).inExcess) st.massG = SAFE_MASS_G; }); },
      explain: () => 'For a back titration the HCl must be in excess, so that all the calcium carbonate reacts and the carbonate is the limiting reagent. With too much eggshell the HCl ran out first: some carbonate never reacted, so less reacted than the eggshell contained. 50.00 mL of 0.2 mol/L HCl is 0.0100 mol, enough for 0.00500 mol (0.500 g) of calcium carbonate, so a sample of about 0.40 g leaves a sensible excess.' },
    { id: 'warmed', label: 'Warming until the fizzing stopped', link: LINKS.back,
      chose: c => (c.prep.warmed ? 'warmed until the fizzing stopped' : 'did not warm'),
      isFault: c => !c.prep.warmed, fix: c => { c.prep.warmed = true; },
      explain: () => 'Lumps of eggshell react slowly. If you titrate before the fizzing has stopped, some calcium carbonate has not yet used up its HCl, so more HCl is left over, the titre is larger, and you calculate too little calcium carbonate.' },
    { id: 'cooled', label: 'Cooling before titrating', link: LINKS.back,
      chose: c => (c.prep.cooled ? 'cooled first' : 'titrated while warm'),
      isFault: c => !c.prep.cooled, fix: c => { c.prep.cooled = true; },
      explain: () => 'Some HCl escapes from a warm solution, so less is left to titrate. A smaller titre makes it look as if more HCl reacted, so you calculate too much calcium carbonate. Cool the flask to room temperature first.' },
    { id: 'pipette', label: 'Rinsing the pipette for the HCl', link: LINKS.technique,
      chose: c => RINSE[c.prep.pipette.rinsedWith],
      isFault: c => c.prep.pipette.rinsedWith !== 'acid', fix: c => { c.prep.pipette.rinsedWith = 'acid'; },
      explain: () => 'Rinse the pipette with the solution it will deliver. Water left inside dilutes the HCl, so less than the 50.00 mL × concentration you assume goes into the flask. Long and thin? Rinse with what goes within.' },
    { id: 'flask', label: 'Rinsing the conical flasks', link: LINKS.technique,
      chose: c => RINSE[c.prep.flask.rinsedWith],
      harmless: c => c.prep.flask.rinsedWith !== 'acid',
      isFault: c => c.prep.flask.rinsedWith === 'acid', fix: c => { c.prep.flask.rinsedWith = 'water'; },
      explain: c => (c.prep.flask.rinsedWith === 'acid'
        ? 'Rinsing the flask with HCl leaves extra acid behind, more than the 50.00 mL you pipetted, so more is left over and you calculate too little calcium carbonate.'
        : 'Water left in the flask does not change the moles of HCl or eggshell in it, so it has no effect. Round or fat? Water rinses that!') },
    { id: 'burette', label: 'Rinsing the burette', link: LINKS.technique,
      chose: c => RINSE[c.prep.burette.rinsedWith],
      isFault: c => c.prep.burette.rinsedWith !== 'titrant', fix: c => { c.prep.burette.rinsedWith = 'titrant'; },
      explain: () => 'Rinse the burette with the sodium hydroxide. Water on the walls dilutes it, so the titre is larger, it looks as if more HCl was left over, and you calculate too little calcium carbonate.' },
    { id: 'funnel', label: 'Removing the funnel', link: LINKS.technique,
      chose: c => (c.prep.burette.funnelLeftIn ? 'left in the burette' : 'removed after filling'),
      isFault: c => c.prep.burette.funnelLeftIn, fix: c => { c.prep.burette.funnelLeftIn = false; },
      explain: () => 'A funnel left in the burette drips extra solution in while you titrate, so the reading drops by less than the volume delivered and your titre reads too small.' },
    { id: 'air', label: 'Removing the air from the nozzle', link: LINKS.technique,
      chose: c => (c.prep.burette.bubbleRemoved ? 'ran titrant through' : 'left the air in'),
      isFault: c => !c.prep.burette.bubbleRemoved, fix: c => { c.prep.burette.bubbleRemoved = true; },
      explain: () => 'An air bubble in the nozzle leaves as you titrate, so the reading drops by more than the liquid delivered and your titre reads too large.' },
    { id: 'indicator', label: 'Choosing the indicator', link: LINKS.indicator,
      chose: c => (Chem.INDICATORS[c.prep.indicator] || {}).label || 'none',
      isFault: c => c.prep.indicator !== 'phenolphthalein', fix: c => { c.prep.indicator = 'phenolphthalein'; },
      explain: c => (c.prep.indicator === 'methylOrange'
        ? 'Leftover HCl titrated with NaOH is strong acid with strong base, but methyl orange (pH 3.1 to 4.4) starts to change while there is still some acid left, so the titre is a little small. Phenolphthalein (or bromothymol blue) changes within a drop of the equivalence point.'
        : 'Strong acid with strong base: the pH jumps so steeply that phenolphthalein or bromothymol blue gives the end point within a drop.') },
    { id: 'stop', label: 'Stopping at the end point', link: LINKS.technique, perSample: true,
      chose: (c, code, ctx) => { const worst = Math.max(...ctx.offsets.map(Math.abs)); return worst < 0.10 ? 'at the colour change' : `up to ${worst.toFixed(2)} mL from it`; },
      isFault: (c, code, ctx) => ctx.offsets.some(o => Math.abs(o) >= 0.10),
      fix: (c, code, ctx) => { ctx.offsets = ctx.offsets.map(() => 0); },
      explain: () => 'Add the last millilitre drop by drop, swirling, and stop at the first lasting faint pink. Going past makes a titre too large; stopping short makes it too small.' },
    { id: 'reading', label: 'Reading the burette', link: LINKS.technique,
      chose: () => 'your readings',
      isFault: c => c.samples.some(st => Math.abs(st.readError || 0) >= 0.05),
      fix: c => { c.samples.forEach(st => { st.readError = 0; }); },
      explain: () => 'A titre you wrote down differed from the burette. Read the bottom of the meniscus at eye level, to the nearest 0.05 mL.' },
  ];

  function review(code, choices, typedPercent, titres) {
    const truth = M().givens(code).percent;
    const offsets = offsetsOf(code, choices);
    const base = replay(code, choices, offsets);
    const items = DECISIONS.map(d => {
      const ctx = { offsets: [...offsets] };
      const fixed = structuredClone(choices);
      d.fix(fixed, code, ctx);
      const fixedAnswer = replay(code, fixed, ctx.offsets);
      const change = base === null || fixedAnswer === null ? null : base - fixedAnswer;    // percentage points
      const direction = change === null || Math.abs(change) < NO_EFFECT ? 'none' : change > 0 ? 'high' : 'low';
      const harmless = Boolean(d.harmless && d.harmless(choices));
      const fault = Boolean(d.isFault(choices, code, { offsets }));
      const kind = harmless ? 'harmless' : fault || (change !== null && Math.abs(change) >= 0.5) ? 'fault' : 'fine';
      const text = d.explain(choices);
      const size = kind === 'fault' && change !== null
        ? (direction === 'none' ? ' This made no measurable difference this time.' : ` This made your answer about ${Math.abs(change).toFixed(1)} percentage points ${direction}.`) : '';
      return { decision: d.label, chose: d.chose(choices, code, { offsets }), kind, change, direction,
               explanation: kind === 'fault' ? text + size : kind === 'harmless' ? text : 'This was done properly.', link: d.link };
    });
    const recorded = titres || [];
    const small = recorded.filter(t => t < TITRE_RANGE_ML[0]).length, large = recorded.filter(t => t > TITRE_RANGE_ML[1]).length;
    const titreNote = small ? `${small === 1 ? 'One' : small} of your titres ${small === 1 ? 'was' : 'were'} under ${TITRE_RANGE_ML[0]} mL. A small titre means little HCl was left over: the uncertainty of each burette reading is a larger share of it, and with a heavier sample the HCl can run out altogether. A lighter sample leaves more HCl over.`
      : large ? `${large === 1 ? 'One' : large} of your titres ${large === 1 ? 'was' : 'were'} over ${TITRE_RANGE_ML[1]} mL, so little calcium carbonate reacted and the subtraction is of two nearly equal numbers. A heavier sample (still leaving HCl over) gives a more reliable result.` : null;
    return {
      typed: typedPercent, truth, fromRecord: base,
      difference: typedPercent === null ? null : typedPercent - truth,
      perSample: M().studentAnswer(code, choices).per,
      items, titreNote,
    };
  }

  function reportRows(code, choices, result, extras) {
    const more = extras || {};
    const g = M().givens(code);
    const rows = [['Virtual back titration lab'], ['Simulation, not measured data']];
    if (more.name) rows.push(['Name', more.name]);
    rows.push(['Lab code', code], ['Concentration of HCl (mol/L)', g.hclC], ['Concentration of NaOH (mol/L)', g.naohC], ['']);
    rows.push(['Your answer (% CaCO3)', result.typed === null ? '' : result.typed], ['True value (% CaCO3)', result.truth], ['']);
    rows.push(['Sample', 'Mass of eggshell (g)', 'Initial reading (mL)', 'Final reading (mL)', 'Titre (mL)']);
    (more.runs || []).forEach((run, i) => rows.push([i + 1, run.massG, run.initial, run.final, run.titre === null ? '' : run.titre.toFixed(2)]));
    if (more.notes) rows.push([''], ['Working'], [more.notes]);
    rows.push([''], ['Your decisions'], ['Decision', 'You chose', 'Kind', 'Effect on your answer', 'What happened']);
    for (const item of result.items) {
      rows.push([item.decision, item.chose, item.kind === 'fault' ? 'affected your result' : item.kind === 'harmless' ? 'no effect' : 'fine',
        item.change === null ? 'not measurable' : item.direction === 'none' ? 'none' : `${Math.abs(item.change).toFixed(1)} points ${item.direction}`, item.explanation]);
    }
    return rows;
  }

  globalThis.BackReview = { review, reportRows, LINKS };
})();
