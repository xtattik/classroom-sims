// The review a student sees after submitting. For every decision they made, the model replays the WHOLE run with
// only that decision corrected, and the difference in the answer is that decision's effect. Nothing is guessed:
// the review shows exactly what each choice did.
(function () {
  const DROP_ML = 0.05;
  const CONCORDANT_ML = 0.10;
  const NO_EFFECT_PERCENT = 0.15;       // below this, a decision made no measurable difference
  const LINKS = {
    standard: 'quantitative-analysis/#primary-standards',
    technique: 'quantitative-analysis/#doing-a-titration-accurately',
    indicator: 'quantitative-analysis/#equivalence-point-and-end-point',
  };
  const M = () => globalThis.TitrationModel;
  const roundDrop = x => Number((Math.round(x / DROP_ML) * DROP_ML).toFixed(2));
  // The unknown acid (step 2) or base (step 3) in this run.
  const quantity = (n, choices) => {
    const r = M().reagentsOf(choices);
    return n === 2 ? r.acid.name : n === 3 ? r.base.name : 'ethanoic acid in the vinegar';
  };
  const VINEGAR_RINSE = { solution: 'the vinegar', water: 'distilled water', nothing: 'nothing' };
  const VOLUMETRIC_RINSE = { water: 'distilled water', vinegar: 'the vinegar', nothing: 'nothing' };
  const TITRE_RANGE_ML = [20, 30];
  const carbonateLike = substance => substance === 'na2co3' || substance === 'na2co3-10h2o';

  // How far past (or short of) the colour change each titration was stopped.
  function stopOffsets(code, choices) {
    const offsets = {};
    for (const n of M().stepsOf(choices)) {
      const end = M().step(code, choices, n).trueEndMl;
      offsets[n] = end === null || end === undefined ? 0 : Number((choices.steps[n].stopAtMl - roundDrop(end)).toFixed(2));
    }
    return offsets;
  }

  // The student stops at the colour change wherever the apparatus puts it, keeping their own habit of over- or undershooting.
  function restop(code, choices, offsets) {
    const copy = structuredClone(choices);
    for (const n of M().stepsOf(copy)) {
      const end = M().step(code, copy, n).trueEndMl;
      if (end !== null && end !== undefined) copy.steps[n].stopAtMl = Number((roundDrop(end) + offsets[n]).toFixed(2));
    }
    return copy;
  }

  function direction(percent) {
    if (percent === null || Math.abs(percent) < NO_EFFECT_PERCENT) return 'none';
    return percent > 0 ? 'high' : 'low';
  }

  function sizeWords(effect, n, choices) {
    if (effect.percent === null) return '';
    if (effect.direction === 'none') return ' This made no measurable difference to your answer this time.';
    return ` This made your ${quantity(n, choices)} answer about ${Math.abs(effect.percent).toFixed(1)}% ${effect.direction}.`;
  }

  const SUBSTANCE_NAMES = { na2co3: 'anhydrous sodium carbonate', naoh: 'sodium hydroxide pellets',
    'na2co3-10h2o': 'sodium carbonate decahydrate', hcl: 'concentrated hydrochloric acid' };
  const RINSE_NAMES = { titrant: 'the solution it holds', solution: 'the solution it delivers', water: 'distilled water', nothing: 'nothing' };
  const INDICATOR_LABELS = () => Object.fromEntries(Object.entries(Chem.INDICATORS).map(([k, v]) => [k, v.label]));

  // ---- the decisions, in the order a student makes them -------------------------------------------------
  // scope 'standard' belongs to step 2 (the standard is made once); the rest are made in each titration.
  const DECISIONS = [
    { id: 'substance', scope: 'standard', label: 'Choosing the standard', link: LINKS.standard,
      chose: c => SUBSTANCE_NAMES[c.standard.substance] || 'something else',
      isFault: c => c.standard.substance !== 'na2co3',
      fix: (c, n, ctx) => {
        c.standard.substance = 'na2co3';
        c.standard.dried = true;
        if (!carbonateLike(ctx.substance)) c.steps[2].indicator = 'methylOrange';     // the indicator that suits carbonate
        // The same intended titre: carbonate takes two HCl per mole where NaOH takes one.
        const hclPerMole = ctx.substance === 'na2co3' || ctx.substance === 'na2co3-10h2o' ? 2 : 1;
        c.standard.weighedG = (ctx.assumedC * hclPerMole / 2) * 0.25 * Chem.molarMass('Na2CO3');
      },
      explain: c => ({
        naoh: 'Sodium hydroxide is not a primary standard: it absorbs water and carbon dioxide from the air, so the mass you weighed was not all NaOH and the real concentration was lower than you calculated.',
        'na2co3-10h2o': 'Sodium carbonate decahydrate loses water to the air, so you cannot be sure how much water each formula unit carries. The real number of moles was not what the mass suggests.',
        hcl: 'Hydrochloric acid is not a primary standard (HCl gas escapes), and an acid cannot standardise an acid: with acid in both the flask and the burette there is no colour change to find, so this titration had no end point.',
      }[c.standard.substance] || 'This substance is not a good primary standard.') },
    { id: 'dried', scope: 'standard', label: 'Drying the solid', link: LINKS.standard,
      applies: c => c.standard.substance === 'na2co3',
      chose: c => (c.standard.dried ? 'dried first' : 'not dried'),
      isFault: c => !c.standard.dried,
      fix: c => { c.standard.dried = true; },
      explain: () => 'Anhydrous sodium carbonate absorbs water from the air. If it is not dried first, part of the mass you weigh is water, so there are fewer moles than you calculate.' },
    { id: 'beaker', scope: 'standard', label: 'Rinsing the beaker into the flask', link: LINKS.technique,
      chose: c => (c.standard.beakerRinsedIn ? 'rinsed into the flask' : 'not rinsed in'),
      isFault: c => !c.standard.beakerRinsedIn,
      fix: c => { c.standard.beakerRinsedIn = true; },
      explain: () => 'Some of the solution stays on the beaker. If the beaker is not rinsed into the flask, some of the standard never reaches it, so the real concentration is lower than you calculate.' },
    { id: 'fill', scope: 'standard', label: 'Making up to the mark', link: LINKS.technique,
      chose: c => { const f = c.standard.fill; return f === 'mark' || !f ? 'exactly on the mark' : f.overMl ? `${f.overMl.toFixed(1)} mL over the mark` : `${(f.underMl || 0).toFixed(1)} mL short of the mark`; },
      isFault: c => c.standard.fill !== 'mark' && Boolean(c.standard.fill),
      fix: c => { c.standard.fill = 'mark'; },
      explain: c => `The bottom of the meniscus must sit on the mark. Your flask held ${c.standard.fill.overMl ? `${c.standard.fill.overMl.toFixed(1)} mL more` : `${(c.standard.fill.underMl || 0).toFixed(1)} mL less`} than 250.0 mL, so the concentration was not what you calculated.` },
    { id: 'dilutionPipette', scope: 'dilution', label: 'Rinsing the pipette for the vinegar', link: LINKS.technique,
      chose: c => VINEGAR_RINSE[c.vinegar.pipette.rinsedWith] || 'nothing',
      isFault: c => c.vinegar.pipette.rinsedWith !== 'solution',
      fix: c => { c.vinegar.pipette.rinsedWith = 'solution'; },
      explain: () => 'Rinse the pipette with the vinegar it will deliver. Water left inside dilutes the 25.00 mL you take, so less ethanoic acid goes into the volumetric flask than you assume. Long and thin? Rinse with what goes within.' },
    { id: 'volumetric', scope: 'dilution', label: 'Rinsing the volumetric flask', link: LINKS.technique,
      chose: c => VOLUMETRIC_RINSE[c.vinegar.volumetric.rinsedWith] || 'nothing',
      harmless: c => c.vinegar.volumetric.rinsedWith !== 'vinegar',
      isFault: c => c.vinegar.volumetric.rinsedWith === 'vinegar',
      fix: c => { c.vinegar.volumetric.rinsedWith = 'water'; },
      explain: c => (c.vinegar.volumetric.rinsedWith === 'vinegar'
        ? 'Rinsing the volumetric flask with vinegar leaves extra vinegar behind, so the diluted solution holds more ethanoic acid than the 25.00 mL you pipetted.'
        : 'Water left in the volumetric flask does not matter: you fill it with distilled water to the mark anyway. Round or fat? Water rinses that!') },
    { id: 'dilutionFill', scope: 'dilution', label: 'Making the diluted vinegar up to the mark', link: LINKS.technique,
      chose: c => { const f = c.vinegar.fill; return f === 'mark' || !f ? 'exactly on the mark' : f.overMl ? `${f.overMl.toFixed(1)} mL over the mark` : `${(f.underMl || 0).toFixed(1)} mL short of the mark`; },
      isFault: c => c.vinegar.fill !== 'mark' && Boolean(c.vinegar.fill),
      fix: c => { c.vinegar.fill = 'mark'; },
      explain: c => `The bottom of the meniscus must sit on the mark. Your flask held ${c.vinegar.fill.overMl ? `${c.vinegar.fill.overMl.toFixed(1)} mL more` : `${(c.vinegar.fill.underMl || 0).toFixed(1)} mL less`} than 250.0 mL, so the vinegar was not diluted exactly ten times.` },
    { id: 'burette', scope: 'step', label: 'Rinsing the burette', link: LINKS.technique,
      chose: (c, n) => RINSE_NAMES[c.steps[n].burette.rinsedWith],
      isFault: (c, n) => c.steps[n].burette.rinsedWith !== 'titrant',
      fix: (c, n) => { c.steps[n].burette.rinsedWith = 'titrant'; },
      explain: () => 'Rinse the burette with the solution it will hold. Water left on the walls dilutes the solution you pour in, so it is weaker than you think. Long and thin? Rinse with what goes within.' },
    { id: 'funnel', scope: 'step', label: 'Removing the funnel', link: LINKS.technique,
      chose: (c, n) => (c.steps[n].burette.funnelLeftIn ? 'left in the burette' : 'removed after filling'),
      isFault: (c, n) => c.steps[n].burette.funnelLeftIn,
      fix: (c, n) => { c.steps[n].burette.funnelLeftIn = false; },
      explain: () => 'A funnel left in the burette can drip into it while you titrate. The liquid level rises, so your final reading is too low.' },
    { id: 'air', scope: 'step', label: 'Removing the air from the nozzle', link: LINKS.technique,
      chose: (c, n) => (c.steps[n].burette.bubbleRemoved ? 'ran titrant through' : 'left the air in'),
      isFault: (c, n) => !c.steps[n].burette.bubbleRemoved,
      fix: (c, n) => { c.steps[n].burette.bubbleRemoved = true; },
      explain: () => 'An air bubble in the nozzle leaves as you titrate, so the burette reading drops by more than the liquid delivered and your titre reads too large.' },
    { id: 'pipette', scope: 'step', label: 'Rinsing the pipette', link: LINKS.technique,
      chose: (c, n) => RINSE_NAMES[c.steps[n].pipette.rinsedWith],
      isFault: (c, n) => c.steps[n].pipette.rinsedWith !== 'solution',
      fix: (c, n) => { c.steps[n].pipette.rinsedWith = 'solution'; },
      explain: () => 'Rinse the pipette with the solution it will deliver. Water left inside dilutes the aliquot, so it holds fewer moles than 25.00 mL should. Long and thin? Rinse with what goes within.' },
    { id: 'flask', scope: 'step', label: 'Rinsing the conical flask', link: LINKS.technique,
      chose: (c, n) => RINSE_NAMES[c.steps[n].flask.rinsedWith],
      harmless: (c, n) => c.steps[n].flask.rinsedWith !== 'solution',
      isFault: (c, n) => c.steps[n].flask.rinsedWith === 'solution',
      fix: (c, n) => { c.steps[n].flask.rinsedWith = 'water'; },
      explain: (c, n) => (c.steps[n].flask.rinsedWith === 'solution'
        ? 'Rinsing the flask with the solution leaves extra moles of it behind, so more titrant is needed than the 25.00 mL aliquot alone requires.'
        : 'Water left in the conical flask does not change the number of moles you pipette into it, so it has no effect. Round or fat? Water rinses that!') },
    { id: 'indicator', scope: 'step', label: 'Choosing the indicator', link: LINKS.indicator,
      chose: (c, n) => INDICATOR_LABELS()[c.steps[n].indicator] || 'none',
      isFault: (c, n) => (n === 4 ? c.steps[n].indicator !== 'phenolphthalein'
        : n === 2 && carbonateLike(c.standard.substance) && c.steps[n].indicator !== 'methylOrange'),
      fix: (c, n) => { c.steps[n].indicator = n === 2 && carbonateLike(c.standard.substance) ? 'methylOrange' : 'phenolphthalein'; },
      explain: (c, n, ctx) => {
        if (n === 4) {
          const ind = Chem.INDICATORS[c.steps[n].indicator];
          const where = c.steps[n].indicator !== 'phenolphthalein' && ctx.end !== null && ctx.fixedEnd !== null
            ? ` Yours changed colour at about ${ctx.end.toFixed(1)} mL, but the equivalence point is at about ${ctx.fixedEnd.toFixed(1)} mL.` : '';
          return `Ethanoic acid is a weak acid. Titrated with sodium hydroxide, the solution at the equivalence point contains ethanoate ions, a weak base, so its pH is about 8.7. Phenolphthalein (pH 8.3 to 10.0) suits it. ${ind ? ind.label : 'Your indicator'} changes between pH ${ind ? ind.low : '?'} and ${ind ? ind.high : '?'}.${where}`;
        }
        if (n === 3 || !carbonateLike(c.standard.substance)) return 'For a strong acid with a strong base the pH jumps so steeply that any of the three indicators gives the end point within a drop or two.';
        const ind = Chem.INDICATORS[c.steps[n].indicator];
        const where = ctx.end !== null && ctx.fixedEnd !== null ? ` Yours changed colour at about ${ctx.end.toFixed(1)} mL, but the second equivalence point is at about ${ctx.fixedEnd.toFixed(1)} mL.` : '';
        return `Sodium carbonate with ${quantity(2, c)} has its second equivalence point near pH 4, so methyl orange (pH 3.1 to 4.4) suits it. ${ind ? ind.label : 'Your indicator'} changes between pH ${ind ? ind.low : '?'} and ${ind ? ind.high : '?'}.${where}`;
      } },
    { id: 'stop', scope: 'step', label: 'Stopping at the end point', link: LINKS.technique,
      chose: (c, n, ctx) => (Math.abs(ctx.offset) < 0.10 ? 'at the colour change' : ctx.offset > 0 ? `about ${ctx.offset.toFixed(2)} mL past it` : `about ${(-ctx.offset).toFixed(2)} mL short of it`),
      isFault: (c, n, ctx) => Math.abs(ctx.offset) >= 0.10,
      fix: (c, n, ctx) => { ctx.offsets[n] = 0; },
      explain: (c, n, ctx) => (ctx.offset > 0
        ? 'You added titrant past the colour change, so your titre is too large. Add the last millilitre drop by drop, swirling, and stop at the first lasting colour change.'
        : 'You stopped before the colour had changed for good, so your titre is too small. Add the last millilitre drop by drop, swirling.') },
    { id: 'reading', scope: 'step', label: 'Reading the burette', link: LINKS.technique,
      chose: c => 'your readings',
      isFault: (c, n) => Math.abs(c.steps[n].readError || 0) >= 0.05,
      fix: (c, n) => { c.steps[n].readError = 0; },
      explain: (c, n) => `The titre you wrote down differed from the burette by about ${Math.abs(c.steps[n].readError).toFixed(2)} mL. Read the bottom of the meniscus at eye level, to the nearest 0.05 mL.` },
  ];

  // Planning the mass of standard: were the titres in the 20 to 30 mL that was aimed for?
  function titreNote(lastThree) {
    if (!lastThree.length) return null;
    const mean = lastThree.reduce((a, b) => a + b, 0) / lastThree.length;
    const [low, high] = TITRE_RANGE_ML;
    if (mean >= low && mean <= high) return null;
    return mean < low
      ? `Your titres averaged ${mean.toFixed(2)} mL, below the ${low} to ${high} mL you were aiming for. A small titre has a larger percentage uncertainty from each burette reading. A more concentrated solution in the flask (here, more solid in your standard) gives a larger titre.`
      : `Your titres averaged ${mean.toFixed(2)} mL, above the ${low} to ${high} mL you were aiming for. A large titre takes longer and may need the burette refilled part-way. A more dilute solution in the flask (here, less solid in your standard) gives a smaller titre.`;
  }

  function review(code, choices, answers, titres) {
    const model = M();
    const truth = model.unknowns(code, choices);
    const offsets = stopOffsets(code, choices);
    const std = model.standard(code, choices);
    const context = { assumedC: std.assumedC, substance: choices.standard.substance };
    const answerOf = (record, n, withOffsets) => model.studentAnswer(code, restop(code, record, withOffsets || offsets), n);
    const percentOf = (base, fixed, trueValue) => (base === null || fixed === null ? null : ((base - fixed) / trueValue) * 100);

    function itemsFor(n) {
      const trueValue = trueOf(n);
      const base = answerOf(choices, n);
      const items = [];
      for (const d of DECISIONS) {
        if (d.scope === 'standard' && n !== 2) continue;
        if (d.scope === 'dilution' && n !== 4) continue;
        if (d.applies && !d.applies(choices, n)) continue;
        const ctx = { ...context, offset: offsets[n], offsets: { ...offsets }, end: null, fixedEnd: null };
        const fixed = structuredClone(choices);
        d.fix(fixed, n, ctx);
        const fixedAnswer = answerOf(fixed, n, ctx.offsets);
        if (d.id === 'indicator') {
          ctx.end = model.step(code, choices, n).trueEndMl;
          ctx.fixedEnd = model.step(code, fixed, n).trueEndMl;
        }
        const percent = percentOf(base, fixedAnswer, trueValue);
        const effect = { direction: direction(percent), percent };
        const harmless = Boolean(d.harmless && d.harmless(choices, n));
        const definedFault = Boolean(d.isFault(choices, n, ctx));
        const kind = harmless ? 'harmless' : definedFault || (percent !== null && Math.abs(percent) >= 0.5) ? 'fault' : 'fine';
        const text = d.explain(choices, n, ctx);
        items.push({
          decision: d.label,
          chose: d.chose(choices, n, ctx),
          kind,
          effect,
          explanation: kind === 'fault' ? text + sizeWords(effect, n, choices) : kind === 'harmless' ? text : kind === 'fine' && d.id === 'indicator' ? text : 'This was done properly.',
          link: d.link,
        });
      }
      return items;
    }

    const trueOf = n => (n === 2 ? truth.hclC : n === 3 ? truth.naohC : model.vinegarC(code));
    const steps = model.stepsOf(choices).map(n => {
      const trueValue = trueOf(n);
      const typed = Calc.parseNumber(n === 2 ? answers.hcl : n === 3 ? answers.naoh : answers.vinegar).value;
      const recorded = (titres && titres[n]) || [];
      const lastThree = recorded.slice(-3);
      const concordant = lastThree.length === 3 && Math.max(...lastThree) - Math.min(...lastThree) <= CONCORDANT_ML + 1e-9;
      const result = {
        which: n,
        quantity: quantity(n, choices),
        typed: typed === undefined ? null : typed,
        expectedFromRecord: answerOf(choices, n),
        trueValue,
        percentDifference: typed === undefined ? null : ((typed - trueValue) / trueValue) * 100,
        concordant,
        titreCount: recorded.length,
        items: itemsFor(n),
        titreNote: n === 2 ? titreNote(lastThree) : null,
      };
      if (n > 2) {                         // what this step inherited: the earlier steps and the standard, all corrected
        const fixed = structuredClone(choices);
        const ctx = { ...context, offsets: { ...offsets } };
        for (const d of DECISIONS) {
          const own = d.scope === 'standard' || false;
          if (own && (!d.applies || d.applies(choices, 2)) && d.isFault(choices, 2, { ...ctx, offset: offsets[2] })) d.fix(fixed, 2, ctx);
        }
        for (let earlier = 2; earlier < n; earlier++) {
          for (const d of DECISIONS) {
            if (d.scope === 'step' && d.isFault(choices, earlier, { ...ctx, offset: offsets[earlier] })) d.fix(fixed, earlier, ctx);
          }
        }
        const percent = percentOf(answerOf(choices, n), answerOf(fixed, n, ctx.offsets), trueValue);
        result.carried = { direction: direction(percent), percent };
      }
      return result;
    });
    return { steps };
  }

  // Rows for the spreadsheet and the printed report. No empty rows: a spacer is a single blank cell.
  function reportRows(code, choices, answers, result, extras) {
    const more = extras || {};
    const rows = [[choices.vinegar ? 'Virtual titration lab: Advanced (vinegar)' : 'Virtual titration lab: Perform'], ['Simulation, not measured data']];
    if (more.name) rows.push(['Name', more.name]);
    rows.push(['Lab code', code], ['']);
    rows.push(['Step', 'Quantity', 'Your answer (mol/L)', 'True value (mol/L)', 'Difference (%)', 'Last three titres concordant', 'Titres recorded']);
    for (const s of result.steps) {
      rows.push([s.which, s.quantity, s.typed === null ? '' : s.typed, s.trueValue,
        s.percentDifference === null ? '' : s.percentDifference.toFixed(2), s.concordant ? 'yes' : 'no', s.titreCount]);
    }
    if (more.runs) {
      rows.push([''], ['Your readings'], ['Step', 'Titration', 'Initial reading (mL)', 'Final reading (mL)', 'Titre (mL)']);
      for (const n of result.steps.map(s => s.which)) {
        (more.runs[n] || []).filter(run => run.finished).forEach((run, index) => {
          const initial = Calc.parseNumber(run.initial, { allowZero: true }).value;
          const final = Calc.parseNumber(run.final, { allowZero: true }).value;
          rows.push([n, index === 0 ? 'Rough' : `Trial ${index}`, run.initial, run.final,
            initial !== undefined && final !== undefined ? (final - initial).toFixed(2) : '']);
        });
      }
    }
    if (answers.standard) rows.push([''], ['Your concentration of the standard solution (mol/L)', answers.standard]);
    if (more.notes) rows.push([''], ['Working'], [more.notes]);
    rows.push([''], ['Your decisions'], ['Step', 'Decision', 'You chose', 'Kind', 'Effect on your answer', 'What happened']);
    for (const s of result.steps) {
      for (const item of s.items) {
        const effect = item.effect.percent === null ? 'not measurable'
          : item.effect.direction === 'none' ? 'none' : `${Math.abs(item.effect.percent).toFixed(1)}% ${item.effect.direction}`;
        rows.push([s.which, item.decision, item.chose, item.kind === 'fault' ? 'affected your result' : item.kind === 'harmless' ? 'no effect' : 'fine', effect, item.explanation]);
      }
    }
    return rows;
  }

  globalThis.TitrationReview = { review, reportRows, LINKS };
})();
