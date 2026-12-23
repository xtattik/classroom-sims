// Wave Lab: the physics and the questions. No page code in here.
(function (root) {
  'use strict';
  const LENGTH = 10; // metres of rope and slinky on the screen
  const SPEEDS = { loose: 2, medium: 3, tight: 4 }; // m/s
  const SIZES = { small: 0.2, medium: 0.4, big: 0.6 }; // rope amplitude, m
  const SLINKY = 0.25; // the slinky is shaken this much as far
  const wavelength = (v, f) => v / f;

  // The hand at the left end. Every point on the rope copies what the hand did x / v seconds ago.
  function shaker() {
    const H = 1 / 120, KEEP = 1500, hist = [0];
    let phase = 0, amp = 0, spare = 0, pulse = null;
    const api = {
      f: 1, a: 0.4, on: true, t: 0,
      step(dt) {
        spare += dt;
        while (spare >= H - 1e-12) {
          spare -= H; api.t += H;
          amp += ((api.on ? api.a : 0) - amp) * Math.min(1, H * 14);
          phase += 2 * Math.PI * api.f * H;
          let y = amp * Math.sin(phase);
          if (pulse !== null) { pulse += H; y += api.a * pulseShape(pulse); if (pulse > PULSE) pulse = null; }
          if (!api.on && amp < 0.002) { amp = 0; phase = 0; }
          hist.push(y); if (hist.length > KEEP) hist.shift();
        }
      },
      flick() { pulse = 0; },
      back(ago) { const i = hist.length - 1 - ago / H; if (i <= 0) return 0; const k = Math.floor(i), u = i - k; return hist[k] + ((k + 1 < hist.length ? hist[k + 1] : hist[k]) - hist[k]) * u; },
      at(x, v) { return api.back(x / v); },
    };
    return api;
  }
  const PULSE = 0.5; // seconds for one flick
  const pulseShape = t => (t <= 0 || t >= PULSE ? 0 : Math.sin(Math.PI * t / PULSE) ** 2);

  // Judge a wavelength that the student measured.
  function judge(measured, real) {
    const r = measured / real;
    if (Math.abs(r - 1) <= 0.1) return 'ok';
    if (Math.abs(r - 0.5) <= 0.08) return 'half';
    if (Math.abs(r - 2) <= 0.2 || Math.abs(r - 3) <= 0.3) return 'many';
    return r < 1 ? 'short' : 'long';
  }

  const CHALLENGES = [
    { title: 'Copy the top rope', lock: 'rope', rope: 'medium', f: 1.5, size: 'medium', show: true, story: 'Make your rope look like the target rope. Your rope is stuck on medium.' },
    { title: 'Long, tall waves', lock: 'rope', rope: 'loose', f: 0.5, size: 'big', show: true, story: 'A new target. Your rope is now stuck on loose.' },
    { title: 'The stuck shaker', lock: 'f', rope: 'tight', f: 1, size: 'small', show: true, story: 'Your shaker is stuck at 1 Hz. How else can you change the wavelength?' },
    { title: 'Words only', rope: 'tight', f: 2, size: 'small', story: 'Make a wave that moves at <b>4 m/s</b>, has a wavelength of <b>2 m</b> and has a <b>small</b> amplitude (20 cm).' },
    { title: 'Find the rope', rope: 'medium', f: 1.5, size: 'big', story: 'Make a wave with a frequency of <b>1.5 Hz</b>, a wavelength of <b>2 m</b> and a <b>big</b> amplitude (60 cm).' },
  ];
  // Which one thing should the student fix first?
  function check(c, me) {
    if (c.lock === 'f' ? me.rope !== c.rope : c.lock === 'rope' && me.f !== c.f) return wavelength(SPEEDS[me.rope], me.f) < wavelength(SPEEDS[c.rope], c.f) ? 'closer' : 'apart';
    if (!c.lock && me.rope !== c.rope) return 'rope';
    if (!c.lock && me.f !== c.f) return 'f';
    if (me.size !== c.size) return SIZES[me.size] < SIZES[c.size] ? 'short' : 'tall';
    return 'ok';
  }

  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const round = v => +v.toPrecision(6);
  const QUESTIONS = [
    r => { const A = pick(r, [2, 3, 4]), L = pick(r, [8, 10, 12]);
      return { kind: 'space', A, L, show: 'A', title: 'Read the amplitude', story: 'This is a photo of a wave on a rope, drawn on a grid.', ask: 'What is the amplitude?', answer: A, unit: 'cm', tol: 0.15,
        tip: 'Start at the middle line, not at the bottom of a trough. How far up is the crest?', work: `From the middle line (0) up to a crest is <b>${A} cm</b>. From trough to crest is ${2 * A} cm, which is double the amplitude.` }; },
    r => { const A = pick(r, [2, 3]), L = pick(r, [8, 10, 12, 16]);
      return { kind: 'space', A, L, show: 'L', title: 'Read the wavelength', story: 'Here is another wave. Use the scale along the bottom.', ask: 'What is the wavelength?', answer: L, unit: 'cm', tol: 0.6,
        tip: 'Find two crests that are next to each other. Read the scale under each one, then subtract.', work: `The first two crests are at ${L / 4} cm and ${L + L / 4} cm. ${L + L / 4} − ${L / 4} = <b>${L} cm</b>.` }; },
    r => { const T = pick(r, [2, 4, 5]), f = pick(r, [2, 3, 4]), n = f * T;
      return { kind: 'bob', f, title: 'Count the waves', story: `You watch a duck on a pond. <b>${n} waves</b> pass it in <b>${T} seconds</b>.`, ask: 'What is the frequency of the waves?', answer: f, unit: 'Hz', tol: 0.01,
        tip: 'Frequency is the number of waves in <b>one</b> second. Share the waves between the seconds.', work: `f = number of waves ÷ time = ${n} ÷ ${T} = <b>${f} Hz</b>. That is ${f} waves each second.` }; },
    r => { const f = pick(r, [2, 3, 4, 5]), L = pick(r, [0.5, 1.5, 2, 3]), v = round(f * L);
      return { kind: 'tri', f, L, v, find: 'v', title: 'Find the speed', story: `A wave on a rope has a frequency of <b>${f} Hz</b> and a wavelength of <b>${L} m</b>.`, ask: 'How fast is it moving?', answer: v, unit: 'm/s', tol: 0.02,
        tip: 'You want speed, so multiply: v = f × λ.', work: `v = f × λ = ${f} × ${L} = <b>${v} m/s</b>. In one second, ${f} waves go past and each is ${L} m long.` }; },
    r => { const f = pick(r, [2, 4, 5]), L = pick(r, [0.5, 1.5, 2, 2.5]), v = round(f * L);
      return { kind: 'tri', f, L, v, find: 'L', title: 'Find the wavelength', story: `A slinky wave moves at <b>${v} m/s</b>. You shake the slinky at <b>${f} Hz</b>.`, ask: 'What is the wavelength?', answer: L, unit: 'm', tol: 0.02,
        tip: 'In one second the wave covers the whole speed distance. Share that distance between the waves: λ = v ÷ f.', work: `λ = v ÷ f = ${v} ÷ ${f} = <b>${L} m</b>. Check: ${f} × ${L} = ${v} ✓` }; },
    r => { const f = pick(r, [85, 170, 200, 340]), v = 340, L = round(v / f);
      return { kind: 'tri', f, L, v, find: 'f', title: 'Find the frequency', story: `Sound moves through air at <b>340 m/s</b>. A note from a tuba has a wavelength of <b>${L} m</b>.`, ask: 'What is its frequency?', answer: f, unit: 'Hz', tol: 0.5,
        tip: 'You want frequency, so divide the speed by the wavelength: f = v ÷ λ.', work: `f = v ÷ λ = 340 ÷ ${L} = <b>${f} Hz</b>. Check: ${f} × ${L} = 340 ✓` }; },
    r => { const k = pick(r, [30, 50, 75, 100]), L = round(1500 / (k * 1000)), cm = round(L * 100);
      return { kind: 'tri', f: k * 1000, L, v: 1500, find: 'L', title: 'Challenge: watch the units', story: `A ship looks for fish with ultrasound at <b>${k} kHz</b>. Sound moves through water at <b>1500 m/s</b>.`, ask: 'What is the wavelength, in <b>centimetres</b>?', answer: cm, unit: 'cm', tol: 0.05,
        tip: 'Two unit changes: turn kHz into Hz first (× 1000), then turn your answer from metres into centimetres (× 100).', work: `${k} kHz = ${k * 1000} Hz. λ = 1500 ÷ ${k * 1000} = ${L} m. In centimetres: ${L} × 100 = <b>${cm} cm</b>.` }; },
  ];

  const api = { LENGTH, SPEEDS, SIZES, SLINKY, PULSE, wavelength, shaker, pulseShape, judge, CHALLENGES, check, QUESTIONS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WaveModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
