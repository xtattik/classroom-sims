// Push and Pull Lab: the model. Forces along a flat floor, friction, net force and motion. No drawing here.
//
// Numbers. One crate is 80 kg and one person pushes with 100 N. Friction for one crate on each surface is chosen so that
// whole people can balance it: tiles 100 N, carpet 200 N, rubber 300 N once it slides (friction coefficients of about
// 0.13, 0.26 and 0.38, sensible for a smooth-bottomed crate). It takes 20% more to start the crate than to keep it
// sliding. Friction is proportional to weight and does not depend on contact area or speed (the usual school model).
(function (root) {
  'use strict';
  const MASS = 80, PERSON = 100, G = 9.8, TOP = 6;   // kg, N, N/kg, and the fastest anyone can push (m/s)
  const SURF = {
    air: { name: 'Air table', slide: 0, start: 0, rough: 0 },
    ice: { name: 'Ice', slide: 10, start: 12, rough: 0.12 },
    tiles: { name: 'Tiles', slide: 100, start: 120, rough: 0.4 },
    carpet: { name: 'Carpet', slide: 200, start: 240, rough: 0.7 },
    rubber: { name: 'Rubber mat', slide: 300, start: 360, rough: 1 },
  };
  // Friction on a crate: right is positive. A crate at rest gets just enough friction to match the push, up to a limit.
  function friction(push, v, surf, load) {
    const s = SURF[surf], n = load || 1;
    if (v !== 0) return -Math.sign(v) * s.slide * n + 0;
    return Math.abs(push) <= s.start * n ? 0 - push : -Math.sign(push) * s.slide * n;
  }
  const net = (push, v, surf, load) => push + friction(push, v, surf, load);
  // One small step. st: { x, v, push, surf, load }
  function step(st, dt) {
    const a = net(st.push, st.v, st.surf, st.load) / (MASS * (st.load || 1)), v = st.v + a * dt;
    if (st.v !== 0 && v * st.v <= 0) { st.x += st.v * dt / 2; st.v = 0; return st; }   // friction and pushes can stop it; the next step decides what comes next
    st.x += (st.v + v) / 2 * dt; st.v = v; return st;
  }
  const STEP = 1 / 240;
  function advance(st, dt) { let left = dt; while (left > 1e-9) { step(st, Math.min(STEP, left)); left -= STEP; } return st; }
  function motion(st) {
    const f = net(st.push, st.v, st.surf, st.load);
    if (st.v === 0) return Math.abs(f) < 1e-9 ? 'still' : 'speeding';
    return Math.abs(f) < 1e-9 ? 'steady' : f * st.v > 0 ? 'speeding' : 'slowing';
  }
  // A scripted run: script is [[time, peopleRight, peopleLeft], ...]. Returns at(t).
  function run(o) {
    const N = Math.round(o.time * 60), out = [], st = { x: o.x || 0, v: o.v || 0, push: 0, surf: o.surf, load: o.load || 1 };
    for (let i = 0; i <= N; i++) {
      const t = i / 60, now = o.script.reduce((a, s) => (s[0] <= t + 1e-9 ? s : a), [0, 0, 0]);
      st.push = (now[1] - now[2]) * PERSON;
      out.push({ t, x: st.x, v: st.v, right: now[1], left: now[2], push: st.push, surf: st.surf, load: st.load, friction: friction(st.push, st.v, st.surf, st.load), net: net(st.push, st.v, st.surf, st.load), motion: motion(st) });
      advance(st, 1 / 60);
    }
    return { time: o.time, list: out, at: t => out[Math.max(0, Math.min(N, Math.round(t * 60)))] };
  }
  // Pulling with a force meter: the pull climbs until the crate slips, then holds it at a steady speed.
  const measure = s => ({ start: SURF[s.surf].start * s.load, slide: SURF[s.surf].slide * s.load });
  // The side of the crate that is down makes no difference in this model, on purpose.
  function pull(s, p) {
    const m = measure(s), slip = 0.55;
    if (p < slip) { const f = m.start * p / slip; return { pull: f, friction: f, x: 0, moving: false }; }
    const u = (p - slip) / (1 - slip); return { pull: m.slide, friction: m.slide, x: u * 1.6, moving: true };
  }

  // ---- Net force questions. Each gives forces along one line and how the object is already moving (v: 0 or 1, to the right).
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const QUESTIONS = [
    r => { const a = pick(r, [20, 30, 40]), b = pick(r, [50, 60, 70]); return { title: 'Two friends help', thing: 'crate', v: 0, story: 'Two friends push a crate the same way. It is on an air table, so there is almost no friction.', forces: [['Ava', a], ['Ben', b]], tip: 'Both pushes point the same way, so add them.' }; },
    r => { const a = pick(r, [150, 200, 250]), d = pick(r, [30, 50, 80]); return { title: 'Tug of war', thing: 'crate', pull: true, v: 0, story: 'Two teams pull on ropes tied to a crate on an air table.', forces: [['Blue team', a], ['Orange team', -(a + d)]], tip: 'The pulls are opposite, so take the smaller one away from the bigger one. Which team is stronger?' }; },
    r => { const a = pick(r, [100, 120, 140]), b = pick(r, [60, 80, 90]); return { title: 'Two against one', thing: 'crate', pull: true, v: 0, story: 'Two people pull one way and one very strong person pulls the other way, on an air table.', forces: [['Cam', a], ['Dee', b], ['Eli', -(a + b)]], tip: 'First add the two forces that point the same way. Then compare the two sides.' }; },
    r => { const f = pick(r, [15, 20, 25]), d = pick(r, [20, 30, 40]); return { title: 'Shopping trolley', thing: 'trolley', v: 1, story: 'A full trolley is <b>already rolling</b> to the right. You push it the same way, and friction pushes back.', forces: [['Your push', f + d], ['Friction', -f]], tip: 'Take friction away from your push.' }; },
    r => { const f = pick(r, [15, 20, 25, 35]); return { title: 'Keep it rolling', thing: 'trolley', v: 1, story: 'The trolley is <b>still rolling</b> to the right, but you are pushing more gently now.', forces: [['Your push', f], ['Friction', -f]], tip: 'Compare the sizes of the two arrows.' }; },
    r => { const a = pick(r, [20, 30, 40]), f = pick(r, [60, 70, 80]), d = pick(r, [20, 40, 50]); return { title: 'Onto the grass', thing: 'trolley', v: 1, story: 'The trolley is <b>rolling to the right</b> when it hits long grass. Two of you push, but friction is much bigger here.', forces: [['Push 1', a], ['Push 2', f], ['Friction', -(a + f + d)]], tip: 'Add the two pushes first. Then find the difference between that and friction.' }; },
  ];
  function solve(q) {
    const n = q.forces.reduce((s, f) => s + f[1], 0);
    return { size: Math.abs(n), dir: n > 0 ? 'right' : n < 0 ? 'left' : 'none', does: q.v ? (n > 0 ? 'speeds' : n < 0 ? 'slows' : 'steady') : n > 0 ? 'goright' : n < 0 ? 'goleft' : 'still' };
  }

  // ---- Parking missions. zone in metres; limit is a top speed.
  const MISSIONS = [
    { title: 'Tiled floor', surf: 'tiles', zone: [8, 11], text: 'Move the crate into the green zone and leave it there. The crate has to stop, and everyone has to let go.' },
    { title: 'Ice rink', surf: 'ice', zone: [9, 12], text: 'Same job, but now the floor is ice. There is hardly any friction to help you stop.' },
    { title: 'Careful, it’s glass', surf: 'carpet', zone: [6, 8], limit: 2, text: 'This crate is full of glasses. If it goes faster than <b>2 m/s</b>, they break. You will need a <b>slow, steady speed</b>.' },
  ];
  const parked = (m, st, people) => st.v === 0 && people === 0 && st.x >= m.zone[0] && st.x <= m.zone[1];

  // ---- Real friction problems. level = how much friction the choice leaves (0 to 1); look says how to draw the close-up.
  const REAL = [
    { title: 'A squeaky bike chain', need: 'less', story: 'Your bike chain squeaks, and pedalling is hard work. The metal parts are rubbing together.', ask: 'What should you do?', now: 0.75,
      options: [['Put oil on the chain', 'Oil fills the gaps and keeps the bumps apart, so the metal parts slide past each other. A substance that does this is called a <b>lubricant</b>.', true, 0.15, 'oil'], ['Rub the chain with sandpaper', 'Look at the close-up. The surfaces are rougher now, so there is more friction and more wear.', false, 1, 'rough'], ['Pedal harder', 'You can push harder than friction, but the chain still rubs, squeaks and wears out.', false, 0.75, 'plain']] },
    { title: 'A slippery shower', need: 'more', story: 'Someone slips on the smooth, wet floor of a shower. Feet need friction to grip.', ask: 'What would help most?', now: 0.12, wet: true,
      options: [['Polish the tiles', 'Smoother tiles have even less grip.', false, 0.06, 'wet'], ['Put down a rubber mat', 'Rubber is rough and grippy, so there is plenty of friction between feet and the floor.', true, 0.85, 'rough'], ['Use more soap', 'Soapy water works like oil. It keeps the surfaces apart, so there is less friction.', false, 0.05, 'oil']] },
    { title: 'Moving a fridge', need: 'less', story: 'Two people can’t slide a heavy fridge across a rough floor. Friction is too big.', ask: 'What is the best way to move it?', now: 0.95,
      options: [['Tip it onto its narrow side', 'The fridge weighs just as much, so friction is about the same. You measured this in activity 2.', false, 0.95, 'plain'], ['Fill it with food first', 'More weight squashes the surfaces together, so friction gets bigger.', false, 1, 'rough'], ['Put it on a trolley with wheels', 'Wheels <b>roll</b>, so the two surfaces don’t have to scrape past each other. Friction is far smaller.', true, 0.08, 'roll']] },
    { title: 'Brakes that don’t work', need: 'more', story: 'A bike rider squeezes the brakes, but the bike hardly slows down. There is oil on the brake pads.', ask: 'What should they do?', now: 0.1, oily: true,
      options: [['Add more oil', 'Oil is great for a chain, but not here. Brakes only work because of friction.', false, 0.05, 'oil'], ['Clean the oil off the pads', 'Now the pads can grip the wheel. Friction acts against the motion, so the bike slows down.', true, 0.85, 'rough'], ['Make the pads smoother', 'Smoother pads grip even less.', false, 0.08, 'oil']] },
    { title: 'Sweaty hands', need: 'more', story: 'A rock climber’s hands are sweaty, and they keep slipping off the rock.', ask: 'What should they use?', now: 0.2, wet: true,
      options: [['Chalk powder', 'Chalk soaks up the sweat. With no water between skin and rock, there is much more grip.', true, 0.8, 'rough'], ['Hand cream', 'Cream is a lubricant. It would make their hands even more slippery.', false, 0.08, 'oil'], ['Cold water', 'Water between the surfaces is the problem in the first place.', false, 0.12, 'wet']] },
  ];
  // ---- Go further 1: crates in a row, pushed from the left. loads = crates in each stack; fric = sliding friction on one crate (N).
  // Everything moves together, so each stack needs a share of the net force that matches its mass.
  // hit[i] is the force pushing stack i from behind: enough to beat friction on, and speed up, stack i and everything in front of it.
  function line(loads, push, fric) {
    const f = fric || 0, total = loads.reduce((a, b) => a + b, 0), net = push - f * total, each = loads.map(n => net * n / total);
    const hit = loads.map((_, i) => loads.slice(i).reduce((s, n, k) => s + each[i + k] + f * n, 0)); return { total, net, each, hit, friction: loads.map(n => f * n), a: net / (total * MASS) };
  }
  // ---- Go further 2: a skydiver. Air resistance grows with the square of the speed: air = weight x (v / vt)^2, where vt is the steady
  // falling speed. Typical values: about 55 m/s (200 km/h) spread out, about 80 m/s head first, about 6 m/s under a parachute.
  // The canopy takes about 5 s to fill, as real ones do, so the jolt stays survivable. An automatic opener fires at 700 m.
  const SKY = { top: 3000, weight: 800, auto: 700, fill: 5, vt: { spread: 55, dive: 80, chute: 6 } };
  const diver = o => Object.assign({ t: 0, h: SKY.top, v: 0, weight: SKY.weight, pose: 'spread', open: null, air: 0, landed: false }, o);
  function airOn(d) {
    const vf = d.vf || SKY.vt[d.pose]; let vt = vf; if (d.open !== null) { const u = Math.min(1, (d.t - d.open) / SKY.fill); vt = Math.exp(Math.log(vf) * (1 - u) + Math.log(SKY.vt.chute) * u); }
    return SKY.weight * (d.v / vt) ** 2;
  }
  function fall(d, dt) {
    let left = dt; while (left > 1e-9 && !d.landed) {
      const s = Math.min(0.01, left); left -= s; const target = SKY.vt[d.pose]; d.vf = d.vf ? d.vf + (target - d.vf) * Math.min(1, s * 1.2) : target;
      if (d.open === null && d.h <= SKY.auto && !d.noChute) { d.open = d.t; d.auto = true; }
      d.v += (d.weight - airOn(d)) / (d.weight / G) * s; d.h -= d.v * s; d.t += s; if (d.h <= 0) { d.h = 0; d.landed = true; d.last = d.v; }
    } d.air = airOn(d); return d;
  }
  // Script: [[time, change], ...]. Returns at(t).
  function skyRun(o, script, time) { const d = diver(o), out = []; for (let i = 0; i <= time * 20; i++) { script.forEach(s => { if (Math.abs(s[0] - i / 20) < 1e-6) s[1](d); }); d.air = airOn(d); out.push(Object.assign({}, d)); fall(d, 0.05); } return { time, list: out, at: t => out[Math.max(0, Math.min(out.length - 1, Math.round(t * 20)))] }; }

  const api = { MASS, PERSON, G, TOP, SURF, friction, net, step, advance, motion, run, measure, pull, QUESTIONS, solve, MISSIONS, parked, REAL, line, SKY, diver, airOn, fall, skyRun };
  if (typeof module !== 'undefined') module.exports = api; else root.PushModel = api;
})(this);
