// Crash Lab: the numbers. No drawing here.
// Distances are measured from where the trolley's bumper first touches the wall. Everything slows down evenly,
// so a stop from speed u over distance D takes 2D/u seconds and needs an average force of m u² / 2D.
(function (root) {
  'use strict';
  const NOSE = { solid: { name: 'Solid steel front', crush: 0.1 }, crumple: { name: 'Crumple zone', crush: 0.6 } }; // m
  // GAP: from the dummy's chest to the dashboard. It equals the crumple distance, so in every test without a belt
  // the trolley has stopped by the time the dummy reaches the dashboard.
  const GAP = 0.6, BELT = 0.2, BELT_BAG = 0.35, DASH = 0.05, BAG = 0.3, BAG_END = 0.55, MASS = 60;
  const ms = kmh => kmh / 3.6, kmh = v => v * 3.6;

  // o: { speed (km/h), belt, nose, bag, mass }
  function crash(o) {
    const speed = o.speed || 50, u = ms(speed), nose = o.nose || 'solid', crush = NOSE[nose].crush, belt = !!o.belt, bag = !!o.bag, mass = o.mass || MASS;
    const at = crush ? u * u / (2 * crush) : 0, tt = 2 * crush / u;
    let xc, D;                                  // where the dummy starts to slow down, and how far it goes while slowing
    if (belt) { xc = 0; D = crush + (bag ? BELT_BAG : BELT); }
    else if (bag) { const inside = crush >= BAG; xc = inside ? u * Math.sqrt(2 * BAG / at) : crush + BAG; D = crush + BAG_END - xc; }
    else { xc = crush + GAP; D = DASH; }
    const a = u * u / (2 * D), ts = 2 * D / u, tc = xc / u, force = mass * a;
    return { speed, u, nose, crush, belt, bag, mass, at, tt, xc, D, a, ts, tc, force, shown: Math.round(force / 100) * 100, time: Math.max(tt, tc + ts), by: belt ? (bag ? 'belt and airbag' : 'seatbelt') : bag ? 'airbag' : 'dashboard' };
  }
  // The trolley and the dummy t seconds after the bumper touches the wall (t can be negative).
  function at(r, t) {
    const w = Math.max(0, Math.min(t, r.tt)), s = Math.max(0, Math.min(t - r.tc, r.ts)), slowing = t >= r.tc && t < r.ts + r.tc - 1e-9;
    const tx = t < 0 ? r.u * t : r.u * w - r.at * w * w / 2, tv = t < 0 ? r.u : Math.max(0, r.u - r.at * w);
    const px = t < r.tc ? r.u * t : r.xc + r.u * s - r.a * s * s / 2, pv = Math.max(0, r.u - r.a * s);
    return { tx, tv, px, pv, dx: px - tx, force: slowing ? r.force : 0, phase: t < 0 ? 'before' : t < r.tc ? 'free' : slowing ? 'slowing' : 'stopped' };
  }

  const num = v => String(+(+v).toFixed(Math.abs(v) < 1 ? 3 : 1)).replace(/^(\d{2,3})(\d{3})(?=\.|$)/, '$1\u00a0$2');
  const like = f => { const kg = f / 9.8; return kg < 900 ? `${num(Math.round(kg / 10) * 10)} kg` : Math.round(kg / 1000) === 1 ? 'a small car' : `${Math.round(kg / 1000)} small cars`; };

  const an = m => (m === 80 ? 'an' : 'a');
  const pick = (list, r) => list[Math.floor(r() * list.length)];
  // hide names the value the student has to find. The picture shows the others.
  const QUESTIONS = [
    r => { const u = pick([10, 15, 20], r), t = pick([0.05, 0.1, 0.2], r), a = u / t;
      return { title: 'How quickly does it slow down?', u, t, a, belt: true, hide: 'a', unit: 'm/s²', answer: a, tol: 0.5,
        story: `A dummy wearing a seatbelt is moving at ${u} m/s. The crash stops it in ${t} s.`, ask: 'What is its deceleration? (Leave out the minus sign.)',
        tip: `Deceleration = speed lost ÷ time. It loses all ${u} m/s, so work out ${u} ÷ ${t}. Dividing by a number smaller than 1 gives a bigger answer.`,
        work: `a = (v − u) ÷ t = (0 − ${u}) ÷ ${t} = <b>−${num(a)} m/s²</b>. The minus sign means it is slowing down.` }; },
    r => { const m = pick([50, 60, 70, 80], r), a = pick([100, 150, 200], r);
      return { title: 'The force from the belt', m, a, F: m * a, belt: true, hide: 'F', unit: 'N', answer: m * a, tol: 1,
        story: `In a crash, ${an(m)} ${m} kg passenger slows down at ${a} m/s². The seatbelt gives the net force.`, ask: 'How big is the force from the belt?',
        tip: 'Use Newton’s second law: force = mass × acceleration.', work: `F = ma = ${m} × ${a} = <b>${num(m * a)} N</b>, backwards.` }; },
    r => { const u = pick([10, 15, 20], r), t = pick([0.1, 0.2], r), m = pick([50, 60, 80], r), a = u / t, F = m * a;
      return { title: 'Two steps', u, t, m, a, F, belt: true, hide: 'F', hideA: true, kmh: true, unit: 'N', answer: F, tol: 1,
        story: `A car is travelling at ${num(kmh(u))} km/h when it crashes. The seatbelt stops the ${m} kg driver in ${t} s.`, ask: 'What average force does the belt put on the driver?',
        tip: `First change the speed to m/s: ${num(kmh(u))} ÷ 3.6. Then find the deceleration (speed lost ÷ time). Then use F = ma.`,
        work: `${num(kmh(u))} ÷ 3.6 = ${u} m/s. a = ${u} ÷ ${t} = ${num(a)} m/s². F = ${m} × ${num(a)} = <b>${num(F)} N</b>.` }; },
    r => { const t = pick([0.005, 0.01, 0.02], r), t2 = pick([0.1, 0.2], r), u = 15, n = t2 / t;
      return { title: 'Belt or dashboard?', u, t, t2, belt: false, hide: 'n', unit: 'times', answer: n, tol: 0.05,
        story: `Without a belt, a dummy hits the dashboard and stops in ${t} s. With a belt, the same dummy stops from the same speed in ${t2} s.`, ask: 'How many times smaller is the force with the belt?',
        tip: `The mass and the speed lost are the same, so only the time matters. How many times longer is ${t2} s than ${t} s?`,
        work: `${t2} ÷ ${t} = ${num(n)}. The stop takes ${num(n)} times longer, so the force is <b>${num(n)} times smaller</b>.` }; },
    r => { const [m, F, u] = pick([[60, 6000, 15], [50, 5000, 10], [80, 8000, 20], [60, 9000, 15]], r), a = F / m, t = u / a;
      return { title: 'Working backwards', u, m, F, a, t, belt: true, hide: 't', hideA: true, unit: 's', answer: t, tol: 0.0051,
        story: `An engineer wants the average force on ${an(m)} ${m} kg dummy to be no more than ${num(F)} N. The dummy is moving at ${u} m/s.`, ask: 'What is the shortest time the stop can take?',
        tip: `Find the deceleration first: a = F ÷ m = ${num(F)} ÷ ${m}. Then time = speed lost ÷ deceleration.`,
        work: `a = ${num(F)} ÷ ${m} = ${num(a)} m/s². t = ${u} ÷ ${num(a)} = <b>${num(t)} s</b>. If it stops any faster, the force is too big.` }; },
    r => { const m = pick([10, 20, 30], r), u = pick([10, 15], r), t = 0.1, F = m * u / t;
      return { title: 'Hold on to the dog', u, m, t, F, a: u / t, belt: true, hide: 'F', hideA: true, unit: 'N', answer: F, tol: 1,
        story: `A passenger holds a ${m} kg dog on their lap. The car crashes at ${u} m/s, and everything strapped in stops in ${t} s.`, ask: 'What force would the passenger’s arms need to stop the dog in the same time?',
        tip: `Find the deceleration, ${u} ÷ ${t}, then use F = ma with the mass of the dog.`,
        work: `a = ${u} ÷ ${t} = ${num(u / t)} m/s². F = ${m} × ${num(u / t)} = <b>${num(F)} N</b>. That is like holding up ${like(F)}. Nobody can do that, so a dog needs its own harness.` }; },
  ];
  root.CrashModel = { NOSE, GAP, BELT, BELT_BAG, DASH, BAG, BAG_END, MASS, QUESTIONS, ms, kmh, crash, at, num, like };
  if (typeof module !== 'undefined') module.exports = root.CrashModel;
})(typeof window === 'undefined' ? {} : window);
