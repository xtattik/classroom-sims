// Reading Scales Lab: question model.
//
// Every question is a plain object. draw.js turns its `draw` part into a picture, and app.js asks
// the student for a number and checks it with check(). Nothing here touches the page, so the
// node tests in tests/ can run every generator thousands of times.
//
// Question shape:
//   { id, level, tool, title, prompt, unit, answer, tol, steps: [..], hint, draw: {...} }
//   answer: the reading.  tol: how far off still counts as right (half a small mark for
//   analogue scales, a rounding hair for digital ones).
//
// Plain JavaScript, no build. Works in the browser (window.ScalesModel) and in node (require).
(function (root) {
  'use strict';

  // ── small helpers ──────────────────────────────────────────────
  function pick(arr, rnd) { return arr[Math.floor(rnd() * arr.length)]; }
  function randInt(a, b, rnd) { return a + Math.floor(rnd() * (b - a + 1)); }
  function decimals(x) {
    // Number of decimal places a step needs (0.2 -> 1, 0.05 -> 2, 25 -> 0).
    for (let d = 0; d < 6; d++) if (Math.abs(Math.round(x * 10 ** d) - x * 10 ** d) < 1e-6) return d;
    return 6;
  }
  function round(x, d) { const f = 10 ** d; return Math.round(x * f) / f; }
  function fmt(x, d) {
    if (d === undefined) d = decimals(round(x, 6));
    return round(x, d).toFixed(d);
  }
  // "3" "3½" for counting marks
  function marksWord(k) {
    const whole = Math.floor(k + 1e-9), half = Math.abs(k - whole - 0.5) < 1e-6;
    if (half) return (whole === 0 ? '' : whole) + '½';
    return String(whole);
  }

  // Read a student's typed answer. Accepts "46", "46.0", "46 mL", " 0.25A", "1,250" (thousands).
  function parseAnswer(text) {
    if (text === null || text === undefined) return NaN;
    let t = String(text).trim().replace(/\s+/g, '').replace(/−/g, '-');
    // A comma between digits groups thousands (1,250); otherwise treat it as a decimal point.
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?/.test(t)) t = t.replace(/,/g, '');
    else t = t.replace(',', '.');
    const m = t.match(/^-?(\d+\.?\d*|\.\d+)/);
    return m ? parseFloat(m[0]) : NaN;
  }

  // Is a reading close enough?  Returns 'right', 'close' (within one more small mark: a nudge),
  // 'unit' (right number, but the student forgot to convert, e.g. 245 for 0.245 A) or 'wrong'.
  function check(q, text) {
    const v = parseAnswer(text);
    if (!isFinite(v)) return 'blank';
    const err = Math.abs(v - q.answer);
    if (err <= q.tol + 1e-9) return 'right';
    if (q.rawReading !== undefined && Math.abs(v - q.rawReading) <= (q.rawTol || q.tol) + 1e-9) return 'unit';
    if (q.closeTol && err <= q.closeTol + 1e-9) return 'close';
    return 'wrong';
  }

  // Explain an analogue reading, step by step.
  //   v: the reading, minor: what a small mark is worth, labelEvery: gap between numbers,
  //   pointer: 'the needle', 'the bottom of the curve'...
  function analogueSteps(v, minor, labelEvery, unit, pointer, opts) {
    opts = opts || {};
    const spaces = Math.round(labelEvery / minor);
    const d = decimals(labelEvery);
    const lower = Math.floor((v + 1e-9) / labelEvery) * labelEvery;
    const k = round((v - lower) / minor, 3);
    const U = unit ? ' ' + unit : '';
    const steps = [];
    steps.push(`Find what one small mark is worth. The numbers go up by ${fmt(labelEvery, decimals(labelEvery))}${U}` +
      ` and there are ${spaces} spaces between them, so each small mark is ${fmt(labelEvery, decimals(labelEvery))} ÷ ${spaces} = ${fmt(minor, decimals(minor))}${U}.`);
    if (k < 1e-6) {
      steps.push(`${cap(pointer)} is right on the ${fmt(lower, d)} line, so the reading is ${fmt(lower, d)}${U}.`);
    } else {
      const howMany = Math.abs(k - 0.5) < 1e-6 ? 'half a small mark' : `${marksWord(k)} small mark${k === 1 ? '' : 's'}`;
      steps.push(`${cap(pointer)} is ${howMany} past ${fmt(lower, d)}` +
        (Math.abs(k % 1 - 0.5) < 1e-6 ? ' (halfway between two marks, so estimate half a mark)' : '') + '.');
      steps.push(`So the reading is ${fmt(lower, d)} + ${marksWord(k)} × ${fmt(minor, decimals(minor))} = ${fmt(v, decimals(round(v, 6)))}${U}.`);
    }
    if (opts.tail) steps.push(opts.tail);
    return steps;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // A value that sits on a small mark (or, if halves allowed, halfway between two).
  function valueOnScale(lo, hi, minor, rnd, halves) {
    const step = halves ? minor / 2 : minor;
    const n = Math.round((hi - lo) / step);
    return round(lo + randInt(0, n, rnd) * step, 6);
  }

  // ── tools ──────────────────────────────────────────────────────
  // Each tool: { id, name, level, make(rnd) -> question }.  Levels:
  //   1 digital readouts, 2 simple scales (each mark worth 1), 3 work out the marks,
  //   4 ranges and multipliers.
  const TOOLS = [];
  function tool(id, level, name, make) { TOOLS.push({ id, level, name, make }); }

  // Level 1: digital ───────────────────────────────────────────────
  tool('balance', 1, 'Digital balance', rnd => {
    const v = round(randInt(150, 39990, rnd) / 100, 2);
    return {
      title: 'Digital balance', prompt: 'What is the mass of the beaker?', unit: 'g', answer: v, tol: 0.001,
      hint: 'Copy every digit on the display, including the ones after the decimal point.',
      steps: [`Read the number straight off the display: ${fmt(v, 2)} g.`, 'Write all the digits the balance shows, and the unit.'],
      draw: { kind: 'digital', device: 'balance', text: fmt(v, 2), unit: 'g' }
    };
  });
  tool('dthermo', 1, 'Digital thermometer', rnd => {
    const v = round(randInt(-80, 950, rnd) / 10, 1);
    return {
      title: 'Digital thermometer', prompt: 'What temperature does the thermometer show?', unit: '°C', answer: v, tol: 0.001,
      hint: v < 0 ? 'Look carefully at the left of the display. Is there a minus sign?' : 'Copy the number exactly, including the decimal place.',
      steps: v < 0 ? [`The display shows a minus sign, so the temperature is below zero: ${fmt(v, 1)} °C.`]
                   : [`Read the number straight off the display: ${fmt(v, 1)} °C.`],
      draw: { kind: 'digital', device: 'thermo', text: fmt(v, 1), unit: '°C' }
    };
  });
  tool('stopwatch', 1, 'Stopwatch', rnd => {
    const v = round(randInt(150, 5999, rnd) / 100, 2);
    return {
      title: 'Stopwatch', prompt: 'How many seconds does the stopwatch show?', unit: 's', answer: v, tol: 0.001,
      hint: 'The first two digits are minutes (here 00). Read the seconds and the hundredths after them.',
      steps: [`The display reads 00:${fmt(v, 2).padStart(5, '0')}. The 00 is minutes, so there are no whole minutes.`, `The time is ${fmt(v, 2)} s.`],
      draw: { kind: 'digital', device: 'stopwatch', text: '00:' + fmt(v, 2).padStart(5, '0'), unit: '' }
    };
  });
  tool('dmeter', 1, 'Digital multimeter', rnd => {
    const volts = rnd() < 0.5;
    const v = volts ? round(randInt(120, 1990, rnd) / 100, 2) : round(randInt(12, 1980, rnd) / 1000, 3);
    const unit = volts ? 'V' : 'A', text = volts ? fmt(v, 2) : fmt(v, 3);
    return {
      title: 'Digital multimeter', prompt: volts ? 'What voltage does the meter show?' : 'What current does the meter show?',
      unit, answer: v, tol: 0.0001,
      hint: 'Copy the number on the screen, and check the unit beside it.',
      steps: [`The dial is on ${volts ? 'volts (V)' : 'amps (A)'}, and the screen reads ${text} ${unit}.`],
      draw: { kind: 'digital', device: 'multimeter', text, unit, mode: volts ? 'V' : 'A' }
    };
  });
  tool('dcallipers', 1, 'Digital callipers', rnd => {
    const v = round(randInt(150, 9000, rnd) / 100, 2);
    return {
      title: 'Digital callipers', prompt: 'How wide is the bolt?', unit: 'mm', answer: v, tol: 0.001,
      hint: 'Copy every digit on the display.',
      steps: [`Read the display: ${fmt(v, 2)} mm.`],
      draw: { kind: 'digital', device: 'callipers', text: fmt(v, 2), unit: 'mm' }
    };
  });

  // Level 2 + 3: analogue scales ─────────────────────────────────────
  function cylinderQ(rnd, capacity, minor, labelEvery, level) {
    const v = valueOnScale(Math.max(minor * 3, capacity * 0.12), capacity * 0.92, minor, rnd, level >= 3);
    const span = Math.max(2 * labelEvery, 10 * minor);
    let lo = v - span * (0.3 + 0.4 * rnd());
    lo = Math.max(lo, -minor * 2); lo = Math.min(lo, capacity + minor * 2 - span);
    return {
      title: `${capacity} mL measuring cylinder`, prompt: 'What volume of liquid is in the cylinder?', unit: 'mL',
      answer: v, tol: minor / 2, closeTol: minor * 1.5,
      hint: 'Work out what one small mark is worth, then read the bottom of the curve (the meniscus).',
      steps: analogueSteps(v, minor, labelEvery, 'mL', 'the bottom of the curve'),
      draw: { kind: 'cylinder', capacity, minor, labelEvery, value: v, lo, hi: lo + span }
    };
  }
  tool('cyl100', 2, 'Measuring cylinder (100 mL)', rnd => cylinderQ(rnd, 100, 1, 10, 2));
  tool('cyl50', 2, 'Measuring cylinder (50 mL)', rnd => cylinderQ(rnd, 50, 1, 5, 2));
  tool('cyl10', 3, 'Measuring cylinder (10 mL)', rnd => cylinderQ(rnd, 10, 0.2, 1, 3));
  tool('cyl25', 3, 'Measuring cylinder (25 mL)', rnd => cylinderQ(rnd, 25, 0.5, 5, 3));
  tool('cyl250', 3, 'Measuring cylinder (250 mL)', rnd => cylinderQ(rnd, 250, 2, 10, 3));

  function thermoQ(rnd, lo0, hi0, minor, labelEvery, level) {
    const v = valueOnScale(lo0 + labelEvery * 0.5, hi0 - labelEvery * 0.5, minor, rnd, level >= 3);
    const span = Math.max(2 * labelEvery, 10 * minor);
    let lo = v - span * (0.3 + 0.4 * rnd());
    lo = Math.max(lo, lo0 - minor); lo = Math.min(lo, hi0 + minor - span);
    return {
      title: 'Thermometer', prompt: 'What temperature does the thermometer show?', unit: '°C', answer: v,
      tol: minor / 2, closeTol: minor * 1.5,
      hint: v < 0 ? 'Below zero the numbers count down as you go lower. Work out what one small mark is worth.'
                  : 'Work out what one small mark is worth, then read the top of the red liquid.',
      steps: v < 0 ? [`Find what one small mark is worth: the numbers go up by ${labelEvery} °C with ${Math.round(labelEvery / minor)} spaces, so each mark is ${fmt(minor)} °C.`,
                      `The top of the liquid is below zero. Count down from 0: it is ${marksWord(round(-v / minor, 3))} marks below 0, so the reading is ${fmt(v)} °C.`]
                   : analogueSteps(v, minor, labelEvery, '°C', 'the top of the red liquid'),
      draw: { kind: 'thermometer', min: lo0, max: hi0, minor, labelEvery, value: v, lo, hi: lo + span }
    };
  }
  tool('thermo1', 2, 'Thermometer (1 °C marks)', rnd => thermoQ(rnd, -10, 110, 1, 10, 2));
  tool('thermo2', 3, 'Thermometer (2 °C marks)', rnd => thermoQ(rnd, -10, 110, 2, 10, 3));
  tool('thermo05', 3, 'Thermometer (0.5 °C marks)', rnd => thermoQ(rnd, 10, 50, 0.5, 5, 3));

  tool('ruler', 2, 'Ruler', rnd => {
    const len = round(randInt(15, 75, rnd) / 10, 1);  // cm, ends on a mm mark
    const mm = round(len * 10, 0);
    return {
      title: 'Ruler', prompt: 'How long is the eraser? Give your answer in millimetres.', unit: 'mm', answer: mm, tol: 0.5, closeTol: 1.5,
      rawReading: len, rawTol: 0.05,
      hint: 'Each small mark on this ruler is 1 mm, and each number is a centimetre (10 mm).',
      steps: [`The eraser starts at the zero line. Its end is ${marksWord(mm % 10)} small marks past ${Math.floor(mm / 10)} cm.`,
              `${Math.floor(mm / 10)} cm = ${Math.floor(mm / 10) * 10} mm, and each small mark is 1 mm, so the length is ${Math.floor(mm / 10) * 10} + ${mm % 10} = ${mm} mm.`],
      draw: { kind: 'ruler', start: 0, end: len, object: 'eraser' }
    };
  });
  tool('ruleroff', 3, 'Ruler (not starting at zero)', rnd => {
    const start = round(randInt(10, 40, rnd) / 10, 1), len = round(randInt(12, 55, rnd) / 10, 1);
    const end = round(start + len, 1);
    return {
      title: 'Ruler', prompt: 'How long is the screw? Give your answer in centimetres.', unit: 'cm', answer: len, tol: 0.05, closeTol: 0.15,
      hint: 'The screw does not start at zero. Read both ends, then subtract.',
      steps: [`The left end of the screw is at ${fmt(start, 1)} cm and the right end is at ${fmt(end, 1)} cm (each small mark is 1 mm = 0.1 cm).`,
              `Length = end − start = ${fmt(end, 1)} − ${fmt(start, 1)} = ${fmt(len, 1)} cm.`],
      draw: { kind: 'ruler', start, end, object: 'screw' }
    };
  });
  tool('tape', 2, 'Tape measure', rnd => {
    const v = randInt(105, 195, rnd);   // cm
    const span = 30, lo = v - randInt(9, 21, rnd);
    return {
      title: 'Tape measure', prompt: 'How tall is the plant? Give your answer in centimetres.', unit: 'cm', answer: v, tol: 0.5, closeTol: 1.5,
      hint: 'Each small mark on this tape is 1 cm. Find the number just below the top of the plant and count up.',
      steps: analogueSteps(v, 1, 10, 'cm', 'the top of the plant'),
      draw: { kind: 'tape', minor: 1, labelEvery: 10, value: v, lo, hi: lo + span, unitLabel: 'cm' }
    };
  });
  tool('tapem', 3, 'Tape measure (metres)', rnd => {
    const cm = round(randInt(105, 195, rnd), 0), m = round(cm / 100, 2);
    const lo = cm - randInt(9, 21, rnd);
    return {
      title: 'Tape measure', prompt: 'How tall is the plant? Give your answer in metres.', unit: 'm', answer: m, tol: 0.005, closeTol: 0.015,
      rawReading: cm, rawTol: 0.5,
      hint: 'This tape is marked in centimetres. Read it in cm, then change to metres (100 cm = 1 m).',
      steps: [...analogueSteps(cm, 1, 10, 'cm', 'the top of the plant'), `Change to metres: ${cm} cm ÷ 100 = ${fmt(m, 2)} m.`],
      draw: { kind: 'tape', minor: 1, labelEvery: 10, value: cm, lo, hi: lo + 30, unitLabel: 'cm', metres: true }
    };
  });

  function springQ(rnd, max, minor, labelEvery, level) {
    const v = valueOnScale(minor * 2, max - minor, minor, rnd, level >= 3);
    // Fine scales are shown zoomed in (like the cylinders); coarse ones are shown whole.
    let lo = 0, hi = max;
    if (max / minor > 25) {
      const span = Math.max(2 * labelEvery, 10 * minor);
      lo = Math.max(-minor, Math.min(v - span * (0.3 + 0.4 * rnd()), max + minor - span)); hi = lo + span;
    }
    return {
      title: `Spring balance (0 to ${max} N)`, prompt: 'What force does the spring balance show?', unit: 'N', answer: v,
      tol: minor / 2, closeTol: minor * 1.5,
      hint: 'Work out what one small mark is worth, then read where the red marker points.',
      steps: analogueSteps(v, minor, labelEvery, 'N', 'the red marker'),
      draw: { kind: 'spring', max, minor, labelEvery, value: v, lo, hi }
    };
  }
  tool('spring10', 2, 'Spring balance (0 to 20 N)', rnd => springQ(rnd, 20, 1, 5, 2));
  tool('spring5', 3, 'Spring balance (0 to 5 N)', rnd => springQ(rnd, 5, 0.1, 1, 3));
  tool('spring20', 3, 'Spring balance (0 to 10 N)', rnd => springQ(rnd, 10, 0.2, 1, 3));

  // Dials: kitchen scale, pressure gauge, single-range meters ────────────
  function dialQ(rnd, o) {
    const v = valueOnScale(o.min + o.minor * 2, o.max - o.minor, o.minor, rnd, o.level >= 3);
    return {
      title: o.title, prompt: o.prompt, unit: o.unit, answer: v, tol: o.minor / 2, closeTol: o.minor * 1.5,
      hint: o.hint || 'Work out what one small mark is worth, then count the marks from the number just before the needle.',
      steps: analogueSteps(v, o.minor, o.labelEvery, o.unit, 'the needle'),
      draw: Object.assign({ kind: 'dial', value: v, rows: [{ max: o.max, labelEvery: o.labelEvery }] }, o.draw, { min: o.min, max: o.max, minor: o.minor, labelEvery: o.labelEvery, unit: o.unitLabel || o.unit })
    };
  }
  tool('kitchen', 3, 'Kitchen scale (round dial)', rnd => {
    const big = rnd() < 0.5;
    return dialQ(rnd, { level: 3, title: big ? 'Kitchen scale (0 to 5 kg)' : 'Kitchen scale (0 to 1 kg)', prompt: 'What mass is on the scale? Give your answer in grams.',
      unit: 'g', min: 0, max: big ? 5000 : 1000, minor: big ? 50 : 10, labelEvery: big ? 500 : 100,
      draw: { face: 'kitchen' } });
  });
  tool('pressure', 3, 'Pressure gauge', rnd => {
    const o = pick([{ max: 300, minor: 5, labelEvery: 50 }, { max: 160, minor: 2, labelEvery: 20 }, { max: 600, minor: 20, labelEvery: 100 }], rnd);
    return dialQ(rnd, Object.assign({ level: 3, title: 'Pressure gauge', prompt: 'What pressure does the gauge show?', unit: 'kPa', min: 0, draw: { face: 'gauge' } }, o));
  });
  tool('ammeter1', 3, 'Analogue ammeter (one range)', rnd => {
    const o = pick([{ max: 1, minor: 0.02, labelEvery: 0.2, unit: 'A' }, { max: 5, minor: 0.1, labelEvery: 1, unit: 'V' }, { max: 50, minor: 1, labelEvery: 10, unit: 'mA' }], rnd);
    const name = o.unit === 'V' ? 'voltmeter' : (o.unit === 'mA' ? 'milliammeter' : 'ammeter');
    return dialQ(rnd, Object.assign({ level: 3, title: `Analogue ${name} (0 to ${o.max} ${o.unit})`,
      prompt: o.unit === 'V' ? 'What voltage does the meter show?' : 'What current does the meter show?', min: 0,
      hint: 'Work out what one small mark is worth, then look at the needle straight on.',
      draw: { face: 'meter', meterSymbol: o.unit === 'V' ? 'V' : (o.unit === 'mA' ? 'mA' : 'A') } }, o));
  });

  // Level 4: ranges and multipliers ──────────────────────────────────
  // Multi-range meters: the scale is printed with one or more rows of numbers, and the red lead's
  // socket says what full scale (the far right) is worth.
  const METERS = [
    { symbol: 'V', unit: 'V', sockets: [0.2, 2, 20], rows: [{ max: 2, labelEvery: 0.5 }], minorFrac: 1 / 40 },
    { symbol: 'V', unit: 'V', sockets: [1, 5, 10], rows: [{ max: 1, labelEvery: 0.2 }, { max: 5, labelEvery: 1 }, { max: 10, labelEvery: 2 }], minorFrac: 1 / 50 },
    { symbol: 'V', unit: 'V', sockets: [3, 15, 30], rows: [{ max: 3, labelEvery: 0.5 }, { max: 15, labelEvery: 5 }], minorFrac: 1 / 30 },
    { symbol: 'A', unit: 'A', sockets: [0.1, 1, 5], rows: [{ max: 1, labelEvery: 0.2 }, { max: 5, labelEvery: 1 }], minorFrac: 1 / 50 },
    { symbol: 'A', unit: 'A', sockets: [0.5, 1, 5], rows: [{ max: 5, labelEvery: 1 }, { max: 10, labelEvery: 2 }], minorFrac: 1 / 50 }
  ];
  tool('multirange', 4, 'Analogue meter (several ranges)', rnd => {
    const m = pick(METERS, rnd), R = pick(m.sockets, rnd);
    const nMarks = Math.round(1 / m.minorFrac);
    // Needle on a small mark, a little in from both ends.
    const k = randInt(Math.ceil(nMarks * 0.12), Math.floor(nMarks * 0.95), rnd);
    const frac = k / nMarks;
    const minorR = round(R * m.minorFrac, 6);
    const answer = round(frac * R, 6);
    // The row to read: one that ends at R, else the row whose end is R × (power of ten or a simple factor).
    const exact = m.rows.find(r => Math.abs(r.max - R) < 1e-9);
    const row = exact || m.rows.reduce((best, r) => {
      const ratio = r.max / R, lg = Math.abs(Math.log10(ratio) - Math.round(Math.log10(ratio)));
      const bScore = best ? Math.abs(Math.log10(best.max / R) - Math.round(Math.log10(best.max / R))) : 9;
      return lg < bScore ? r : best;
    }, null);
    const rowReading = round(frac * row.max, 6);
    const rowMinor = round(row.max * m.minorFrac, 6);
    const qty = m.unit === 'V' ? 'voltage' : 'current';
    const steps = [`The red lead is plugged into the ${fmt(R)} ${m.unit} socket. That means when the needle swings all the way to the right, the ${qty} is ${fmt(R)} ${m.unit}.`];
    if (exact) {
      steps.push(`So read the row of numbers that ends at ${fmt(R)}. Ignore the other row${m.rows.length > 2 ? 's' : ''}.`);
      steps.push(...analogueSteps(answer, minorR, row.labelEvery, m.unit, 'the needle'));
    } else {
      const factor = round(R / row.max, 6);
      const how = factor < 1 ? `divide by ${fmt(1 / factor)}` : `multiply by ${fmt(factor)}`;
      steps.push(`No row ends at ${fmt(R)}, but the row ending at ${fmt(row.max)} has the same pattern. Read that row, then ${how}, because ${fmt(R)} is ${factor < 1 ? fmt(1 / factor) + ' times smaller' : fmt(factor) + ' times bigger'} than ${fmt(row.max)}.`);
      steps.push(...analogueSteps(rowReading, rowMinor, row.labelEvery, '', 'the needle'));
      steps.push(`Now ${how}: ${fmt(rowReading)} ${factor < 1 ? '÷ ' + fmt(1 / factor) : '× ' + fmt(factor)} = ${fmt(answer)} ${m.unit}.`);
    }
    // Readings a student might give by using the wrong row (for feedback).
    const wrongRows = m.rows.filter(r => r !== row).map(r => ({ reading: round(frac * r.max, 6), tol: r.max * m.minorFrac / 2 }));
    return {
      title: `Analogue ${m.unit === 'V' ? 'voltmeter' : 'ammeter'} with ${m.sockets.length} ranges`,
      prompt: `What ${qty} does the meter show?`, unit: m.unit, answer, tol: minorR / 2, closeTol: minorR * 1.5,
      wrongRows, rowReading, rowTol: rowMinor / 2, rowFactor: round(R / row.max, 6),
      hint: 'Check which socket the red lead is plugged into. That number is the far right of the scale. Then choose the row of numbers that matches.',
      steps,
      draw: { kind: 'dial', face: 'meter', meterSymbol: m.symbol, min: 0, max: row.max, value: frac * row.max, frac,
              rows: m.rows, minor: rowMinor, labelEvery: row.labelEvery, unit: m.unit,
              sockets: m.sockets.map(s => fmt(s) + ' ' + m.unit), plugged: m.sockets.indexOf(R), multiRow: true, minorFrac: m.minorFrac }
    };
  });

  tool('tacho', 4, 'Rev counter (×1000)', rnd => {
    const v = valueOnScale(0.8, 7.6, 0.2, rnd, false);
    const answer = round(v * 1000, 0);
    return {
      title: 'Rev counter (tachometer)', prompt: 'How fast is the engine turning, in revolutions per minute?', unit: 'r/min',
      answer, tol: 100, closeTol: 300, rawReading: v, rawTol: 0.1,
      hint: 'Read the dial first. Then look at the small print: "×1000" means multiply your reading by 1000.',
      steps: [...analogueSteps(v, 0.2, 1, '', 'the needle'), `The dial says ×1000, so multiply: ${fmt(v)} × 1000 = ${answer} r/min.`],
      draw: { kind: 'dial', face: 'tacho', min: 0, max: 8, minor: 0.2, labelEvery: 1, value: v, rows: [{ max: 8, labelEvery: 1 }], unit: 'r/min', multiplier: '×1000' }
    };
  });
  tool('gauge100', 4, 'Pressure gauge (×100)', rnd => {
    const v = valueOnScale(0.5, 9.5, 0.1, rnd, false);
    const answer = round(v * 100, 1);
    return {
      title: 'Pressure gauge', prompt: 'What pressure does the gauge show, in kPa?', unit: 'kPa', answer, tol: 5, closeTol: 15,
      rawReading: v, rawTol: 0.05,
      hint: 'Read the dial, then use the "×100 kPa" printed on it: multiply your reading by 100.',
      steps: [...analogueSteps(v, 0.1, 1, '', 'the needle'), `The dial says ×100 kPa, so ${fmt(v)} × 100 = ${fmt(answer)} kPa.`],
      draw: { kind: 'dial', face: 'gauge', min: 0, max: 10, minor: 0.1, labelEvery: 1, value: v, rows: [{ max: 10, labelEvery: 1 }], unit: 'kPa', multiplier: '×100' }
    };
  });
  tool('dmilli', 4, 'Multimeter in mA or mV', rnd => {
    const amps = rnd() < 0.5;
    const raw = round(randInt(1050, 9990, rnd) / 10, 1);    // 105.0 to 999.0 (mA or mV)
    const answer = round(raw / 1000, 4);
    const u = amps ? 'A' : 'V', mu = amps ? 'mA' : 'mV';
    return {
      title: 'Digital multimeter', prompt: amps ? 'What is the current in amps (A)?' : 'What is the voltage in volts (V)?', unit: u,
      answer, tol: 0.00001, rawReading: raw, rawTol: 0.001,
      hint: `The screen says ${mu}, not ${u}. "milli" means one thousandth, so 1000 ${mu} = 1 ${u}.`,
      steps: [`The screen reads ${fmt(raw, 1)} ${mu}. The m in ${mu} means milli, a thousandth.`, `To change ${mu} to ${u}, divide by 1000: ${fmt(raw, 1)} ÷ 1000 = ${fmt(answer)} ${u}.`],
      draw: { kind: 'digital', device: 'multimeter', text: fmt(raw, 1), unit: mu, mode: mu }
    };
  });
  tool('dkg', 4, 'Balance in kilograms', rnd => {
    const raw = round(randInt(1050, 4999, rnd) / 1000, 3);
    const answer = round(raw * 1000, 0);
    return {
      title: 'Digital platform scale', prompt: 'What is the mass of the bag in grams?', unit: 'g', answer, tol: 0.001, rawReading: raw, rawTol: 0.0001,
      hint: 'The display is in kilograms (kg). 1 kg = 1000 g.',
      steps: [`The display reads ${fmt(raw, 3)} kg.`, `To change kg to g, multiply by 1000: ${fmt(raw, 3)} × 1000 = ${answer} g.`],
      draw: { kind: 'digital', device: 'platform', text: fmt(raw, 3), unit: 'kg' }
    };
  });
  tool('dminutes', 4, 'Stopwatch with minutes', rnd => {
    const min = randInt(1, 4, rnd), sec = round(randInt(0, 5999, rnd) / 100, 2);
    const answer = round(min * 60 + sec, 2);
    const text = String(min).padStart(2, '0') + ':' + fmt(sec, 2).padStart(5, '0');
    return {
      title: 'Stopwatch', prompt: 'How long is the time in seconds?', unit: 's', answer, tol: 0.001, rawReading: round(min + sec / 100, 4), rawTol: 0.0001,
      hint: 'The first two digits are minutes. Each minute is 60 seconds.',
      steps: [`The display reads ${text}: ${min} minute${min > 1 ? 's' : ''} and ${fmt(sec, 2)} seconds.`, `${min} × 60 = ${min * 60} s, so the total is ${min * 60} + ${fmt(sec, 2)} = ${fmt(answer, 2)} s.`],
      draw: { kind: 'digital', device: 'stopwatch', text, unit: '' }
    };
  });

  // ── levels ─────────────────────────────────────────────────────
  const LEVELS = [
    { n: 1, name: 'Digital displays', blurb: 'Balances, thermometers, stopwatches and meters with a number screen.' },
    { n: 2, name: 'Simple scales', blurb: 'Cylinders, rulers, tapes and thermometers. Each small mark is worth 1.' },
    { n: 3, name: 'Work out the marks', blurb: 'Small marks worth 0.2, 2, 5 or 50. Dials and gauges too.' },
    { n: 4, name: 'Ranges and multipliers', blurb: 'Meters with several scales, ×1000 dials and mA, kg or minutes to convert.' }
  ];
  const ROUND_LENGTH = 8;

  // A round: ROUND_LENGTH questions from one level, spreading across its tools so no tool repeats
  // until every tool has had a turn.
  function makeRound(level, rnd) {
    rnd = rnd || Math.random;
    const tools = TOOLS.filter(t => t.level === level);
    const order = [];
    while (order.length < ROUND_LENGTH) {
      const bag = tools.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      order.push(...bag);
    }
    return order.slice(0, ROUND_LENGTH).map((t, i) => makeQuestion(t.id, rnd, i));
  }
  function makeQuestion(toolId, rnd, i) {
    rnd = rnd || Math.random;
    const t = TOOLS.find(x => x.id === toolId);
    const q = t.make(rnd);
    q.tool = t.id; q.level = t.level; q.id = t.id + '-' + (i || 0) + '-' + Math.floor(rnd() * 1e6);
    return q;
  }

  const api = { TOOLS, LEVELS, ROUND_LENGTH, makeRound, makeQuestion, check, parseAnswer, fmt, decimals, round, analogueSteps };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ScalesModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
