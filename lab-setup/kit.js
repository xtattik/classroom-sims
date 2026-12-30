// Lab Setup Builder: the equipment cupboard.
//
// Every item is described once, in millimetres, as a list of simple parts. The diagram (draw.js) and
// the 3D view (view3d.js) are both drawn from the same list, so they can't disagree.
//
// Local coordinates: x to the right, y up, z towards the viewer. (0, 0) is the middle of the item's base.
//
// Parts:   lathe(profile)  a shape spun around its own axis: glassware, bottles, burners
//          box, rod, pipe (bent tube), disc (faces the viewer), poly (flat shape with a thickness), text
//          only: 2 or 3 limits a part to the diagram or to the 3D view.
//
// What make() can return besides parts:
//   inner      inside profile of a container, so it can hold a measured volume
//   outer      outside profile, for things that rest in a ring or a funnel opening
//   surf       flat places other things can stand on: [x0, x1, y]
//   slope      a sloping surface: [x0, y0, x1, y1]
//   mouths     openings: { x, y, r, floor }   (floor = height of the inside bottom, or null)
//   grip       [low, high] heights where a clamp can hold it
//   ports      named points that tubing, wires and string join to
//   hooks / hang   places things hang from / the point this item hangs by
//   arm / join     the side arm of a still head / the end of the condenser that fits on it
//   tag        [x, y] where its label line points
//
// Sizes follow common catalogue sizes (ISO low-form beakers, narrow-neck conical flasks).
(function (root) {
  const lathe = (p, m, o) => Object.assign({ k: 'lathe', p, m }, o);
  const box = (x, y, w, h, d, m, o) => Object.assign({ k: 'box', x, y, w, h, d, m }, o);     // x = middle, y = bottom
  const rod = (a, b, r, m, o) => Object.assign({ k: 'rod', a, b, r, m }, o);
  const pipe = (p, r, m, o) => Object.assign({ k: 'pipe', p, r, m }, o);
  const disc = (x, y, r, d, m, o) => Object.assign({ k: 'disc', x, y, r, d, m }, o);
  const poly = (p, d, m, o) => Object.assign({ k: 'poly', p, d, m }, o);
  const text = (x, y, s, size, o) => Object.assign({ k: 'text', x, y, s, size }, o);
  const line = (p, o) => Object.assign({ k: 'line', p, only: 2 }, o);
  const arc = (cx, cy, r, a0, a1, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  };

  // A smooth curve through a few points, for rounded glass and china.
  function smooth(p) {
    const out = [p[0]], n = 6, at = i => p[Math.max(0, Math.min(p.length - 1, i))];
    for (let i = 0; i < p.length - 1; i++) { const a = at(i - 1), b = p[i], c = p[i + 1], d = at(i + 2); for (let k = 1; k <= n; k++) { const t = k / n; out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } }
    return out;
  }
  // Volume (mL) of a spun profile up to height y, and the height for a volume.
  function volumeTo(pr, y) {
    let v = 0;
    for (let i = 1; i < pr.length; i++) {
      let [r0, y0] = pr[i - 1], [r1, y1] = pr[i];
      if (y1 <= y0 || y <= y0) continue;
      if (y < y1) { r1 = r0 + (r1 - r0) * (y - y0) / (y1 - y0); y1 = y; }
      v += Math.PI * (y1 - y0) * (r0 * r0 + r0 * r1 + r1 * r1) / 3;
    }
    return v / 1000;
  }
  function heightFor(pr, vol) {
    let lo = pr[0][1], hi = pr[pr.length - 1][1];
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (volumeTo(pr, m) < vol) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function radiusAt(pr, y) {
    for (let i = 1; i < pr.length; i++) {
      const [r0, y0] = pr[i - 1], [r1, y1] = pr[i];
      if (y >= y0 && y <= y1 && y1 > y0) return r0 + (r1 - r0) * (y - y0) / (y1 - y0);
    }
    return pr[pr.length - 1][0];
  }
  // Marks on the glass at true heights. from/to in mL, step between marks, every nth one is long and numbered.
  function marks(inner, from, to, step, nth, o) {
    const out = []; o = o || {};
    for (let i = 0, v = from; v <= to + 1e-9; i++, v = from + i * step) {
      if (v === 0 && !o.zero) continue;
      const y = o.down ? heightFor(inner, o.down - v) : heightFor(inner, v);
      out.push({ y, r: radiusAt(inner, y) + 1.4, big: i % nth === 0, s: i % nth === 0 ? String(+v.toFixed(2)) : '' });
    }
    return out;
  }

  const FLAMES = { off: 'Off', safety: 'Yellow safety flame', blue: 'Blue flame' };
  function flame(kind, y, scale) {
    if (kind === 'off') return [];
    const s = scale || 1, H = (kind === 'safety' ? 92 : 78) * s, W = (kind === 'safety' ? 12 : 10) * s;
    const shape = (h, w) => { const out = []; for (let i = 0; i <= 16; i++) { const t = i / 16; out.push([w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.9) * (1 - 0.25 * t) + (i === 0 ? 5 * s : 0) * (1 - t), y + h * t]); } out[16][0] = 0; return out; };
    const p = [lathe(shape(H, W), kind === 'safety' ? 'flameY' : 'flameB', { flame: 1 })];
    if (kind === 'blue') p.push(lathe(shape(H * 0.5, W * 0.5), 'flameCore', { flame: 1 }));
    return p;
  }
  const mouth = (x, y, r, floor) => ({ x, y, r, floor });

  // --- Glassware shapes ------------------------------------------------------
  function beaker(d, h, cap) {
    const R = d / 2;
    const outer = [[0, 0], [R - 5, 0], [R - 1.4, 1.4], [R, 5], [R, h - 4], [R + 2.2, h]];
    const inner = [[0, 1.6], [R - 5, 1.6], [R - 1.3, 5], [R - 1.3, h - 1]];
    const step = { 50: 10, 100: 20, 150: 25, 200: 50, 250: 50, 500: 100, 1000: 200 }[cap];
    return { parts: [lathe(outer, 'glass', { open: 1 }), line([[R + 1, h], [R + 5, h + 0.6]])], outer, inner, cap,
      mouths: [mouth(0, h, R - 1.3, 1.6)], grip: [h * 0.55, h - 8], marks3: marks(inner, 0, cap * 0.8, step, 1), print: [cap + ' mL', h * 0.86], tag: [R, h * 0.78] };
  }
  function conical(D, neck, h, cap) {
    const R = D / 2, r = neck / 2, hn = h * 0.76;
    const outer = [[0, 0], [R - 6, 0], [R - 1.2, 1.8], [R, 7], [R - 1, 12], [r + 1.5, hn - 4], [r, hn + 3], [r, h - 4], [r + 2.4, h]];
    const inner = [[0, 1.6], [R - 6, 1.6], [R - 1.4, 7], [R - 2.4, 12], [r + 0.2, hn - 4], [r - 1.3, hn + 3], [r - 1.3, h - 1]];
    return { parts: [lathe(outer, 'glass', { open: 1 })], outer, inner, cap, mouths: [mouth(0, h, r - 1.3, 1.6)], grip: [hn, h - 3], neck: r,
      marks3: marks(inner, cap * 0.4, cap, cap * 0.2, 1), tag: [R * 0.62 + r * 0.38, hn * 0.42] };
  }
  function roundFlask(D, neck, h, cap) {
    const R = D / 2, r = neck / 2, a = Math.acos(r / R) * 180 / Math.PI;
    const outer = arc(0, R, R, -90, a, 26).concat([[r, h - 4], [r + 2.4, h]]);
    const inner = arc(0, R, R - 1.3, -90, a, 26).concat([[r - 1.3, h - 1]]);
    outer[0][0] = inner[0][0] = 0;
    return { parts: [lathe(outer, 'glass', { open: 1 })], outer, inner, cap, mouths: [mouth(0, h, r - 1.3, 1.4)], grip: [D + 2, h - 3], neck: r, wobbly: 1, tag: [R * 0.94, R * 1.33] };
  }
  function tube(d, h, cap) {
    const R = d / 2, outer = arc(0, R, R, -90, 0, 10).concat([[R, h - 3], [R + 1.4, h]]), inner = arc(0, R, R - 1.1, -90, 0, 10).concat([[R - 1.1, h - 1]]);
    outer[0][0] = inner[0][0] = 0;
    return { parts: [lathe(outer, 'glass', { open: 1 })], outer, inner, cap, mouths: [mouth(0, h, R - 1.1, 1.2)], grip: [h * 0.45, h - 4], neck: R, wobbly: 1, tag: [R, h * 0.6] };
  }
  function cylinder(d, h, cap, step, nth) {
    const R = d / 2, foot = R * 1.9 + 4;
    const inner = [[0, 9], [R - 1.2, 9], [R - 1.2, h - 1]], outer = [[0, 6], [R, 6], [R, h - 4], [R + 1.8, h]];
    return { parts: [lathe([[0, 0], [foot, 0], [foot, 4], [R + 1, 8], [0, 8]], 'plasticBlue'), lathe(outer, 'glass', { open: 1 }), line([[R + 1, h], [R + 5, h + 0.6]])],
      outer, inner, cap, mouths: [mouth(0, h, R - 1.2, 9)], grip: [h * 0.4, h - 8], marks3: marks(inner, 0, cap, step, nth), marks2: 1, print: [cap + ' mL', h * 0.95], tag: [R, h * 0.88] };
  }
  function volumetric(D, h, cap) {
    const R = D / 2, r = 7;
    const body = [[0, 0], [R * 0.6, 0], [R * 0.8, 2.5]].concat(arc(0, R * 0.95, R, -40, 62, 16)).concat([[r + 4, R * 1.95], [r, R * 2.2]]);
    const outer = body.concat([[r, h - 4], [r + 2, h]]), inner = [[0, 1.4]].concat(body.slice(1).map(([a, b]) => [a - 1.2, b + 1.2])).concat([[r - 1.2, h - 1]]);
    const top = R * 2.2 + (h - R * 2.2) * 0.45;
    return { parts: [lathe(outer, 'glass', { open: 1 }), line([[-r - 2, top], [r + 2, top]])], outer, inner, cap: Math.round(volumeTo(inner, top)), nominal: cap, line: top,
      mouths: [mouth(0, h, r - 1.2, 1.4)], grip: [R * 2.25, h - 4], neck: r, marks3: [{ y: top, r: r + 0.3, big: 1, s: '', full: 1 }], print: [cap + ' mL', R], tag: [R * 0.95, R * 1.2] };
  }
  const meter = letter => () => ({
    parts: [box(0, 0, 96, 104, 42, 'plasticGrey'), box(0, 44, 82, 50, 1.5, 'white', { z: 21.5 }), line(arc(0, 48, 36, 35, 145, 16)), pipe(arc(0, 48, 36, 35, 145, 16).map(p => [p[0], p[1], 22.6]), 0.5, 'black', { only: 3 }),
      rod([0, 50, 23], [-19, 82, 23], 0.7, 'red'), text(0, 20, letter, 24, { z: 21.4 }),
      disc(-28, 20, 6, 10, 'red', { z: 22 }), disc(28, 20, 6, 10, 'black', { z: 22 }), text(-28, 34, '+', 10, { z: 21.4, only: 2 }), text(28, 34, '−', 10, { z: 21.4, only: 2 })],
    surf: [[-48, 48, 104]], ports: { '+': [-28, 20, 0, -1, 32], '-': [28, 20, 0, -1, 32] }, w: 96, h: 104, tag: [48, 78], tagz: 21 });

  function carrierParts(n) {
    const p = [lathe([[0, 0], [17, 0], [17, 6], [2, 6], [2, 7]], 'brass'), rod([0, 6, 0], [0, 88, 0], 1.5, 'metal'), pipe(arc(0, 93, 5, -90, 160, 10).map(q => [q[0], q[1], 0]), 1.3, 'metal')];
    for (let i = 0; i < n; i++) p.push(lathe([[1.6, 6.4 + i * 7], [17, 6.4 + i * 7], [17, 12.8 + i * 7], [1.6, 12.8 + i * 7]], 'brass'));
    return p;
  }
  const METALS = ['carbon', 'copper', 'zinc', 'iron', 'magnesium', 'silver', 'platinum'];
  const cap1 = s => s[0].toUpperCase() + s.slice(1);

  // --- The catalogue ----------------------------------------------------------
  // n name, cat category, v sizes or kinds, ctl which controls to show, order drawing order in the diagram.
  const KIT = {
    // Glassware and containers
    beaker: { n: 'Beaker', cat: 'Glassware', v: ['50 mL', '100 mL', '150 mL', '200 mL', '250 mL', '500 mL', '1 L'], d: 4, ctl: ['liq', 'sol'], order: 30,
      make: (p, v) => beaker(...[[42, 60, 50], [50, 70, 100], [60, 80, 150], [65, 88, 200], [70, 95, 250], [86, 119, 500], [105, 145, 1000]][v]) },
    conical: { n: 'Conical flask', cat: 'Glassware', v: ['50 mL', '100 mL', '250 mL', '500 mL'], d: 2, ctl: ['liq', 'sol'], order: 30, words: 'erlenmeyer',
      make: (p, v) => conical(...[[51, 22, 90, 50], [64, 22, 108, 100], [85, 34, 145, 250], [105, 34, 182, 500]][v]) },
    round: { n: 'Round-bottom flask', cat: 'Glassware', v: ['100 mL', '250 mL'], d: 1, ctl: ['liq', 'sol'], order: 30, words: 'florence boiling',
      make: (p, v) => roundFlask(...[[64, 26, 112, 100], [85, 34, 145, 250]][v]) },
    testtube: { n: 'Test tube', cat: 'Glassware', v: ['small', 'large'], d: 1, ctl: ['liq', 'sol'], order: 30, tilt: 1,
      make: (p, v) => tube(...[[16, 100, 10], [21, 150, 25]][v]) },
    cylinder: { n: 'Measuring cylinder', cat: 'Glassware', v: ['10 mL', '25 mL', '50 mL', '100 mL', '250 mL'], d: 3, ctl: ['liq'], order: 30, words: 'graduated',
      make: (p, v) => cylinder(...[[14, 140, 10, 1, 2], [20, 165, 25, 1, 5], [25, 195, 50, 2, 5], [31, 245, 100, 5, 2], [42, 325, 250, 10, 5]][v]) },
    volumetric: { n: 'Volumetric flask', cat: 'Glassware', v: ['100 mL', '250 mL'], d: 1, ctl: ['liq'], order: 30, words: 'standard solution',
      make: (p, v) => volumetric(...[[57, 172, 100], [78, 222, 250]][v]) },
    burette: { n: 'Burette', cat: 'Glassware', ctl: ['liq'], order: 30, sit: false, words: 'titration', liq0: 40,
      make: () => { const inner = [[0, 62], [5.82, 66], [5.82, 555]], full = volumeTo(inner, 545);
        const mk = []; for (let v = 0; v <= 50; v += 1) { const y = 545 - v * 9.4; mk.push({ y, r: 7, big: v % 5 === 0, s: v % 10 === 0 ? String(v) : '' }); }
        return { parts: [lathe([[0.9, 0], [2, 1], [2.4, 34], [4, 38], [4, 52], [7, 62], [7, 556], [8, 560]], 'glass', { open: 1 }), rod([-13, 45, 0], [13, 45, 0], 3.5, 'plasticBlue'), box(13, 36, 4, 18, 8, 'plasticBlue')],
          inner, cap: Math.round(full), marks3: mk, marks2: 1, mouths: [mouth(0, 560, 5.7, 62)], grip: [90, 540], tag: [7, 330], h: 560 }; } },
    pipette: { n: 'Pipette', cat: 'Glassware', v: ['25 mL volumetric', 'plastic dropper'], d: 0, ctl: ['liq'], order: 40, sit: false, rodlike: 1, words: 'dropper eye',
      make: (p, v) => v ? (() => { const o = [[1, 0], [2, 40], [4, 48], [4, 105], [7, 112], [7.5, 135], [5, 148], [0, 150]]; return { parts: [lathe(o, 'poly')], inner: [[0, 0], [1.4, 40], [3.2, 48], [3.2, 105]], cap: 2, grip: [50, 100], tag: [4, 85], h: 150 }; })()
        : (() => { const o = [[1, 0], [3, 22], [3.4, 150], [9, 165], [9, 245], [3.4, 262], [3.4, 440]]; return { parts: [lathe(o, 'glass', { open: 1 }), line([[-6, 330], [6, 330]])], inner: [[0, 1], [2.2, 22], [2.4, 150], [8, 165], [8, 245], [2.4, 262], [2.4, 438]], cap: 24, grip: [270, 430], tag: [9, 205], h: 440, marks3: [{ y: 330, r: 3.8, big: 1, s: '', full: 1 }] }; })() },
    funnel: { n: 'Filter funnel', cat: 'Glassware', ctl: ['paper', 'liq', 'sol'], order: 34, nest: 1, words: 'filtration paper',
      make: p => { const o = [[3.6, 0], [4.2, 58], [37, 98], [38, 102]]; const parts = [lathe(o, 'glass', { open: 1 })];
        if (p.paper !== false) parts.push(lathe([[0, 59], [34, 101]], 'paper', { open: 1, dash: 1, thin: 1 }));
        return { parts, outer: o, inner: [[0, 59], [33, 100]], cap: 40, grip: [5, 50], tag: [27, 86], tag2: { paper: [30, 96] }, h: 102 }; } },
    sepfunnel: { n: 'Separating funnel', cat: 'Glassware', ctl: ['liq', 'liq2'], order: 34, nest: 1, words: 'oil immiscible tap',
      make: () => { const b = smooth([[4, 62], [8, 72], [22, 100], [34, 126], [39, 146], [37, 164], [26, 180], [11, 190], [9, 197]]).concat([[9, 212], [11, 215]]);
        const o = [[2, 0], [4, 36], [4, 62]].concat(b.slice(1)); const inner = [[0, 60]].concat(b.slice(1).map(q => [q[0] - 1.3, q[1]]));
        return { parts: [lathe(o, 'glass', { open: 1 }), rod([-13, 48, 0], [13, 48, 0], 4, 'plasticBlue'), box(13, 38, 4, 20, 9, 'plasticBlue')], outer: o, inner, cap: 250, mouths: [mouth(0, 215, 8, 60)], grip: [194, 212], neck: 9, tag: [38, 152], h: 215 }; } },
    watchglass: { n: 'Watch glass', cat: 'Glassware', ctl: ['sol'], order: 33, nest: 1, words: 'clock',
      make: () => { const o = smooth([[0, 0], [12, 0.6], [26, 3.4], [40, 9]]); return { parts: [lathe(o, 'glass', { open: 1 })], outer: o, inner: smooth([[0, 1], [12, 1.6], [26, 4.4], [39, 9.6]]), cap: 15, mouths: [], tag: [30, 5.5], h: 9 }; } },
    petri: { n: 'Petri dish', cat: 'Glassware', ctl: ['lid', 'liq', 'sol'], order: 30, words: 'agar',
      make: p => { const o = [[0, 0], [43, 0], [45, 2], [45, 15]], parts = [lathe(o, 'glass', { open: 1 })]; if (p.lid) parts.push(lathe([[47, 5], [47, 17], [46, 18], [0, 18]], 'glass', { open: 1 }));
        return { parts, outer: o, inner: [[0, 1.3], [43.7, 1.3], [43.7, 14]], cap: 60, mouths: p.lid ? [] : [mouth(0, 15, 43, 1.3)], surf: p.lid ? [[-44, 44, 18]] : [], tag: [45, 9], h: 18 }; } },
    trough: { n: 'Water trough', cat: 'Glassware', ctl: ['liq'], order: 28, liq0: 2200, words: 'gas collection tub pneumatic',
      make: () => { const o = [[0, 0], [106, 0], [110, 4], [110, 86], [113, 90]]; return { parts: [lathe(o, 'glass', { open: 1 })], outer: o, inner: [[0, 2], [106, 2], [108.5, 5], [108.5, 89]], cap: 3000, mouths: [mouth(0, 90, 108, 2)], tag: [110, 74] }; } },
    gasjar: { n: 'Gas jar', cat: 'Glassware', ctl: ['liq'], order: 31, tilt: 1,
      make: () => { const o = [[0, 0], [36, 0], [36, 4], [25, 6], [25, 144], [32, 146], [32, 150]]; return { parts: [lathe(o, 'glass', { open: 1 })], outer: o, inner: [[0, 3], [23.7, 3], [23.7, 149]], cap: 250, mouths: [mouth(0, 150, 23.7, 3)], grip: [40, 140], tag: [25, 100] }; } },
    gassyringe: { n: 'Gas syringe', cat: 'Glassware', ctl: ['push'], order: 31, sit: false,
      make: p => { const s = 12 + 88 * (p.push === undefined ? 30 : p.push) / 100; const mk = []; for (let i = 0; i <= 10; i++) mk.push(line([[-60 + i * 9.6, 16], [-60 + i * 9.6, i % 5 ? 11 : 7]]));
        return { parts: [rod([-72, 0, 0], [40, 0, 0], 16, 'glass', { open: 1 }), rod([-88, 0, 0], [-72, 0, 0], 3, 'glass'), rod([-72 + s - 12, 0, 0], [-72 + s + 98, 0, 0], 13, 'frost'), rod([-72 + s + 98, 0, 0], [-72 + s + 102, 0, 0], 17, 'frost'), rod([40, 0, 0], [43, 0, 0], 22, 'glass')].concat(mk),
          ports: { gas: [-88, 0, -1, 0] }, grip: [-14, 14], gripAll: 1, tag: [-40, 16], box: [-88, -22, 145, 22], h: 32 }; } },
    condenser: { n: 'Condenser', cat: 'Glassware', order: 32, sit: false, tilt: 1, words: 'liebig distillation',
      make: () => ({ parts: [lathe([[5, 0], [5, 340]], 'glass', { open: 1 }), lathe([[5, 48], [15, 56], [15, 284], [5, 292]], 'water', { shell: 1 }), rod([15, 72, 0], [32, 72, 0], 4, 'glass'), rod([-15, 268, 0], [-32, 268, 0], 4, 'glass')],
        ports: { 'water in': [32, 72, 1, 0], 'water out': [-32, 268, -1, 0] }, grip: [100, 250], join: [0, 340], tag: [-15, 160], h: 340 }) },
    stillhead: { n: 'Still head', cat: 'Glassware', order: 33, plug: 1, words: 'distillation adapter',
      make: p => { const r = Math.min((p.r || 15) - 1, 15); return { parts: [lathe([[r, -14], [r + 1, 0], [9, 8], [9, 88], [11, 90]], 'glass', { open: 1 }), pipe([[8, 58, 0], [58, 39.8, 0]], 7, 'glass')],
        mouths: [mouth(0, 90, 8, null)], arm: [58, 39.8, 70], tag: [-9, 60], h: 90 }; } },
    utube: { n: 'U-tube', cat: 'Glassware', ctl: ['uliq'], order: 30, sit: false, tilt: 1, words: 'electrolysis',
      make: p => { const c = [[-32, 120, 0]].concat(arc(0, 32, 32, 180, 360, 16).map(q => [q[0], q[1], 0]), [[32, 120, 0]]); const u = p.uliq === undefined ? 90 : p.uliq;
        const f = u > 0 ? [[-32, 32 + 86 * u / 100, 0]].concat(arc(0, 32, 32, 180, 360, 16).map(q => [q[0], q[1], 0]), [[32, 32 + 86 * u / 100, 0]]) : null;
        return { parts: [pipe(c, 9, 'glass', { open: 1 })].concat(f ? [pipe(f, 7.6, 'liquid', { fillOnly: 1 })] : []), mouths: [mouth(-32, 120, 7.6, 32), mouth(32, 120, 7.6, 32)], grip: [40, 110], gripX: -32, tag: [41, 70], h: 120, box: [-41, -9, 41, 120] }; } },
    basin: { n: 'Evaporating basin', cat: 'Glassware', ctl: ['liq', 'sol'], order: 33, nest: 1, words: 'dish crystallisation',
      make: () => { const o = [[0, 0]].concat(smooth([[15, 0], [27, 8], [36, 20], [40, 32]])); return { parts: [lathe(o, 'porcelain', { open: 1 }), line([[40, 32], [46, 33]])], outer: o, inner: [[0, 2]].concat(smooth([[14, 2.4], [25, 10], [34, 21], [38, 31]])), cap: 70, mouths: [mouth(0, 32, 38, 2)], tag: [33, 16], h: 32 }; } },
    crucible: { n: 'Crucible', cat: 'Glassware', ctl: ['lid', 'sol'], order: 33, nest: 1,
      make: p => { const o = [[0, 0]].concat(smooth([[11, 0], [16, 12], [19, 26], [20, 36]])), parts = [lathe(o, 'porcelain', { open: 1 })]; if (p.lid) parts.push(lathe([[0, 36.5], [22, 36.5], [21, 39], [6, 42], [4, 43], [4, 47], [0, 47]], 'porcelain'));
        return { parts, outer: o, inner: [[0, 2]].concat(smooth([[10, 2], [14.5, 13], [17.5, 26], [18.5, 35]])), cap: 25, mouths: p.lid ? [] : [mouth(0, 36, 18, 2)], tag: [18, 21], tag2: { lid: [12, 40] }, h: 36 }; } },
    mortar: { n: 'Mortar and pestle', cat: 'Glassware', ctl: ['sol'], order: 33,
      make: () => { const o = [[0, 0], [24, 0]].concat(smooth([[24, 5], [36, 18], [44, 36], [46, 50]])); return { parts: [rod([4, 10, 0], [52, 88, 0], 6, 'porcelain'), lathe(o, 'porcelain', { open: 1 })], outer: o, inner: smooth([[0, 8], [20, 11], [32, 22], [40, 38], [42, 49]]), cap: 120, tag: [40, 28], h: 50 }; } },
    foamcup: { n: 'Foam cup calorimeter', cat: 'Glassware', ctl: ['lid', 'liq'], order: 30, words: 'polystyrene coffee',
      make: p => { const o = [[0, 0], [28, 0], [40, 92], [42, 95]], parts = [lathe(o, 'foam', { open: 1 })]; if (p.lid !== false) parts.push(lathe([[4, 95.5], [44, 95.5], [44, 100], [4, 100]], 'foam'));
        return { parts, outer: o, inner: [[0, 3], [25.5, 3], [37, 92]], cap: 250, mouths: [mouth(0, p.lid !== false ? 100 : 95, p.lid !== false ? 5 : 36, 3)], tag: [36, 60], tag2: { lid: [30, 98] }, h: 95 }; } },
    bottle: { n: 'Reagent bottle', cat: 'Glassware', ctl: ['liq'], order: 30, words: 'chemical',
      make: () => { const o = [[0, 0], [29, 0], [31, 3], [31, 82]].concat(smooth([[31, 84], [26, 95], [14, 101], [13, 108]]), [[13, 116]]); return { parts: [lathe(o, 'glass', { open: 1 }), lathe([[0, 112], [16, 112], [16, 130], [0, 130]], 'plasticBlue')], outer: o, inner: [[0, 2], [29.5, 2], [29.5, 82], [25, 93], [12, 101], [12, 112]], cap: 250, surf: [], tag: [31, 70], h: 130 }; } },
    washbottle: { n: 'Wash bottle', cat: 'Glassware', order: 30, words: 'distilled water',
      make: () => ({ parts: [pipe([[0, 10, 0], [0, 158, 0], [-6, 168, 0], [-52, 148, 0]], 2.4, 'white'), lathe([[0, 0], [31, 0], [33, 4], [33, 98], [25, 112], [14, 118], [14, 122]], 'poly'), lathe([[0, 120], [16, 120], [16, 136], [0, 138]], 'red')], tag: [33, 70], h: 138 }) },

    // Heating
    bunsen: { n: 'Bunsen burner', cat: 'Heating', ctl: ['flame'], order: 20, words: 'gas flame',
      make: p => ({ parts: [rod([0, 21, 0], [-46, 21, 0], 4, 'metal'), lathe([[0, 0], [39, 0], [39, 5], [14, 11], [9, 15], [0, 15]], 'iron'), lathe([[0, 14], [6.5, 14], [6.5, 128], [0, 128]], 'metal'), lathe([[0, 28], [9.5, 28], [9.5, 48], [0, 48]], 'metalDark'), line(arc(0, 38, 3.4, 0, 360, 14)), disc(0, 38, 3.2, 1, p.flame === 'blue' ? 'black' : 'metalDark', { z: 9.4, only: 3 })].concat(flame(p.flame || 'blue', 128)),
        ports: { gas: [-46, 21, -1, 0] }, tag: [6.5, 84], tag2: { flame: [6, 168] }, h: 128, w: 78, hot: (p.flame || 'blue') !== 'off' }) },
    heatmat: { n: 'Heat mat', cat: 'Heating', order: 2, words: 'heatproof bench',
      make: () => ({ parts: [box(0, 0, 250, 6, 250, 'fibre')], surf: [[-125, 125, 6]], tag: [112, 3], h: 6, w: 250 }) },
    tripod: { n: 'Tripod', cat: 'Heating', order: 10,
      make: () => ({ parts: [rod([-44, 202, 25], [-66, 0, 38], 3.2, 'iron'), rod([44, 202, 25], [66, 0, 38], 3.2, 'iron'), rod([0, 202, -50], [0, 0, -76], 3.2, 'iron', { only: 3 }), { k: 'ring', x: 0, y: 203, r: 52, t: 3.4, m: 'iron', only: 3 }, box(0, 200, 110, 6, 6, 'iron', { only: 2 })], surf: [[-54, 54, 206]], tag: [56, 96], tagz: 32, h: 206, w: 132 }) },
    gauze: { n: 'Gauze mat', cat: 'Heating', order: 12, words: 'wire ceramic',
      make: () => { const h = []; for (let x = -58; x < 60; x += 6) h.push(line([[x, 0], [x + 2, 2.4]], { fine: 1 })); return { parts: [box(0, 0, 124, 2.4, 124, 'gauze'), box(0, 2.3, 72, 0.6, 72, 'white', { only: 3, round: 1 })].concat(h), surf: [[-62, 62, 3]], tag: [60, 1.4], h: 3, w: 124 }; } },
    pipeclay: { n: 'Pipe-clay triangle', cat: 'Heating', order: 12, words: 'crucible',
      make: () => { const P = [[-50, 29], [50, 29], [0, -58]], parts = []; for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3], at = t => [a[0] + (b[0] - a[0]) * t, 5, a[1] + (b[1] - a[1]) * t];
          parts.push(rod(at(-0.12), at(1.12), 1, 'metal', { only: 3 }), rod(at(0.1), at(0.9), 5, 'clay', { only: 3 })); }
        parts.push(line([[-64, 5], [64, 5]]), box(-28, 0, 38, 10, 10, 'clay', { only: 2 }), box(28, 0, 38, 10, 10, 'clay', { only: 2 }));
        return { parts, surf: [[-45, 45, 10]], mouths: [mouth(0, 10, 15, null)], tag: [40, 5], h: 10, w: 128 }; } },
    hotplate: { n: 'Hot plate', cat: 'Heating', order: 8, words: 'magnetic stirrer',
      make: () => ({ parts: [box(0, 0, 170, 62, 180, 'white'), box(0, 62, 150, 8, 150, 'metalDark'), disc(-45, 30, 13, 9, 'metalDark', { z: 91 }), line([[-45, 30], [-45, 42]]), disc(45, 30, 13, 9, 'metalDark', { z: 91 }), line([[45, 30], [54, 38]])], surf: [[-75, 75, 70]], tag: [85, 40], tagz: 90, w: 170, h: 70, hot: 1 }) },
    spirit: { n: 'Spirit burner', cat: 'Heating', ctl: ['lit'], order: 20, words: 'ethanol fuel wick',
      make: p => { const o = [[0, 0]].concat(smooth([[28, 0], [36, 10], [36, 26], [24, 44], [11, 54], [11, 60]])); return { parts: [lathe([[0, 2], [27, 2], [34, 10], [34, 25], [0, 25.1]], 'liquid', { shell: 1 }), lathe(o, 'glass', { open: 1 }), rod([0, 5, 0], [0, 72, 0], 2.5, 'string'), lathe([[0, 58], [13, 58], [13, 66], [4, 68], [0, 68]], 'metal')].concat(p.lit === false ? [] : flame('safety', 70, 0.62)), tag: [35, 20], h: 72, hot: p.lit !== false }; } },
    heat: { n: 'Heat arrow', cat: 'Heating', order: 50, sit: false, words: 'HEAT symbol', nolabel: 1,
      make: () => ({ parts: [poly([[-4, 0], [4, 0], [4, 38], [11, 38], [0, 56], [-11, 38], [-4, 38]], 8, 'red'), text(0, -16, 'HEAT', 14, { z: 4 })], tag: [5, 20], h: 56, box: [-24, -18, 24, 56] }) },

    // Holding
    stand: { n: 'Retort stand', cat: 'Holding', order: 1, v: ['60 cm', '75 cm'], d: 0, words: 'ring',
      make: (p, v) => { const H = v ? 750 : 600; return { parts: [box(0, 0, 112, 12, 190, 'iron', { z: -50 }), rod([0, 12, 0], [0, H, 0], 5, 'metal')], pole: [40, H - 10], surf: [[-50, -14, 12], [14, 50, 12]], tag: [5, H - 60], h: H, w: 112 }; } },
    clamp: { n: 'Clamp and bosshead', cat: 'Holding', ctl: ['reach'], order: 40, sit: false, slide: 1, words: 'retort boss',
      make: p => { const L = p.reach || 110, r = p.jr || 13; return { parts: [box(0, -11, 24, 22, 24, 'metalDark'), disc(0, 0, 4, 12, 'metal', { z: 15 }), rod([12, 0, 0], [L - r - 12, 0, 0], 4, 'metal'), poly([[L - r - 14, -5], [L - r - 5, -8], [L - r, -8], [L - r, 8], [L - r - 5, 8], [L - r - 14, 5]], 10, 'metalDark'),
          { k: 'jaw', x: L, y: 0, r, m: 'metalDark', only: 3 }, box(L, -3, 2 * r, 6, 2, 'metalDark', { only: 2 }), box(L + r + 2.5, -8, 5, 16, 4, 'metalDark', { only: 2 })], jaw: [L, 0], hooks: [[L, -8]], tag: [L * 0.5, 4], box: [-12, -11, L + r + 5, 11], h: 22 }; } },
    ring: { n: 'Ring clamp', cat: 'Holding', ctl: ['reach'], order: 11, sit: false, slide: 1, words: 'iron ring retort funnel support',
      make: p => { const L = p.reach || 110; return { parts: [box(0, -11, 24, 22, 24, 'metalDark'), disc(0, 0, 4, 12, 'metal', { z: 15 }), rod([12, 0, 0], [L - 38, 0, 0], 4, 'metal'), { k: 'ring', x: L, y: 0, r: 36, t: 3, m: 'iron', only: 3 }, box(L, -3, 78, 6, 6, 'iron', { only: 2 })],
          surf: [[L - 39, L + 39, 3]], mouths: [mouth(L, 3, 33, null)], tag: [L * 0.42, 4], box: [-12, -11, L + 39, 11], h: 22, reachTo: L }; } },
    rack: { n: 'Test tube rack', cat: 'Holding', order: 32,
      make: () => { const m = []; for (let i = 0; i < 6; i++) m.push(mouth(-85 + i * 34, 74, 12.2, 12)); return { parts: [box(0, 0, 222, 10, 66, 'wood'), box(0, 64, 222, 10, 66, 'wood', { holes: m.map(q => q.x), only: 3 }), line([[-111, 64], [111, 64]]), line([[-111, 74], [111, 74]]), box(-107, 10, 8, 64, 66, 'wood'), box(107, 10, 8, 64, 66, 'wood')], mouths: m, tag: [111, 36], h: 74, w: 222 }; } },
    bung: { n: 'Stopper', cat: 'Holding', v: ['solid', 'with one hole', 'with a delivery tube', 'with a straight tube'], d: 1, order: 36, plug: 1, words: 'bung rubber delivery tube cork',
      make: (p, v) => { const r = p.r || 15, a = r * 0.86, b = r * 1.16, parts = [lathe([[0, -12], [a, -12], [b, 12], [0, 12]], 'rubber')], g = { parts, tag: [b * 0.98, 8], h: 24, floorFromParent: 1, box: [-b, -12, b, 12] };
        if (v === 1) { g.mouths = [mouth(0, 12, 4.2, null)]; parts.push(line([[-3.4, -12], [-3.4, 12]]), line([[3.4, -12], [3.4, 12]])); }
        if (v === 2) { parts.unshift(pipe([[0, -22, 0], [0, 44, 0], [3, 52, 0], [11, 55, 0], [52, 55, 0]], 3, 'glass')); g.ports = { tube: [52, 55, 1, 0] }; g.tag2 = { tube: [26, 58] }; g.box = [-b, -22, 52, 58]; }
        if (v === 3) { parts.unshift(rod([0, -22, 0], [0, 46, 0], 3, 'glass')); g.ports = { tube: [0, 46, 0, 1] }; g.box = [-b, -22, b, 46]; }
        return g; } },
    delivery: { n: 'Delivery tube end', cat: 'Holding', order: 35, sit: false, tilt: 1, words: 'glass tube bent gas collection',
      make: () => ({ parts: [pipe([[-26, 80, 0], [-26, 12, 0], [-23, 3, 0], [-14, 0, 0], [0, 0, 0], [8, 3, 0], [11, 10, 0], [11, 22, 0]], 3, 'glass')], ports: { tube: [-26, 80, 0, 1] }, tag: [-23, 50], box: [-29, -3, 14, 80], h: 80 }) },
    tongs: { n: 'Crucible tongs', cat: 'Holding', order: 45, tilt: 1,
      make: () => ({ parts: [pipe([[-110, 14, 0], [-96, 5, 0], [-60, 5, 0], [0, 10, 0], [80, 22, 0], [100, 26, 0]], 2.6, 'metal'), pipe([[-110, 11, 0], [-96, 19, 0], [-60, 19, 0], [0, 13, 0], [80, 3, 0], [100, 3, 0]], 2.6, 'metal'), pipe(arc(108, 27, 8, 0, 360, 14).map(q => [q[0], q[1], 0]), 2.4, 'metal'), pipe(arc(108, 5, 8, 0, 360, 14).map(q => [q[0], q[1], 0]), 2.4, 'metal'), disc(2, 11.5, 4, 8, 'metalDark')], tag: [50, 17], box: [-112, 0, 118, 36], h: 36 }) },
    peg: { n: 'Test tube holder', cat: 'Holding', order: 45, sit: false, tilt: 1, words: 'peg wooden', piv: [0, 0],
      make: () => ({ parts: [poly([[-11, 4], [11, 4], [15, 8], [150, 8], [150, 1], [15, 1], [11, 2]], 14, 'wood'), poly([[-11, -4], [11, -4], [15, -8], [126, -14], [126, -7], [15, -1], [11, -2]], 14, 'wood'), disc(34, 0, 5, 17, 'metal')], tag: [90, 8], box: [-12, -14, 150, 9], h: 24 }) },

    // Measuring
    thermometer: { n: 'Thermometer', cat: 'Measuring', order: 38, sit: false, rodlike: 1, tilt: 1, words: 'temperature',
      make: () => { const mk = []; for (let i = 0; i <= 22; i++) mk.push({ y: 50 + i * 9, r: 3.2, big: i % 2 === 0, s: '' }); return { parts: [lathe([[0, 0], [2.2, 1], [2.8, 4], [2.8, 13], [2.2, 15], [0, 15]], 'red'), rod([0, 14, 0], [0, 120, 0], 0.9, 'red', { fine: 1 }), lathe([[2.8, 13], [3.2, 16], [3.2, 278], [0, 281]], 'glass', { open: 1 })], marks3: mk, marks2: 1, grip: [80, 270], tag: [3.2, 210], h: 281 }; } },
    probe: { n: 'Digital thermometer', cat: 'Measuring', ctl: ['read'], read0: '21.5 °C', order: 38, sit: false, rodlike: 1, tilt: 1, words: 'temperature probe',
      make: p => ({ parts: [rod([0, 0, 0], [0, 130, 0], 1.8, 'metal'), box(0, 130, 34, 62, 16, 'white'), box(0, 162, 26, 16, 1, 'screen', { z: 8.2 }), text(0, 170, p.read || '21.5 °C', 6.4, { z: 9 })], grip: [30, 120], tag: [17, 146], h: 192, box: [-17, 0, 17, 192] }) },
    balance: { n: 'Electronic balance', cat: 'Measuring', ctl: ['read'], read0: '0.00 g', order: 8, words: 'scales mass weigh',
      make: p => ({ parts: [poly([[-85, 0], [85, 0], [85, 26], [74, 40], [-74, 40], [-85, 26]], 200, 'white'), box(0, 40, 14, 6, 14, 'metalDark'), lathe([[0, 46], [58, 46], [60, 50], [0, 50]], 'metal'), box(0, 9, 74, 20, 1.5, 'screen', { z: 100.4 }), text(0, 19, p.read || '0.00 g', 13, { z: 101.6 })], surf: [[-58, 58, 50]], tag: [84, 22], tagz: 90, w: 170, h: 50 }) },
    newton: { n: 'Newton meter', cat: 'Measuring', order: 38, sit: false, tilt: 1, words: 'spring balance force meter',
      make: () => { const l = []; for (let i = 0; i <= 10; i++) l.push(line([[-10, 45 + i * 9], [i % 5 ? -4 : 0, 45 + i * 9]]), box(i % 5 ? -7 : -5, 44.8 + i * 9, i % 5 ? 6 : 10, 0.8, 0.4, 'black', { z: 9.3, only: 3 })); return { parts: [pipe(arc(0, 170, 7, 0, 360, 14).map(q => [q[0], q[1], 0]), 1.6, 'metal'), box(0, 28, 26, 134, 17, 'plasticYellow'), box(0, 38, 21, 104, 0.8, 'white', { z: 8.8, only: 3 }), rod([0, 6, 0], [0, 28, 0], 1.6, 'metal'), pipe(arc(0, 2, 5, 90, -170, 10).map(q => [q[0], q[1], 0]), 1.5, 'metal'), rod([4, 100, 10], [11, 100, 10], 0.9, 'red'), text(4, 146, 'N', 11, { z: 9.6 })].concat(l), hang: [0, 177], hooks: [[0, -3]], ports: { top: [0, 177, 0, 1], hook: [0, -3, 0, -1] }, grip: [30, 160], tag: [13, 120], box: [-13, -4, 13, 178], h: 178 }; } },
    ruler: { n: 'Ruler', cat: 'Measuring', v: ['30 cm', '1 m'], d: 0, order: 39, tilt: 1, words: 'metre',
      make: (p, v) => { const L = v ? 1000 : 300, s = v ? 50 : 10, l = []; for (let i = 0; i * s <= L; i++) { const x = -L / 2 + i * s, b = i % 2 === 0; l.push(line([[x, 26], [x, b ? 17 : 21]], { fine: 1 }), box(x, b ? 17 : 21, 0.9, b ? 9 : 5, 0.4, 'black', { z: 2.4, only: 3 })); if (i % (v ? 2 : 5) === 0) l.push(text(x + (i === 0 ? 7 : i * s === L ? -10 : 0), 10, String(i * s / 10), v ? 11 : 8, { z: 2.4 })); } return { parts: [box(0, 0, L + 6, 26, 4, 'woodLight')].concat(l), tag: [L * 0.3, 26], w: L, h: 26 }; } },
    stopwatch: { n: 'Stopwatch', cat: 'Measuring', ctl: ['read'], read0: '0:00.00', order: 39, words: 'timer time',
      make: p => ({ parts: [box(0, 62, 9, 9, 8, 'metalDark'), disc(0, 32, 32, 15, 'plasticYellow'), disc(0, 32, 26, 2, 'white', { z: 7.6 }), text(0, 32, p.read || '0:00.00', 9.5, { z: 9 })], tag: [27, 48], h: 71, w: 64 }) },
    microscope: { n: 'Microscope', cat: 'Measuring', order: 30, words: 'light cells',
      make: () => ({ parts: [poly([[-62, 0], [62, 0], [62, 16], [40, 24], [-50, 24], [-62, 14]], 110, 'white'), poly([[28, 22], [52, 22], [58, 90], [54, 150], [30, 196], [4, 196], [4, 178], [22, 176], [34, 146], [36, 90]], 34, 'white'), box(-12, 88, 88, 7, 84, 'metalDark'), lathe([[0, 30], [14, 30], [14, 40], [10, 44], [0, 44]], 'metalDark', { x: -20 }), lathe([[0, 72], [12, 72], [12, 87], [0, 87]], 'metalDark', { x: -20 }), poly([[-6, 168], [14, 176], [44, 236], [28, 244], [-6, 190]], 30, 'white'), poly([[31, 238], [43, 232], [54, 256], [42, 262]], 24, 'metalDark'), box(-14, 148, 34, 32, 34, 'metalDark'), rod([-20, 100, 0], [-20, 148, 0], 7, 'metal'), rod([-6, 122, 0], [4, 150, 0], 6, 'metal'), disc(46, 62, 13, 60, 'metalDark'), disc(46, 62, 7, 74, 'metalDark')], surf: [[-55, 20, 95]], tag: [57, 100], w: 124, h: 260 }) },

    // Tools
    stirrer: { n: 'Stirring rod', cat: 'Tools', order: 37, sit: false, rodlike: 1, lean: 1, tilt: 1, words: 'glass',
      make: () => ({ parts: [rod([0, 0, 0], [0, 200, 0], 3, 'glass')], grip: [40, 190], tag: [3, 165], h: 200 }) },
    spatula: { n: 'Spatula', cat: 'Tools', order: 45, tilt: 1, words: 'scoop',
      make: () => ({ parts: [poly([[-80, 2], [-74, 0], [-52, 0], [-44, 2.6], [50, 2.6], [58, 0.6], [80, 0.6], [80, 2.4], [58, 3], [50, 5], [-44, 5], [-54, 4.4], [-76, 5.6]], 9, 'metal')], tag: [10, 4], h: 6, box: [-80, 0, 80, 6] }) },
    powder: { n: 'Powder', cat: 'Tools', ctl: ['pile'], order: 34, words: 'solid pile salt chemical sample',
      make: () => ({ parts: [lathe([[0, 0], [24, 0], [19, 4], [10, 11], [3, 15], [0, 15.6]], 'solid', { stipple: 1 })], tag: [15, 6], h: 15 }) },
    lump: { n: 'Solid sample', cat: 'Tools', ctl: ['pile'], order: 34, words: 'rock ice metal chip cube',
      make: () => ({ parts: [poly([[-14, 0], [13, 0], [17, 9], [10, 21], [-6, 23], [-17, 12]], 24, 'solid')], tag: [14, 14], h: 23, w: 34 }) },
    weighboat: { n: 'Weighing boat', cat: 'Tools', ctl: ['sol'], order: 32, words: 'balance plastic tray',
      make: () => { const o = [[0, 0], [24, 0], [35, 14], [38, 15]]; return { parts: [lathe(o, 'white', { open: 1 })], outer: o, inner: [[0, 0.8], [23, 0.8], [34, 14]], cap: 30, mouths: [mouth(0, 15, 34, 0.8)], tag: [32, 10], h: 15 }; } },
    note: { n: 'Text note', cat: 'Tools', ctl: ['note'], order: 60, sit: false, nolabel: 1, words: 'write arrow',
      make: p => ({ parts: [text(0, 0, p.note || 'Your text', 14, { note: 1 })], tag: [0, 0], h: 14, box: [-30, -8, 30, 10] }) },

    // Electrical
    powerpack: { n: 'Power pack', cat: 'Electrical', ctl: ['read'], read0: '6 V', order: 8, words: 'supply dc',
      make: p => ({ parts: [box(0, 0, 190, 112, 150, 'plasticBlue'), box(0, 6, 176, 100, 1.5, 'white', { z: 75.4, only: 3 }), disc(-50, 68, 22, 12, 'metalDark', { z: 80 }), line([[-50, 68], [-38, 84]]), rod([-50, 68, 87], [-38, 84, 87], 1.6, 'white', { only: 3 }), text(-50, 22, p.read || '6 V', 15, { z: 77 }), disc(28, 40, 6.5, 12, 'red', { z: 80 }), disc(68, 40, 6.5, 12, 'black', { z: 80 }), text(28, 58, '+', 14, { z: 77 }), text(68, 58, '−', 14, { z: 77 }), text(48, 82, 'DC', 13, { z: 77 })], surf: [[-95, 95, 112]], ports: { '+': [28, 40, 0, -1, 90], '-': [68, 40, 0, -1, 90] }, tag: [95, 92], tagz: 75, w: 190, h: 112 }) },
    voltmeter: { n: 'Voltmeter', cat: 'Electrical', order: 8, make: meter('V') },
    ammeter: { n: 'Ammeter', cat: 'Electrical', order: 8, make: meter('A') },
    electrode: { n: 'electrode', cat: 'Electrical', title: 'Electrode', v: METALS.map(cap1), d: 1, order: 36, sit: false, rodlike: 1, tilt: 1, words: 'metal strip galvanic electrolysis graphite',
      make: (p, v) => ({ parts: [v === 0 ? rod([0, 0, 0], [0, 110, 0], 4, 'carbon') : box(0, 0, 14, 110, 1.6, METALS[v])], ports: { top: [0, 108, 0, 1] }, grip: [70, 108], tag: [v === 0 ? 4 : 7, 84], h: 110 }) },
    saltbridge: { n: 'Salt bridge', cat: 'Electrical', order: 37, sit: false, ctl: ['span'], words: 'galvanic cell filter paper',
      make: p => { const s = (p.span || 110) / 2; return { parts: [pipe([[-s, 0, 0], [-s, 82, 0]].concat(arc(-s + 14, 82, 14, 180, 90, 6).map(q => [q[0], q[1], 0]), arc(s - 14, 82, 14, 90, 0, 6).map(q => [q[0], q[1], 0]), [[s, 0, 0]]), 5, 'gel')], tag: [s * 0.3, 100], h: 101, box: [-s - 5, 0, s + 5, 101] }; } },
    globe: { n: 'Light globe', cat: 'Electrical', ctl: ['lit'], order: 30, words: 'bulb lamp',
      make: p => ({ parts: [box(0, 0, 74, 12, 40, 'plasticGrey'), disc(-30, 8, 3.6, 46, 'metal'), disc(30, 8, 3.6, 46, 'metal'), lathe([[0, 12], [10, 12], [10, 28], [0, 28]], 'brass'), lathe(smooth([[7, 28], [9, 33], [17, 44], [17, 56], [9, 66], [0, 69]]), p.lit ? 'glow' : 'glass', { open: 1 }), pipe([[-4, 28, 0], [-6, 48, 0], [-2, 53, 0], [2, 48, 0], [6, 53, 0], [4, 28, 0]], 0.7, 'metalDark')], ports: { left: [-34, 8, -1, 0], right: [34, 8, 1, 0] }, tag: [17, 52], w: 74, h: 69 }) },
    switch: { n: 'Switch', cat: 'Electrical', ctl: ['closed'], order: 30, words: 'open closed',
      make: p => ({ parts: [box(0, 0, 92, 10, 36, 'plasticGrey'), box(-28, 10, 10, 10, 14, 'brass'), box(28, 10, 10, 10, 14, 'brass'), p.closed === false ? rod([-28, 18, 0], [24, 50, 0], 2.4, 'brass') : rod([-28, 18, 0], [40, 18, 0], 2.4, 'brass')], ports: { left: [-46, 5, -1, 0], right: [46, 5, 1, 0] }, tag: [40, 9], w: 92, h: 20 }) },
    cell: { n: 'Battery', cat: 'Electrical', order: 30, words: 'cell 1.5 V',
      make: () => ({ parts: [rod([-42, 17, 0], [38, 17, 0], 16, 'metalDark'), rod([20, 17, 0], [38, 17, 0], 16.3, 'copper'), rod([38, 17, 0], [42, 17, 0], 5, 'metal'), text(28, 17, '+', 13, { z: 16.6 }), text(-32, 17, '−', 13, { z: 16.3, light: 1 })], ports: { '-': [-42, 17, -1, 0], '+': [42, 17, 1, 0] }, tag: [0, 33], w: 84, h: 33 }) },

    // Physics
    ramp: { n: 'Ramp', cat: 'Physics', v: ['60 cm', '1 m'], d: 0, ctl: ['angle'], order: 6, words: 'inclined plane',
      make: (p, v) => { const L = v ? 1000 : 600, a = (p.angle === undefined ? 20 : p.angle) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), x0 = -L * c / 2, T = 12, top = L * s;
        const parts = [poly([[x0, 0], [x0 + L * c, top], [x0 + L * c - T * s, top + T * c], [x0 - T * s, T * c]], 110, 'wood')];
        const bx = x0 + L * c - 34, by = (L * c - 34) * Math.tan(a) - 2; if (by > 14) parts.push(box(bx, 0, 44, by - 10 * Math.tan(a), 90, 'woodLight'));
        const sl = [x0 - T * s, T * c, x0 + L * c - T * s, top + T * c];
        return { parts, slope: sl, ports: { top: [sl[2], sl[3], 1, 0] }, tag: [x0 + L * c * 0.68, L * s * 0.68 + T * 0.6], tag2: { angle: [x0 + 46, 6] }, angleArc: a > 0.02 ? [x0, 0, p.angle === undefined ? 20 : p.angle] : null, h: top + T, box: [x0 - 4, 0, x0 + L * c, top + T] }; } },
    track: { n: 'Raised track and pulley', cat: 'Physics', order: 6, words: 'dynamics bench newton second law hanging mass',
      make: () => ({ parts: [box(0, 288, 640, 12, 110, 'wood'), box(-280, 0, 20, 288, 100, 'woodLight'), box(270, 0, 20, 288, 100, 'woodLight'), poly([[316, 292], [350, 302], [350, 312], [316, 300]], 8, 'metalDark'), disc(350, 312, 22, 7, 'plasticGrey'), disc(350, 312, 4, 14, 'metal')], surf: [[-320, 318, 300]], ports: { 'pulley top': [350, 334, -1, 0], 'pulley side': [372, 312, 0, -1] }, wrap: 1, tag: [150, 294], tag2: { pulley: [366, 326] }, box: [-320, 0, 372, 334], h: 300 }) },
    trolley: { n: 'Dynamics trolley', cat: 'Physics', order: 30, words: 'cart car',
      make: () => ({ parts: [disc(-38, 11, 11, 64, 'black'), disc(38, 11, 11, 64, 'black'), box(0, 13, 130, 26, 56, 'plasticBlue'), disc(-38, 11, 4, 68, 'metal'), disc(38, 11, 4, 68, 'metal')], surf: [[-62, 62, 39]], ports: { left: [-65, 34, -1, 0], right: [65, 34, 1, 0] }, tag: [50, 34], w: 130, h: 39 }) },
    block: { n: 'Wooden block', cat: 'Physics', order: 30, words: 'friction',
      make: () => ({ parts: [box(0, 0, 100, 45, 60, 'wood'), pipe(arc(56, 24, 5, 0, 360, 10).map(q => [q[0], q[1], 0]), 1.2, 'metal')], surf: [[-48, 48, 45]], ports: { hook: [61, 24, 1, 0], left: [-50, 24, -1, 0] }, tag: [40, 40], w: 100, h: 45 }) },
    mass: { n: 'mass', title: 'Mass', cat: 'Physics', v: ['50 g', '100 g', '200 g', '500 g', '1 kg'], d: 2, order: 33, words: 'weight brass',
      make: (p, v) => { const [r, h] = [[9, 24], [11.5, 30], [14.5, 38], [20, 50], [25, 64]][v]; return { parts: [lathe([[0, 0], [r, 0], [r, h * 0.7], [r * 0.3, h * 0.74], [r * 0.3, h * 0.84], [r * 0.48, h * 0.88], [r * 0.48, h], [0, h]], 'brass')], surf: [[-r / 2, r / 2, h]], tag: [r, h * 0.4], h, w: r * 2 }; } },
    carrier: { n: 'Mass carrier', cat: 'Physics', ctl: ['masses'], order: 33, words: 'slotted masses hanger',
      make: p => ({ parts: carrierParts(p.masses === undefined ? 3 : p.masses), hang: [0, 97], ports: { hook: [0, 97, 0, 1] }, tag: [17, 12], h: 98, box: [-17, 0, 17, 98] }) },
    pulley: { n: 'Pulley', cat: 'Physics', order: 39, sit: false, words: 'single wheel',
      make: () => ({ parts: [disc(0, 0, 25, 10, 'plasticGrey'), box(0, -5, 9, 46, 16, 'metal'), disc(0, 0, 4, 20, 'metalDark'), pipe(arc(0, 47, 6, -90, 200, 10).map(q => [q[0], q[1], 0]), 1.6, 'metal')], hang: [0, 52], hooks: [[0, -5]], ports: { left: [-25, 0, 0, -1], right: [25, 0, 0, -1], hook: [0, 52, 0, 1] }, wrap: 1, tag: [22, 12], box: [-25, -25, 25, 54], h: 54 }) },
    spring: { n: 'Spring', cat: 'Physics', ctl: ['stretch'], order: 38, sit: false, words: 'hooke',
      make: p => { const L = 30 + (p.stretch === undefined ? 40 : p.stretch) * 1.5, N = 10, z = [[0, L + 24], [0, L + 12]], h3 = [[0, L + 24, 0], [0, L + 12, 0]];
        for (let i = 0; i < N; i++) z.push([-9, 12 + L - L * (i + 0.25) / N], [9, 12 + L - L * (i + 0.75) / N]); z.push([0, 12], [0, 0]);
        for (let i = 0; i <= N * 14; i++) { const a = i / 14 * 2 * Math.PI; h3.push([-9 * Math.sin(a), 12 + L - L * i / (N * 14), 9 * Math.cos(a)]); } h3.push([0, 12, 0], [0, 0, 0]);
        return { parts: [line(z), pipe(h3, 1.1, 'metal', { only: 3 })], hang: [0, L + 24], hooks: [[0, 0]], ports: { top: [0, L + 24, 0, 1], bottom: [0, 0, 0, -1] }, tag: [9, L * 0.6 + 8], box: [-10, 0, 10, L + 24], h: L + 24 }; } },
    bob: { n: 'Pendulum bob', cat: 'Physics', order: 33, words: 'ball sphere',
      make: () => { const o = arc(0, 12, 12, -90, 90, 20); o[0][0] = 0; o[20][0] = 0; return { parts: [lathe(o, 'brass')], hang: [0, 24], ports: { top: [0, 24, 0, 1] }, tag: [10, 18], h: 24 }; } },
    magnet: { n: 'Bar magnet', cat: 'Physics', order: 33, tilt: 1, words: 'north south pole',
      make: () => ({ parts: [box(-20, 0, 40, 16, 12, 'red'), box(20, 0, 40, 16, 12, 'plasticBlue'), text(-20, 8, 'N', 11, { z: 6.3, light: 1 }), text(20, 8, 'S', 11, { z: 6.3, light: 1 })], tag: [34, 16], w: 80, h: 16 }) },
    lightgate: { n: 'Light gate', cat: 'Physics', order: 34, words: 'timing data logger photogate',
      make: () => ({ parts: [box(0, 0, 60, 8, 130, 'metalDark'), box(0, 8, 14, 104, 12, 'plasticGrey', { z: -55 }), box(0, 8, 14, 104, 12, 'plasticGrey', { z: 55, only: 3 }), box(0, 112, 20, 14, 122, 'plasticGrey'), rod([0, 60, -50], [0, 60, 50], 0.8, 'red', { only: 3 }), disc(0, 60, 2.6, 2, 'red', { only: 2 })], tag: [10, 118], w: 60, h: 126 }) }
  };
  // Things that join two points.
  const LINKS = {
    tube: { n: 'Rubber tubing', cat: 'Holding', r: 5 },
    wire: { n: 'Wire', cat: 'Electrical', r: 1.5 },
    string: { n: 'String', cat: 'Physics', r: 0.9 }
  };
  const CATS = ['Glassware', 'Heating', 'Holding', 'Measuring', 'Tools', 'Electrical', 'Physics'];

  // Built items are cached: the same settings always give the same shape.
  const cache = {};
  function geom(it) {
    const key = it.t + '|' + it.v + '|' + JSON.stringify(it.p || {});
    if (cache[key]) return cache[key];
    const def = KIT[it.t], g = def.make(it.p || {}, it.v || 0);
    let r = 0, rb = 0;
    if (g.outer) { r = Math.max(...g.outer.map(q => q[0])); rb = (g.outer.find(q => q[1] > g.outer[0][1] + 0.1) || g.outer[1])[0]; if (g.outer[0][0] > 0) rb = g.outer[0][0]; }
    g.rmax = r || (g.w ? g.w / 2 : 0); g.rbase = rb;
    if (!g.box) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const add = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
      g.parts.forEach(q => { if (q.flame || q.only === 3) return;
        if (q.k === 'lathe') q.p.forEach(a => { add((q.x || 0) + a[0], a[1]); add((q.x || 0) - a[0], a[1]); });
        else if (q.k === 'box') { add(q.x - q.w / 2, q.y); add(q.x + q.w / 2, q.y + q.h); }
        else if (q.k === 'rod') { [q.a, q.b].forEach(a => { const dx = q.b[0] - q.a[0], dy = q.b[1] - q.a[1], n = Math.hypot(dx, dy) || 1; add(a[0] - q.r * Math.abs(dy) / n, a[1] - q.r * Math.abs(dx) / n); add(a[0] + q.r * Math.abs(dy) / n, a[1] + q.r * Math.abs(dx) / n); }); }
        else if (q.k === 'disc') { add(q.x - q.r, q.y - q.r); add(q.x + q.r, q.y + q.r); }
        else if (q.p) q.p.forEach(a => add(a[0], a[1])); });
      g.box = [x0, y0, x1, y1];
    }
    if (!g.rmax) g.rmax = Math.max(g.box[2], -g.box[0]);
    ['surf', 'mouths', 'hooks'].forEach(k => { g[k] = g[k] || []; }); g.ports = g.ports || {};
    return (cache[key] = g);
  }
  function defaultName(it) {
    if (LINKS[it.t]) return LINKS[it.t].n;
    const d = KIT[it.t];
    if (it.t === 'bung') return ['Rubber stopper', 'Rubber stopper', 'Stopper and delivery tube', 'Stopper and glass tube'][it.v];
    if (it.t === 'pipette') return it.v ? 'Dropper' : '25 mL pipette';
    if (it.t === 'carrier') { const m = 50 * (((it.p || {}).masses === undefined ? 3 : it.p.masses) + 1); return 'Masses on carrier (' + m + ' g)'; }
    if (!d.v || it.t === 'stand' || it.t === 'ramp') return d.n;
    return cap1(d.v[it.v] + ' ' + (it.t === 'mass' || it.t === 'electrode' ? d.n : d.n.toLowerCase()));
  }

  const api = { KIT, LINKS, CATS, METALS, FLAMES, geom, defaultName, volumeTo, heightFor, radiusAt, arc };
  if (typeof module !== 'undefined') module.exports = api; else root.LabKit = api;
})(typeof window !== 'undefined' ? window : globalThis);
