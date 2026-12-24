// Is It Alive? Pictures. item(id, x, y, scale, { k, t }) draws an item, acting out test k (t = seconds since the test began).
(function (root) {
  'use strict';
  const S = root.Stage, M = root.AliveModel, TAU = Math.PI * 2;
  let c = null;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const fill = f => { c.fillStyle = f; c.fill(); };
  const oval = (x, y, rx, ry, f, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); fill(f); };
  const poly = (p, f) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); fill(f); };
  const path = (d, f, stroke, w) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(p); } };
  const seg = (x1, y1, x2, y2, col, w) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const rect = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); fill(f); };
  const glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.beginPath(); c.arc(x, y, r, 0, TAU); fill(g); };
  const at = (x, y, s, fn, rot) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); fn(); c.restore(); };
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };

  // Four-legged animal. o: body, dark, ears (length), run (0 to 1), up (ears pricked)
  function quad(t, o) {
    const sw = o.run * Math.sin(t * 9), hop = o.run * Math.abs(Math.sin(t * 9)) * 8;
    at(0, -hop, 1, () => {
      path(`M-98 -14 Q-140 -30 -${142 - 8 * Math.sin(t * 6)} ${o.tail}`, null, o.dark, 14);
      [[-74, -1], [58, 1]].forEach(([x, d]) => seg(x + 14, 30, x + 14 - d * sw * 30, 108, o.dark, 18));
      oval(-8, 8, 104, 46, o.body); path('M50 -10 L78 -74 L120 -58 L98 20 Z', o.body, o.body, 14);
      [[-74, 1], [58, -1]].forEach(([x, d]) => seg(x, 30, x - d * sw * 30, 110, o.body, 20));
      oval(112, -78, 38, 29, o.body); oval(148, -68, 27, 16, o.body, 0.1); oval(172, -72, 8, 7, '#221a16');
      const e = o.ears + (o.up ? 12 : 0); poly([[84, -96], [84 - (o.up ? 0 : 12), -96 - e], [106, -102]], o.dark); poly([[108, -102], [108 + (o.up ? 6 : -8), -102 - e], [128, -98]], o.dark);
      S.dot(122, -84, 5, '#14100e'); S.dot(124, -86, 1.6, '#fff');
    });
  }
  function chip(t, x, y, col) { c.font = '700 20px system-ui, sans-serif'; const w = c.measureText(t).width + 24; rect(x - w / 2, y - 17, w, 34, 17, col || 'rgba(8,18,30,.86)'); S.text(t, x, y + 1, 20, '#fff', 'center', 700); }

  // Each picture fits in about -190 to 190. e = { k, t } where k is the test being acted out.
  const PIC = {
    dog: e => quad(e.t, { body: '#c98645', dark: '#7a4a22', ears: 30, tail: -72, run: e.k === 'M' ? 1 : 0, up: e.k === 'S' && e.t > 1 }),
    mule: e => quad(e.t * 0.6, { body: '#8d7560', dark: '#4e3f34', ears: 58, tail: 40, run: 0, up: false }),
    rock: () => { oval(0, 88, 150, 18, 'rgba(0,0,0,.35)'); poly([[-140, 80], [-118, -8], [-50, -78], [48, -88], [122, -24], [146, 80]], '#7f8a94'); poly([[-118, -8], [-50, -78], [48, -88], [10, -30], [-60, 6]], '#a3aeb8'); poly([[48, -88], [122, -24], [146, 80], [60, 80], [10, -30]], '#66717b'); for (let i = 0; i < 26; i++) S.dot(-104 + 208 * rnd(i), -10 + 78 * rnd(i + 50), 3 + 2 * rnd(i + 9), i % 2 ? '#e4dcd6' : '#4c555e'); },
    tree: e => { const slow = e.k === 'M' ? Math.sin(e.t * 1.6) * 20 : Math.sin(e.t) * 2, bend = e.k === 'S' ? -34 * ease(e.t / 3) : 0;
      path('M-22 130 Q-10 20 -14 -30 L16 -30 Q10 30 26 130 Z', '#cdb9a4'); path('M-4 -10 Q-50 -50 -80 -66 M2 -20 Q40 -60 84 -74 M0 -30 L4 -120', null, '#cdb9a4', 14); path('M-6 60 Q0 30 -4 0 M10 100 Q8 70 12 40', null, '#a68c76', 6);
      [[-90, -80, 54], [90, -86, 54], [0, -140, 62], [-44, -118, 48], [52, -122, 48], [0, -84, 46]].forEach(([x, y, r], i) => oval(x + slow * (0.6 + rnd(i)) + bend, y + bend * 0.2, r, r * 0.74, i % 2 ? '#4f8f5f' : '#66a873')); },
    leaf: e => { const m = e.k === 'M' ? Math.abs(Math.sin(e.t * 2)) : 0; at(m * 30 - 10, 20 - m * 50, 1, () => { path('M-140 40 Q-60 -90 130 -50 Q70 90 -140 40 Z', '#a8672f'); path('M-170 58 Q-60 20 126 -48 M-80 34 L-50 -26 M-30 16 L10 -48 M20 -4 L70 -52 M-60 28 L-10 54 M0 10 L50 32', null, '#6b3d18', 5); poly([[60, 30], [80, 8], [96, 24]], '#142739'); }, m * 0.5); },
    seed: () => { rect(-96, -130, 192, 250, 10, '#e9dcc0'); rect(-96, -130, 192, 46, 10, '#4b8b57'); S.text('SEEDS', 0, -106, 26, '#fff', 'center', 800); path('M0 26 L0 -40 M0 -10 Q-34 -14 -38 -44 Q-6 -44 0 -10 M0 -20 Q34 -24 38 -54 Q6 -54 0 -20', '#7bb587', '#4b8b57', 4); oval(0, 74, 34, 24, '#5c3d22', -0.3); oval(-8, 68, 12, 6, '#8d6642', -0.3); },
    chair: () => { const w = '#c58d55', d = '#8f5f33'; [[-62, 10, -72, 130], [66, 10, 76, 130]].forEach(p => seg(...p, d, 17)); seg(-62, 6, -58, -140, w, 17); seg(66, 6, 62, -140, w, 17); [-126, -92, -58].forEach(y => seg(-58, y, 62, y, w, 15)); poly([[-84, -4], [84, -4], [104, 34], [-104, 34]], '#d9a56e'); poly([[-104, 34], [104, 34], [104, 48], [-104, 48]], d); seg(-92, 48, -98, 142, w, 18); seg(92, 48, 98, 142, w, 18); path('M-70 12 Q0 4 70 14 M-84 24 Q0 16 84 26', null, '#a8713f', 2.5); },
    car: e => { const v = e.k === 'M' ? e.t * 9 : e.k === 'S' ? 14 * ease(e.t / 1.4) : 0, br = e.k === 'S' && e.t > 0.6;
      if (e.k === 'M') for (let i = 0; i < 5; i++) { const x = 210 - ((e.t * 260 + i * 90) % 430); seg(x, 98, x + 40, 98, '#6d8296', 5); }
      path('M-170 40 Q-172 4 -128 -4 L-84 -62 Q-76 -72 -60 -72 L46 -72 Q60 -72 70 -62 L112 -8 Q170 -2 172 40 L168 62 L-168 62 Z', '#d6e6ef'); path('M-108 -6 L-72 -54 L-14 -54 L-14 -6 Z M2 -54 L46 -54 L88 -6 L2 -6 Z', '#23405a'); rect(-34, -98, 54, 26, 8, '#35506a'); S.dot(-8, -86, 6, '#6fe3ff'); oval(162, 24, 9, 12, '#ffe9a3'); oval(-166, 24, br ? 14 : 7, br ? 16 : 11, br ? '#ff5b4a' : '#a83a30');
      [-100, 104].forEach(x => at(x, 62, 1, () => { S.dot(0, 0, 36, '#1b2229'); S.dot(0, 0, 18, '#9fb0bd'); for (let i = 0; i < 5; i++) seg(0, 0, 16 * Math.cos(i * TAU / 5), 16 * Math.sin(i * TAU / 5), '#56636e', 4); }, v)); },
    coral: e => { const pull = e.k === 'S' ? ease((e.t - 0.8) * 2) : 0, w = e.k === 'M' ? 11 : 3; oval(0, 124, 130, 20, '#3d4a55'); const br = ['M0 120 Q-6 30 -10 -70', 'M-4 60 Q-70 40 -90 -40', 'M0 30 Q60 10 84 -76', 'M-50 38 Q-110 40 -134 6', 'M46 8 Q104 20 134 -18', 'M-8 -10 Q20 -60 34 -120']; br.forEach(d => path(d, null, '#e0637a', 30)); br.forEach(d => path(d, null, '#f58f9c', 14));
      [[-10, -74], [-90, -44], [84, -80], [-134, 2], [134, -22], [34, -124]].forEach(([x, y], i) => { for (let j = 0; j < 7; j++) { const a = -Math.PI + j * Math.PI / 6, r = 30 * (1 - 0.8 * pull); seg(x, y, x + r * Math.cos(a) + w * Math.sin(e.t * 2.4 + j + i) * (1 - pull), y + r * Math.sin(a), '#ffe0b8', 5); } S.dot(x, y, 12, '#ffc7a1'); }); },
    crystal: () => { seg(0, -170, 0, -60, '#cfd8df', 3); [[0, 10, 88, 0.12], [-64, 58, 48, -0.3], [66, 54, 54, 0.4]].forEach(([x, y, s, r]) => at(x, y, s / 60, () => { poly([[-50, -36], [36, -36], [36, 50], [-50, 50]], 'rgba(178,222,244,.82)'); poly([[-50, -36], [-28, -58], [58, -58], [36, -36]], 'rgba(226,246,255,.95)'); poly([[36, -36], [58, -58], [58, 28], [36, 50]], 'rgba(120,176,206,.9)'); seg(-36, -20, -36, 26, 'rgba(255,255,255,.7)', 5); }, r)); },
    cloud: e => { const x = e.k === 'M' ? 60 * Math.sin(e.t * 0.9) : 0; [[-96, 26, 58], [-40, -20, 78], [40, -30, 88], [104, 20, 62], [0, 36, 82]].forEach(([a, b, r]) => oval(a + x, b + 8, r, r * 0.84, '#7f8fa1')); [[-96, 14, 52], [-40, -34, 72], [40, -44, 82], [104, 6, 56], [0, 14, 70]].forEach(([a, b, r]) => oval(a + x, b, r, r * 0.8, '#d3dde6')); },
    bee: e => { const f = e.k === 'M', y = f ? 22 * Math.sin(e.t * 3) : 0, x = f ? 50 * Math.sin(e.t * 1.3) : e.k === 'S' ? 40 * ease(e.t / 2) : 0; at(x, y, 1.15, () => { const a = 0.25 * Math.sin(e.t * (f ? 30 : 3)); oval(-20, -70, 30, 62, 'rgba(210,235,255,.62)', -0.5 + a); oval(26, -72, 28, 58, 'rgba(210,235,255,.62)', 0.3 - a); poly([[-104, 16], [-128, 24], [-104, 32]], '#2a1d10');
      c.save(); c.beginPath(); c.ellipse(-44, 16, 70, 44, 0, 0, TAU); fill('#f2b632'); c.clip(); [-92, -58, -24].forEach(q => rect(q, -40, 16, 110, 0, '#33220f')); c.restore(); oval(34, 4, 40, 38, '#c98a24'); oval(82, 8, 28, 30, '#33220f'); S.dot(92, 0, 7, '#dfe8ef'); path('M88 -20 Q100 -48 118 -48 M80 -20 Q84 -50 100 -60 M20 40 L12 66 M42 42 L44 70 M-6 46 L-16 70', null, '#33220f', 5); }); },
    fire: e => { const lean = e.k === 'S' ? 60 * ease((e.t - 0.6) / 1.5) : 0; glow(0, 0, 210, 'rgba(255,140,40,.42)'); [[-90, 112, 90, 132], [90, 110, -90, 134]].forEach(p => seg(...p, '#6d4326', 26)); [[1, '#e8471d'], [0.72, '#ff8a1f'], [0.44, '#ffd34d'], [0.2, '#fff4c4']].forEach(([s, col], i) => { for (let j = -1; j < 2; j++) { const h = (j ? 130 : 230) * s * (1 + 0.1 * Math.sin(e.t * 5 + j * 2 + i)), x = j * 54 * s, w = 56 * s, tip = x + lean + 10 * Math.sin(e.t * 4 + j + i); path(`M${x - w} 108 Q${x - w * 1.1} ${108 - h * 0.45} ${tip} ${108 - h} Q${x + w * 1.1} ${108 - h * 0.45} ${x + w} 108 Z`, col); } }); },
    bear: () => { glow(0, 0, 190, 'rgba(240,200,140,.16)'); oval(0, 14, 126, 90, '#b98f5a'); c.save(); c.beginPath(); c.ellipse(0, 14, 126, 90, 0, 0, TAU); c.clip(); oval(-24, -26, 96, 50, 'rgba(255,235,195,.2)'); [-84, -40, 6, 54, 96].forEach((x, i) => path(`M${x} -90 Q${x + 26 + 8 * (i % 2)} 10 ${x - 6} 110`, null, '#8c6638', 7)); [[-60, -24], [-14, 30], [30, -12], [76, 34]].forEach(([x, y]) => path(`M${x - 16} ${y} q16 9 30 0`, null, '#9d7543', 5)); c.restore(); [-66, -22, 24, 68].forEach(x => { oval(x, 88, 19, 14, '#a27a48'); path(`M${x - 6} 96 l-2 9 M${x + 5} 96 l2 9`, null, '#efe0c0', 3); }); },
    bearAwake: e => { const w = Math.sin(e.t * 3); [-76, -26, 26, 76].forEach((x, i) => { oval(x + 6 * w * (i % 2 ? 1 : -1), 66, 21, 34, '#a9834f'); for (let j = -1; j < 2; j++) seg(x + 6 * w * (i % 2 ? 1 : -1) + j * 8, 94, x + j * 10, 106, '#efe0c0', 3); }); [-84, -30, 28, 82].forEach((x, i) => oval(x, 4 + 3 * w * (i % 2 ? 1 : -1), 54, 60, i % 2 ? '#cda56c' : '#c69c62')); oval(132, 2, 42, 40, '#d5ae76'); oval(166, 8, 14, 14, '#a9834f'); S.dot(142, -12, 5, '#2a1d10'); },
    virus: e => { glow(0, 0, 180, 'rgba(255,90,120,.2)'); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; seg(78 * Math.cos(a), 78 * Math.sin(a), 112 * Math.cos(a), 112 * Math.sin(a), '#e88aa0', 7); S.dot(118 * Math.cos(a), 118 * Math.sin(a), 11, i % 3 ? '#ffb3c1' : '#ffd166'); } S.dot(0, 0, 88, '#b13a58'); S.dot(0, 0, 72, '#5f1f38'); for (let j = -1; j < 2; j++) path(`M-42 ${j * 24} q10 -14 21 0 t21 0 t21 0 t21 0`, null, '#ffd166', 5); },
    light: e => { const go = e.k === 'M' ? (e.t * 0.9) % 1.6 : 1, x0 = -110; const col = 'rgba(255,240,170,'; rect(-190, -22, 62, 44, 8, '#59697a'); poly([[-132, -22], [-106, -38], [-106, 38], [-132, 22]], '#8a9bab');
      const cone = (len, w, a) => { const g = c.createLinearGradient(x0, 0, x0 + len, 0); g.addColorStop(0, col + a + ')'); g.addColorStop(1, col + '.08)'); poly([[x0, -30], [x0 + len, -w], [x0 + len, w], [x0, 30]], g); };
      if (e.k === 'S') { cone(210, 34, 0.9); poly([[100, -34], [124, 36], [90, 180], [30, 180]], 'rgba(255,240,170,.42)'); seg(62, -66, 146, 62, '#e6f4fb', 9); seg(70, -72, 154, 56, '#6d8296', 5); }
      else if (e.k === 'P') { cone(170, 28, 0.85); S.dot(110, 0, 58, '#8fa3b5'); for (let i = 0; i < 40; i++) { const a = rnd(i) * TAU, r = 54 * Math.sqrt(rnd(i + 60)); rect(105 + r * Math.cos(a), -5 + r * Math.sin(a), 10, 10, 2, rnd(i + 9) > 0.5 ? '#eaf4fb' : '#c3d3df'); } for (let i = 0; i < 13; i++) { const a = -2.6 + i * 0.42 + 0.15 * Math.sin(e.t); seg(110 + 64 * Math.cos(a), 64 * Math.sin(a), 110 + 150 * Math.cos(a), 150 * Math.sin(a), 'rgba(255,240,170,.6)', 5); } }
      else { const l = 310 * Math.min(1, go * 2); if (l > 4) cone(l, 30 + 74 * l / 310, 0.9); glow(-104, 0, 70, 'rgba(255,250,210,.7)'); } },
    yeast: () => { rect(-150, -100, 130, 190, 8, '#d9b26c'); rect(-150, -100, 130, 34, 8, '#a87b34'); path('M-20 60 Q40 20 150 96 L-60 96 Q-40 80 -20 60', '#b08a56'); for (let i = 0; i < 90; i++) { const u = rnd(i), x = -40 + 190 * u; oval(x, 94 - 48 * rnd(i + 40) * (1 - Math.abs(u - 0.35)), 5, 4, ['#c9a36c', '#94703f', '#e0c08c'][i % 3], u * 3); } S.text('?', -85, 14, 80, '#7a5720', 'center', 800); },
    rumour: e => { const n = e.k === 'P' || e.k === 'M' ? 1 + Math.floor((e.t * 1.2) % 5) : 1, m = e.k === 'G' ? 0.6 + 0.5 * ease(e.t / 4) : 1; [-140, -70, 0, 70, 140].forEach((x, i) => { oval(x, 112, 26, 34, i < n ? '#5fb3c9' : '#4a5f72'); S.dot(x, 58, 22, i < n ? '#ffd2a8' : '#8c96a0'); }); const b = (x, y, s, t) => at(x, y, s, () => { { const w = t.length > 14 ? 230 : 184; rect(-w / 2, -44, w, 78, 26, '#fff'); }; poly([[-22, 30], [18, 30], [-6, 56]], '#fff'); S.text(t, 0, -4, 24, '#1c2f40', 'center', 800); });
      if (e.k === 'P' || e.k === 'M') for (let i = 0; i < n; i++) b(-140 + i * 70, i % 2 ? -92 : -20, 0.5, 'Did you hear?'); else b(-10, -58, 1.15 * m, e.k === 'S' && e.t > 1.6 ? 'Free ICE CREAM!' : e.k === 'S' ? 'Free chips?' : 'Did you hear?'); },
    bot: e => { rect(-150, -118, 300, 196, 16, '#8fa3b5'); rect(-136, -104, 272, 168, 8, '#0c1b2a'); rect(-24, 78, 48, 30, 0, '#6d8296'); rect(-80, 106, 160, 14, 7, '#8fa3b5'); rect(-6, -88, 128, 36, 14, '#2f6f8f'); S.text('Are you alive?', 58, -70, 17, '#fff', 'center', 700); const t = 'Hello! I can chat.', a = e.k === 'S' ? t.slice(0, Math.floor(e.t * 8)) : t; rect(-122, -38, 180, 38, 14, '#25394c'); S.text(a, -110, -19, 18, '#d7f0ff', 'left', 600); if (Math.floor(e.t * 1.2) % 2) rect(-116, 20, 3, 24, 0, '#6fe3ff'); },
    fish: () => { poly([[-180, 90], [180, 90], [200, 130], [-200, 130]], '#cfe6f0'); for (let i = 0; i < 34; i++) rect(-180 + 350 * rnd(i), 62 + 46 * rnd(i + 30), 26, 20, 5, i % 2 ? 'rgba(225,244,252,.95)' : 'rgba(170,208,226,.9)'); path('M-130 30 Q-20 -60 110 22 Q-20 96 -130 30 Z', '#e4796c'); poly([[-118, 30], [-178, -10], [-168, 74]], '#c95d52'); path('M60 0 Q48 24 60 48', null, '#a8453c', 5); S.dot(84, 14, 8, '#fff'); seg(80, 10, 88, 18, '#333', 3); seg(88, 10, 80, 18, '#333', 3); },
    robot: e => { const one = (x, y, s) => at(x, y, s, () => { rect(-56, -30, 112, 104, 14, '#7e95a8'); rect(-42, -110, 84, 66, 14, '#a9bccb'); rect(-6, -46, 12, 18, 0, '#56687a'); S.dot(-18, -80, 9, '#6fe3ff'); S.dot(18, -80, 9, '#6fe3ff'); seg(0, -110, 0, -134, '#56687a', 5); S.dot(0, -138, 8, '#ffd166'); seg(-56, -10, -92, 34 + 12 * Math.sin(e.t * 3), '#56687a', 14); seg(56, -10, 92, 34 - 12 * Math.sin(e.t * 3), '#56687a', 14); rect(-46, 74, 34, 44, 6, '#56687a'); rect(12, 74, 34, 44, 6, '#56687a'); }); one(-80, 0, 1); one(66, 36, 0.68); one(156, 62, 0.45); },
    alien: e => { glow(0, 20, 190, 'rgba(140,255,170,.2)'); const w = Math.sin(e.t * 1.6) * 10; [[-40, 1], [100, 0.5]].forEach(([x, s]) => at(x, 40 - (1 - s) * -40, s, () => { path(`M-110 70 Q${-130 - w} -60 -30 ${-90 + w} Q60 ${-110 - w} ${106 + w} 0 Q130 70 90 74 Z`, '#57c785'); path('M-60 -20 Q-30 -66 20 -62', null, 'rgba(255,255,255,.5)', 9); [[-30, 20, 20], [40, -6, 14], [20, 44, 11]].forEach(p => S.dot(...p, '#2f8f63')); })); },
  };

  // What goes in (N), comes out (E) and pokes the item (S). Only used when the test shows something.
  const FX = {
    dog: { N: ['dog food', '#c98645'], E: ['carbon dioxide', '#b9c7d3'], S: 'whistle!', front: 'NE' }, tree: { N: ['light, water, carbon dioxide', '#ffe48a'], E: ['gases', '#b9c7d3'], S: 'light', front: 'E' }, car: { N: ['petrol', '#e8b84a'], E: ['exhaust', '#8d99a5'], S: 'child on the road', front: 'S' },
    coral: { N: ['tiny animals', '#ffd9a0'], E: ['waste', '#a7b4a0'], S: 'a fish brushes past', front: 'E' }, bee: { N: ['nectar and pollen', '#ffd34d'], E: ['waste', '#b9a16c'], S: 'flower', front: 'NS' }, seed: { N: ['stored food', '#e9c88a'], E: ['a tiny trace', '#b9c7d3'], front: 'E' },
    crystal: { N: ['salt', '#fff'] }, cloud: { N: ['water vapour', '#a9d5ee'], E: ['rain', '#6fb6e8'], S: 'cold air', down: true }, fire: { N: ['wood and oxygen', '#b07a48'], E: ['smoke and ash', '#8b949c'], S: 'wind', up: true },
    light: { E: ['heat', '#ff9d5c'], S: 'mirror', front: 'E' }, yeast: { E: ['a tiny trace', '#b9c7d3'], front: 'E' }, rumour: { S: 'told again' }, bot: { N: ['electricity', '#ffe14d'], E: ['heat', '#ff9d5c'], S: 'your question', front: 'E' },
  };
  const LOOK = { tree: 0.9, rumour: 1, bot: 1 };
  const start = () => { c = S.ctx; };
  function item(id, x, y, s, e) { start(); at(x, y, s * (LOOK[id] || 1), () => PIC[id](e || { k: null, t: S.clock })); }

  // way: the direction (in radians) of the stream, measured from the middle of the item.
  function particles(x, y, t, inward, [label, col], way, faint) {
    const n = faint ? 5 : 16, side = Math.cos(way) < -0.3 ? -1 : 1;
    for (let i = 0; i < n; i++) { let u = (t * 0.35 + i / n) % 1; if (inward) u = 1 - u; const a = way + (rnd(i) - 0.5) * 0.8, r = 110 + 200 * u; c.globalAlpha = Math.min(1, 3 * (1 - u)) * 0.9; S.dot(x + r * Math.cos(a), y + r * Math.sin(a), faint ? 5 : 9, col); }
    c.globalAlpha = 1; chip(`${inward ? 'In: ' : 'Out: '}${label}`, x + side * 280, y - 140);
  }
  // The big picture on the bench, acting out one test.
  function bench(id, k, t, x, y, s) {
    start(); const it = M.ITEMS[id], v = k && k !== 'Z' ? M.value(id, k) : 0, e = { k, t }, fx = FX[id] || {}, way = q => ((fx.front || '').includes(q) ? -0.12 : Math.PI + 0.12);
    if (k === 'Z') return zoom(id, x, y);
    if (id === 'light' && k === 'S') { item(id, x, y, s, e); chip('mirror', x + 210, y - 70); return; }
    if (k === 'G' && v) { const g = 0.35 + 0.65 * ease(t / 4); item(id, x, id === 'light' ? y : y + 110 * (1 - g), id === 'light' || id === 'rumour' ? s : s * g, e); chip(id === 'bot' ? 'version 1, 2, 3…' : 'time is sped up', x, y - 195); return; }
    if (k === 'P' && v) {
      if (id === 'light' || id === 'rumour') return item(id, x, y, s, e);
      if (id === 'virus') { oval(x, y, 270, 190, 'rgba(90,170,160,.3)'); S.dot(x + 90, y + 40, 52, 'rgba(169,180,255,.6)'); const n = Math.min(26, Math.floor(t * 5)); for (let i = 0; i < n; i++) item(id, x - 215 + 430 * rnd(i + 3), y - 110 + 220 * rnd(i + 21), 0.17, e); item(id, x - 300 + 130 * ease(t), y - 60, 0.4, e); chip('inside one of your cells', x, y - 208); return; }
      const g = ease((t - 0.5) / 1.6), big = 1 - 0.3 * g; item(id, x, y - 30 * g, s * big, e); [-280, 280, -175, 175].slice(0, ['crystal', 'cloud', 'bot', 'fire'].includes(id) ? 1 : 4).forEach((dx, i) => { if (g > 0) item(id, x + dx * (0.4 + 0.6 * g), y + 70 + (i > 1 ? 45 : 0), s * 0.36 * g + 0.001, e); }); return;
    }
    item(id, x, y, s, e);
    if (!k) return;
    if (k === 'N' && fx.N && v) particles(x, y, t, true, fx.N, way('N'), id === 'seed');
    if (k === 'E' && fx.E && v) particles(x, y, t, false, fx.E, fx.up ? -1.45 : fx.down ? 1.4 : way('E'), id === 'seed' || id === 'yeast');
    if (k === 'R' && v) { const n = v === 2 ? 18 : 7; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 40 + 150 * ((t * 0.3 + i * 0.37) % 1); c.globalAlpha = 1 - (r - 40) / 160; S.dot(x + r * Math.cos(a), y + r * 0.8 * Math.sin(a), 7, '#ffe14d'); } c.globalAlpha = 1; chip(id === 'seed' || id === 'yeast' ? 'a tiny trace of energy' : 'energy released', x, y - 195); }
    if (k === 'S') { if (v) {
      const px = way('S') < 0 ? x + 270 : x - 270; chip(fx.S, px, y - 140, '#7a4a10');
      if (id === 'car') { oval(px, y + 66, 17, 30, '#ff8a5c'); S.dot(px, y + 20, 18, '#f1c39a'); }
      if (id === 'bee') { seg(px, y + 20, px, y + 130, '#4b8b57', 8); for (let i = 0; i < 6; i++) S.dot(px + 26 * Math.cos(i * TAU / 6), y + 10 + 26 * Math.sin(i * TAU / 6), 18, '#e58bd0'); S.dot(px, y + 10, 16, '#ffd34d'); }
      if (id === 'tree') glow(px, y - 60, 130, 'rgba(255,225,120,.75)');
      if (id === 'coral') { const fxx = px + 90 * ease(t / 1.2) - 90 * ease((t - 1.6) / 1.5); oval(fxx, y - 40, 40, 20, '#4da3e0'); poly([[fxx - 34, y - 40], [fxx - 64, y - 60], [fxx - 64, y - 20]], '#4da3e0'); S.dot(fxx + 22, y - 45, 4, '#10202e'); }
      if (id === 'fire' || id === 'cloud') for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i / 4) % 1; seg(px - 90 + 170 * u, y - 80 + i * 45, px - 30 + 170 * u, y - 80 + i * 45, id === 'cloud' ? 'rgba(140,205,255,.6)' : 'rgba(200,225,240,.6)', 4); }
    } else { const a = 0.35 + 0.2 * Math.sin(t * 3); poly([[x - 330, y - 160], [x - 90, y - 90], [x - 120, y + 70]], `rgba(255,240,170,${a})`); chip('torch', x - 330, y - 175); } }
    if (!v && 'RGENPM'.includes(k)) { if (k === 'M' && id === 'leaf') { for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i / 4) % 1; seg(x - 380 + 300 * u, y - 80 + i * 50, x - 310 + 300 * u, y - 80 + i * 50, 'rgba(200,225,240,.6)', 4); } chip('wind', x - 270, y - 140); } else { const a = t * 2.5; S.dot(x + 270, y - 120, 34, '#dfeaf1'); S.dot(x + 270, y - 120, 29, '#1b3044'); seg(x + 270, y - 120, x + 270 + 22 * Math.sin(a), y - 120 - 22 * Math.cos(a), '#fff', 4); seg(x + 270, y - 120, x + 270 + 14 * Math.sin(a / 12), y - 120 - 14 * Math.cos(a / 12), '#ffd166', 5); chip('nothing happens', x + 270, y - 62); } }
  }

  // The magnifier: what is it made of?
  function zoom(id, x, y) {
    const [kind, words] = M.ITEMS[id].zoom, r = 172, t = S.clock;
    seg(x + 125, y + 125, x + 225, y + 215, '#8a5a2c', 30);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); fill('#0d1a28'); c.clip();
    const cellsGrid = (f, wall, nuc, w, extra) => { for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const a = x + i * w + (j % 2 ? w / 2 : 0), b = y + j * w * 0.84; rect(a - w / 2 + 3, b - w * 0.42 + 3, w - 6, w * 0.84 - 6, extra === 'round' ? 34 : 10, wall); rect(a - w / 2 + 9, b - w * 0.42 + 9, w - 18, w * 0.84 - 18, extra === 'round' ? 30 : 7, f); if (nuc) S.dot(a + 6 * Math.sin(t + i), b + 4, 13, nuc); if (extra === 'green') for (let q = 0; q < 4; q++) oval(a - 24 + 16 * q, b + (q % 2 ? -20 : 21), 8, 5, '#3fa34d'); } };
    if (kind === 'cells') cellsGrid('#e9a9a0', '#c9736c', '#7a5bb0', 84, 'round');
    if (kind === 'plant') cellsGrid('#cfe8b8', '#5d9450', '#7a5bb0', 92, 'green');
    if (kind === 'empty') cellsGrid('#3a2a1c', '#b98a55', null, 84);
    if (kind === 'yeast') for (let i = 0; i < 34; i++) { const a = x - 170 + 340 * rnd(i), b = y - 170 + 340 * rnd(i + 77); oval(a, b, 30, 25, '#e7cf9c', rnd(i) * 3); S.dot(a, b, 8, '#7a5bb0'); if (i % 3 === 0) oval(a + 32, b - 14, 13, 12, '#e7cf9c'); }
    if (kind === 'lattice') for (let j = -5; j < 6; j++) for (let i = -5; i < 6; i++) S.dot(x + i * 36, y + j * 36, (i + j) % 2 ? 15 : 10, (i + j) % 2 ? '#8fd0a8' : '#c5a6ee');
    if (kind === 'gas') for (let i = 0; i < 34; i++) { const a = x + 160 * Math.sin(t * (0.4 + rnd(i)) + i * 3), b = y + 160 * Math.cos(t * (0.4 + rnd(i + 9)) + i); glow(a, b, 26, 'rgba(255,160,50,.5)'); S.dot(a, b, 7, '#ffd34d'); }
    if (kind === 'drops') for (let i = 0; i < 30; i++) { const a = x - 170 + 340 * rnd(i), b = y - 170 + 340 * rnd(i + 31) + 5 * Math.sin(t + i); S.dot(a, b, 14 + 12 * rnd(i + 5), '#6fb6e8'); S.dot(a - 5, b - 6, 5, '#d8effb'); }
    if (kind === 'metal') { rect(x - 180, y - 180, 180, 360, 0, '#8d9aa6'); for (let i = 0; i < 9; i++) seg(x - 180, y - 160 + i * 40, x, y - 180 + i * 40, '#a9b5bf', 3); rect(x, y - 180, 180, 360, 0, '#17663f'); for (let i = 0; i < 6; i++) { seg(x + 10, y - 130 + i * 50, x + 170, y - 130 + i * 50, '#e5c65a', 4); rect(x + 40 + (i % 2) * 40, y - 146 + i * 50, 44, 30, 3, '#1a1f24'); } }
    if (kind === 'coat') at(x, y, 1.5, () => PIC.virus({ k: null, t }));
    if (kind === 'code') for (let j = 0; j < 12; j++) for (let i = 0; i < 16; i++) S.text(rnd(i + j * 17 + Math.floor(t + rnd(j) * 3)) > 0.5 ? '1' : '0', x - 165 + i * 22, y - 155 + j * 28, 20, '#5fe3a1', 'center', 700);
    if (kind === 'nothing') { glow(x, y, 160, 'rgba(255,240,170,.25)'); S.text('nothing to see', x, y, 26, '#9fb4c6', 'center', 700); }
    c.restore(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = '#c9d6e0'; c.lineWidth = 12; c.stroke(); chip(words, x, y - r - 26);
  }
  const COLOUR = { living: '#4ec27f', dead: '#d9a05b', non: '#8fa6bb' };
  root.AliveDraw = { item, bench, chip, oval, seg, rect, COLOUR, ease, start };
})(window);
