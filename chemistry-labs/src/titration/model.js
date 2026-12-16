// The titration apparatus. Everything here is a pure function of the lab code and a `choices` record:
// nothing is stored. The model keeps the TRUE state of the apparatus (what is really in the flask and the
// burette) apart from what the student BELIEVES (the concentration they calculate from their notes).
//
// Realistic ranges drawn from the lab code (listed once, here):
//   unknown HCl and NaOH            0.080 to 0.120 mol/L, three significant figures
//   anhydrous carbonate purity      99.9 to 100.0 %
//   water absorbed if undried       0.5 to 2.0 % of the mass
//   NaOH pellets                    92 to 97 % NaOH (the rest is water and carbonate)
//   decahydrate water content       8.5 to 10 waters per carbonate (it loses water in air)
//   water film in a wet burette     0.5 to 1.5 mL in 50 mL
//   air bubble in the burette tip   0.10 to 0.25 mL
//   funnel drips into the burette   0.10 to 0.30 mL
//   water film in a wet pipette     0.2 to 0.6 mL in 25.00 mL
//   solution film in the flask      0.3 to 0.8 mL of the solution
//   carbonate left in the beaker    2 to 5 %
//   concentrated HCl as a standard  33 to 37 % w/w (HCl gas escapes), assumed 36 %
//
// Which acid and base: Perform picks them from the lab code (its own seed, so the concentrations above are
// unchanged); the choices record carries them as choices.acid and choices.base. With neither given (Learn, the
// site's sample data) it is hydrochloric acid and sodium hydroxide. The acid's concentration is drawn as hclC
// whatever the acid is; sulfuric acid is treated as fully diprotic, as on the site.
//
// The advanced option (choices.vinegar present) always uses hydrochloric acid and sodium hydroxide, and adds a third
// titration: the sodium hydroxide, standardised in step 3, finds the ethanoic acid in vinegar diluted 25.00 to 250.0 mL
// (step 4). From its own seed, so nothing above changes:
//   ethanoic acid in the vinegar    0.750 to 0.950 mol/L, three significant figures (4.5 to 5.7 % w/v)
//   vinegar film in a rinsed volumetric flask   0.5 to 1.5 mL
//   water film in a wet pipette     0.2 to 0.6 mL, as above
(function () {
  const BURETTE_ML = 50.00;
  const ALIQUOT_ML = 25.00;
  const FLASK_L = 0.2500;
  const DROP_ML = 0.05;
  const READ_LIMIT_ML = 0.30;
  const FILL_OVER_MAX_ML = 10;       // as far past the mark as the screen lets a student go
  const FILL_UNDER_MAX_ML = 15;      // and as far short: the flask starts 15 mL short

  const M_CARBONATE = Chem.molarMass('Na2CO3');
  const M_NAOH = Chem.molarMass('NaOH');
  const M_HCL = Chem.molarMass('HCl');
  const M_WATER = Chem.molarMass('H2O');

  const sig3 = x => Number(x.toPrecision(3));
  const DILUTION = FLASK_L * 1000 / ALIQUOT_ML;     // 25.00 mL made up to 250.0 mL: ten times
  const stepsOf = choices => (choices && choices.vinegar ? [2, 3, 4] : [2, 3]);

  const ACIDS = {
    hcl: { name: 'hydrochloric acid', formula: 'HCl', protons: 1 },
    hno3: { name: 'nitric acid', formula: 'HNO₃', protons: 1 },
    h2so4: { name: 'sulfuric acid', formula: 'H₂SO₄', protons: 2 },
  };
  const BASES = {
    naoh: { name: 'sodium hydroxide', formula: 'NaOH' },
    koh: { name: 'potassium hydroxide', formula: 'KOH' },
  };

  // The unknown acid and base for a lab code (Perform only).
  function pickReagents(code) {
    const next = LabKit.seededRandom(LabKit.normaliseCode(code) + ':reagents');
    const acids = Object.keys(ACIDS), bases = Object.keys(BASES);
    return { acid: acids[Math.floor(next() * acids.length)], base: bases[Math.floor(next() * bases.length)] };
  }

  function reagentsOf(choices) {
    const acid = choices && ACIDS[choices.acid] ? choices.acid : 'hcl';
    const base = choices && BASES[choices.base] ? choices.base : 'naoh';
    return { acid: ACIDS[acid], base: BASES[base], acidKey: acid, baseKey: base };
  }
  const truthCache = new Map();

  // Everything about the unknown solutions and the glassware that the student cannot see.
  function truth(code) {
    const key = LabKit.normaliseCode(code);
    if (!truthCache.has(key)) {
      const next = LabKit.seededRandom(key);
      const draw = (low, high) => low + (high - low) * next();
      truthCache.set(key, {
        hclC: sig3(draw(0.080, 0.120)),
        naohC: sig3(draw(0.080, 0.120)),
        carbonatePurity: draw(0.999, 1.000),
        waterFraction: draw(0.005, 0.020),
        naohPurity: draw(0.92, 0.97),
        waters: draw(8.5, 10),
        burettePutWaterMl: draw(0.5, 1.5),
        bubbleMl: draw(0.10, 0.25),
        funnelMl: draw(0.10, 0.30),
        pipetteWaterMl: draw(0.2, 0.6),
        flaskFilmMl: draw(0.3, 0.8),
        beakerLoss: draw(0.02, 0.05),
        hclWeightFraction: draw(0.33, 0.37),
      });
    }
    return truthCache.get(key);
  }

  // With sulfuric acid the unknown base is about twice as concentrated (0.160 to 0.240 mol/L), as a teacher would
  // make it, so both titrations still need 20 to 30 mL. reagents = a choices record, or {acid, base}.
  function unknowns(code, reagents) {
    const t = truth(code);
    return { hclC: t.hclC, naohC: Number((t.naohC * reagentsOf(reagents).acid.protons).toPrecision(3)) };
  }

  // The vinegar (advanced option only): its own seed, so the other unknowns for a code are unchanged.
  const vinegarCache = new Map();
  function vinegarTruth(code) {
    const key = LabKit.normaliseCode(code);
    if (!vinegarCache.has(key)) {
      const next = LabKit.seededRandom(key + ':vinegar');
      const draw = (low, high) => low + (high - low) * next();
      vinegarCache.set(key, { vinegarC: sig3(draw(0.750, 0.950)), filmMl: draw(0.5, 1.5), pipetteWaterMl: draw(0.2, 0.6) });
    }
    return vinegarCache.get(key);
  }
  const vinegarC = code => vinegarTruth(code).vinegarC;

  const isNumber = x => typeof x === 'number' && Number.isFinite(x);
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
  const wetGlass = rinsedWith => rinsedWith === 'water' || rinsedWith === 'nothing';   // washed, so still wet

  // ---- the standard solution --------------------------------------------------
  function standard(code, choices) {
    const s = choices.standard || {};
    if (!isNumber(s.weighedG) || s.weighedG <= 0) return { error: 'Nothing weighed' };
    const t = truth(code);
    const w = s.weighedG;
    let assumedMol, trueMol;
    switch (s.substance) {
      case 'na2co3':
        assumedMol = w / M_CARBONATE;
        trueMol = w * t.carbonatePurity * (s.dried ? 1 : 1 - t.waterFraction) / M_CARBONATE;
        break;
      case 'na2co3-10h2o':
        assumedMol = w / (M_CARBONATE + 10 * M_WATER);
        trueMol = w / (M_CARBONATE + t.waters * M_WATER);
        break;
      case 'naoh':
        assumedMol = w / M_NAOH;
        trueMol = w * t.naohPurity / M_NAOH;
        break;
      case 'hcl':
        assumedMol = w * 0.36 / M_HCL;
        trueMol = w * t.hclWeightFraction / M_HCL;
        break;
      default:
        return { error: 'Choose a substance for the standard' };
    }
    if (!s.beakerRinsedIn) trueMol *= 1 - t.beakerLoss;
    const fill = s.fill && typeof s.fill === 'object' ? s.fill : {};
    const over = isNumber(fill.overMl) ? clamp(fill.overMl, 0, FILL_OVER_MAX_ML) : 0;
    const under = isNumber(fill.underMl) ? clamp(fill.underMl, 0, FILL_UNDER_MAX_ML) : 0;
    const trueLitres = FLASK_L + (over - under) / 1000;
    return { assumedC: assumedMol / FLASK_L, trueC: trueMol / trueLitres, trueLitres };
  }

  // ---- the diluted vinegar ------------------------------------------------------
  function dilution(code, choices) {
    const d = choices.vinegar || {};
    const v = vinegarTruth(code);
    const pipette = d.pipette || {}, flask = d.volumetric || {};
    let vinegarMl = wetGlass(pipette.rinsedWith) ? ALIQUOT_ML * ALIQUOT_ML / (ALIQUOT_ML + v.pipetteWaterMl) : ALIQUOT_ML;
    if (flask.rinsedWith === 'vinegar') vinegarMl += v.filmMl;
    const fill = d.fill && typeof d.fill === 'object' ? d.fill : {};
    const over = isNumber(fill.overMl) ? clamp(fill.overMl, 0, FILL_OVER_MAX_ML) : 0;
    const under = isNumber(fill.underMl) ? clamp(fill.underMl, 0, FILL_UNDER_MAX_ML) : 0;
    const trueLitres = FLASK_L + (over - under) / 1000;
    return { trueC: v.vinegarC * vinegarMl / 1000 / trueLitres, trueLitres };
  }

  const carbonateLike = substance => substance === 'na2co3' || substance === 'na2co3-10h2o';

  // ---- one titration ------------------------------------------------------------
  const endCache = new Map();
  function endPoint(spec, indicator) {
    const key = JSON.stringify([spec.flask.kind, +spec.flask.concentration.toPrecision(9), spec.burette.concentration.toPrecision(9), indicator]);
    if (!endCache.has(key)) {
      // A weak acid in the flask, base from the burette: the end point is the first lasting change of colour.
      endCache.set(key, spec.flask.kind === 'weakAcid'
        ? Chem.colourChangeMl(weakAcidCurve(spec), indicator, { maxMl: 100, stepMl: 0.02 }).first
        : Chem.endPointMl(Chem.titrationCurve(spec), indicator, { maxMl: 100, stepMl: 0.02 }));
    }
    return endCache.get(key);
  }

  const weakAcidCurve = spec => Chem.acidBaseCurve({
    acid: { strength: 'weak', ka: Chem.KA.ethanoicAcid, concentration: spec.flask.concentration, volumeMl: spec.flask.volumeMl },
    base: { strength: 'strong', concentration: spec.burette.concentration } });

  // What is really in the flask and burette, and the volume at which the indicator really changes.
  function core(code, choices, which) {
    const t = truth(code);
    const prep = (choices.steps && choices.steps[which]) || {};      // glassware is prepared again for each titration
    const burette = prep.burette || {};
    const pipette = prep.pipette || {};
    const flaskPrep = prep.flask || {};
    const indicator = prep.indicator;

    const buretteFactor = wetGlass(burette.rinsedWith) ? BURETTE_ML / (BURETTE_ML + t.burettePutWaterMl) : 1;
    const pipetteFactor = wetGlass(pipette.rinsedWith) ? ALIQUOT_ML / (ALIQUOT_ML + t.pipetteWaterMl) : 1;
    const flaskFactor = flaskPrep.rinsedWith === 'solution' ? 1 + t.flaskFilmMl / ALIQUOT_ML : 1;

    let flask;
    if (which === 2) {
      const std = standard(code, choices);
      if (std.error) return { error: std.error, t, burette, indicator };
      const kind = carbonateLike(choices.standard.substance) ? 'carbonate' : choices.standard.substance === 'naoh' ? 'strongBase' : 'strongAcid';
      flask = { kind, concentration: std.trueC * pipetteFactor * flaskFactor, volumeMl: ALIQUOT_ML };
    } else if (which === 4) {
      flask = { kind: 'weakAcid', concentration: dilution(code, choices).trueC * pipetteFactor * flaskFactor, volumeMl: ALIQUOT_ML };
    } else {
      flask = { kind: 'strongBase', concentration: unknowns(code, choices).naohC * pipetteFactor * flaskFactor, volumeMl: ALIQUOT_ML };
    }
    const titrant = which === 4
      ? { kind: 'strongBase', concentration: unknowns(code, choices).naohC * buretteFactor }
      : { kind: 'strongAcid', concentration: t.hclC * reagentsOf(choices).acid.protons * buretteFactor };   // hydrogen ions

    let pHAt, trueEndMl = null;
    if (flask.kind === 'weakAcid') {
      pHAt = weakAcidCurve({ flask, burette: titrant });
      if (Chem.INDICATORS[indicator]) trueEndMl = endPoint({ flask, burette: titrant }, indicator);
    } else if (flask.kind === 'strongAcid') {            // acid in the flask and acid in the burette: nothing reacts
      pHAt = v => -Math.log10((flask.concentration * flask.volumeMl + titrant.concentration * v) / (flask.volumeMl + v));
    } else {
      pHAt = Chem.titrationCurve({ flask, burette: titrant });
      if (Chem.INDICATORS[indicator]) trueEndMl = endPoint({ flask, burette: titrant }, indicator);
    }
    return { t, flask, titrant, pHAt, trueEndMl, indicator, burette };
  }

  function step(code, choices, which) {
    const c = core(code, choices, which);
    const st = (choices.steps && choices.steps[which]) || {};
    if (c.error) return { error: c.error, trueEndMl: null };
    const t = c.t;
    const burette = st.burette || {};
    const readingFor = trueMl => {
      const v = isNumber(trueMl) ? Math.max(0, trueMl) : 0;
      if (v === 0) return 0;
      let reading = v;
      if (burette.bubbleRemoved === false) reading += t.bubbleMl;     // the bubble leaves, so the level drops further
      if (burette.funnelLeftIn) reading = Math.max(0, reading - t.funnelMl);   // drips from the funnel raise the level
      return reading;
    };
    const colourAt = trueMl => {
      const v = isNumber(trueMl) ? Math.max(0, trueMl) : 0;
      return Chem.indicatorColour(c.indicator, c.pHAt(v));
    };
    const result = {
      trueEndMl: c.trueEndMl, readingFor, colourAt,
      flaskMoles: c.flask.concentration * c.flask.volumeMl / 1000,
    };
    if (!Chem.INDICATORS[c.indicator]) { result.error = 'Choose an indicator'; return result; }
    if (!isNumber(st.stopAtMl)) result.error = 'Volume must be a number';
    else if (st.stopAtMl < 0) result.error = 'Volume must be zero or more';
    else if (st.stopAtMl > BURETTE_ML) result.error = 'Burette ran out';
    else if (c.trueEndMl === null) result.error = 'No colour change';
    return result;
  }

  // The titre the student writes down: the burette reading (plus any misreading), to the nearest drop.
  function recordedTitre(step, st) {
    const slip = clamp(isNumber(st.readError) ? st.readError : 0, -READ_LIMIT_ML, READ_LIMIT_ML);
    return Number((Math.round((step.readingFor(st.stopAtMl) + slip) / DROP_ML) * DROP_ML).toFixed(2));
  }

  // The concentration the student calculates, from their notes and the values they believe.
  function studentAnswer(code, choices, which) {
    const std = standard(code, choices);
    if (std.error) return null;
    const protons = reagentsOf(choices).acid.protons;
    const ratio = (carbonateLike(choices.standard.substance) ? 2 : 1) / protons;   // acid : standard (H2SO4 gives two H+)
    const answerFor = n => {
      const s = step(code, choices, n), st = choices.steps[n];
      if (s.error && s.error !== 'No colour change') return null;
      if (s.error) return null;
      const titre = recordedTitre(s, st);
      return titre > 0 ? titre : null;
    };
    const titre2 = answerFor(2);
    if (titre2 === null) return null;
    const hcl = ratio * std.assumedC * ALIQUOT_ML / titre2;
    if (which === 2) return Number.isFinite(hcl) ? hcl : null;
    const titre3 = answerFor(3);
    if (titre3 === null) return null;
    const naoh = protons * hcl * titre3 / ALIQUOT_ML;                       // base : acid is 2 : 1 for H2SO4
    if (which === 3) return Number.isFinite(naoh) ? naoh : null;
    const titre4 = answerFor(4);
    if (titre4 === null) return null;
    const vinegar = DILUTION * naoh * titre4 / ALIQUOT_ML;                  // ethanoic acid : NaOH is 1 : 1, then undo the dilution
    return Number.isFinite(vinegar) ? vinegar : null;
  }

  function glassware() {
    return {
      burette: { rinsedWith: 'titrant', bubbleRemoved: true, funnelLeftIn: false },
      pipette: { rinsedWith: 'solution' },
      flask: { rinsedWith: 'water' },
    };
  }

  // A careful run: every glassware step done properly, the standard made as on the site's worked example.
  // reagents = {acid, base} keys; the mass gives a titre near 25 mL for an acid near 0.1 mol/L (twice for H2SO4).
  // reagents may instead be {vinegar: true}: the advanced option, with hydrochloric acid and sodium hydroxide.
  function baseChoices(reagents) {
    const vinegar = Boolean(reagents && reagents.vinegar);
    const r = reagentsOf(vinegar ? { acid: 'hcl', base: 'naoh' } : reagents);
    const out = {
      ...(reagents ? { acid: r.acidKey, base: r.baseKey } : {}),
      standard: { substance: 'na2co3', weighedG: Number((1.325 * r.acid.protons).toFixed(3)), dried: true, beakerRinsedIn: true, fill: 'mark' },
      steps: {
        2: { indicator: 'methylOrange', stopAtMl: 0, readError: 0, ...glassware() },
        3: { indicator: 'phenolphthalein', stopAtMl: 0, readError: 0, ...glassware() },
      },
    };
    if (vinegar) {
      out.vinegar = { pipette: { rinsedWith: 'solution' }, volumetric: { rinsedWith: 'water' }, fill: 'mark' };
      out.steps[4] = { indicator: 'phenolphthalein', stopAtMl: 0, readError: 0, ...glassware() };
    }
    return out;
  }

  // Re-derives each stop as "the student stopped at the colour change", to the nearest drop.
  function withStops(code, choices) {
    const out = structuredClone(choices);
    for (const which of stepsOf(out)) {
      const c = core(code, out, which);
      if (c.trueEndMl !== null && c.trueEndMl !== undefined) {
        out.steps[which].stopAtMl = Number((Math.round(c.trueEndMl / DROP_ML) * DROP_ML).toFixed(2));
      }
    }
    return out;
  }

  function carefulChoices(code, reagents) {
    return withStops(code, baseChoices(reagents));
  }

  // What the balance shows when a student aims for targetG: by hand you can't tip out an exact mass, so it is
  // within 4% of the target (aim for 1.300 g, get 1.248 to 1.352 g). The same lab code and attempt give the same mass.
  function balanceReading(code, attempt, targetG) {
    const next = LabKit.seededRandom(LabKit.normaliseCode(code) + ':weigh:' + attempt);
    return Number((targetG * (1 + 0.04 * (2 * next() - 1))).toFixed(3));
  }

  globalThis.TitrationModel = { unknowns, standard, step, studentAnswer, carefulChoices, withStops, recordedTitre,
                                 ACIDS, BASES, pickReagents, reagentsOf, balanceReading, vinegarC, dilution, stepsOf, DILUTION };
})();
