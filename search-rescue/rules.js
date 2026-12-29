// Search and Rescue: bearings, missions, treasure clues and feedback. No drawing in this file.
// Map positions are [x, y] in centimetres on the map: x runs east, y runs north. The map is 20 cm by 14 cm.
// "scale" is how many kilometres 1 cm stands for.
(function (root) {
  'use strict';
  const W = 20, H = 14, REACH = 0.5, RAD = Math.PI / 180;

  // ---- geometry ----
  const wrap = b => ((b % 360) + 360) % 360, gap = (a, b) => Math.abs(wrap(a - b + 180) - 180);
  const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const bearing = (p, q) => wrap(Math.atan2(q[0] - p[0], q[1] - p[1]) / RAD);
  const go = (p, b, d) => [p[0] + d * Math.sin(b * RAD), p[1] + d * Math.cos(b * RAD)];
  const inside = (p, m = 0) => p[0] >= m && p[1] >= m && p[0] <= W - m && p[1] <= H - m;
  // How far along a ray before it leaves the map
  const toEdge = (p, b) => { const s = Math.sin(b * RAD), c = Math.cos(b * RAD), t = []; if (s > 1e-9) t.push((W - p[0]) / s); if (s < -1e-9) t.push(-p[0] / s); if (c > 1e-9) t.push((H - p[1]) / c); if (c < -1e-9) t.push(-p[1] / c); return Math.max(0, Math.min(...t)); };
  // Where two rays cross, or null
  function cross(p, a, q, b) {
    const u = [Math.sin(a * RAD), Math.cos(a * RAD)], v = [Math.sin(b * RAD), Math.cos(b * RAD)], k = u[0] * v[1] - u[1] * v[0]; if (Math.abs(k) < 1e-6) return null;
    const dx = q[0] - p[0], dy = q[1] - p[1], s = (dx * v[1] - dy * v[0]) / k, t = (dx * u[1] - dy * u[0]) / k;
    return s > 1e-6 && t > 1e-6 ? go(p, a, s) : null;
  }
  function circles(p, r, q, s) {
    const d = dist(p, q); if (d < 1e-6 || d > r + s || d < Math.abs(r - s)) return [];
    const a = (r * r - s * s + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r * r - a * a)), b = bearing(p, q), m = go(p, b, a);
    return [go(m, b + 90, h), go(m, b - 90, h)];
  }
  function rayCircle(p, b, c, r) {
    const dx = c[0] - p[0], dy = c[1] - p[1], a = dx * Math.sin(b * RAD) + dy * Math.cos(b * RAD), h2 = r * r - (dx * dx + dy * dy - a * a); if (h2 < 0) return [];
    return [a - Math.sqrt(h2), a + Math.sqrt(h2)].filter(t => t > 1e-6).map(t => go(p, b, t));
  }

  // ---- words ----
  const three = b => String(Math.round(wrap(b)) % 360).padStart(3, '0') + '°';
  const POINTS = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };
  const POINT_WORDS = { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' };
  // Compass bearing such as N40°E, or a compass point on the axes
  function compass(b) {
    b = Math.round(wrap(b)) % 360; if (b % 90 === 0) return 'due ' + ['north', 'east', 'south', 'west'][b / 90];
    return (b < 90 || b > 270 ? 'N' : 'S') + (b < 90 ? b : b < 180 ? 180 - b : b < 270 ? b - 180 : 360 - b) + '°' + (b < 180 ? 'E' : 'W');
  }
  const quarter = b => ['north-east', 'south-east', 'south-west', 'north-west'][Math.floor(wrap(b) / 90)];
  const n1 = v => String(+(Math.round(v * 10 + 1e-7) / 10).toFixed(1));
  const len = (cm, scale) => { const km = cm * scale; return scale < 0.5 && km < 0.999 ? `${Math.round(km * 1000)} m` : `${+km.toFixed(2)} km`; };
  const scaleWords = s => `1 cm = ${s < 1 ? Math.round(s * 1000) + ' m' : s + ' km'}`;

  // Repeatable random numbers, so everyone with the same set number gets the same missions
  function random(seed) { let s = seed >>> 0; const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f(); return f; }
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), one = (r, l) => l[Math.floor(r() * l.length)];

  // ---- rescue missions ----
  const LEVELS = [null,
    { name: 'Spot the beacon', about: 'Measure a bearing and a distance on the map.', tools: true, readings: true },
    { name: 'Phone position', about: 'Know how far east or west, and north or south. Calculate the bearing.' },
    { name: 'Follow the trail', about: 'Two legs with a right-angled turn between them.' },
    { name: 'Which way, how far?', about: 'You know the bearing. Calculate the distance.' },
    { name: 'The walker’s view', about: 'The walker gives a bearing to you. Turn it around.' },
    { name: 'Where the lines cross', about: 'Two bearings and a map, no distance.', tools: true },
    { name: 'Already in the air', about: 'You start away from base. Extension.' },
    { name: 'Night shift', about: 'A mix of everything. No warning about what’s next.' }];
  const BASE = [10, 7], WHO = ['Priya', 'Tom', 'Mei', 'Jack', 'Zara', 'Luca', 'Aisha', 'Noah', 'Ruby', 'Sam', 'Hana', 'Oscar', 'Leila', 'Finn', 'Grace'];
  const LAND = ['Fire Tower', 'Trig Station', 'Old Hut', 'Lookout', 'Ranger Station'];
  const deg = v => Math.round(v) + '°';
  const line = (p, q, label, o) => Object.assign({ p, q, label }, o);

  // Level 1: the beacon is on the map
  function spot(r, i) {
    const scale = [1, 1, 2, 2, 0.5][i], b = int(r, [15, 100, 190, 280, 10][i], [80, 170, 260, 345, 350][i]), d = int(r, 6, 17) / 2, w = go(BASE, b, d);
    return { scale, walker: w, beacon: true, say: 'My emergency beacon is on. Can you see it on your map?', data: `The beacon shows on the map. The scale is ${scaleWords(scale)}.`,
      hint: 'Put the centre of the protractor on the base, with 0° pointing north. Turn the arm until it points at the beacon. Then lay the ruler from the base to the beacon.', known: [],
      steps: [`The protractor reads <b>${three(b)}</b>, turning clockwise from north.`, `The ruler reads ${n1(d)} cm. The scale is ${scaleWords(scale)}.`, `${n1(d)} × ${scale} = <b>${n1(d * scale)} km</b>`], show: [line(BASE, w, `${n1(d * scale)} km`)] };
  }
  // Level 2: so far east and so far north
  function phone(r) {
    const e = int(r, 2, 9), n = int(r, 2, 6), ew = one(r, [1, -1]), ns = one(r, [1, -1]); if (Math.abs(e - n) < 1) return null;
    const w = [BASE[0] + ew * e, BASE[1] + ns * n], b = bearing(BASE, w), d = Math.hypot(e, n), th = Math.atan(e / n) / RAD, EW = ew > 0 ? 'east' : 'west', NS = ns > 0 ? 'north' : 'south', corner = [BASE[0], w[1]];
    const turn = ns > 0 ? (ew > 0 ? '' : `360° − ${deg(th)} = `) : (ew > 0 ? `180° − ${deg(th)} = ` : `180° + ${deg(th)} = `);
    return { scale: 1, walker: w, say: `My phone says I’m ${e} km ${EW} and ${n} km ${NS} of your base.`, data: '',
      hint: `Sketch it. Go ${n} km ${NS}, then ${e} km ${EW}. That makes a right-angled triangle. Your flight is the longest side.`,
      known: [line(BASE, corner, `${n} km`, { dash: 1 }), line(corner, w, `${e} km`, { dash: 1 })], right: [corner, BASE, w], show: [line(BASE, w, `${n1(d)} km`)],
      steps: [`Distance: √(${e}² + ${n}²) = √${e * e + n * n} = <b>${n1(d)} km</b>`, `Angle from ${NS}: tan θ = opposite ÷ adjacent = ${e} ÷ ${n}, so θ = ${deg(th)}`, `The walker is ${quarter(b)}, so the bearing is ${turn}<b>${three(b)}</b>`],
      wrong: [{ p: go(BASE, b, e + n), say: 'Your bearing is right, but you added the two sides. The helicopter flies straight across, so it’s shorter than that. Use Pythagoras’ theorem.' },
        { b: wrap(b > 180 ? (b > 270 ? 270 + th : 270 - th) : (b > 90 ? 90 + th : 90 - th)), d, say: `Your distance is right. You may have swapped the sides in tan θ. For the angle from ${NS}, the opposite side is ${e} km.` },
        { b: th, d, say: `You found the angle in the triangle (${deg(th)}). Now turn it into a bearing. The walker is ${quarter(b)} of you, and bearings go clockwise from north.` }] };
  }
  // Level 3: two legs at right angles
  function trail(r) {
    const b1 = int(r, 2, 70) * 5, d1 = int(r, 3, 6), d2 = int(r, 2, 5), side = one(r, [1, -1]), mid = go(BASE, b1, d1), b2 = wrap(b1 + side * 90), w = go(mid, b2, d2); if (d1 === d2 || b1 % 90 === 0) return null;
    const th = Math.atan(d2 / d1) / RAD, b = bearing(BASE, w), d = Math.hypot(d1, d2), LR = side > 0 ? 'right' : 'left', sign = side > 0 ? '+' : '−', raw = b1 + side * Math.round(th);
    return { scale: 1, walker: w, check: [mid], say: `I left your base on a bearing of ${three(b1)} and walked ${d1} km. Then I turned ${LR} through a right angle and walked ${d2} km more.`, data: '',
      hint: 'The two legs meet at a right angle, so they are the short sides of a right-angled triangle. Find the angle at the base first.',
      known: [line(BASE, mid, `${d1} km`, { dash: 1 }), line(mid, w, `${d2} km`, { dash: 1 })], right: [mid, BASE, w], show: [line(BASE, w, `${n1(d)} km`)],
      steps: [`Distance: √(${d1}² + ${d2}²) = √${d1 * d1 + d2 * d2} = <b>${n1(d)} km</b>`, `Angle at the base: tan θ = ${d2} ÷ ${d1}, so θ = ${deg(th)}`, `The turn was to the ${LR}, so ${side > 0 ? 'add' : 'take away'}: ${b1}° ${sign} ${deg(th)}${raw >= 360 ? ' − 360°' : raw < 0 ? ' + 360°' : ''} = <b>${three(raw)}</b>`],
      wrong: [{ b: b1 - side * th, d, say: `Check which way the walker turned. Turning ${LR} makes the bearing ${side > 0 ? 'bigger' : 'smaller'}.` }, { b: th, d, say: `You found the angle inside the triangle (${deg(th)}). It sits beside the first leg, so combine it with ${three(b1)}.` },
        { b: b1 + side * (90 - th), d, say: 'Your distance is right. You may have swapped the sides in tan θ. The side opposite the angle at the base is the second leg.' }, { p: go(BASE, b, d1 + d2), say: 'Your bearing is right, but you added the two legs. Flying straight there is shorter.' },
        { p: mid, say: 'That’s where the walker turned. They kept going after that.' }, { b: b2, d, say: 'That’s the bearing of the second leg. You need the bearing from the base to the walker.' }] };
  }
  // Levels 4 and 5 share a triangle: a landmark due north, south, east or west of base, and the walker straight across from it
  function acrossFrom(r, back, style) {
    const axis = int(r, 0, 3) * 90, tall = axis % 180 === 0, k = int(r, tall ? 2 : 3, tall ? 5 : 8), th = int(r, 24, 62), side = one(r, [1, -1]), b = wrap(axis + side * th), d = k / Math.cos(th * RAD), w = go(BASE, b, d), t = go(BASE, axis, k);
    if (Math.abs(th - 45) < 6 || d - k < 0.8) return null;
    const name = one(r, LAND), way = ['north', 'east', 'south', 'west'], AX = way[axis / 90], over = way[wrap(axis + side * 90) / 90], from = way[wrap(axis - side * 90) / 90], fmt = style ? compass : three, given = back ? wrap(b + 180) : b;
    const say = back ? `I can see your base on a bearing of ${fmt(given)}. The ${name} is due ${from} of me.` : `I left your base on a bearing of ${fmt(b)} and kept going straight. Now I’m due ${over} of the ${name}.`;
    const flip = back ? [`Turn the bearing around: ${given}° ${given >= 180 ? '−' : '+'} 180° = <b>${three(b)}</b>`] : style ? [`${compass(b)} is a true bearing of <b>${three(b)}</b>`] : [`The bearing is given: <b>${three(b)}</b>`]; if (back && style) flip.unshift(`${compass(given)} is a true bearing of ${three(given)}`);
    return { scale: 1, walker: w, marks: [{ name, p: t }], say, data: `The ${name} is ${k} km due ${AX} of base.`,
      hint: `${back ? 'First turn the bearing around by 180°. ' : ''}Sketch a triangle: base, ${name}, walker. The right angle is at the ${name}. You know the side next to the angle (${k} km) and you want the longest side.`,
      known: [line(BASE, t, `${k} km`, { dash: 1 }), line(t, go(t, axis + side * 90, dist(t, w)), '', { dash: 1 })], right: [t, BASE, w], show: [line(BASE, w, `${n1(d)} km`)],
      steps: [...flip, `The angle at the base, between ${AX} and the flight, is ${th}°`, `cos ${th}° = adjacent ÷ hypotenuse = ${k} ÷ distance`, `Distance = ${k} ÷ cos ${th}° = <b>${n1(d)} km</b>`],
      wrong: [{ p: go(BASE, b, k * Math.cos(th * RAD)), say: `Your bearing is right. You multiplied by cos ${th}°, which makes the flight shorter than ${k} km. The flight is the longest side, so divide.` }, { p: go(BASE, b, k), say: `Your bearing is right, but ${k} km is the distance to the ${name}. The walker is further away.` },
        { p: go(BASE, b, k / Math.sin(th * RAD)), say: `Your bearing is right, but check the ratio. The ${k} km side is next to the ${th}° angle, so use cos.` }, ...(back ? [{ b: given, say: 'That’s the bearing from the walker to you. You need to fly the other way, from you to the walker.' }] : [])] };
  }
  function view(r, i) {
    if (i > 1) return acrossFrom(r, true, i === 4);
    const b = int(r, 10, 350), d = int(r, 25, 85) / 10, w = go(BASE, b, d), g = wrap(b + 180); if (b % 90 < 8 || b % 90 > 82) return null;
    return { scale: 1, walker: w, say: `I can see your base on a bearing of ${three(g)}. My map says it’s ${n1(d)} km away.`, data: `From the walker, base is ${n1(d)} km away on ${three(g)}.`,
      hint: `Imagine standing with the walker, facing ${three(g)}. The helicopter comes the other way along the same line. The two bearings are 180° apart.`, known: [], show: [line(BASE, w, `${n1(d)} km`)],
      steps: [`The way back is 180° different: ${g}° ${g >= 180 ? '−' : '+'} 180° = <b>${three(b)}</b>`, `The distance is the same both ways: <b>${n1(d)} km</b>`], wrong: [{ b: g, say: 'That’s the bearing from the walker to you. You need to fly the other way, from you to the walker.' }] };
  }
  // Level 6: two bearings from landmarks, or from the walker
  function lines(r, i) {
    const scale = [1, 2, 1, 2, 0.5][i], seen = i > 2, pt = () => [int(r, 4, 36) / 2, int(r, 4, 24) / 2], a = pt(), c = pt(), near = pt(), ba = Math.round(bearing(a, near)), bc = Math.round(bearing(c, near)), w = cross(a, ba, c, bc);
    if (!w || dist(w, near) > 1 || dist(a, c) < 5 || dist(a, w) < 2.5 || dist(c, w) < 2.5 || dist(a, BASE) < 2 || dist(c, BASE) < 2 || gap(ba, bc) < 40 || gap(ba, bc) > 140) return null;
    const n = one(r, LAND), m = one(r, LAND.filter(x => x !== n)), d = dist(BASE, w), b = bearing(BASE, w), alt = seen && cross(a, ba + 180, c, bc + 180);
    const A = seen ? wrap(ba + 180) : ba, C = seen ? wrap(bc + 180) : bc;
    return { scale, walker: w, marks: [{ name: n, p: a }, { name: m, p: c }], say: seen ? `I can see the ${n} on a bearing of ${three(A)}, and the ${m} on a bearing of ${three(C)}.` : `I’ve let off a flare. Did anyone see it?`,
      data: seen ? `Bearings from the walker. Scale: ${scaleWords(scale)}.` : `The ${n} saw the flare on ${three(A)}. The ${m} saw it on ${three(C)}. Scale: ${scaleWords(scale)}.`,
      hint: seen ? `The walker is looking at the ${n} on ${three(A)}. From the ${n}, the walker is the other way: ${three(ba)}. Draw that line, then do the same for the ${m}.` : `Put the protractor on the ${n} and draw a line on ${three(ba)}. Do the same from the ${m}. The walker is where the lines cross. Then measure from the base.`,
      known: [], show: [line(a, w, '', { dash: 1 }), line(c, w, '', { dash: 1 }), line(BASE, w, `${n1(d * scale)} km`)],
      steps: [...(seen ? [`From the ${n}: ${A}° ${A >= 180 ? '−' : '+'} 180° = ${three(ba)}. From the ${m}: ${C}° ${C >= 180 ? '−' : '+'} 180° = ${three(bc)}.`] : []), `Draw both lines. The walker is where they cross.`, `From the base, the protractor reads about <b>${three(b)}</b>`, `The ruler reads ${n1(d)} cm. ${n1(d)} × ${scale} = <b>${n1(+n1(d) * scale)} km</b>`],
      wrong: alt ? [{ p: alt, say: 'You used the walker’s bearings as if they started at the landmarks. They start at the walker, so turn each one around by 180°.' }] : [] };
  }
  // Level 7: the helicopter is already somewhere else
  function airborne(r) {
    const b1 = int(r, 2, 70) * 5, b2 = int(r, 2, 70) * 5, d1 = int(r, 3, 7), d2 = int(r, 3, 8), h = go(BASE, b1, d1), w = go(BASE, b2, d2); if (!inside(h, 0.9) || gap(b1, b2) < 40 || gap(b1, b2) > 150 || b1 % 90 === 0 || b2 % 90 === 0) return null;
    const e1 = d1 * Math.sin(b1 * RAD), k1 = d1 * Math.cos(b1 * RAD), e2 = d2 * Math.sin(b2 * RAD), k2 = d2 * Math.cos(b2 * RAD), de = e2 - e1, dn = k2 - k1, d = dist(h, w), b = bearing(h, w), th = Math.atan(Math.abs(de / dn)) / RAD; if (d < 2.5 || Math.abs(de) < 1 || Math.abs(dn) < 1) return null;
    const s = (v, p, m) => `${Math.abs(v).toFixed(2)} km ${v > 0 ? p : m}`;
    return { scale: 1, from: h, walker: w, say: `I’m ${d2} km from your base, on a bearing of ${three(b2)} from it.`, data: `You’re not at base. You’re hovering ${d1} km from base, on a bearing of ${three(b1)} from it.`,
      hint: 'Work out how far east or west, and north or south, each of you is from the base. East = distance × sin(bearing) and north = distance × cos(bearing). Negative answers mean west or south. Then find the difference.',
      known: [line(BASE, h, `${d1} km`, { dash: 1 }), line(BASE, w, `${d2} km`, { dash: 1 })], show: [line(h, w, `${n1(d)} km`)],
      steps: [`You: ${s(e1, 'east', 'west')} and ${s(k1, 'north', 'south')} of base`, `Walker: ${s(e2, 'east', 'west')} and ${s(k2, 'north', 'south')} of base`, `So the walker is ${s(de, 'east', 'west')} and ${s(dn, 'north', 'south')} of you`, `Distance: √(${Math.abs(de).toFixed(2)}² + ${Math.abs(dn).toFixed(2)}²) = <b>${n1(d)} km</b>`, `tan θ = ${Math.abs(de).toFixed(2)} ÷ ${Math.abs(dn).toFixed(2)}, so θ = ${deg(th)}. The walker is ${quarter(b)} of you, so the bearing is <b>${three(b)}</b>`],
      wrong: [{ b: b2, d: d2, say: 'That flight would work from the base, but you didn’t start at the base.' }, { p: BASE, say: 'You’re back at base. That’s one way to start again, but the walker isn’t here.' }] };
  }
  const MAKE = [null, spot, phone, trail, (r, i) => acrossFrom(r, false, i % 2 === 1), view, lines, airborne];
  const ALL = 5;
  function mission(level, set, i, landOk = () => true) {
    const r = random(level * 7919 + set * 104729 + i * 1299709);
    const kind = level === 8 ? [2, 3, 4, 5, 6, 7].sort((a, b) => ((a * 7 + set * 3) % 11) - ((b * 7 + set * 3) % 11))[i] : level;
    for (let n = 0; n < 6000; n++) {
      const m = MAKE[kind](r, i); if (!m) continue; const from = m.from || BASE, d = dist(from, m.walker);
      if (!inside(m.walker, 0.7) || d < 2 || !(m.marks || []).every(k => inside(k.p, 0.7) && landOk(k.p)) || !(m.check || []).every(p => inside(p, 0.5)) || !landOk(m.walker)) continue;
      return finish(m, WHO[(set * 5 + level * 3 + i) % WHO.length], kind);
    }
    throw new Error(`no mission for level ${level}, set ${set}, number ${i}`);
  }
  // Works out the answer and turns each likely mistake into a place on the map
  function finish(m, who, kind) {
    const from = m.from || BASE, b = bearing(from, m.walker), d = dist(from, m.walker);
    const wrong = (m.wrong || []).map(w => (w.p ? w : { p: go(from, w.b, w.d || d), b: w.b, any: !w.d, say: w.say }));
    return Object.assign({ marks: [], known: [], show: [] }, m, { who, kind, from, b, d, km: d * m.scale, wrong: wrong.filter(w => dist(w.p, m.walker) > REACH * 1.4) });
  }

  // ---- one flight ----
  const fly = (m, b, km) => { const d = km / m.scale, edge = toEdge(m.from, b), end = go(m.from, b, Math.min(d, edge)); return { b: wrap(b), km, d, end, off: d > edge, found: d <= edge && dist(end, m.walker) <= REACH }; };
  // What went wrong, without giving the answer away
  function why(m, f) {
    const hit = m.wrong.find(w => dist(w.p, f.end) < 0.45 || (w.any && gap(w.b, f.b) <= 2)); if (hit) return hit.say;
    const db = gap(f.b, m.b), dd = f.km - m.km, close = Math.abs(dd) <= REACH * m.scale;
    if (db <= 3) return m.scale !== 1 && Math.abs(f.km - m.d) < 0.4 ? `Your bearing looks right. The ruler gives centimetres on the map, and here ${scaleWords(m.scale)}. Change it to kilometres.` : `Your bearing looks right, but you flew too ${dd > 0 ? 'far' : 'short a distance'}.`;
    if (gap(f.b, m.b + 180) <= 3) return 'You flew the opposite way. Check which place the bearing is measured from.';
    if (gap(f.b, 360 - m.b) <= 3) return 'It looks like you turned anticlockwise. Bearings always go clockwise from north.';
    if (gap(f.b, 90 - m.b) <= 3) return 'It looks like you measured from east. Bearings start at north and go clockwise.';
    if (quarter(f.b) !== quarter(m.b)) return `${close ? 'Your distance looks right, but the' : 'The'} bearing points into the wrong quarter of the map. Sketch it first: is the walker to the north or south of you, and to the east or west?`;
    return close ? 'Your distance looks right, but the bearing isn’t.' : 'You’re in the right quarter of the map, but neither the bearing nor the distance is right yet.';
  }
  const stars = tries => Math.max(1, 4 - tries);

  // ---- treasure clues ----
  // An island has places { name: [x, y] } and height(x, y) in metres. A clue is one of:
  //   { at: 'Old Pier' }                                   start at a place
  //   { grid: [25, 43] } or { grid: [25.3, 43.7] }         start at a grid reference (lines every 2 cm)
  //   { mid: ['A', 'B'] }                                  start halfway between two places
  //   { b: 130, d: 4 } or { point: 'NE', d: 4 }            walk d cm that way
  //   { b: 60, until: { ... } }                            walk until something is true (the first time)
  //        equal: ['A', 'B']; ratio: ['A', 'B', 2] (twice as far from A as from B); height: 150; due: ['N', 'A'] (A is due north of you); near: ['A', 3]; see: ['A', 320]
  //   { from: ['A', 40, 'B', 310] }                        where two bearings from places cross
  //   { seen: ['A', 220, 'B', 130] }                       from the spot, A is on 220° and B on 130°
  //   { rings: ['A', 3, 'B', 4, 'W'] }                     3 cm from A and 4 cm from B; W, E, N or S picks one of the two
  const E0 = 20, N0 = 40, SQ = 2;
  const gridAt = (e, n) => [(e - E0) * SQ, (n - N0) * SQ];
  const gridWords = ([e, n]) => { const six = e % 1 || n % 1, f = v => (six ? String(Math.round(v * 10)) : String(v)); return f(e) + ' ' + f(n); };
  const the = n => (/^(Shark|Pelican|Shelly|Skull)/.test(n) ? n : 'the ' + n);
  const dirOf = c => (c.point ? POINTS[c.point] : c.b);

  function tester(u, I) {
    const P = n => I.places[n], D = (p, n) => dist(p, P(n));
    if (u.equal) return p => D(p, u.equal[0]) - D(p, u.equal[1]);
    if (u.ratio) return p => D(p, u.ratio[0]) - u.ratio[2] * D(p, u.ratio[1]);
    if (u.height !== undefined) return p => I.height(p[0], p[1]) - u.height;
    if (u.near) return p => D(p, u.near[0]) - u.near[1];
    const [n, b] = u.due ? [u.due[1], POINTS[u.due[0]]] : [u.see[0], u.see[1]];
    return p => { const x = bearing(p, P(n)), k = wrap(x - b + 180) - 180; return Math.abs(k) > 90 ? NaN : k; }; // NaN: the place is behind you, so this isn't it
  }
  // Runs the clues. Returns the point after each clue, or null if they don't work.
  function follow(clues, I) {
    const pts = []; let p = null;
    for (const c of clues) {
      const P = n => I.places[n];
      if (c.at) p = P(c.at); else if (c.grid) p = gridAt(c.grid[0], c.grid[1]); else if (c.mid) { const [a, b] = c.mid.map(P); p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } else if (c.from) p = cross(P(c.from[0]), c.from[1], P(c.from[2]), c.from[3]);
      else if (c.seen) p = cross(P(c.seen[0]), c.seen[1] + 180, P(c.seen[2]), c.seen[3] + 180);
      else if (c.rings) { const l = circles(P(c.rings[0]), c.rings[1], P(c.rings[2]), c.rings[3]), k = { W: q => q[0], E: q => -q[0], S: q => q[1], N: q => -q[1] }[c.rings[4]]; l.sort((a, b) => k(a) - k(b)); p = l[0] || null; } else if (c.until) {
        const f = tester(c.until, I), b = dirOf(c), end = toEdge(p, b); let was = f(go(p, b, 0.3)), q = null;
        for (let t = 0.35; t < end; t += 0.05) { const now = f(go(p, b, t)); if (was === was && now === now && was * now <= 0) { let a = t - 0.05, z = t; for (let i = 0; i < 40; i++) { const m = (a + z) / 2; if (f(go(p, b, m)) * was > 0) a = m; else z = m; } q = go(p, b, a); break; } was = now; }
        p = q;
      } else p = go(p, dirOf(c), c.d);
      if (!p || !inside(p, 0)) return null; pts.push(p);
    }
    return pts;
  }
  const TIMES = { 2: 'twice', 3: 'three times' };
  function untilWords(u, s) {
    if (u.equal) return `you are the same distance from ${the(u.equal[0])} and ${the(u.equal[1])}`;
    if (u.ratio) return `you are ${TIMES[u.ratio[2]]} as far from ${the(u.ratio[0])} as from ${the(u.ratio[1])}`;
    if (u.height !== undefined) return `you reach a height of ${u.height} m`;
    if (u.near) return `you are ${len(u.near[1], s)} from ${the(u.near[0])}`;
    return u.due ? `${the(u.due[1])} is due ${POINT_WORDS[u.due[0]]} of you` : `you can see ${the(u.see[0])} on a bearing of ${three(u.see[1])}`;
  }
  function words(c, s) {
    const way = c.point ? c.point.length === 1 ? `due ${POINT_WORDS[c.point]}` : POINT_WORDS[c.point] : c.b === undefined ? '' : c.compass ? compass(c.b) : three(c.b);
    if (c.at) return `Start at ${the(c.at)}.`; if (c.grid) return `Start at grid reference ${gridWords(c.grid)}.`;
    if (c.mid) return `Start halfway between ${the(c.mid[0])} and ${the(c.mid[1])}.`;
    if (c.from) return `Two lines cross at the spot. One leaves ${the(c.from[0])} on a bearing of ${three(c.from[1])}. The other leaves ${the(c.from[2])} on a bearing of ${three(c.from[3])}.`;
    if (c.seen) return `Stand where you can see ${the(c.seen[0])} on a bearing of ${three(c.seen[1])} and ${the(c.seen[2])} on a bearing of ${three(c.seen[3])}.`;
    if (c.rings) return `Find the spot ${len(c.rings[1], s)} from ${the(c.rings[0])} and ${len(c.rings[3], s)} from ${the(c.rings[2])}. Two spots fit. Choose the one further ${POINT_WORDS[c.rings[4]]}.`;
    const head = c.point ? way : `on a bearing of ${way}`;
    return c.until ? `Walk ${head} until ${untilWords(c.until, s)}.` : `Walk ${len(c.d, s)} ${head}.`;
  }
  // Each clue with one common mistake put in
  function slips(c, s) {
    const l = [], b = dirOf(c), swap = (o, say) => l.push([Object.assign({}, c, { point: undefined }, o), say]);
    if (c.grid) l.push([{ grid: [c.grid[1] - N0 + E0, c.grid[0] - E0 + N0] }, 'Check the grid reference. Read across the bottom first, then up the side.']);
    if (b !== undefined) {
      swap({ b: b + 180 }, 'You may have walked the opposite way.'); if (b % 180) swap({ b: -b }, c.point ? 'Check east and west.' : 'It looks like you turned anticlockwise. Bearings go clockwise from north.');
      if (!c.point) swap({ b: 90 - b }, 'It looks like you measured the bearing from east. Start at north and go clockwise.');
      if (c.d && s !== 1) swap({ b, d: c.d * s }, `Check the scale. On this map, ${scaleWords(s)}.`);
      if (c.until && c.until.ratio) { const [A, B, k] = c.until.ratio; swap({ b, until: { ratio: [B, A, k] } }, `You may have it the wrong way round. You should be further from ${the(A)} than from ${the(B)}.`); swap({ b, until: { equal: [A, B] } }, `At your spot, the two distances are the same. The clue says ${TIMES[k]} as far from ${the(A)}.`); }
    }
    if (c.from) l.push([{ from: [c.from[0], 360 - c.from[1], c.from[2], 360 - c.from[3]] }, 'Bearings go clockwise from north. It looks like you went anticlockwise.'], [{ seen: c.from }, 'You drew the lines backwards. These bearings start at the landmarks.']);
    if (c.seen) l.push([{ from: c.seen }, 'These bearings are what you see from the spot, looking at the landmarks. From each landmark, the spot is the opposite way. Turn each bearing around by 180°.']);
    if (c.rings) { l.push([{ rings: [...c.rings.slice(0, 4), { W: 'E', E: 'W', N: 'S', S: 'N' }[c.rings[4]]] }, `You found the other crossing. The clue wants the one further ${POINT_WORDS[c.rings[4]]}.`]); if (s !== 1) l.push([{ rings: [c.rings[0], c.rings[1] * s, c.rings[2], c.rings[3] * s, c.rings[4]] }, `Check the scale. On this map, ${scaleWords(s)}.`]); }
    return l;
  }
  function solveMap(T, I) {
    const pts = follow(T.clues, I); if (!pts) return null; const X = pts[pts.length - 1], wrong = [];
    T.clues.forEach((c, i) => slips(c, T.scale).forEach(([w, say]) => { const l = follow(T.clues.map((k, j) => (j === i ? w : k)), I); if (l && dist(l[l.length - 1], X) > 1) wrong.push({ p: l[l.length - 1], say, step: i }); }));
    return { pts, X, wrong };
  }
  const DIG = 0.5;
  function dig(T, S, p) {
    const d = dist(p, S.X); if (d <= DIG) return { p, found: true };
    const at = S.pts.findIndex((q, i) => i < S.pts.length - 1 && dist(q, p) < DIG); if (at >= 0) return { p, say: at ? `This is where step ${at + 1} ends. Keep following the clues.` : 'This is only the starting place. Keep following the clues.' };
    const w = S.wrong.map(k => [dist(k.p, p), k]).filter(k => k[0] < DIG).sort((a, b) => a[0] - b[0])[0]; if (w) return { p, say: `Look at step ${w[1].step + 1} again. ${w[1].say}` };
    return { p, say: d < 1.3 ? 'So close! Your method looks right. Measure more carefully.' : T.clues.length > 1 ? 'No treasure here. Go back to step 1 and check each step on the map.' : 'No treasure here. Read the clue again.' };
  }
  const digStars = (digs, shown) => Math.max(1, 4 - digs - shown);

  // Is this a fair map? On land, clear of the edges, with crossings that aren't too shallow.
  function fair(T, I) {
    const S = solveMap(T, I); if (!S) return 'the clues don’t lead anywhere'; const land = p => I.height(p[0], p[1]) > 4;
    if (!S.pts.every(p => inside(p, 0.8) && land(p))) return 'a step ends in the sea or at the edge';
    for (let i = 0; i < T.clues.length; i++) {
      const c = T.clues[i], b = dirOf(c), P = n => I.places[n]; if (i && b !== undefined && dist(S.pts[i - 1], S.pts[i]) < 1.5) return 'a step is too short';
      const two = c.from || c.seen; if (two && (gap(two[1], two[3]) < 40 || gap(two[1], two[3]) > 140 || dist(P(two[0]), S.pts[i]) < 1.5 || dist(P(two[2]), S.pts[i]) < 1.5)) return 'the lines cross too flat';
      if (c.rings) { const g = gap(bearing(S.pts[i], P(c.rings[0])), bearing(S.pts[i], P(c.rings[2]))), o = follow([slips(c, 1)[0][0]], I); if (g < 40 || g > 140) return 'the circles cross too flat'; const k = 'NS'.includes(c.rings[4]) ? 1 : 0; if (o && Math.abs(o[0][k] - S.pts[i][k]) < 1.5) return 'the two crossings look alike'; }
      if (c.until) { // moving 0.3 cm along the line must make a clear change
        const f = tester(c.until, I), q = S.pts[i], a = f(go(q, b, -0.3)), z = f(go(q, b, 0.3)); if (Math.abs(a - z) < (c.until.height !== undefined ? 8 : c.until.due || c.until.see ? 3 : 0.25)) return 'the stopping place is too vague';
      }
    }
    const names = Object.values(I.places); if (names.some(p => dist(p, S.X) < 0.9)) return 'the treasure is on top of a landmark';
    return S.pts.slice(0, -1).some(p => dist(p, S.X) < 1.2) ? 'the treasure is too close to an earlier step' : '';
  }

  // Surprise maps, made from the same kinds of clue
  function surprise(level, set, islands) {
    const r = random(level * 6151 + set * 92821), t = r(), type = l => l[Math.floor(t * l.length)]; // the kind of map is settled first, so rare kinds turn up as often as common ones
    for (let n = 0; n < 40000; n++) {
      const k = int(r, 0, islands.length - 1), I = islands[k], N = Object.keys(I.places).filter(p => p !== 'Camp'), pick = () => N.splice(Math.floor(r() * N.length), 1)[0], b = () => int(r, 1, 71) * 5, d = () => int(r, 4, 14) / 2, pt = () => ({ point: one(r, Object.keys(POINTS)), d: d() }), leg = () => ({ b: b(), d: d() });
      const round = (a, q) => Math.round(bearing(a, q)), spotAt = [int(r, 6, 34) / 2, int(r, 6, 22) / 2], grid = f => ({ grid: f ? [int(r, 212, 288) / 10, int(r, 412, 458) / 10] : [int(r, 21, 29), int(r, 41, 46)] });
      const two = seen => { const A = pick(), B = pick(), a = round(I.places[A], spotAt), c = round(I.places[B], spotAt); return seen ? { seen: [A, wrap(a + 180), B, wrap(c + 180)] } : { from: [A, a, B, c] }; };
      const until = l => { const t = one(r, l); return { b: b(), until: t === 'equal' ? { equal: [pick(), pick()] } : t === 'ratio' ? { ratio: [pick(), pick(), one(r, [2, 2, 3])] } : t === 'height' ? { height: int(r, 1, 4) * 50 } : t === 'due' ? { due: [one(r, ['N', 'E', 'S', 'W']), pick()] } : { see: [pick(), b()] } }; };
      const rings = () => ({ rings: [pick(), int(r, 5, 12) / 2, pick(), int(r, 5, 12) / 2, one(r, ['N', 'E', 'S', 'W'])] });
      const clues = [null, () => [one(r, [{ at: pick() }, grid()]), pt(), pt()], () => type([() => [{ at: pick() }, leg(), leg()], () => [{ mid: [pick(), pick()] }, leg()], () => [two(false)], () => [grid(1), leg(), pt()]])(), () => type([() => [two(true)], () => [{ at: pick() }, until(['due']), leg()], () => [{ at: pick() }, until(['height']), leg()], () => [two(true), leg()], () => [rings()]])(),
        () => [one(r, [{ at: pick() }, grid(1), two(true)]), until([type(['equal', 'ratio', 'ratio', 'see'])]), one(r, [leg(), until(['due', 'height'])])]][level]();
      const T = { name: `Surprise map ${set}`, island: k, level, scale: one(r, [null, [1], [1, 0.5, 2], [0.5, 2, 0.2], [0.5, 0.2, 0.1]][level]), clues, tale: 'A bottle washed up on the beach. This was inside.' };
      if (!fair(T, I)) return T;
    }
    throw new Error(`no surprise map for level ${level}, set ${set}`);
  }

  const API = { W, H, REACH, DIG, BASE, SQ, E0, N0, LEVELS, ALL, wrap, gap, dist, bearing, go, inside, toEdge, cross, circles, rayCircle, three, compass, quarter, n1, len, scaleWords, random, mission, finish, line, fly, why, stars, follow, words, solveMap, dig, digStars, fair, surprise, gridAt, gridWords, the, dirOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SarRules = API;
})(typeof self !== 'undefined' ? self : this);
