// Graph Matcher: the numbers. No drawing here.
// A trip is a list of sections { T: seconds, v0, v1: speed in m/s at the start and end }. Speed changes evenly inside a section.
(function (root) {
  'use strict';
  const LETTERS = 'ABCDEFG';
  const go = (T, v) => ({ T, v0: v, v1: v }), change = (T, v0, v1) => ({ T, v0, v1 });

  function trip(sections) {
    let t = 0, d = 0;
    const list = sections.map((s, i) => { const o = { name: LETTERS[i], T: s.T, v0: s.v0, v1: s.v1, a: (s.v1 - s.v0) / s.T, t0: t, d0: d }; t += s.T; d += (s.v0 + s.v1) / 2 * s.T; o.t1 = t; o.d1 = d; return o; });
    return { list, time: t, total: d };
  }
  function at(tr, t) {
    if (tr.samples) return sampleAt(tr.samples, t);
    const s = tr.list.find(x => t < x.t1) || tr.list[tr.list.length - 1], u = Math.max(0, Math.min(s.T, t - s.t0));
    return { t, d: s.d0 + s.v0 * u + s.a * u * u / 2, v: s.v0 + s.a * u };
  }
  // A recorded drive: [{ t, d, v }], in time order.
  function sampleAt(list, t) {
    if (!list.length) return { t, d: 0, v: 0 };
    let lo = 0, hi = list.length - 1;
    if (t <= list[0].t) return list[0]; if (t >= list[hi].t) return list[hi];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (list[m].t <= t) lo = m; else hi = m; }
    const a = list[lo], b = list[hi], k = (t - a.t) / (b.t - a.t || 1);
    return { t, d: a.d + (b.d - a.d) * k, v: a.v + (b.v - a.v) * k };
  }

  // Two ways to drive. 'd': the pedal sets the speed (0 to 10 m/s). 'v': the pedal sets the speed gained or lost each second (-4 to 4).
  // In both, the pedal sets the slope of the graph being matched.
  const PEDAL = { d: { min: 0, max: 10 }, v: { min: -4, max: 4 } }, TOP = 24;
  function step(car, kind, pedal, dt) {
    const v = kind === 'd' ? car.v + (pedal - car.v) * (1 - Math.exp(-dt / 0.12)) : Math.max(0, Math.min(TOP, car.v + pedal * dt));
    return { t: car.t + dt, d: car.d + (car.v + v) / 2 * dt, v };
  }

  const TOL = { d: 5, v: 1.5 };                 // half the height of the target band, in m or m/s
  const PASS = 65, stars = p => (p >= 85 ? 3 : p >= PASS ? 2 : p >= 40 ? 1 : 0);
  // How much of the time (%) the line was inside the band between t0 and t1. side: + if it sat above the target, - if below.
  function inside(samples, target, kind, t0, t1) {
    let on = 0, all = 0, side = 0;
    for (let i = 1; i < samples.length; i++) {
      const s = samples[i]; if (s.t <= t0 || s.t > t1 + 1e-6) continue;
      const dt = s.t - samples[i - 1].t, e = s[kind] - at(target, s.t)[kind];
      all += dt; side += e * dt; if (Math.abs(e) <= TOL[kind]) on += dt;
    }
    return { pct: all ? 100 * on / all : 0, side: all ? side / all : 0 };
  }
  const score = (samples, target, kind) => Math.round(inside(samples, target, kind, 0, 1e9).pct);

  const num = v => String(+(+v).toFixed(1)).replace('-', '−');
  function wants(s, kind) {
    if (s.v0 === 0 && s.v1 === 0) return 'Stopped';
    if (kind === 'd') return s.a === 0 ? `Steady ${num(s.v0)} m/s` : s.a > 0 ? `Speeding up, ${num(s.v0)} to ${num(s.v1)} m/s` : `Slowing down, ${num(s.v0)} to ${num(s.v1)} m/s`;
    return s.a === 0 ? `Steady ${num(s.v0)} m/s` : s.a > 0 ? `Gains ${num(s.a)} m/s each second` : `Loses ${num(-s.a)} m/s each second`;
  }
  // One row per section: what the graph shows, what the driver did, and a tip.
  function review(samples, target, kind) {
    return target.list.map(s => {
      const a = sampleAt(samples, s.t0), b = sampleAt(samples, s.t1), r = inside(samples, target, kind, s.t0, s.t1), ok = r.pct >= PASS;
      const slope = kind === 'd' ? (b.d - a.d) / s.T : (b.v - a.v) / s.T, aim = kind === 'd' ? (s.d1 - s.d0) / s.T : s.a, diff = slope - aim, close = kind === 'd' ? 0.8 : 0.5;
      const mean = (b.d - a.d) / s.T;
      let did;
      if (kind === 'd') did = mean < 0.3 ? 'Stopped' : s.a === 0 ? `About ${num(mean)} m/s` : `From ${num(sampleAt(samples, s.t0 + 0.4).v)} to ${num(b.v)} m/s`;
      else did = Math.abs(slope) < 0.15 ? (mean < 0.3 ? 'Stopped' : `Steady, about ${num(mean)} m/s`) : slope > 0 ? `Gained ${num(slope)} m/s each second` : `Lost ${num(-slope)} m/s each second`;
      let tip = '';
      if (!ok) {
        const where = r.side > 0 ? 'above' : 'below';
        if (kind === 'd') {
          if (Math.abs(diff) > close) tip = diff > 0 ? (aim === 0 ? 'The target is flat here, so the car should be stopped. You kept moving.' : 'Your line was too steep, so you went too fast.') : 'Your line was not steep enough, so you went too slowly.';
          else tip = `You had the right speed, but your line sat ${where} the target. You were already ${r.side > 0 ? 'ahead' : 'behind'} when this section started.`;
        } else if (Math.abs(diff) > close) {
          tip = aim === 0 ? `The target is flat here, so the speed should stay the same. You ${diff > 0 ? 'sped up' : 'slowed down'}.` : aim > 0 ? (diff > 0 ? 'You gained speed too quickly. Press the pedal less.' : 'You didn’t gain speed quickly enough. Press the pedal further, or sooner.') : (diff < 0 ? 'You lost speed too quickly. Brake more gently.' : 'You didn’t lose speed quickly enough. Brake harder, or sooner.');
        } else tip = `Your line had the right slope, but it sat ${where} the target. You were already too ${r.side > 0 ? 'fast' : 'slow'} when this section started.`;
      }
      return { name: s.name, want: wants(s, kind), did, ok, pct: r.pct, tip };
    });
  }
  // How to work out each section, without giving the answer.
  const hint = (s, kind) => {
    if (kind === 'd') { if (s.a !== 0) return `The line is curved, so the speed keeps ${s.a > 0 ? 'rising' : 'falling'}. Move the pedal a little at a time, for ${num(s.T)} s.`; return s.v0 === 0 ? 'The line is flat. What does that tell you?' : `It goes up ${num(s.d1 - s.d0)} m in ${num(s.T)} s. Speed = ${num(s.d1 - s.d0)} ÷ ${num(s.T)} = ?`; }
    return s.a === 0 ? (s.v0 === 0 ? 'The line is flat, at 0 m/s. Is the car moving?' : 'The line is flat, but not at zero. Should the speed change?') : `The speed goes from ${num(s.v0)} to ${num(s.v1)} m/s in ${num(s.T)} s. ${num(Math.abs(s.v1 - s.v0))} ÷ ${num(s.T)} = ? m/s each second.`;
  };

  // ask: [question, options, right, why], shown after a pass.
  const LEVELS = {
    d: [
      { name: 'Drive, then stop', max: 60, story: 'Drive at a steady speed, then stop and wait.', trip: trip([go(8, 5), go(4, 0)]),
        ask: ['The car was stopped in section B. Why wasn’t the line at zero?', ['The graph shows how far it had gone, and it was still 40 m from the start', 'The car was still rolling slowly', 'The graph is wrong'], 0, 'Stopping doesn’t take you back to the start. The distance stays at 40 m, so the line is flat at 40 m.'] },
      { name: 'Pick up a friend', max: 80, story: 'Drive to a friend’s house, wait for them to get in, then drive off again.', trip: trip([go(6, 6), go(4, 0), go(5, 7)]),
        ask: ['Which section was the fastest?', ['A', 'B', 'C'], 2, 'C is the steepest. It goes up 35 m in 5 s, which is 7 m/s. A is 6 m/s.'] },
      { name: 'Slow, then fast', max: 100, story: 'Crawl through a car park, speed along a road, wait at a crossing, then drive on.', trip: trip([go(6, 2), go(6, 8), go(3, 0), go(5, 5)]),
        ask: ['How can you see that B was faster than A without doing any maths?', ['B is higher up the graph', 'B is steeper', 'B lasts longer'], 1, 'Steepness shows speed. A line can be high up the graph and still be flat, which means stopped.'] },
      { name: 'Curves', max: 100, story: 'This time the speed changes smoothly. Speed up gradually, hold it, then slow to a stop.', trip: trip([change(8, 0, 10), go(3, 10), change(5, 10, 0)]),
        ask: ['What does a line that curves upwards, getting steeper, mean?', ['The car is driving up a hill', 'The car is speeding up', 'The car is at a steady speed'], 1, 'Each second, the car goes further than it did the second before. The graph is not a picture of the road.'] },
      { name: 'Hidden line', max: 100, hidden: true, story: 'Your own line stays hidden until the end, so you can’t just follow the target. <b>Work out the speed for each section first</b>, and write it down.', trip: trip([go(5, 7), go(3, 0), go(6, 3), go(5, 9)]),
        ask: ['What was the average speed for the whole trip, 98 m in 19 s?', ['About 5.2 m/s', 'About 6.3 m/s', '9 m/s'], 0, '98 ÷ 19 = 5.2 m/s. The stop counts too, because time keeps passing.'] },
    ],
    v: [
      { name: 'Pull away and cruise', max: 16, story: 'Speed up from rest, then hold a steady speed.', trip: trip([change(5, 0, 10), go(6, 10)]),
        ask: ['The line was flat in section B. What was the car doing?', ['It was stopped', 'It was moving at a steady 10 m/s'], 1, 'On a speed–time graph, the height is the speed. Flat at 10 means 10 m/s the whole time. It would be flat at 0 if the car had stopped.'] },
      { name: 'Traffic lights', max: 16, story: 'Pull away, cruise, brake for a red light, then wait.', trip: trip([change(4, 0, 12), go(4, 12), change(4, 12, 0), go(3, 0)]),
        ask: ['In section C the line slopes down. What was the car doing?', ['Going backwards', 'Driving down a hill', 'Still going forwards, but slowing down'], 2, 'The speed was falling, but it was above zero until the end of C, so the car kept moving forwards.'] },
      { name: 'Two speed limits', max: 20, story: 'Speed up on a main road, slow down for a school zone, then speed up again.', trip: trip([change(4, 0, 16), go(3, 16), change(4, 16, 8), go(4, 8), change(3, 8, 14)]),
        ask: ['In which sections was the speed steady?', ['A and E', 'B and D', 'Only D, because it is the lowest'], 1, 'Both are flat. B is a steady 16 m/s and D is a steady 8 m/s.'] },
      { name: 'Gentle and hard', max: 20, story: 'The slope changes. Press the pedal gently for a gentle slope, and further for a steep one.', trip: trip([change(6, 0, 6), change(3, 6, 18), go(3, 18), change(6, 18, 0)]),
        ask: ['Which section had the biggest acceleration?', ['A', 'B', 'C, because it was the fastest'], 1, 'B is the steepest. It gained 4 m/s every second. In C the car was fast, but its speed wasn’t changing, so its acceleration was zero.'] },
      { name: 'Hidden line', max: 20, hidden: true, story: 'Your own line stays hidden until the end. <b>Work out the change in speed each second first</b>, and write it down.', trip: trip([change(5, 0, 15), go(4, 15), change(5, 15, 5), go(3, 5), change(5, 5, 0)]),
        ask: ['What was the acceleration in section C, from 15 to 5 m/s in 5 s?', ['−2 m/s²', '2 m/s²', '−3 m/s²'], 0, '(5 − 15) ÷ 5 = −2 m/s². The minus sign shows that it was slowing down.'] },
    ],
  };

  const pick = (list, r) => list[Math.floor(r() * list.length)];
  // tri: [t0, t1], the section to draw the rise and run on. area: shade under the line.
  const QUESTIONS = [
    r => { const v = pick([3, 4, 5, 6, 8], r), t = pick([5, 10], r), d = v * t;
      return { title: 'Speed from a graph', kind: 'd', trip: trip([go(t, v)]), tri: [0, t], unit: 'm/s', answer: v, tol: 0.05,
        story: `This distance–time graph goes from 0 to ${d} m in ${t} s.`, ask: 'What is the speed?', tip: 'Speed is the slope: rise ÷ run. The rise is the change in distance, and the run is the change in time.',
        work: `Rise = ${d} m. Run = ${t} s. Speed = ${d} ÷ ${t} = <b>${v} m/s</b>.` }; },
    r => { const v1 = pick([2, 3, 4], r), v2 = pick([5, 6, 7], r), t = pick([4, 5], r), a = trip([go(5, v1), go(t, v2)]), [d0, d1] = [a.list[1].d0, a.list[1].d1];
      return { title: 'A line that doesn’t start at zero', kind: 'd', trip: a, tri: [5, 5 + t], unit: 'm/s', answer: v2, tol: 0.05,
        story: `Look at section B only. It goes from ${d0} m to ${d1} m, between 5 s and ${5 + t} s.`, ask: 'What is the speed in section B?', tip: `Use the changes, not the final numbers. Rise = ${d1} − ${d0}. Run = ${5 + t} − 5.`,
        work: `Rise = ${d1} − ${d0} = ${d1 - d0} m. Run = ${5 + t} − 5 = ${t} s. Speed = ${d1 - d0} ÷ ${t} = <b>${v2} m/s</b>.` }; },
    r => { const [v1, t1, w, v2, t2] = pick([[6, 5, 5, 3, 10], [5, 6, 4, 3, 10], [8, 5, 5, 2, 10], [6, 10, 6, 5, 4]], r), a = trip([go(t1, v1), go(w, 0), go(t2, v2)]), v = a.total / a.time;
      return { title: 'Average speed with a stop', kind: 'd', trip: a, tri: [0, a.time], unit: 'm/s', answer: v, tol: 0.06,
        story: `This trip has a stop in the middle. The car goes ${a.total} m altogether, in ${a.time} s.`, ask: 'What is the average speed for the whole trip?', tip: 'Average speed = total distance ÷ total time. The time spent stopped counts too.',
        work: `Average speed = ${a.total} ÷ ${a.time} = <b>${num(v)} m/s</b>. The stop makes it lower than you might expect.` }; },
    r => { const a = pick([2, 3, 4], r), t = pick([4, 5, 6], r), u = pick([0, 2, 4], r), v = u + a * t;
      return { title: 'Acceleration from a graph', kind: 'v', trip: trip([change(t, u, v)]), tri: [0, t], unit: 'm/s²', answer: a, tol: 0.05,
        story: `Check the label on the vertical axis: this is a <b>speed</b>–time graph. The speed goes from ${u} to ${v} m/s in ${t} s.`, ask: 'What is the acceleration?', tip: 'The slope of a speed–time graph is the acceleration. a = (v − u) ÷ t.',
        work: `a = (${v} − ${u}) ÷ ${t} = <b>${a} m/s²</b>. The car gains ${a} m/s every second.` }; },
    r => { const a = pick([2, 3, 4], r), t = pick([3, 4, 5], r), v = a * t;
      return { title: 'Slowing down', kind: 'v', trip: trip([go(4, v), change(t, v, 0)]), tri: [4, 4 + t], unit: 'm/s²', answer: -a, tol: 0.05,
        story: `The car cruises at ${v} m/s, then brakes to a stop in ${t} s.`, ask: 'What is the acceleration in section B? (Remember the sign.)', tip: 'a = (v − u) ÷ t. The final speed, v, is 0. Slowing down gives a negative answer, so type a minus sign.',
        work: `a = (0 − ${v}) ÷ ${t} = <b>−${a} m/s²</b>. The minus sign shows that it is slowing down.` }; },
    r => { const v = pick([6, 8, 10, 12], r), t1 = pick([2, 4], r), t2 = pick([3, 5], r), a = trip([change(t1, 0, v), go(t2, v)]), tr = v * t1 / 2, sq = v * t2;
      return { title: 'Extension: distance from a speed graph', kind: 'v', trip: a, area: true, unit: 'm', answer: tr + sq, tol: 0.5,
        story: `The <b>area under</b> a speed–time graph is the distance travelled. This car speeds up from 0 to ${v} m/s in ${t1} s, then stays at ${v} m/s for ${t2} s.`, ask: 'How far does it go altogether?', tip: `Split the area into a triangle (½ × ${t1} × ${v}) and a rectangle (${t2} × ${v}). Then add them.`,
        work: `Triangle: ½ × ${t1} × ${v} = ${tr} m. Rectangle: ${t2} × ${v} = ${sq} m. Total = <b>${tr + sq} m</b>.` }; },
  ];

  root.GraphModel = { trip, go, change, at, sampleAt, step, PEDAL, TOP, TOL, PASS, stars, inside, score, review, wants, hint, LEVELS, QUESTIONS, num };
  if (typeof module !== 'undefined') module.exports = root.GraphModel;
})(typeof window === 'undefined' ? {} : window);
