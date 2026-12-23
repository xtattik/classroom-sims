// Sound Lab: the physics, the challenges and the questions. No page code in here.
(function (root) {
  'use strict';
  const V = 340; // speed of sound in air, m/s
  const SCREEN = 10; // the sound scope shows this many milliseconds
  const F = { min: 200, max: 2000, step: 50 }, A = { min: 0.5, max: 4, step: 0.5 }; // Hz; squares on the screen

  // How loud to play a tone so that equal waves sound about equally loud (inverse A-weighting, 1 at 200 Hz).
  function weight(f) { const s = f * f; return (12194 ** 2 * s * s) / ((s + 20.6 ** 2) * Math.sqrt((s + 107.7 ** 2) * (s + 737.9 ** 2)) * (s + 12194 ** 2)); }
  const loudness = (f, a) => Math.min(1, a / A.max * Math.min(1, weight(200) / weight(f)));

  // ---- Sound scope goals: change the first sound in one way only ----
  const FIRST = { f: 400, a: 2 };
  const cmp = (x, y) => (x > y ? 'up' : x < y ? 'down' : 'same');
  const GOALS = [
    { ask: 'Make it <b>louder</b>, but keep the same pitch.', ok: s => s.a > FIRST.a && s.f === FIRST.f },
    { ask: 'Make it <b>higher</b>, but keep the same loudness.', ok: s => s.a === FIRST.a && s.f > FIRST.f },
    { ask: 'Make it <b>lower and softer</b>.', ok: s => s.a < FIRST.a && s.f < FIRST.f },
    { ask: 'Make it exactly <b>one octave higher</b>. That is double the frequency. Keep the same loudness.', ok: s => s.a === FIRST.a && s.f === FIRST.f * 2 },
  ];
  const describe = s => ({ pitch: cmp(s.f, FIRST.f), loud: cmp(s.a, FIRST.a) });

  // ---- Match the sound ----
  const MATCH = [
    { title: 'Match the pitch', story: 'The loudness is already right. Change the frequency until the two screens look the same.', f: 700, a: 2, lock: 'a', show: true },
    { title: 'Match the loudness', story: 'This time the frequency is right and the loudness isn’t.', f: 500, a: 3.5, lock: 'f', show: true },
    { title: 'Match both', story: 'Now both are wrong. Fix one at a time.', f: 1200, a: 1.5, show: true },
    { title: 'Work from a description', story: 'There is no target wave this time. Make a sound with <b>9 waves</b> on the screen, each <b>3 squares</b> tall. The screen shows 10 ms.', f: 900, a: 3 },
    { title: 'Use your ears', story: 'Listen to the target, then listen to yours. Get within 100 Hz. The loudness is already right. If you can’t use sound, press <b>Show the wave</b>.', f: 1000, a: 2, lock: 'a', tol: 100, ear: true },
  ];
  function check(c, s) {
    if (Math.abs(s.f - c.f) > (c.tol || 0)) return s.f > c.f ? 'high' : 'low';
    return s.a === c.a ? 'ok' : s.a > c.a ? 'loud' : 'soft';
  }

  // ---- Doppler car ----
  // The picture is slow motion: sound crosses it at C pixels a second, and the car's speed is drawn EXTRA times too big
  // compared with sound so the bunching shows. The pitch uses the real speeds.
  const HORN = 600, C = 400, EXTRA = 5, GAP = 0.16, EARLIEST = -20; // GAP: seconds between the drawn wave fronts. The horn is already on at t = 0.
  const SPEEDS = [0, 40, 80, 110]; // km/h
  const PLACES = {
    front: { name: 'Ahead of the car', x0: 60, x1: 700, L: 920, dy: 0 },
    behind: { name: 'Behind the car', x0: 240, x1: 940, L: 80, dy: 0 },
    side: { name: 'Beside the road', x0: 70, x1: 930, L: 500, dy: 75 },
    car: { name: 'In the car', x0: 60, x1: 940, L: null, dy: 0 },
  };
  function run(place, kmh) {
    const p = PLACES[place], v = kmh / 3.6, px = v * EXTRA / V * C, secs = px ? (p.x1 - p.x0) / px : 5;
    const x = t => (px ? p.x0 + px * Math.min(secs, t) : (p.x0 + p.x1) / 2);
    // What reaches the listener at time t: pitch, distance it came from, and when it left the horn.
    function heard(t) {
      if (place === 'car') return { f: HORN, d: 0, from: t };
      const late = te => te + Math.hypot(p.L - x(te), p.dy) / C - t;
      let lo = EARLIEST, hi = t; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (late(m) > 0) hi = m; else lo = m; }
      const dx = p.L - x(lo), d = Math.hypot(dx, p.dy);
      return { f: d ? HORN / (1 - v * (dx / d) / V) : HORN, d, from: lo };
    }
    const a = heard(0).f, b = heard(secs).f;
    return { place, kmh, v, secs, x, heard, start: a, end: b, L: p.L, dy: p.dy };
  }
  const change = f => (Math.abs(f - HORN) < 0.5 ? 'the same as the horn' : f > HORN ? 'higher' : 'lower');
  const AIMS = [
    { ask: 'Hear the horn sound <b>higher</b> than it really is.', ok: r => r.place === 'front' && r.kmh > 0 },
    { ask: 'Hear it sound <b>lower</b> than it really is.', ok: r => r.place === 'behind' && r.kmh > 0 },
    { ask: 'Hear the pitch <b>drop</b> while you stand still.', ok: r => r.place === 'side' && r.kmh > 0 },
    { ask: 'Hear the <b>biggest</b> drop you can.', ok: r => r.place === 'side' && r.kmh === 110 },
    { ask: 'Hear <b>no change</b>, even though the car is moving.', ok: r => r.place === 'car' && r.kmh > 0 },
  ];

  // ---- Questions ----
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const QUESTIONS = [
    r => { const n = pick(r, [3, 4, 5, 6, 7, 8]); return { kind: 'screen', title: 'Read the screen', f: n * 100, ms: 10, n, t: 0.01, story: 'The screen shows 0.01 s of a sound. Count the whole waves.', ask: 'What is the frequency?', answer: n * 100, unit: 'Hz', tip: 'Count from the left edge. One wave is a crest <b>and</b> a trough. Then divide by 0.01 s.', work: `There are ${n} waves in 0.01 s. f = ${n} ÷ 0.01 = <b>${n * 100} Hz</b>` }; },
    r => { const n = pick(r, [4, 5, 6, 8]), t = pick(r, [0.02, 0.005]); return { kind: 'screen', title: 'A different screen', f: Math.round(n / t), ms: t * 1000, n, t, story: `Someone has changed the time setting. This screen shows ${t} s.`, ask: 'What is the frequency?', answer: Math.round(n / t), unit: 'Hz', tip: `Count the waves, then divide by ${t} s, not 0.01 s.`, work: `There are ${n} waves in ${t} s. f = ${n} ÷ ${t} = <b>${Math.round(n / t)} Hz</b>` }; },
    r => { const f = pick(r, [250, 300, 440, 500]), t = pick(r, [2, 3, 4]); return { kind: 'count', title: 'Count the vibrations', f, t, story: `A guitar string makes a note of ${f} Hz. It plays for ${t} seconds.`, ask: 'How many times does the string vibrate?', answer: f * t, unit: 'times', tip: `${f} Hz means ${f} vibrations every second. How many in ${t} seconds?`, work: `${f} vibrations a second × ${t} s = <b>${f * t} vibrations</b>` }; },
    r => { const ms = pick(r, [2, 4, 5, 8]), s = ms / 1000; return { kind: 'one', title: 'Time for one wave', f: 1000 / ms, ms, story: `One whole wave takes ${s} s to go past a microphone.`, ask: 'What is the frequency?', answer: 1000 / ms, unit: 'Hz', tip: `Frequency = number of waves ÷ time. Here it is 1 wave in ${s} s.`, work: `f = 1 ÷ ${s} = <b>${1000 / ms} Hz</b>` }; },
    r => { const [f, L] = pick(r, [[170, 2], [340, 1], [680, 0.5], [850, 0.4], [1700, 0.2]]); return { kind: 'length', title: 'How long is the wave?', f, L, story: `A speaker plays a note of ${f} Hz. Sound moves at 340 m/s in air.`, ask: 'What is the wavelength?', answer: L, unit: 'm', tip: 'Start with v = f × λ. You want λ, so λ = v ÷ f.', work: `λ = v ÷ f = 340 ÷ ${f} = <b>${L} m</b>` }; },
  ];

  const api = { V, SCREEN, F, A, loudness, FIRST, GOALS, describe, MATCH, check, HORN, C, EXTRA, GAP, SPEEDS, PLACES, run, change, AIMS, QUESTIONS };
  if (typeof module !== 'undefined') module.exports = api; else root.SoundModel = api;
})(typeof window === 'undefined' ? globalThis : window);
