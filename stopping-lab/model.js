// Stopping Distance Lab: the numbers. No drawing here.
// Dry and wet decelerations match the Queensland Government stopping distance figures (and the Stage 5 Motion page):
// 60 km/h with a 1.5 s reaction time = 25 m + 20 m on a dry road, 25 m + 29 m on a wet one.
(function (root) {
  'use strict';
  const CAR = 1500, TRAILER = 750;              // kg
  const ROADS = {                               // grip: the fastest a car can slow down, in m/s²
    dry: { name: 'Dry road', grip: 7.0 },
    wet: { name: 'Wet road', grip: 4.8 },
    gravel: { name: 'Loose gravel', grip: 4.0 },
    ice: { name: 'Icy road', grip: 1.0 },
  };
  const DRIVERS = {                             // seconds before the brakes start to work
    alert: { name: 'Alert', time: 1.5 },
    tired: { name: 'Very tired', time: 2.5 },
    phone: { name: 'Looking at a phone', time: 3.0 },
  };
  const ms = kmh => kmh / 3.6, kmh = v => v * 3.6;

  // One emergency stop. The trailer has no brakes, so the car's friction has to slow both masses.
  function stop(o) {
    const speed = o.speed, u = ms(speed), react = o.react !== undefined ? o.react : DRIVERS[o.driver || 'alert'].time;
    const grip = o.grip !== undefined ? o.grip : ROADS[o.road || 'dry'].grip, mass = CAR + (o.trailer ? TRAILER : 0);
    const force = CAR * grip, a = force / mass, tb = u / a, dr = u * react, db = u * u / (2 * a);
    // shown: the total students see, so that it always equals the two rounded parts added together.
    return { shown: Math.round(dr) + Math.round(db), speed, u, react, road: o.road || 'dry', driver: o.driver || 'alert', trailer: !!o.trailer, mass, force, a, tb, dr, db, total: dr + db, time: react + tb };
  }
  // Where the car is, and how fast, t seconds after the danger appears.
  function at(run, t) {
    if (t <= 0) return { x: 0, v: run.u, phase: 'react' };
    if (t < run.react) return { x: run.u * t, v: run.u, phase: 'react' };
    const s = Math.min(t - run.react, run.tb);
    return { x: run.dr + run.u * s - run.a * s * s / 2, v: Math.max(0, run.u - run.a * s), phase: s >= run.tb - 1e-6 ? 'stopped' : 'brake' };
  }
  // Speed (m/s) as the car passes a point d metres ahead. 0 if it has already stopped.
  const speedAt = (run, d) => (d >= run.total ? 0 : d <= run.dr ? run.u : Math.sqrt(Math.max(0, run.u * run.u - 2 * run.a * (d - run.dr))));
  function fastest(o, gap) { let best = 0; for (let s = 20; s <= 110; s += 5) if (stop(Object.assign({}, o, { speed: s })).total <= gap) best = s; return best; }

  const GAP = 45;
  const MISSIONS = [
    { road: 'dry', driver: 'alert', short: 'Dry road, alert driver' },
    { road: 'wet', driver: 'alert', short: 'Wet road, alert driver' },
    { road: 'dry', driver: 'phone', short: 'Dry road, looking at a phone' },
    { road: 'wet', driver: 'tired', short: 'Wet road, very tired driver' },
    { road: 'ice', driver: 'alert', short: 'Icy road, alert driver' },
  ];

  const pick = (list, r) => list[Math.floor(r() * list.length)];
  const num = v => String(+(+v).toFixed(1)).replace(/^(\d{2,3})(\d{3})(?=\.|$)/, '$1\u00a0$2');
  // kind says which picture goes with the question.
  const QUESTIONS = [
    r => { const v = pick([10, 15, 20, 25], r), t = pick([1.5, 2, 3], r), s = kmh(v), d = v * t;
      return { kind: 'react', title: 'Reaction distance', v, react: t, dr: d, unit: 'm', answer: d, tol: 0.6,
        story: `A car is travelling at ${num(s)} km/h. The driver takes ${t} s to react.`, ask: 'How far does the car go before the brakes start to work?',
        tip: `First change the speed to m/s: ${num(s)} ÷ 3.6. Then use distance = speed × time. The car is still at full speed.`,
        work: `${num(s)} ÷ 3.6 = ${v} m/s. Distance = ${v} × ${t} = <b>${num(d)} m</b>.` }; },
    r => { const v = pick([10, 15, 20, 25], r), t = pick([1, 2, 3], r), b = Math.round(v * v / 14), d = v * t;
      return { kind: 'total', title: 'Stopping distance', v, react: t, dr: d, db: b, unit: 'm', answer: d + b, tol: 0.6,
        story: `A car is travelling at ${v} m/s. The driver takes ${t} s to react. The braking distance is ${b} m.`, ask: 'What is the stopping distance?',
        tip: `Stopping distance has two parts. Find the reaction distance first (${v} × ${t}), then add the braking distance.`,
        work: `Reaction distance = ${v} × ${t} = ${d} m. Stopping distance = ${d} + ${b} = <b>${d + b} m</b>.` }; },
    r => { const a = pick([4, 5, 6, 7], r), t = pick([2, 3, 4], r), u = a * t;
      return { kind: 'graph', title: 'How quickly does it slow down?', v: u, react: 1, tb: t, unit: 'm/s²', answer: a, tol: 0.05,
        story: `A car brakes from ${u} m/s to a stop. The braking takes ${t} s.`, ask: 'How much speed does it lose each second? (This is its deceleration. Leave out the minus sign.)',
        tip: `It loses ${u} m/s in ${t} s. Share that equally between the ${t} seconds.`,
        work: `a = (v − u) ÷ t = (0 − ${u}) ÷ ${t} = −${a} m/s². It loses <b>${a} m/s every second</b>.` }; },
    r => { const m = pick([1000, 1200, 1500, 2000], r), a = pick([4, 5, 6], r);
      return { kind: 'force', title: 'The force that stops the car', mass: m, force: m * a, a, hide: 'force', unit: 'N', answer: m * a, tol: 1,
        story: `A ${m} kg car slows down at ${a} m/s². Friction from the road is the net force.`, ask: 'How big is the friction force?',
        tip: 'Use Newton’s second law: force = mass × acceleration.', work: `F = ma = ${m} × ${a} = <b>${num(m * a)} N</b>, backwards.` }; },
    r => { const [m, k, f] = pick([[1500, 750, 9000], [1200, 600, 9000], [1400, 600, 6000], [1800, 700, 10000]], r), a = f / (m + k);
      return { kind: 'force', title: 'Towing a trailer', mass: m, trailer: k, force: f, a, hide: 'a', unit: 'm/s²', answer: a, tol: 0.05,
        story: `A ${m} kg car tows a ${k} kg trailer that has no brakes. The friction force on the car’s tyres is ${num(f)} N.`, ask: 'What is the deceleration? (Leave out the minus sign.)',
        tip: 'The force has to slow the car and the trailer. Add the two masses first, then use a = F ÷ m.',
        work: `Total mass = ${m} + ${k} = ${m + k} kg. a = F ÷ m = ${num(f)} ÷ ${m + k} = <b>${num(a)} m/s²</b>. Without the trailer it would be ${num(f / m)} m/s².` }; },
    r => { const [v, tb] = pick([[10, 2], [20, 4], [30, 5], [20, 3]], r), t = pick([1, 1.5, 2], r), dr = v * t, db = v / 2 * tb, d = dr + db, gap = d + pick([-10, 10], r);
      return { kind: 'total', title: 'Does it stop in time?', v, react: t, dr, db, gap, hideDb: true, unit: 'm', answer: d, tol: 0.6,
        story: `A kangaroo hops onto the road ${num(gap)} m ahead. The car is travelling at ${v} m/s and the driver takes ${t} s to react. Then the car brakes evenly to a stop in ${tb} s.`, ask: 'What is the stopping distance?',
        tip: `Reaction distance is ${v} × ${t}. While braking, the speed drops evenly from ${v} to 0, so use the average speed, ${v / 2} m/s, for ${tb} s.`,
        work: `Reaction: ${v} × ${t} = ${num(dr)} m. Braking: average speed ${v / 2} × ${tb} = ${num(db)} m. Total = <b>${num(d)} m</b>. The kangaroo is ${num(gap)} m away, so the car ${d <= gap ? 'stops in time' : 'does not stop in time'}.` }; },
  ];
  root.StopModel = { CAR, TRAILER, ROADS, DRIVERS, MISSIONS, GAP, QUESTIONS, ms, kmh, stop, at, speedAt, fastest, num };
  if (typeof module !== 'undefined') module.exports = root.StopModel;
})(typeof window === 'undefined' ? {} : window);
