// Chemistry shared by the labs: molar masses, indicators, and acid-base titration curves.
// Constants agree with the Stage 6 Science Companion site and NESA's data sheet.
(function () {
  // Relative atomic masses as printed on the site and the HSC data sheet.
  const ATOMIC_MASS = {
    H: 1.008, C: 12.01, N: 14.01, O: 16.00, Na: 22.99, Mg: 24.31, S: 32.07, Cl: 35.45,
    K: 39.10, Ca: 40.08, Fe: 55.85, Cu: 63.55,
  };

  function parsePart(text) {
    let i = 0;
    const readNumber = () => {
      const start = i;
      while (i < text.length && /[0-9]/.test(text[i])) i++;
      return i > start ? Number(text.slice(start, i)) : 1;
    };
    function group() {
      const counts = {};
      while (i < text.length && text[i] !== ')') {
        if (text[i] === '(') {
          i++;
          const inner = group();
          if (text[i] !== ')') throw new Error('Bad formula: a bracket is not closed');
          i++;
          const times = readNumber();
          for (const [el, n] of Object.entries(inner)) counts[el] = (counts[el] || 0) + n * times;
        } else if (/[A-Z]/.test(text[i])) {
          let el = text[i++];
          while (i < text.length && /[a-z]/.test(text[i])) el += text[i++];
          counts[el] = (counts[el] || 0) + readNumber();
        } else {
          throw new Error('Bad formula: unexpected "' + text[i] + '"');
        }
      }
      return counts;
    }
    const counts = group();
    if (i < text.length) throw new Error('Bad formula: unexpected ")"');
    return counts;
  }

  // "Na2CO3.10H2O" is the carbonate plus ten waters.
  function molarMass(formula) {
    if (typeof formula !== 'string' || !formula.trim()) throw new Error('Give a formula such as "NaOH"');
    const total = {};
    formula.trim().split(/[.·]/).forEach((part, index) => {
      let coefficient = 1;
      if (index > 0) {
        const m = /^(\d+)(.*)$/.exec(part);
        if (m) { coefficient = Number(m[1]); part = m[2]; }
      }
      for (const [el, n] of Object.entries(parsePart(part))) total[el] = (total[el] || 0) + n * coefficient;
    });
    let mass = 0;
    for (const [el, n] of Object.entries(total)) {
      if (!(el in ATOMIC_MASS)) throw new Error('Unknown element ' + el);
      mass += ATOMIC_MASS[el] * n;
    }
    return mass;
  }

  // Colour-change ranges as on the site. Colours are for drawing; the words are always shown too.
  const INDICATORS = {
    methylOrange: { label: 'Methyl orange', low: 3.1, high: 4.4, acidWords: 'red', midWords: 'orange', baseWords: 'yellow', endWords: 'orange',
                    acid: [214, 40, 40], base: [243, 201, 40] },
    bromothymolBlue: { label: 'Bromothymol blue', low: 6.0, high: 7.6, acidWords: 'yellow', midWords: 'green', baseWords: 'blue', endWords: 'green',
                       acid: [243, 214, 60], base: [40, 90, 200] },
    phenolphthalein: { label: 'Phenolphthalein', low: 8.3, high: 10.0, acidWords: 'colourless', midWords: 'faint pink', baseWords: 'pink', endWords: 'colourless',
                       acid: [242, 247, 252], base: [224, 58, 140] },
  };

  function indicator(name) {
    if (!Object.prototype.hasOwnProperty.call(INDICATORS, name)) throw new Error('Unknown indicator ' + name);
    return INDICATORS[name];
  }

  // The fraction in the base-form colour: 0.5 at the middle of the range, about 7% and 93% at its edges.
  function baseFraction(name, pH) {
    const ind = indicator(name);
    const k = 2.2 / (ind.high - ind.low);
    return 1 / (1 + Math.pow(10, ((ind.low + ind.high) / 2 - pH) * k));
  }

  function indicatorColour(name, pH) {
    const ind = indicator(name);
    if (typeof pH !== 'number' || !Number.isFinite(pH)) throw new Error('pH must be a number');
    const f = baseFraction(name, pH);
    const mix = ind.acid.map((a, i) => Math.round(a + (ind.base[i] - a) * f));
    const words = f < 0.15 ? ind.acidWords : f > 0.85 ? ind.baseWords : ind.midWords;
    return { css: 'rgb(' + mix.join(',') + ')', words, baseFraction: f };
  }

  const KW = 1.0e-14;
  const KA1 = Math.pow(10, -6.35);    // carbonic acid, typical literature value
  const KA2 = Math.pow(10, -10.33);   // hydrogencarbonate, typical literature value

  // Solves the charge balance  cations + [H+] = anions + [OH-] + (carbonate species charge)  for pH.
  // The left minus the right falls as pH rises, so bisection finds the single root.
  function solvePH(cations, anions, carbonateTotal) {
    const balance = pH => {
      const h = Math.pow(10, -pH);
      let weak = 0;
      if (carbonateTotal) {
        weak = carbonateTotal * (KA1 * h + 2 * KA1 * KA2) / (h * h + KA1 * h + KA1 * KA2);
      }
      return cations + h - KW / h - anions - weak;
    };
    let low = -1, high = 15;
    for (let i = 0; i < 100; i++) {
      const mid = (low + high) / 2;
      if (balance(mid) > 0) low = mid; else high = mid;
    }
    return (low + high) / 2;
  }

  const positive = x => typeof x === 'number' && Number.isFinite(x) && x > 0;

  // spec = {flask: {kind: 'strongBase'|'strongAcid'|'carbonate', concentration, volumeMl},
  //         burette: {kind: 'strongAcid'|'strongBase', concentration}}   (concentrations in mol/L)
  function titrationCurve(spec) {
    const { flask, burette } = spec;
    if (!positive(flask.concentration) || !positive(flask.volumeMl) || !positive(burette.concentration)) {
      throw new Error('Concentrations and volumes must be positive numbers');
    }
    if (!['strongBase', 'strongAcid', 'carbonate'].includes(flask.kind) || !['strongAcid', 'strongBase'].includes(burette.kind)) {
      throw new Error('That combination is not supported');
    }
    if (flask.kind === 'carbonate' && burette.kind !== 'strongAcid') throw new Error('That combination is not supported');

    const flaskMol = flask.concentration * flask.volumeMl / 1000;
    return function pH(addedMl) {
      if (typeof addedMl !== 'number' || !Number.isFinite(addedMl) || addedMl < 0) {
        throw new Error('The volume added must be zero or more');
      }
      const burMol = burette.concentration * addedMl / 1000;
      const litres = (flask.volumeMl + addedMl) / 1000;
      let cations = 0, anions = 0, carbonate = 0;
      if (flask.kind === 'strongBase') cations += flaskMol;
      else if (flask.kind === 'strongAcid') anions += flaskMol;
      else { cations += 2 * flaskMol; carbonate = flaskMol / litres; }
      if (burette.kind === 'strongAcid') anions += burMol; else cations += burMol;
      return solvePH(cations / litres, anions / litres, carbonate);
    };
  }

  // The volume at which the flask first shows the indicator's end-point colour (endWords), titrating a base with acid:
  // methyl orange at its first orange, bromothymol blue at green, phenolphthalein when the pink has gone.
  // Returns null if that colour is not reached within maxMl.
  function endPointMl(curve, indicatorName, options) {
    const maxMl = (options && options.maxMl) || 60;
    const step = (options && options.stepMl) || 0.005;
    const target = indicator(indicatorName).endWords;
    const reached = v => indicatorColour(indicatorName, curve(v)).words === target;
    if (reached(0)) return 0;
    for (let v = step; v <= maxMl + 1e-9; v += step) {
      if (reached(v)) {
        let low = v - step, high = v;
        for (let i = 0; i < 40; i++) {
          const mid = (low + high) / 2;
          if (reached(mid)) high = mid; else low = mid;
        }
        return high;
      }
    }
    return null;
  }

  // Ka values as on the site's Acid Strength and Buffers page (25 °C).
  const KA = { ethanoicAcid: 1.8e-5, ammonium: 5.6e-10 };

  // An acid in the flask titrated with a base from the burette, either of which may be weak:
  // spec = {acid: {strength: 'strong'|'weak', ka (if weak), concentration, volumeMl},
  //         base: {strength: 'strong'|'weak', kaConjugate (Ka of BH+, if weak), concentration}}   (mol/L, mL)
  // Charge balance: [Na+] + [BH+] + [H+] = [Cl-] + [A-] + [OH-], with [A-] = C·Ka/(Ka + [H+]) and
  // [BH+] = C·[H+]/([H+] + Ka(BH+)). The left minus the right falls as pH rises, so bisection finds the root.
  function acidBaseCurve(spec) {
    const { acid, base } = spec || {};
    if (!acid || !base || !positive(acid.concentration) || !positive(acid.volumeMl) || !positive(base.concentration)) {
      throw new Error('Concentrations and volumes must be positive numbers');
    }
    if (!['strong', 'weak'].includes(acid.strength) || !['strong', 'weak'].includes(base.strength)) {
      throw new Error('Strength must be strong or weak');
    }
    if (acid.strength === 'weak' && !positive(acid.ka)) throw new Error('A weak acid needs its Ka');
    if (base.strength === 'weak' && !positive(base.kaConjugate)) throw new Error('A weak base needs the Ka of its conjugate acid');
    const acidMol = acid.concentration * acid.volumeMl / 1000;
    return function pH(addedMl) {
      if (typeof addedMl !== 'number' || !Number.isFinite(addedMl) || addedMl < 0) {
        throw new Error('The volume added must be zero or more');
      }
      const litres = (acid.volumeMl + addedMl) / 1000;
      const ca = acidMol / litres, cb = base.concentration * addedMl / 1000 / litres;
      const balance = p => {
        const h = Math.pow(10, -p);
        const plus = (base.strength === 'strong' ? cb : cb * h / (h + base.kaConjugate)) + h;
        const minus = (acid.strength === 'strong' ? ca : ca * acid.ka / (acid.ka + h)) + KW / h;
        return plus - minus;
      };
      let low = -1, high = 15;
      for (let i = 0; i < 100; i++) {
        const mid = (low + high) / 2;
        if (balance(mid) > 0) low = mid; else high = mid;
      }
      return (low + high) / 2;
    };
  }

  // For a rising curve (base added to acid): the volume at which the indicator first shows a change from its starting
  // colour (methyl orange's first orange, bromothymol blue's first green, phenolphthalein's first faint pink), and the
  // volume at which it reaches its final colour. Either is null if not reached within maxMl.
  function colourChangeMl(curve, indicatorName, options) {
    const maxMl = (options && options.maxMl) || 50;
    const step = (options && options.stepMl) || 0.005;
    const ind = indicator(indicatorName);
    const words = v => indicatorColour(indicatorName, curve(v)).words;
    const firstWords = words(0);
    const find = test => {
      if (test(0)) return 0;
      for (let v = step; v <= maxMl + 1e-9; v += step) {
        if (test(v)) {
          let low = v - step, high = v;
          for (let i = 0; i < 40; i++) {
            const mid = (low + high) / 2;
            if (test(mid)) high = mid; else low = mid;
          }
          return high;
        }
      }
      return null;
    };
    return { first: find(v => words(v) !== firstWords), full: find(v => words(v) === ind.baseWords) };
  }

  globalThis.Chem = { ATOMIC_MASS, molarMass, INDICATORS, indicatorColour, titrationCurve, endPointMl, KA, acidBaseCurve, colourChangeMl };
})();
