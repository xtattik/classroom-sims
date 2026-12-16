// The back titration: calcium carbonate in crushed eggshell (Year 12 Acid–Base Reactions, Quantitative analysis,
// Part B). Each sample of eggshell is weighed into a conical flask, 50.00 mL of standardised HCl (an excess) is
// pipetted in, and once the fizzing stops the leftover HCl is titrated with standardised NaOH.
//
// Everything is a pure function of the lab code and a `choices` record, as in the titration lab:
//   choices = { prep: {burette: {rinsedWith, bubbleRemoved, funnelLeftIn}, pipette: {rinsedWith}, flask: {rinsedWith},
//                      indicator, warmed, cooled},
//               samples: [{massG, stopAtMl, readError}] }
//
// Realistic ranges drawn from the lab code (listed once, here):
//   calcium carbonate in the eggshell   90.0 to 97.0 % by mass
//   standardised HCl (given)            0.1950 to 0.2050 mol/L, four significant figures
//   standardised NaOH (given)           0.0950 to 0.1050 mol/L, four significant figures
//   water film in a wet burette         0.5 to 1.5 mL in 50 mL
//   air bubble in the burette tip       0.10 to 0.25 mL
//   funnel drips into the burette       0.10 to 0.30 mL
//   water film in a wet 50 mL pipette   0.3 to 0.8 mL
//   HCl film in a flask rinsed with it  0.3 to 0.8 mL
//   carbonate still unreacted if the mixture is not warmed until the fizzing stops   4 to 10 %
//   leftover HCl lost if titrated while still warm   3 to 6 %
(function () {
  const BURETTE_ML = 50.00;
  const ACID_ML = 50.00;
  const DROP_ML = 0.05;
  const READ_LIMIT_ML = 0.30;
  const M_CACO3 = Chem.molarMass('CaCO3');

  const truthCache = new Map();
  function truth(code) {
    const key = LabKit.normaliseCode(code);
    if (!truthCache.has(key)) {
      const next = LabKit.seededRandom(key + ':back');
      const draw = (low, high) => low + (high - low) * next();
      truthCache.set(key, {
        fraction: Number(draw(0.900, 0.970).toFixed(3)),
        hclC: Number(draw(0.1950, 0.2050).toFixed(4)),
        naohC: Number(draw(0.0950, 0.1050).toFixed(4)),
        burettePutWaterMl: draw(0.5, 1.5),
        bubbleMl: draw(0.10, 0.25),
        funnelMl: draw(0.10, 0.30),
        pipetteWaterMl: draw(0.3, 0.8),
        flaskFilmMl: draw(0.3, 0.8),
        unreacted: draw(0.04, 0.10),
        warmLoss: draw(0.03, 0.06),
      });
    }
    return truthCache.get(key);
  }

  // What the student is told, and the answer.
  function givens(code) {
    const t = truth(code);
    return { hclC: t.hclC, naohC: t.naohC, percent: Number((t.fraction * 100).toFixed(1)) };
  }

  const isNumber = x => typeof x === 'number' && Number.isFinite(x);
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
  const wetGlass = rinsedWith => rinsedWith === 'water' || rinsedWith === 'nothing';

  // What really happens in one sample's flask.
  function flaskOf(code, choices, massG) {
    const t = truth(code);
    const prep = choices.prep || {};
    const pipette = prep.pipette || {}, flask = prep.flask || {};
    let acidMl = wetGlass(pipette.rinsedWith) ? ACID_ML * ACID_ML / (ACID_ML + t.pipetteWaterMl) : ACID_ML;
    if (flask.rinsedWith === 'acid') acidMl += t.flaskFilmMl;
    const added = t.hclC * acidMl / 1000;                                   // mol HCl really in the flask
    const carbonate = massG * t.fraction / M_CACO3;
    const reacting = carbonate * (prep.warmed ? 1 : 1 - t.unreacted);       // lumps left if it is not warmed until the fizzing stops
    const reacted = Math.min(added, 2 * reacting);
    let leftover = added - reacted;
    if (!prep.cooled) leftover *= 1 - t.warmLoss;                           // HCl escapes from warm solution
    return { added, leftover, inExcess: added > 2 * carbonate, volumeMl: ACID_ML };
  }

  const endCache = new Map();
  function curveOf(code, choices, massG) {
    const t = truth(code);
    const prep = choices.prep || {};
    const burette = prep.burette || {};
    const f = flaskOf(code, choices, massG);
    const naoh = t.naohC * (wetGlass(burette.rinsedWith) ? BURETTE_ML / (BURETTE_ML + t.burettePutWaterMl) : 1);
    const acidC = Math.max(f.leftover, 1e-9) * 1000 / f.volumeMl;
    const pHAt = Chem.acidBaseCurve({ acid: { strength: 'strong', concentration: acidC, volumeMl: f.volumeMl },
                                      base: { strength: 'strong', concentration: naoh } });
    let trueEndMl = null;
    if (Chem.INDICATORS[prep.indicator]) {
      const key = JSON.stringify([acidC.toPrecision(9), naoh.toPrecision(9), prep.indicator]);
      if (!endCache.has(key)) endCache.set(key, Chem.colourChangeMl(pHAt, prep.indicator, { maxMl: 60, stepMl: 0.02 }).first);
      trueEndMl = endCache.get(key);
    }
    return { pHAt, trueEndMl, flask: f };
  }

  // One sample at the bench: the burette reading for a true volume delivered, the colour, the end point.
  function sample(code, choices, massG) {
    const t = truth(code);
    const burette = (choices.prep || {}).burette || {};
    const c = curveOf(code, choices, massG);
    const readingFor = trueMl => {
      const v = isNumber(trueMl) ? Math.max(0, trueMl) : 0;
      if (v === 0) return 0;
      let reading = v;
      if (burette.bubbleRemoved === false) reading += t.bubbleMl;
      if (burette.funnelLeftIn) reading = Math.max(0, reading - t.funnelMl);
      return reading;
    };
    const colourAt = trueMl => Chem.indicatorColour((choices.prep || {}).indicator, c.pHAt(isNumber(trueMl) ? Math.max(0, trueMl) : 0));
    return { trueEndMl: c.trueEndMl, readingFor, colourAt, inExcess: c.flask.inExcess };
  }

  function recordedTitre(s, st) {
    const slip = clamp(isNumber(st.readError) ? st.readError : 0, -READ_LIMIT_ML, READ_LIMIT_ML);
    return Number((Math.round((s.readingFor(st.stopAtMl) + slip) / DROP_ML) * DROP_ML).toFixed(2));
  }

  // The student's calculation for one sample, from the given concentrations and their own titre and mass.
  function percentFrom(code, massG, titreMl) {
    const g = givens(code);
    const reacted = g.hclC * ACID_ML / 1000 - g.naohC * titreMl / 1000;
    return (reacted / 2) * M_CACO3 / massG * 100;
  }

  // The student's answer for each sample, and the average.
  function studentAnswer(code, choices) {
    const per = (choices.samples || []).map(st => {
      if (!isNumber(st.massG) || st.massG <= 0) return null;
      const s = sample(code, choices, st.massG);
      if (!isNumber(st.stopAtMl) || st.stopAtMl < 0) return null;
      return percentFrom(code, st.massG, recordedTitre(s, st));
    });
    const used = per.filter(isNumber);
    return { per, mean: used.length ? used.reduce((a, b) => a + b, 0) / used.length : null };
  }

  function carefulPrep() {
    return { burette: { rinsedWith: 'titrant', bubbleRemoved: true, funnelLeftIn: false }, pipette: { rinsedWith: 'acid' },
             flask: { rinsedWith: 'water' }, indicator: 'phenolphthalein', warmed: true, cooled: true };
  }

  // Each stop re-derived as "stopped at the colour change", to the nearest drop.
  function withStops(code, choices) {
    const out = structuredClone(choices);
    for (const st of out.samples) {
      const end = sample(code, out, st.massG).trueEndMl;
      if (isNumber(end)) st.stopAtMl = Number((Math.round(end / DROP_ML) * DROP_ML).toFixed(2));
    }
    return out;
  }

  // A careful run: three samples near 0.40 g (as weighed on the balance for this code).
  function carefulChoices(code) {
    const masses = [1, 2, 3].map(attempt => balanceReading(code, attempt, 0.400));
    return withStops(code, { prep: carefulPrep(), samples: masses.map(massG => ({ massG, stopAtMl: 0, readError: 0 })) });
  }

  // As in the titration lab: by hand the balance shows within 4% of the mass aimed for.
  function balanceReading(code, attempt, targetG) {
    const next = LabKit.seededRandom(LabKit.normaliseCode(code) + ':back-weigh:' + attempt);
    return Number((targetG * (1 + 0.04 * (2 * next() - 1))).toFixed(3));
  }

  globalThis.BackModel = { givens, sample, recordedTitre, percentFrom, studentAnswer, withStops, carefulChoices, carefulPrep,
                           balanceReading, flaskOf, M_CACO3, ACID_ML };
})();
