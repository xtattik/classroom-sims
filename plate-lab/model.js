// Plate Boundary Lab model: what forms where two plates meet, the shape of the ground over time, earthquakes and sums.
// Distances in a scene are in pixels, and 1 pixel is about 1 km sideways. Heights are stretched so that they can be seen.
// Sources: plate speeds, trenches, Himalayas: USGS "This Dynamic Earth" (Understanding plate motions). Magma from water leaving the
// sinking plate, earthquake depths (up to 700 km where a plate sinks, usually under 30 km at ridges and sliding edges, mostly under
// 70 km where continents collide): Earle, Physical Geology, chapters 10.4 and 12.3. Alpine Fault: GNS Science (magnitude 8 about
// every 300 years, last in 1717). Newcastle 1989, magnitude 5.4: Geoscience Australia.
(function (root) {
  'use strict';
  const W = 840, C = 420, clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, lerp = (a, b, p) => a + (b - a) * p;
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const FLOOR = -58, LAND = 14, THICK = 82;

  // cm: speed in cm per year (both plates together). myr: how long the scene lasts, in millions of years.
  const SCENES = {
    ridge: { cm: 2.5, myr: 20, form: 'gap', name: 'Mid-ocean ridge', kind: 'divergent', where: 'the Mid-Atlantic Ridge, which runs down the middle of the Atlantic Ocean. In Iceland it comes up above the sea', quakes: 'Small and shallow', magma: 'Yes', crust: 'New crust is made' },
    rift: { cm: 2, myr: 20, form: 'gap', name: 'Rift valley, then a new sea', kind: 'divergent', where: 'East Africa, where a rift valley is splitting the land now. The Red Sea is an older split that has already filled with sea water', quakes: 'Shallow', magma: 'Yes', crust: 'New crust is made' },
    trench: { cm: 7, myr: 5, form: 'sink', name: 'Ocean trench and volcanic mountains', kind: 'convergent', where: 'the Andes in South America', quakes: 'Shallow to very deep. The strongest on Earth', magma: 'Yes', crust: 'Old crust is destroyed' },
    arc: { cm: 8, myr: 4.5, form: 'sink', name: 'Ocean trench and volcanic islands', kind: 'convergent', where: 'Japan and Tonga', quakes: 'Shallow to very deep. The strongest on Earth', magma: 'Yes', crust: 'Old crust is destroyed' },
    mountain: { cm: 5, myr: 9, form: 'crumple', name: 'Huge folded mountains', kind: 'convergent', where: 'the Himalayas, where India is pushing into Asia', quakes: 'Mostly shallow, spread over a wide area', magma: 'No volcanoes', crust: 'Crust is squashed and thickened' },
    slide: { cm: 4, myr: 5, form: 'grind', name: 'A long crack called a fault', kind: 'transform', where: 'the Alpine Fault in New Zealand, and the San Andreas Fault in California', quakes: 'Shallow, and some are strong', magma: 'No volcanoes', crust: 'Crust isn’t made or destroyed' },
  };
  const MOVES = [['apart', 'Pull apart'], ['together', 'Push together'], ['past', 'Slide past']], PAIRS = [['oo', 'Ocean + ocean'], ['oc', 'Ocean + land'], ['cc', 'Land + land']];
  const FORMS = [['gap', 'Magma fills a gap and makes new crust'], ['sink', 'A deep trench and a line of volcanoes'], ['crumple', 'Huge crumpled mountains, with no volcanoes'], ['grind', 'A crack with earthquakes, but no volcanoes']];
  const TABLE = { apart: { oo: 'ridge', oc: null, cc: 'rift' }, together: { oo: 'arc', oc: 'trench', cc: 'mountain' }, past: { oo: 'slide', oc: 'slide', cc: 'slide' } };
  const outcome = (move, pair) => TABLE[move][pair];
  const cells = () => MOVES.flatMap(([m]) => PAIRS.map(([p]) => [m, p])).filter(([m, p]) => outcome(m, p));

  // 1 cm per year is the same as 10 km in every million years.
  const km = (cm, myr) => cm * myr * 10, moved = (key, p) => km(SCENES[key].cm, SCENES[key].myr * p);

  // ---- the plate that sinks ------------------------------------------------------------------------------------------------
  // The top of the sinking plate: flat, then bending down until it slopes at 50 degrees.
  const TRENCH = 400, BEND = TRENCH - 110, SLOPE = 50 * Math.PI / 180;
  const slabPoint = (() => { const pts = [[BEND, -FLOOR, 0]]; for (let s = 1; s <= 700; s++) { const a = Math.min(SLOPE, s / 190 * SLOPE), q = pts[s - 1]; pts.push([q[0] + Math.cos(a), q[1] + Math.sin(a), a]); } return s => (s <= 0 ? [BEND + s, -FLOOR, 0] : pts[Math.min(700, Math.round(s))]); })();
  const slabDepthAt = x => { if (x <= BEND) return -FLOOR; for (let s = 1; s <= 700; s++) { const q = slabPoint(s); if (q[0] >= x) return q[1]; } return 999; };
  const slabTip = (key, p) => 180 + moved(key, p); // length past the bend
  const ARC = (() => { let s = 0; while (slabPoint(s)[1] < 175) s++; return Math.round(slabPoint(s)[0]); })();
  const magmaOn = p => clamp((p - 0.12) / 0.2); // the plate has to sink deep enough first

  // ---- the shape of the ground: height (px, sea level = 0) at x across the block and z into it (0 front, 1 back) ---------------
  const bumps = (x, z) => 3 * Math.sin(x / 31 + z * 5) + 2.2 * Math.sin(x / 13 - z * 9) + 2 * Math.sin(z * 17 + x / 47);
  const ridges = (x, z) => 0.62 + 0.38 * Math.abs(Math.sin(x / 23 + 2.4 * Math.sin(z * 5) + z * 3)) - 0.16 * Math.abs(Math.sin(x / 9 + z * 11));
  const cone = (x, z, cx, cz, r, h) => { const d = Math.hypot(x - cx, (z - cz) * 210) / r; return d >= 1 ? 0 : h * Math.pow(1 - d, 1.25); };
  function vents(key, p) {
    if (key === 'trench') return [[ARC, 0.2], [ARC + 14, 0.52], [ARC - 6, 0.84]].map(([x, z]) => ({ x, z, r: 46, h: 62 * magmaOn(p), on: magmaOn(p) }));
    if (key === 'arc') return [[ARC, 0.2], [ARC + 10, 0.52], [ARC - 4, 0.84]].map(([x, z]) => ({ x, z, r: 62, h: 28 + 74 * ease(magmaOn(p) * (0.4 + 0.6 * p)), on: magmaOn(p) }));
    if (key === 'rift') { const k = Math.min(clamp(p / 0.12), clamp((0.6 - p) / 0.2)); return [[C - 62 - 200 * Math.max(0, p - 0.2) / 0.8, 0.35], [C + 70 + 200 * Math.max(0, p - 0.2) / 0.8, 0.7]].map(([x, z]) => ({ x, z, r: 40, h: 44 * clamp(p / 0.15), on: k })); }
    return [];
  }
  const split = (key, p) => (key === 'ridge' ? moved(key, p) / 2 : 200 * Math.max(0, p - 0.2) / 0.8); // half the width of the new sea floor
  const ridgeH = d => -22 - 2.5 * Math.sqrt(d);
  function base(key, p, x, pair) {
    const d = Math.abs(x - C);
    if (key === 'ridge') return lerp(FLOOR, Math.max(FLOOR, ridgeH(d)) - (d < 7 ? 6 : 0), ease(p / 0.12));
    if (key === 'rift') { const st = ease(p / 0.2), e = split(key, p), edge = lerp(LAND, -8, st) - 30 * clamp(e / 40); if (d < e) return Math.max(FLOOR, Math.min(edge, ridgeH(d) - 6)); const w = 44 + e * 0.12, k = (d - e) / w; return k < 1 ? lerp(edge, LAND + 16 * st, ease(k)) : LAND + 16 * st * Math.exp(-(d - e - w) / 90); }
    if (key === 'trench' || key === 'arc') {
      if (x <= TRENCH) return -slabDepthAt(x);
      const land = key === 'trench' ? LAND : -50, k = ease((x - TRENCH) / (key === 'trench' ? 80 : 60)), m = magmaOn(p) * (0.4 + 0.6 * p), g = Math.exp(-Math.pow((x - ARC) / 58, 2));
      return lerp(-slabDepthAt(TRENCH), land, k) + g * m * (key === 'trench' ? 56 : 20);
    }
    if (key === 'mountain') { const gap = 45 * Math.max(0, 1 - p / 0.2), q = ease((p - 0.16) / 0.84), rise = clamp((p - 0.12) / 0.2); if (d < gap) return -44; const shore = d < gap + 26 ? lerp(lerp(-44, LAND, rise), LAND, (d - gap) / 26) : LAND; return shore + 112 * q * Math.exp(-Math.pow(d / (74 + 62 * q), 2)); }
    return pair === 'cc' || (pair === 'oc' && x > C) ? LAND + 6 : FLOOR;
  }
  const isLand = (key, x, pair) => (key === 'rift' || key === 'mountain' ? true : key === 'trench' ? x > TRENCH : key === 'slide' ? pair === 'cc' || (pair === 'oc' && x > C) : false);
  const slideOff = p => 0.24 * p;
  function height(key, p, x, z, pair) {
    let h;
    if (key === 'slide') { const zz = z + (x < C ? -1 : 1) * slideOff(p), land = isLand(key, x, pair); h = (land ? LAND + 6 : FLOOR) + bumps(x, zz) * (land ? 1.5 : 1) - (land ? 9 : 5) * Math.exp(-Math.pow((x - C) / 12, 2)); return h; }
    h = base(key, p, x);
    if (key === 'mountain') { const over = h - LAND; return over > 0 ? LAND + over * lerp(1, ridges(x, z), clamp(over / 40)) + bumps(x, z) * 0.5 : h + bumps(x, z) * 0.4; }
    if (key === 'trench' && x > ARC - 90 && x < ARC + 110) { const over = Math.max(0, h - LAND); h = LAND + (h - LAND) - over + over * ridges(x, z); }
    vents(key, p).forEach(v => { h += cone(x, z, v.x, v.z, v.r, v.h); });
    return h + bumps(x, z) * 0.5;
  }
  // How thick the crust (top part) and the whole plate are, in px. Not used for the sinking plate.
  function crust(key, p, x, pair) {
    const d = Math.abs(x - C);
    if (key === 'ridge') return 14;
    if (key === 'rift') { const e = split(key, p), st = ease(p / 0.2); return d < e ? 14 : lerp(lerp(46, 20, st), 46, ease((d - e) / 90)); }
    if (key === 'mountain') { const gap = 45 * Math.max(0, 1 - p / 0.2), q = ease((p - 0.16) / 0.84); return d < gap ? 14 : 46 + (base(key, p, x) - LAND) + 78 * q * Math.exp(-Math.pow(d / (90 + 50 * q), 2)); }
    return isLand(key, x, pair) ? 46 : 14;
  }
  function plate(key, p, x, pair) {
    const d = Math.abs(x - C), full = THICK;
    if (key === 'ridge') return lerp(full, Math.min(full, 15 + 4.6 * Math.sqrt(d)), ease(p / 0.12));
    if (key === 'rift') { const st = ease(p / 0.2); const flat = full - LAND + base(key, p, x); return lerp(flat, Math.min(flat, 22 + 4.6 * Math.sqrt(d)), st); }
    if (key === 'mountain') return Math.max(full - LAND + base(key, p, x), crust(key, p, x, pair) + 30);
    return full;
  }
  // Two flags, one on each plate, to show how far the plates have moved.
  function flags(key, p) {
    const m = moved(key, p); if (key === 'slide') return [{ x: C - 90, z: 0.5 + slideOff(p) }, { x: C + 90, z: 0.5 - slideOff(p) }];
    if (key === 'ridge') return [{ x: C - 40 - m / 2, z: 0.5 }, { x: C + 40 + m / 2, z: 0.5 }]; if (key === 'rift') return [{ x: C - 130 - m / 2 * 0.9, z: 0.5 }, { x: C + 130 + m / 2 * 0.9, z: 0.5 }];
    if (key === 'mountain') return [{ x: 40 + m / 2, z: 0.5 }, { x: W - 40 - m / 2, z: 0.5 }]; return [{ x: 26 + m, z: 0.5 }, { x: 760, z: 0.5 }];
  }

  // ---- earthquakes ----------------------------------------------------------------------------------------------------------
  // One earthquake in a scene: x and depth under the surface in px. i picks which one.
  function quake(key, p, i) {
    const a = rnd(i), b = rnd(i + 0.5), s = 2 * a - 1;
    if (key === 'ridge') return { x: C + s * 14, d: 5 + b * 12 };
    if (key === 'rift') { const e = split(key, p); return { x: C + s * (e > 20 ? 14 : 60), d: 6 + b * 18 }; }
    if (key === 'mountain') { if (p < 0.2) return null; return { x: C + s * 190, d: 10 + b * 62 }; }
    if (key === 'slide') return { x: C + s * 5, d: 8 + b * 34 };
    const from = 118, to = Math.min(slabTip(key, p) - 8, 368), q = slabPoint(from + Math.pow(a, 1.4) * (to - from)); return { x: q[0] - 5 * b, y: q[1] + 8 * b };
  }
  // The usual pattern of earthquakes at each kind of place, for the mystery cases: x in km from the edge, depth in km.
  function pattern(kind, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = rnd(i * 3 + 1), b = rnd(i * 3 + 2), s = 2 * a - 1, g = s * Math.abs(s);
      if (kind === 'ridge') out.push([g * 22, 2 + b * 10]); if (kind === 'rift') out.push([s * 60, 5 + b * 22]); if (kind === 'slide') out.push([g * 18, 3 + b * 14]);
      if (kind === 'mountain') out.push([s * 260, 5 + b * 60]); if (kind === 'sink') { const d = 8 + 630 * Math.pow(a, 1.7); out.push([d / 1.75 - 20 + b * 26, d]); } if (kind === 'none') out.push([-240 + i * 118 + s * 30, 5 + b * 10]);
    }
    return out;
  }

  // ---- mystery places --------------------------------------------------------------------------------------------------------
  const ANSWERS = [['apart', 'Two plates pulling apart'], ['sink', 'Pushing together, and one plate sinks'], ['crumple', 'Pushing together, and both crumple'], ['past', 'Two plates sliding past each other'], ['none', 'Not a plate edge at all']];
  const PLACES = [
    { name: 'Iceland', lon: -19, lat: 65, answer: 'apart', kind: 'ridge', scene: 'ridge', n: 30, volc: [-14, 4, 16], land: 'iceland', gps: ['apart', 'moving apart by about 2 cm each year'], why: 'Shallow earthquakes in a thin line, <b>with</b> volcanoes. The plates are moving apart, so magma rises to fill the gap. Iceland is a part of the Mid-Atlantic Ridge that sticks up out of the sea.' },
    { name: 'The Andes, South America', lon: -70, lat: -22, answer: 'sink', kind: 'sink', scene: 'trench', n: 80, volc: [215, 240, 262, 228], land: 'andes', gps: ['together', 'moving together by about 7 cm each year'], why: 'The earthquakes get <b>deeper and deeper</b> along a slope. That slope is a plate sinking into the mantle. The volcanoes sit above it, and there is a deep trench where it starts to sink.' },
    { name: 'The Alpine Fault, New Zealand', lon: 170, lat: -43.6, answer: 'past', kind: 'slide', scene: 'slide', n: 34, volc: [], land: 'nz', gps: ['past', 'sliding past each other by about 4 cm each year'], why: 'Shallow earthquakes in a thin line, but <b>no volcanoes</b>. The plates grind past each other, so there is no gap for magma to fill. (They also push together a little, which is why the Southern Alps are beside the fault.)' },
    { name: 'The Himalayas', lon: 86, lat: 28, answer: 'crumple', kind: 'mountain', scene: 'mountain', n: 60, volc: [], land: 'himalaya', gps: ['together', 'moving together by about 5 cm each year'], why: 'The earthquakes are <b>spread over a wide area</b>, and there are no volcanoes. Both plates carry thick, light land. Neither one can sink, so they crumple into the highest mountains on Earth.' },
    { name: 'Newcastle, New South Wales', lon: 151.7, lat: -32.9, answer: 'none', kind: 'none', scene: null, n: 5, volc: [], land: 'newcastle', gps: ['same', 'both moving the same way, at the same speed (about 7 cm each year)'], why: 'There are only a few earthquakes, and they don’t make a pattern. Both sides move <b>together</b>, so they are on the same plate. But earthquakes can still happen in the middle of a plate. In 1989, a magnitude 5.4 earthquake did terrible damage in Newcastle.' },
    { name: 'Japan', lon: 141, lat: 38, answer: 'sink', kind: 'sink', scene: 'arc', n: 80, volc: [212, 236, 255, 224], land: 'japan', gps: ['together', 'moving together by about 8 cm each year'], why: 'Just like the Andes, the earthquakes slope down into the mantle, with a trench and a line of volcanoes. Here both plates have an ocean floor, so the volcanoes built <b>islands</b>.' },
    { name: 'East Africa', lon: 36, lat: -2, answer: 'apart', kind: 'rift', scene: 'rift', n: 26, volc: [-48, 8, 52], land: 'rift', gps: ['apart', 'moving apart by less than 1 cm each year'], why: 'Shallow earthquakes <b>with</b> volcanoes, along a long valley. Africa is slowly splitting. In many millions of years, the sea could flood in.' },
  ];
  const stars = (clues, wrong) => Math.max(1, Math.min(3, 5 - clues - wrong));

  // ---- sums ------------------------------------------------------------------------------------------------------------------
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const SUMS = [
    r => { const y = pick(r, [12, 13, 14]); return { title: 'Your ride so far', key: 'cm', speed: 7, time: y, answer: 7 * y, unit: 'cm', story: `Australia moves about 7 cm each year. A student is ${y} years old.`, ask: 'How far has Australia carried them since they were born?', tip: `Every year adds another 7 cm. Work out 7 × ${y}.`, work: `distance = speed × time = 7 × ${y} = <b>${7 * y} cm</b>. That is about as long as a big step.` }; },
    r => { const y = pick(r, [100, 200, 400]); return { title: 'The Atlantic Ocean gets wider', key: 'm', speed: 2.5, time: y, answer: 2.5 * y / 100, unit: 'm', story: `Two plates are moving apart under the Atlantic Ocean, at about 2.5 cm each year.`, ask: `How many <b>metres</b> wider will the ocean be after ${y} years?`, tip: 'First find the distance in centimetres: speed × time. Then divide by 100, because there are 100 cm in 1 m.', work: `distance = 2.5 × ${y} = ${2.5 * y} cm. ${2.5 * y} ÷ 100 = <b>${2.5 * y / 100} m</b>.` }; },
    r => { const y = pick(r, [200, 300]); return { title: 'Stuck, then slip', key: 'fault', speed: 3, time: y, answer: 3 * y / 100, unit: 'm', story: `Two plates try to slide past each other at 3 cm each year. But the fault between them has been <b>stuck</b> for ${y} years.`, ask: 'If it catches up all at once, how many <b>metres</b> will it jump?', tip: 'All of the missing movement is waiting. Find 3 × the number of years, then divide by 100 to get metres.', work: `missing movement = 3 × ${y} = ${3 * y} cm = <b>${3 * y / 100} m</b>, all in one huge earthquake.` }; },
    r => { const t = pick(r, [100, 120, 160]); return { title: 'When did the Atlantic Ocean open?', key: 'myr', speed: 25, time: t, answer: t, unit: 'million years', story: `Moving 2.5 cm each year is the same as moving <b>25 km every million years</b>. Two places on opposite sides of the Atlantic Ocean are ${25 * t} km apart. Long ago, they were touching.`, ask: 'If the speed never changed, how many million years ago did they split?', tip: `How many lots of 25 km fit into ${25 * t} km? Divide.`, work: `time = distance ÷ speed = ${25 * t} ÷ 25 = <b>${t} million years</b>. Dinosaurs were alive then!` }; },
  ];

  const api = { W, C, FLOOR, LAND, THICK, TRENCH, BEND, ARC, SCENES, MOVES, PAIRS, FORMS, ANSWERS, PLACES, SUMS, outcome, cells, km, moved, slabPoint, slabTip, magmaOn, vents, split, base, height, crust, plate, flags, isLand, slideOff, quake, pattern, stars, rnd, clamp, ease, lerp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PlateModel = api;
})(typeof window !== 'undefined' ? window : this);
