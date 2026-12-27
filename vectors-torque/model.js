// Vectors and Torque Lab: the physics, with no drawing. Directions are in degrees, 0 = right (or forwards) and 90 = up (or to the left of forwards).
(function (root) {
  'use strict';
  const RAD = Math.PI / 180, G = 9.8;
  const vec = (size, deg) => ({ x: size * Math.cos(deg * RAD), y: size * Math.sin(deg * RAD) });
  // Adds any number of arrows. Returns the net arrow with its size and direction.
  function add(list) { const x = list.reduce((a, v) => a + v.x, 0), y = list.reduce((a, v) => a + v.y, 0), size = Math.hypot(x, y); return { x, y, size, deg: size < 1e-6 ? 0 : Math.atan2(y, x) / RAD }; }

  // Two tugs, one on each side of the bow. a and b are the angles away from straight ahead.
  const tugs = o => add([vec(o.fa, o.a), vec(o.fb, -o.b)]);
  const TUG_GOALS = [
    { key: 'sum', name: 'Get the biggest net force you can', tip: 'Where should both tugs point?', found: 'The sizes only add up fully when both forces point the <b>same way</b>.', ok: o => o.fa === 500 && o.fb === 500 && o.a === 0 && o.b === 0 },
    { key: 'five', name: 'Make exactly 500 kN from a 300 kN pull and a 400 kN pull', tip: 'Set the sizes, then change the angle between the ropes.', found: 'At a <b>right angle</b>, 300 and 400 make 500, not 700. The three arrows form a right-angled triangle, so Pythagoras works.', ok: o => [o.fa, o.fb].sort().join() === '300,400' && Math.abs(tugs(o).size - 500) < 1 },
    { key: 'straight', name: 'Use two <b>different</b> pulls, and still go straight ahead', tip: 'The weaker tug needs a wider angle. No straight-ahead ropes!', found: 'The sideways parts cancelled out, so only the forwards parts were left.', ok: o => { const n = tugs(o); return o.fa !== o.fb && o.a > 0 && o.b > 0 && n.size > 50 && n.x > 0 && Math.abs(n.deg) < 1.6; } },
    { key: 'zero', name: 'Pull with both tugs, but get a net force of zero', tip: 'Which way must they point to cancel out?', found: 'Equal sizes in <b>opposite</b> directions add to zero. The ship is in equilibrium.', ok: o => tugs(o).size < 1 },
  ];

  // A sled on smooth ice, pulled at an angle. A negative angle is a push down from behind.
  const SLED = { mass: 25 };
  function sled(f, deg) { const p = vec(f, deg), w = SLED.mass * G, lift = p.y >= w; return { x: p.x, y: p.y, weight: w, normal: Math.max(0, w - p.y), lift, a: p.x / SLED.mass }; }

  // A river 100 m wide, flowing right. head is the angle turned upstream, away from straight across.
  const RIVER = { width: 100, jetty: 60 };
  function river(o) { const b = { x: -o.boat * Math.sin(o.head * RAD), y: o.boat * Math.cos(o.head * RAD) }, x = b.x + o.current, time = RIVER.width / b.y; return { bx: b.x, by: b.y, x, y: b.y, speed: Math.hypot(x, b.y), time, drift: x * time }; }

  const torque = (r, f, deg) => r * f * Math.sin(deg * RAD);
  const BOLT = 40;

  // People on a seesaw: [[weight, place], ...], place in metres, left of the pivot is negative. Clockwise is positive.
  const turning = list => list.reduce((a, [w, x]) => a + w * x, 0);
  const SEESAW = [
    { name: 'One on each side', fixed: [[600, -1]], place: [300], tip: 'The person on the right weighs half as much.', found: '600 × 1 = 300 × 2. Half the weight needs twice the distance.' },
    { name: 'Two against one', fixed: [[400, -1.5], [200, -3]], place: [600], tip: 'Find each turning effect on the left, then add them.', found: '400 × 1.5 + 200 × 3 = 1200 N m on the left, and 600 × 2 = 1200 N m on the right.' },
    { name: 'Two to place', fixed: [[600, -2.5]], place: [500, 400], tip: 'The two turning effects on the right need to add up to 1500 N m.', found: '500 × 1 + 400 × 2.5 = 1500 N m.' },
    { name: 'A plank with its own weight', fixed: [[300, -2]], place: [400], beam: [200, 1], tip: 'The pivot isn’t under the middle now. The plank’s own weight (200 N) acts at its middle, 1 m to the right.', found: 'The plank’s weight helps on the right: 200 × 1 + 400 × 1 = 600 N m, the same as 300 × 2.' },
  ];
  const seesaw = (m, places) => turning([...m.fixed, ...m.place.map((w, i) => [w, places[i]]).filter(p => p[1] !== null), ...(m.beam ? [m.beam] : [])]);

  // Tower crane, in kN and m. The base can hold a leftover turning effect of up to 150 kN m.
  const CRANE = { counter: 100, limit: 150 };
  const crane = o => { const net = o.load * o.reach - CRANE.counter * o.back; return { load: o.load * o.reach, counter: CRANE.counter * o.back, net, tips: Math.abs(net) > CRANE.limit }; };

  // A 100 N plank, 6 m long, on scales at A (0 m) and B (4 m). It hangs 1 m past each scale.
  const PLANK = { w: 100, span: 4, person: 600 };
  function plank(x) { const b = (PLANK.person * x + PLANK.w * 2) / PLANK.span, a = PLANK.person + PLANK.w - b; return { a: a < 0 ? 0 : a, b: a < 0 ? PLANK.person + PLANK.w : b < 0 ? 0 : b, tips: a < -1e-9 || b < -1e-9 }; }

  // Free-body diagrams. forces: name -> { size, deg }. Sizes set the arrow lengths, in newtons.
  const U = 90, DN = -90, R = 0, L = 180;
  const WAYS = { up: ['↑', U], down: ['↓', DN], left: ['←', L], right: ['→', R], ul: ['↖', 120], ur: ['↗', 30] };
  const F = { W: 'Weight', N: 'Support force', F: 'Friction', P: 'Push', T: 'Rope or cable pull', T1: 'Left wire pull', T2: 'Right wire pull', M: 'Force of its motion', K: 'Force from the kick' };
  const BODIES = [
    { key: 'book', title: 'Book on a table', story: 'A book sits <b>still</b> on a table.', ways: ['up', 'down', 'left', 'right'], ask: ['W', 'N', 'F'], forces: { W: [100, 'down'], N: [100, 'up'] }, net: 'zero', why: 'The book isn’t speeding up or slowing down, so the two forces balance.', tips: { F: 'Nothing is trying to slide the book, so there is no friction.' } },
    { key: 'crate', title: 'Pushing a crate', story: 'You push a crate to the right along a floor at a <b>steady speed</b>.', ways: ['up', 'down', 'left', 'right'], ask: ['W', 'N', 'P', 'F', 'M'], forces: { W: [100, 'down'], N: [100, 'up'], P: [80, 'right'], F: [80, 'left'] }, net: 'zero', why: 'Steady speed in a straight line means no net force. The push and friction are the same size.' },
    { key: 'ball', title: 'Football in the air', story: 'A football has <b>left the boot</b> and is flying up and to the right. Ignore air resistance.', ways: ['up', 'down', 'left', 'right', 'ur'], ask: ['W', 'K', 'N'], forces: { W: [100, 'down'] }, net: 'down', why: 'Only gravity is acting, so the net force is straight down for the whole flight. That is why the path curves.', tips: { K: 'The boot only pushes while it is <b>touching</b> the ball. After that the ball keeps moving on its own.', N: 'Nothing is touching the ball, so nothing is holding it up.' } },
    { key: 'car', title: 'Car braking', story: 'A car is moving to the right, and <b>braking</b>. Ignore air resistance.', ways: ['up', 'down', 'left', 'right'], ask: ['W', 'N', 'F', 'M'], forces: { W: [110, 'down'], N: [110, 'up'], F: [85, 'left'] }, net: 'left', why: 'The net force points against the motion, so the car slows down. It is still moving right.' },
    { key: 'lift', title: 'Lift slowing down', story: 'A lift is moving <b>up</b>, and <b>slowing down</b> as it reaches the top floor.', ways: ['up', 'down', 'left', 'right'], ask: ['W', 'T', 'M'], forces: { W: [120, 'down'], T: [85, 'up'] }, net: 'down', why: 'It is moving up but slowing down, so the net force must point down. The cable pulls with less than the weight.' },
    { key: 'sled', title: 'Sled on ice', story: 'A rope pulls a sled <b>up and to the right</b>. The ice is smooth, so ignore friction. The sled speeds up along the ice.', ways: ['up', 'down', 'left', 'right', 'ur'], ask: ['W', 'N', 'T', 'M'], forces: { W: [120, 'down'], N: [70, 'up'], T: [100, 'ur'] }, net: 'right', why: 'The upward part of the pull holds up some of the weight, so the support force is <b>smaller</b> than the weight. The sideways part is left over.', tips: { T: 'A rope can only pull along its own length.' } },
    { key: 'picture', title: 'Picture on two wires', story: 'A picture hangs <b>still</b> from two sloping wires.', ways: ['up', 'down', 'left', 'right', 'pl', 'pr'], ask: ['W', 'T1', 'T2', 'N'], forces: { W: [120, 'down'], T1: [84.85, 'pl'], T2: [84.85, 'pr'] }, net: 'zero', why: 'The sideways parts of the wires cancel each other. The upward parts add up to the weight.', tips: { N: 'The wires are holding it up. The wall is only beside it.' } },
    { key: 'ramp', title: 'Box on a ramp', story: 'A box sits <b>still</b> on a ramp that goes up to the right.', ways: ['up', 'down', 'left', 'right', 'ul', 'ur'], ask: ['W', 'N', 'F'], forces: { W: [120, 'down'], N: [103.92, 'ul'], F: [60, 'ur'] }, net: 'zero', why: 'The support force is at right angles to the ramp, not straight up. Friction stops the box sliding down, so it points up the slope.', tips: { N: 'A surface always pushes at <b>right angles</b> to itself.' } },
  ];
  WAYS.pl = ['↖', 135]; WAYS.pr = ['↗', 45];
  const bodyNet = b => add(Object.values(b.forces).map(([s, w]) => vec(s, WAYS[w][1])));
  // picks: { W: 'down', F: 'none', ... }. Returns the first thing to fix, or null when the diagram is right.
  function checkBody(b, picks) {
    const left = b.ask.filter(k => !picks[k]); if (left.length) return `Decide about every force first. Still to do: ${left.map(k => F[k].toLowerCase()).join(', ')}.`;
    for (const k of b.ask) {
      const want = b.forces[k] ? b.forces[k][1] : 'none', tip = b.tips && b.tips[k];
      if (picks[k] === want) continue;
      if (k === 'M') return 'Motion is not a force. Ask what is <b>touching</b> the object, or pulling it from a distance. A moving object doesn’t need a force to keep going.';
      if (want === 'none') return `${F[k]}: ${tip || 'nothing is causing this force here.'}`;
      if (picks[k] === 'none') return `${F[k]}: there is one here. ${k === 'W' ? 'Gravity never switches off.' : tip || 'Look at what is touching the object.'}`;
      return `${F[k]}: check the direction. ${tip || { W: 'Gravity pulls straight down, even on a slope.', N: 'A surface pushes at right angles to itself.', F: 'Friction acts against sliding.', P: 'Which way are you pushing?' }[k] || 'Ropes and wires pull along their own length, away from the object.'}`;
    }
    return null;
  }

  // Mobiles: three massless beams. arms = [[left, right] top, middle, bottom]. The top beam carries the middle one on its left
  // and W3 on its right; the middle carries W2 on its left and the bottom beam on its right; the bottom carries the known weight and W1.
  function mobile(arms, known) { const [a, b, c] = arms, w1 = known * c[0] / c[1], w2 = (known + w1) * b[1] / b[0], w3 = (known + w1 + w2) * a[0] / a[1]; return [known, w1, w2, w3]; }
  // Net torque on each beam (positive: the right side drops).
  const mobileTorques = (arms, known, w1, w2, w3) => { const [a, b, c] = arms; return [w3 * a[1] - (known + w1 + w2) * a[0], (known + w1) * b[1] - w2 * b[0], w1 * c[1] - known * c[0]]; };
  // points: [[mass, position], ...]
  const centreOfMass = points => points.reduce((s, p) => s + p[0] * p[1], 0) / points.reduce((s, p) => s + p[0], 0);
  // A w by h box tilted by deg about a bottom corner. rise: how far the centre of mass is above where it started.
  function tipping(w, h, deg) { const limit = Math.atan2(w, h) / RAD, up = d => w / 2 * Math.sin(d * RAD) + h / 2 * Math.cos(d * RAD) - h / 2; return { limit, rise: up(deg), peak: up(Math.min(deg, limit)), over: deg > limit }; }

  const api = { mobile, mobileTorques, centreOfMass, tipping, RAD, G, vec, add, tugs, TUG_GOALS, SLED, sled, RIVER, river, torque, BOLT, turning, SEESAW, seesaw, CRANE, crane, PLANK, plank, WAYS, F, BODIES, bodyNet, checkBody };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VecModel = api;
})(typeof window === 'undefined' ? globalThis : window);
