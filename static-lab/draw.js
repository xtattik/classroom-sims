// Static Electricity Lab pictures. Positive charges are always red with +, electrons are always blue with −.
(function (root) {
  'use strict';
  const S = root.Stage, K = root.Kit, M = root.StaticModel, { ease, clamp, grad, put, path, oval, tube, RED, BLUE, GOLD } = K;
  const NEG = ['#cfe3ff', '#6fa4ee', '#2c5aa8'], POS = ['#ffd9d2', '#f08a80', '#a8433a'], PINK = undefined, GREY = ['#eef2f6', '#a9b6c2', '#66737f'];

  function plus(x, y, r) { S.dot(x, y, r, RED); S.text('+', x, y + 1, r * 1.8, '#fff', 'center', 800); }
  function minus(x, y, r) { S.dot(x, y, r, BLUE); S.text('−', x, y + 1, r * 1.8, '#fff', 'center', 800); }
  // Ten protons that never move, each with room for an electron beside it, and spare room around the edge.
  const SPOT = Array.from({ length: 10 }, (_, i) => [((i % 5) - 2) * 46, i < 5 ? -26 : 30]), SPARE = [[-69, -72], [69, -72], [-23, -78], [23, -78], [-69, 78], [69, 78]];
  const seat = i => (i < 10 ? [SPOT[i][0] + 17, SPOT[i][1] + 15] : SPARE[i - 10]);
  function charges(x, y, electrons) { SPOT.forEach(([a, b]) => plus(x + a - 5, y + b - 4, 12)); for (let i = 0; i < electrons; i++) { const [a, b] = seat(i); minus(x + a, y + b, 10); } }

  // The things students rub, drawn large enough to hold the charges.
  function thing(name, x, y) {
    if (name === 'Balloon') K.balloon(x, y, 150);
    if (name === 'Hair') { for (let i = -9; i <= 9; i++) tube([[x + i * 15, y - 118 + Math.abs(i) * 3], [x + i * 17, y], [x + i * 15 + Math.sin(i) * 9, y + 128 - Math.abs(i) * 4]], i % 2 ? '#8a5a32' : '#74481f', 17); }
    if (name === 'Plastic pipe') { S.box(x - 165, y - 105, 330, 210, 40, grad(0, y - 105, 0, y + 105, '#f4f7fa', '#c3ced8', '#8e9ba7')); oval(x + 150, y, 20, 88, '#5d6974'); }
    if (name === 'Woolly jumper') { path([[x - 95, y - 120], [x - 40, y - 108], [x + 40, y - 108], [x + 95, y - 120], [x + 175, y + 40], [x + 132, y + 66], [x + 112, y + 24], [x + 112, y + 125], [x - 112, y + 125], [x - 112, y + 24], [x - 132, y + 66], [x - 175, y + 40]], '#7c9b57'); for (let i = 0; i < 6; i++) S.line([[x - 108, y - 70 + i * 36], [x + 108, y - 70 + i * 36]], 'rgba(255,255,255,.16)', 6, [9, 7]); }
    if (name === 'Glass rod') { S.box(x - 170, y - 105, 340, 210, 100, 'rgba(170,225,235,.42)'); S.box(x - 140, y - 88, 280, 22, 11, 'rgba(255,255,255,.45)'); }
    if (name === 'Silk scarf') { path([[x - 150, y - 95], [x - 50, y - 118], [x + 60, y - 92], [x + 155, y - 112], [x + 138, y + 10], [x + 160, y + 105], [x + 50, y + 122], [x - 60, y + 98], [x - 158, y + 118], [x - 138, y]], '#a873c4'); [-70, 0, 70].forEach(d => tube([[x + d, y - 98], [x + d + 14, y], [x + d - 6, y + 104]], 'rgba(255,255,255,.16)', 8)); }
  }

  // A ball on a thread, coloured by its charge. A mystery ball hides it.
  function ball(px, py, len, a, q, o) {
    o = o || {}; const r = o.r || 46, x = px + Math.sin(a) * len, y = py + Math.cos(a) * len; S.line([[px, py], [x, y - r * 0.8]], '#d9c39a', 2);
    if (o.name) { S.dot(x, y, r, grad(x - r, y - r, x + r, y + r, '#e4c08b', '#a77d45')); S.text(o.name, x, y, 30, '#3a2610', 'center', 800); }
    else { K.balloon(x, y, r * 1.1, q === 'neg' ? NEG : q === 'pos' ? POS : GREY); if (S.on('charges')) face(x, y, r, q); }
    return [x, y];
  }
  // A few signs to show the overall charge: extra −, extra +, or one of each.
  function face(x, y, r, q) { [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]].forEach(([a, b], i) => (q === 'neg' || (q === 'none' && i % 2) ? minus : plus)(x + a * r, y + b * r, r * 0.2)); }

  // Fourteen atoms in a wall. shift moves the electron cloud: negative is away from the balloon (to the right).
  function wall(x, shift) {
    S.box(x, 70, 250, 560, 4, grad(x, 0, x + 250, 0, '#d8c8a8', '#b7a580')); S.box(x, 70, 8, 560, 0, '#efe4cb');
    for (let j = 0; j < 7; j++) for (let i = 0; i < 2; i++) { const ax = x + 72 + i * 108, ay = 142 + j * 74, d = -shift * 21; oval(ax + d * 0.5, ay, 41 + Math.abs(d) * 0.3, 31, 'rgba(63,127,224,.25)'); if (S.on('charges')) { plus(ax - d * 0.28, ay, 13); minus(ax + d + 2, ay - 18, 9); minus(ax + d - 2, ay + 18, 9); } }
  }

  // A person seen from the side. reach stretches the arm out, step swings the legs, hair stands the hair up.
  function person(x, y, o) {
    o = o || {}; const s = o.step || 0, r = o.reach || 0, skin = '#d99f74';
    [[s, '#2b3f63'], [-s, '#354d78']].forEach(([k, col]) => { const kx = x + k * 26 + 6, fx = x + k * 52; tube([[x, y - 170], [kx, y - 88], [fx, y - 8]], col, 27); S.box(fx - 13, y - 17, 48, 17, 8, '#e8edf2'); });
    tube([[x, y - 292], [x, y - 172]], '#e0792f', 56); oval(x + 6, y - 362, 38, 44, skin); path([[x - 34, y - 372], [x - 26, y - 404], [x + 6, y - 416], [x + 38, y - 396], [x + 30, y - 388], [x - 12, y - 384], [x - 20, y - 346]], '#4a2f1b'); S.dot(x + 26, y - 364, 4, '#26201c');
    if (o.hair) for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.35; tube([[x + 4 + Math.cos(a) * 38, y - 366 + Math.sin(a) * 42], [x + 4 + Math.cos(a) * (38 + 30 * o.hair), y - 366 + Math.sin(a) * (42 + 30 * o.hair)]], '#4a2f1b', 4); }
    const hx = x + 40 + r * 92, hy = y - 190 - r * 56; tube([[x + 4, y - 278], [x + 34 + r * 20, y - 222 - r * 20], [hx, hy]], '#c96822', 22); S.dot(hx + 6, hy, 13, skin); tube([[hx + 10, hy], [hx + 30, hy - 1]], skin, 8); return [hx + 34, hy - 1];
  }
  // A jagged spark. It fades once and does not flash.
  function spark(x0, y0, x1, y1, a, seed) { const n = 9, p = []; for (let i = 0; i <= n; i++) { const k = i / n, w = i && i < n ? (K.rnd(i + (seed || 0)) - 0.5) * Math.min(60, Math.hypot(x1 - x0, y1 - y0) * 0.35) : 0; p.push([x0 + (x1 - x0) * k + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? w : 0), y0 + (y1 - y0) * k + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 0 : w)]); } S.ctx.save(); S.ctx.globalAlpha = clamp(a); tube(p, 'rgba(150,190,255,.45)', 13); tube(p, '#f4f8ff', 4); S.ctx.restore(); }

  function truck(x, y, o) {
    const w = o.wire, p = o.pump; S.box(x, y - 150, 400, 112, 54, grad(0, y - 150, 0, y - 38, '#f3f6f9', '#aebac5')); S.box(x + 40, y - 108, 300, 28, 4, '#d2503f'); S.text('FUEL', x + 190, y - 93, 20, '#fff', 'center', 800);
    S.box(x + 412, y - 140, 110, 112, [12, 34, 8, 8], '#2f6fb0'); S.box(x + 458, y - 126, 52, 44, [4, 18, 4, 4], '#cfe6f5'); S.box(x - 4, y - 42, 520, 14, 4, '#3b4650'); [60, 130, 300, 462].forEach(d => { S.dot(x + d, y - 18, 25, '#12181e'); S.dot(x + d, y - 18, 11, '#8d9aa6'); });
    tube([[x - 2, y - 66], [x - 60, y - 40], [x - 120, y + 6], [x - 150, y + 30]], '#1a2128', 15); if (p) for (let i = 0; i < 6; i++) { const k = ((S.clock * 0.5 + i / 6) % 1); S.dot(x - 6 - 140 * k, y - 62 + 88 * k * k, 5, GOLD); }
    S.box(x - 178, y + 26, 60, 18, 4, '#59636d'); S.text('tank under the ground', x - 150, y + 66, 17, '#dfe8f0');
    if (w) { tube([[x + 230, y - 34], [x + 226, y + 16], [x + 250, y + 40]], '#3fbf6d', 6); S.box(x + 246, y + 20, 8, 74, 2, '#c9a24a'); K.chip('earth wire', x + 330, y + 58, { size: 17, col: '#1f7a43' }); }
    const n = Math.round(o.charge * 9); if (S.on('charges')) for (let i = 0; i < n; i++) minus(x + 44 + i * 40, y - 132 + Math.sin(i * 2) * 5, 10);
    if (w && p && S.on('charges')) for (let i = 0; i < 3; i++) { const k = (S.clock * 0.6 + i / 3) % 1; minus(x + 229 + 20 * k * k, y - 30 + 100 * k, 7); }
  }
  root.StaticDraw = { NEG, POS, GREY, PINK, plus, minus, charges, seat, thing, ball, face, wall, person, spark, truck };
})(window);
