// Photosynthesis Lab pictures: inside a leaf, pondweed and a lamp, leaves tested for starch, a sealed jar, a greenhouse.
// Leaves and labels come from ../plant-transport/draw.js.
(function (root) {
  'use strict';
  const S = root.Stage, P = root.PlantDraw, TAU = Math.PI * 2, { rnd, mix, clamp, ease, chip } = P;
  let c = null;
  const begin = () => { P.begin(); c = S.ctx; };
  const OX = '#ff7b6b', SUG = '#ffa53a', SUN = '#ffe27a', AIR = '#c3ccd6';
  const along = (pts, q) => { q = clamp(q) * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(q)), f = ease(q - i); return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; };
  const co2 = (x, y, r) => { r = r || 6; S.dot(x - r * 1.5, y, r, OX); S.dot(x + r * 1.5, y, r, OX); S.dot(x, y, r * 1.05, '#3a434d'); c.strokeStyle = '#aab4bf'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r * 1.05, 0, TAU); c.stroke(); };
  const o2 = (x, y, r) => { r = r || 6; S.dot(x - r * 0.8, y, r, OX); S.dot(x + r * 0.8, y, r, OX); };
  const h2o = (x, y, r) => { r = r || 6; S.dot(x - r, y + r * 0.7, r * 0.6, '#fff'); S.dot(x + r, y + r * 0.7, r * 0.6, '#fff'); S.dot(x, y, r, '#4db8ff'); };
  const sugar = (x, y, r) => { r = r || 13; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = SUG; c.fill(); c.strokeStyle = '#fff2d6'; c.lineWidth = 2; c.stroke(); };
  const ICON = { co2, oxygen: o2, water: h2o, glucose: sugar };

  // ---- 1. Inside a leaf. s: { light, co2, water, green }, t: seconds since the start (null before a run) -----------------------
  const MADE = t => Math.max(0, Math.min(12, Math.floor((t - 2) / 0.45)));
  function inside(s, t) {
    const L = 30, R = 650, on = t !== null, ok = s.light && s.co2 && s.water && s.green, gc = s.green ? '#2f9a45' : '#eef0dc';
    S.box(L, 105, R - L, 430, 18, '#dcebc6'); S.box(L, 105, R - L, 9, 4, '#f6f3c8');
    for (let i = 0; i < 10; i++) S.box(L + 4 + i * 61.6, 116, 57, 38, 10, s.green ? '#cbe5ae' : '#edf2da');
    for (let i = 0; i < 14; i++) { const x = L + 6 + i * 44; S.box(x, 160, 38, 158, 16, s.green ? '#a5d483' : '#f0f3df'); for (let k = 0; k < 12; k++) { c.fillStyle = gc; c.beginPath(); c.ellipse(x + 10 + (k % 2) * 18, 176 + Math.floor(k / 2) * 25, 7, 9, 0, 0, TAU); c.fill(); } }
    for (let i = 0; i < 17; i++) { const x = L + 40 + (i % 9) * 66 + (i > 8 ? 32 : 0), y = i > 8 ? 440 : 368; if (x > 440 && y < 420) continue; if (Math.abs(x - 255) < 38 && y > 400) continue; if (x > R - 30) continue; c.fillStyle = s.green ? '#a9d688' : '#eff2dd'; c.beginPath(); c.ellipse(x, y, 29, 25, i, 0, TAU); c.fill(); for (let k = 0; k < 3; k++) { c.fillStyle = gc; c.beginPath(); c.ellipse(x - 12 + k * 12, y + (k % 2) * 11 - 5, 6, 8, 0, 0, TAU); c.fill(); } }
    for (let i = 0; i < 10; i++) { const x = L + 4 + i * 61.6; if (i !== 3) S.box(x, 492, 57, 36, 10, s.green ? '#cbe5ae' : '#edf2da'); } S.box(217, 488, 72, 50, 0, '#132234'); [-1, 1].forEach(k => { c.fillStyle = '#5fae52'; c.beginPath(); c.ellipse(253 + k * 27, 512, 13, 24, 0, 0, TAU); c.fill(); });
    S.box(478, 338, 180, 32, 8, s.water ? '#4db8ff' : '#7c8c9a'); S.box(478, 376, 180, 26, 8, '#e2a052');
    if (s.light) for (let i = 0; i < 9; i++) { const x = 70 + i * 66, g = c.createLinearGradient(x, 48, x + 26, 230); g.addColorStop(0, 'rgba(255,226,122,.95)'); g.addColorStop(1, 'rgba(255,226,122,0)'); S.line([[x, 48], [x + 26, 230]], g, 7); } else { S.box(L, 105, R - L, 430, 18, 'rgba(5,10,25,.55)'); }
    if (!on) return;
    const seat = i => [70 + (i * 131) % 380, 190 + (i * 53) % 110];
    for (let i = 0; i < 12; i++) {
      const gone = ok && t > 1.9 + i * 0.45, aim = seat(i), st = i * 0.42; if (gone) continue;
      if (s.co2) { const q = (t - st) / 1.7; if (q > 0) co2(...along([[150 + i * 17, 610], [253, 530], [270, 455], [aim[0], 335], aim], q), 5.5); }
      if (s.water) { const q = (t - st) / 1.7; if (q > 0) h2o(...along([[650, 354], [500, 354], [aim[0] + 60, 335], [aim[0] + 14, aim[1] + 16]], q), 6); }
    }
    if (ok) { for (let i = 0; i < MADE(t); i++) { const q = (t - 2 - i * 0.45) / 1.8, a = seat(i); if (q < 1.6) { c.globalAlpha = clamp((1.6 - q) * 2); o2(...along([a, [240, 400], [253, 530], [330 + i * 16, 608]], q), 6.5); c.globalAlpha = 1; } } for (let i = 0; i < Math.floor(MADE(t) / 6); i++) { const q = (t - 2 - (i * 6 + 5) * 0.45) / 2.2; sugar(...along([[300 + i * 60, 240], [420, 350], [500, 389], [560 + i * 50, 389]], q), 14); } }
  }

  // ---- 2. Pondweed ------------------------------------------------------------------------------------------------------------
  function weed(x, y, h) { S.line([[x, y], [x, y - h]], '#4c8f3e', 6); for (let i = 0; i < 15; i++) { const Y = y - 8 - i * h / 15.5; [-1, 1].forEach(k => { c.save(); c.translate(x, Y); c.rotate(k * -0.35 + Math.sin(S.clock * 0.8 + i) * 0.03); c.fillStyle = i % 2 ? '#3f9a44' : '#58b052'; c.beginPath(); c.ellipse(k * 23, 0, 23, 5.5, 0, 0, TAU); c.fill(); c.restore(); }); } }
  function pondweed(s, rate, green) {
    const L = s.light / 100, glow = c.createRadialGradient(110, 300, 8, 110, 300, 420); glow.addColorStop(0, green ? `rgba(90,255,110,${0.6 * L})` : `rgba(255,240,170,${0.7 * L})`); glow.addColorStop(1, 'rgba(255,240,170,0)'); if (L) { c.fillStyle = glow; c.fillRect(0, 48, 540, 560); }
    S.box(60, 560, 100, 14, 6, '#7f8d9b'); S.line([[90, 560], [70, 420], [92, 320]], '#7f8d9b', 9); c.fillStyle = '#c4ced8'; c.beginPath(); c.moveTo(66, 270); c.lineTo(118, 248); c.lineTo(118, 352); c.lineTo(66, 330); c.closePath(); c.fill(); S.dot(116, 300, 26, L ? mix('#7a7040', green ? '#7dff8c' : '#fff6c4', L) : '#48515b');
    S.box(214, 210, 232, 360, 14, 'rgba(110,190,230,.38)'); [[270, 300], [330, 330], [388, 285]].forEach(([x, h]) => weed(x, 562, h));
    if (rate) for (let i = 0; i < Math.min(48, Math.ceil(rate * 0.8)); i++) { const q = (S.clock * (0.3 + rnd(i) * 0.12) + rnd(i + 40)) % 1, k = i % 3, x = [270, 330, 388][k] + Math.sin(q * 14 + i) * 6 + (rnd(i + 8) - 0.5) * 34, y0 = 500 - rnd(i + 20) * 200; S.dot(x, y0 - q * (y0 - 216), 3 + rnd(i + 3) * 3.5, 'rgba(235,250,255,.9)'); }
    if (s.co2) { const n = { low: 6, normal: 18, extra: 40 }[s.co2]; for (let i = 0; i < n; i++) co2(228 + rnd(i + 300) * 204, 235 + rnd(i + 400) * 320 + Math.sin(S.clock + i) * 3, 3); }
    c.strokeStyle = '#d9ecf5'; c.lineWidth = 4; c.beginPath(); c.moveTo(208, 170); c.lineTo(212, 572); c.lineTo(448, 572); c.lineTo(452, 170); c.stroke();
    if (s.temp !== undefined) { const h = 170 * s.temp / 50; S.box(476, 300, 14, 210, 7, '#e7eef3'); S.dot(483, 514, 14, '#d8443c'); S.box(479.5, 508 - h, 7, h, 3, '#d8443c'); S.text(`${s.temp} °C`, 488, 282, 17, '#fff', 'center', 700); }
  }
  // o: { x, y, w, h, xs, label, ylabel, max, pts: [[x value, y]], cat, line, col }
  function graph(o) {
    const { x, y, w, h } = o, X = v => (o.cat ? x + w * (o.xs.indexOf(v) + 0.5) / o.xs.length : x + w * (v - o.xs[0]) / (o.xs[o.xs.length - 1] - o.xs[0])), Y = v => y + h - h * v / o.max;
    for (let i = 0; i <= o.step; i++) { const v = o.max * i / o.step; S.line([[x, Y(v)], [x + w, Y(v)]], 'rgba(255,255,255,.12)', 1.5); S.text(String(Math.round(v)), x - 10, Y(v), 15, '#cfe3ee', 'right', 600); }
    S.line([[x, y - 6], [x, y + h], [x + w + 6, y + h]], '#dfeaf3', 3); (o.ticks || o.xs).forEach(v => S.text(o.names ? o.names[v] : String(v), X(v), y + h + 20, 15, '#cfe3ee', 'center', 600)); S.text(o.label, x + w / 2, y + h + 48, 17, '#fff', 'center', 700); S.text(o.ylabel, x - 30, y - 24, 17, '#fff', 'left', 700);
    const p = o.pts.map(([a, b]) => [X(a), Y(b)]); if (o.cat) p.forEach(q => S.box(q[0] - 26, q[1], 52, y + h - q[1], 3, o.col)); else { if (o.line && p.length > 1) S.line(p, o.col, 4); if (!o.nodots) p.forEach(q => { S.dot(q[0], q[1], 8, '#fff'); S.dot(q[0], q[1], 6, o.col); }); }
  }

  // ---- 3. Predict and test ---------------------------------------------------------------------------------------------------------
  const blade = (x, y, w, h) => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + w * 0.2, y - h * 0.75, x + w * 0.7, y - h * 0.6, x + w, y); c.bezierCurveTo(x + w * 0.7, y + h * 0.6, x + w * 0.2, y + h * 0.75, x, y); c.closePath(); };
  // kind: 'foil' or 'patchy'. stage 0 to 1: 0 to 0.4 in the light, to 0.6 green removed, then iodine.
  function starch(kind, p, cover) {
    const x = 90, y = 330, w = 480, h = 300, bleach = ease((p - 0.4) / 0.2), ink = ease((p - 0.68) / 0.25), foil = kind === 'foil' && p < 0.42;
    const patch = () => { c.beginPath(); c.moveTo(x - 10, y - h); c.lineTo(x + w + 20, y - h); c.lineTo(x + w + 20, y + h); c.lineTo(x - 10, y + h); c.closePath(); c.moveTo(x + 50, y); c.bezierCurveTo(x + 150, y - 105, x + 215, y - 30, x + 270, y - 78); c.bezierCurveTo(x + 330, y - 70, x + 370, y - 22, x + 425, y); c.bezierCurveTo(x + 350, y + 55, x + 320, y + 30, x + 260, y + 72); c.bezierCurveTo(x + 190, y + 40, x + 130, y + 90, x + 50, y); c.closePath(); };
    S.line([[x - 60, y + 8], [x + 6, y]], '#79a95c', 12); c.save(); blade(x, y, w, h); c.clip(); c.fillStyle = mix('#3f9a44', '#efe6b8', bleach); c.fillRect(x, y - h, w, 2 * h);
    if (kind === 'patchy') { c.fillStyle = mix('#f7f5df', '#efe6b8', bleach); patch(); c.fill('evenodd'); }
    if (ink > 0) { c.globalAlpha = ink; c.fillStyle = '#1b2147'; c.fillRect(x, y - h, w, 2 * h); c.fillStyle = '#c98a3a'; if (kind === 'foil') c.fillRect(x + 190, y - h, 100, 2 * h); else { patch(); c.fill('evenodd'); } c.globalAlpha = 1; }
    S.line([[x, y], [x + w, y]], 'rgba(255,255,255,.55)', 4); for (let i = 1; i < 8; i++) [-1, 1].forEach(k => S.line([[x + i * 54, y], [x + i * 54 + 60, y + k * 95]], 'rgba(255,255,255,.28)', 2.5)); c.restore(); blade(x, y, w, h); c.strokeStyle = 'rgba(8,24,14,.7)'; c.lineWidth = 3; c.stroke();
    if (foil) { S.box(x + 190, y - 118, 100, 236, 6, '#c9d2da'); for (let i = 0; i < 9; i++) S.line([[x + 194 + rnd(i) * 80, y - 110 + i * 25], [x + 214 + rnd(i + 5) * 70, y - 100 + i * 25]], 'rgba(255,255,255,.75)', 2); }
    if (cover && p < 0.42) for (let i = 0; i < 6; i++) S.line([[130 + i * 78, 70], [150 + i * 78, 165]], `rgba(255,226,122,${p > 0 ? 0.8 : 0.35})`, 6);
    if (p >= 0.6 && p < 0.72) for (let i = 0; i < 9; i++) S.dot(170 + i * 42, 110 + ((p - 0.6) / 0.12 * 150 + rnd(i) * 40), 7, '#b5651d');
  }
  function willow(p) {
    const cx = 300, g = ease(p), base = 470, H = 60 + 270 * g; S.box(cx - 105, base, 210, 110, 10, '#b4643c'); S.box(cx - 116, base - 14, 232, 24, 6, '#c97a4e'); S.box(cx - 100, base - 16, 200, 8, 3, '#4a3222');
    c.lineCap = 'round'; S.line([[cx, base - 12], [cx, base - H]], '#7a5236', 7 + 22 * g); for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + 0.84 * i / 8), r = 26 + 105 * g, x = cx + Math.cos(a) * r, y = base - H + Math.sin(a) * r * 0.55; S.line([[cx, base - H + 8], [x, y]], '#7a5236', 2 + 5 * g); for (let k = 0; k < 7; k++) { const q = k / 6, X = x + (rnd(i * 9 + k) - 0.5) * 26 * g, Y = y + q * (30 + 125 * g); P.leaf([X, Y], [X + (k % 2 ? 1 : -1) * (9 + 13 * g), Y + 14 + 16 * g], 1, 3 + 4 * g, 0); } }
  }
  // Plant in a sealed jar. s: { light, snail }, photo and resp are the speeds of the two reactions, for the arrows.
  function jar(s, ph, re, co) {
    const L = s.light / 100; c.fillStyle = `rgba(120,185,235,${0.55 * L})`; c.fillRect(0, 48, 520, 592); if (L) { const g = c.createRadialGradient(80, 100, 10, 80, 100, 210); g.addColorStop(0, `rgba(255,240,160,${L})`); g.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = g; c.fillRect(0, 48, 330, 280); } else { S.dot(80, 110, 26, '#e8ecf4'); S.dot(92, 102, 23, '#0e1c2d'); }
    S.box(0, 572, 520, 68, 0, '#4a3a2c'); S.box(84, 556, 352, 20, 6, '#8b7355');
    S.box(200, 486, 120, 72, 8, '#b4643c'); S.box(194, 474, 132, 18, 5, '#c97a4e'); c.lineCap = 'round'; S.line([[260, 474], [260, 250]], '#6fae55', 11); [[430, -1, 105, 8], [395, 1, 105, 14], [345, -1, 98, 20], [310, 1, 92, 28], [272, -1, 70, 42], [256, 1, 62, 58]].forEach(([y, k, l, up]) => { const a = up * Math.PI / 180; P.leaf([260 + k * 5, y], [260 + k * (5 + Math.cos(a) * l), y - Math.sin(a) * l], k, l * 0.27, 0); });
    if (s.snail) { const x = 372, y = 540; c.fillStyle = '#d8c09a'; c.beginPath(); c.ellipse(x + 6, y + 9, 34, 8, 0, 0, TAU); c.fill(); S.line([[x + 32, y + 6], [x + 42, y - 14]], '#d8c09a', 6); S.line([[x + 42, y - 14], [x + 50, y - 24]], '#d8c09a', 2.5); S.dot(x, y - 8, 20, '#9a6238'); S.dot(x + 2, y - 8, 13, '#c98d58'); S.dot(x + 3, y - 8, 6, '#9a6238'); }
    const n = Math.round(clamp(co / 900) * 46) + 2; for (let i = 0; i < n; i++) { const x = 122 + rnd(i + 11) * 276, y = 165 + rnd(i + 77) * 370, up = x > 180 && x < 340 && y > 455 ? 260 : 0; co2(x + Math.sin(S.clock * 0.7 + i) * 8, y - up + Math.cos(S.clock * 0.6 + i * 2) * 8, 3.6); }
    c.strokeStyle = 'rgba(225,242,252,.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(98, 556); c.lineTo(98, 250); c.bezierCurveTo(98, 60, 422, 60, 422, 250); c.lineTo(422, 556); c.stroke(); S.dot(260, 98, 13, 'rgba(225,242,252,.9)');
    const arrow = (y, v, col, t, dir) => { const w = Math.min(330, 5 * v); S.text(t, 570, y - 22, 17, '#fff', 'left', 700); S.box(570, y, 360, 20, 10, 'rgba(255,255,255,.10)'); if (v > 0.5) S.box(570, y, Math.max(14, w), 20, 10, col); };
    arrow(116, ph, '#58c27d', 'Photosynthesis: takes carbon dioxide in'); arrow(182, re, '#ff9d6b', 'Respiration: gives carbon dioxide out');
  }
  // Tomatoes in a greenhouse, with the size of the plants showing how well they grow.
  function greenhouse(h, grow, bars) {
    const L = h.sky / 100; c.fillStyle = mix('#24364a', '#7fbfe8', L); c.fillRect(20, 70, 560, 500); if (L > 0.5) S.dot(90, 130, 32, SUN); else [[110, 120, 34], [150, 108, 42], [195, 124, 34], [420, 105, 30], [455, 95, 38], [495, 110, 30]].forEach(q => S.dot(q[0], q[1], q[2], '#8c99a6'));
    S.box(20, 520, 560, 50, 0, '#5b442f'); c.fillStyle = 'rgba(225,245,255,.20)'; c.strokeStyle = '#e8f3f8'; c.lineWidth = 6; c.beginPath(); c.moveTo(70, 525); c.lineTo(70, 290); c.lineTo(300, 170); c.lineTo(530, 290); c.lineTo(530, 525); c.closePath(); c.fill(); c.stroke(); S.line([[70, 290], [530, 290]], '#e8f3f8', 3); [185, 300, 415].forEach(x => S.line([[x, 290], [x, 525]], 'rgba(232,243,248,.6)', 3));
    const H = 45 + 165 * grow; [125, 242, 358, 475].forEach((x, n) => { S.line([[x, 520], [x, 520 - H]], '#6fae55', 5 + 3 * grow); for (let i = 0; i < 6; i++) { const k = i % 2 ? 1 : -1, l = (16 + 34 * grow) * (1 - i * 0.07), y = 512 - H * (i + 0.6) / 6.4; P.leaf([x, y], [x + k * l, y - l * 0.35], k, l * 0.28, h.temp > 40 ? 0.35 : 0); if (grow > 0.42 && i > 1 && i < 5) P.fruit(x + k * 15, y + 14, 7 * grow + 2); } });
    if (h.lampsOn) [185, 415].forEach(x => { S.box(x - 34, 262, 68, 12, 5, '#fff2b8'); const g = c.createLinearGradient(0, 274, 0, 520); g.addColorStop(0, 'rgba(255,240,170,.5)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 34, 274); c.lineTo(x + 34, 274); c.lineTo(x + 95, 520); c.lineTo(x - 95, 520); c.fill(); });
    const n = { low: 4, normal: 14, extra: 34 }[h.co2]; for (let i = 0; i < n; i++) co2(90 + rnd(i + 5) * 420, 305 + rnd(i + 25) * 200 + Math.sin(S.clock + i) * 4, 3.4);
    bars.forEach(([t, say, v, low], i) => { const y = 150 + i * 88; S.text(t, 625, y, 19, '#cfe3ee', 'left', 700); S.text(say, 965, y, 18, '#fff', 'right', 800); S.box(625, y + 16, 340, 22, 11, 'rgba(255,255,255,.12)'); if (v > 0.01) S.box(625, y + 16, Math.max(20, 340 * v), 22, 11, low ? '#ff9d6b' : '#58c27d'); });
  }
  root.PhotoDraw = Object.assign({}, P, { begin, inside, MADE, pondweed, graph, starch, willow, jar, greenhouse, ICON, OX, SUG, SUN, AIR });
})(window);
