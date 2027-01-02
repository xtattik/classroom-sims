// Eye Lab: pictures on the Stage canvas (1000 x 640).
(function (root) {
  'use strict';
  const S = root.Stage, O = root.Optics, M = root.EyeModel, { text, line, box, dot } = S;
  const PALE = '#cfe3ef', GOLD = '#ffd166', RAY = '#ffe27a', INK = '#2b3b49';
  const on = f => { const c = S.ctx; c.save(); f(c); c.restore(); };
  const title = t => text(t, 500, 28, 26, GOLD, 'center', 800);

  // ---- The eye from the side. o: { x, y, k (scale), error, add, off, pupil (mm), g, contact, near, flat (change in cornea curve), cloudy, hi, labels, scar } ----
  // off is in dioptres: + means light meets in front of the retina.
  const R = 130, PER = 8; // pixels for each dioptre
  function eye(o) {
    const e = Object.assign({ x: 640, y: 225, k: 1, error: 0, add: 0, off: 0, pupil: 4, g: 0, flat: 0 }, o), back = R - 4 - PER * e.error * 0.8, ph = 6 + e.pupil * 5.2, lx = -R + 50, cf = -R - 18 + e.flat * 2.2, lt = 11 + e.add * 1.35;
    const glow = id => (e.hi === id ? GOLD : null);
    on(c => {
      c.translate(e.x, e.y); c.scale(e.k, e.k);
      // optic nerve, then the eyeball
      c.fillStyle = glow('nerve') || '#e8c35a'; c.beginPath(); c.moveTo(back - 26, 34); c.lineTo(back + 62, 62); c.lineTo(back + 54, 98); c.lineTo(back - 40, 66); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-R + 34, -88); c.bezierCurveTo(-40, -R - 22, back, -R + 2, back, 0); c.bezierCurveTo(back, R - 2, -40, R + 22, -R + 34, 88); c.closePath(); c.fillStyle = '#fbf6ee'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#dfe6ea'; c.stroke();
      c.beginPath(); c.moveTo(-10, -108); c.bezierCurveTo(back - 22, -R + 8, back - 5, -52, back - 5, 0); c.bezierCurveTo(back - 5, 52, back - 22, R - 8, -10, 108); c.lineWidth = 7; c.strokeStyle = glow('retina') || '#e0564e'; c.stroke();
      // cornea
      c.beginPath(); c.moveTo(-R + 34, -88); c.quadraticCurveTo(cf - 24, 0, -R + 34, 88); c.quadraticCurveTo(cf + 2, 0, -R + 34, -88); c.fillStyle = e.hi === 'cornea' ? GOLD : '#a9dcf2'; c.fill(); c.strokeStyle = '#4f88a3'; c.lineWidth = 2; c.stroke();
      // lens, and the iris in front of it
      c.beginPath(); c.ellipse(lx + 6, 0, lt, 50 - e.add * 0.9, 0, 0, 7); c.fillStyle = glow('lens') || (e.cloudy ? '#e9e4d2' : '#8fcdea'); c.globalAlpha = e.cloudy ? 1 : 0.85; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#4f88a3'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = '#c98f86'; c.lineWidth = 7 + e.add * 0.4; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(lx + 6, s * (52 - e.add * 0.9)); c.lineTo(lx + 2, s * 88); c.stroke(); });
      c.fillStyle = glow('iris') || '#7a5230'; [-1, 1].forEach(s => { c.beginPath(); c.roundRect(lx - 22, s > 0 ? ph : -86, 9, 86 - ph, 4); c.fill(); });
      if (e.hi === 'pupil') { c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); c.moveTo(lx - 18, -ph + 3); c.lineTo(lx - 18, ph - 3); c.stroke(); }
      if (e.scar) { c.fillStyle = '#1c1210'; c.beginPath(); c.ellipse(back - 5, 0, 7, 15, 0, 0, 7); c.fill(); }
    });
    const P = (x, y) => [e.x + x * e.k, e.y + y * e.k], gx = -R - 92;
    if (e.g && !e.contact) { glass(...P(gx, 0), 66 * e.k, e.g); }
    if (e.contact && e.g) on(c => { c.translate(e.x, e.y); c.scale(e.k, e.k); c.beginPath(); c.moveTo(-R + 14, -62); c.quadraticCurveTo(cf - 20, 0, -R + 14, 62); c.strokeStyle = '#4fe9f2'; c.lineWidth = 6; c.stroke(); });
    if (e.rays !== false && S.on('rays')) {
      const fx = back - PER * e.off, xo = -e.x / e.k + 90 / e.k;
      [-1, -0.5, 0.5, 1].forEach(h => {
        const yl = h * Math.min(ph, 44) * 0.9, yc = yl * 1.16, yg = yc * (1 + 0.045 * e.g), pts = [];
        const x1 = e.g && !e.contact ? gx : cf - 10, y1 = e.g && !e.contact ? yg : yc;
        if (e.near) pts.push(P(Math.max(xo, -R - 330), 0)); else pts.push(P(Math.min(xo - 90, -R - 400), y1));
        pts.push(P(x1, y1)); if (x1 === gx) pts.push(P(cf - 10, yc)); pts.push(P(lx, yl)); const ye = yl * (1 - (back - 4 - lx) / (fx - lx)); pts.push(P(back - 4, ye));
        line(pts, 'rgba(240,170,20,.25)', 7); line(pts, '#f2b01e', 2.2);
        if (e.off < -M.SHARP && S.on('labels')) line([P(back - 4, ye), P(fx, 0)], '#f2b01e', 1.5, [5, 5]);
      });
      if (S.on('labels')) dot(...P(fx, 0), 5, Math.abs(e.off) <= M.SHARP ? '#1fa34a' : '#d6336c');
    }
    return { back: P(back, 0), lens: P(lx, 0), front: P(cf, 0), P };
  }
  function glass(x, y, h, g) { // glasses lens: convex for g > 0
    const b = Math.min(20, 5 + Math.abs(g) * 2);
    on(c => { c.beginPath(); if (g > 0) { c.moveTo(x, y - h); c.quadraticCurveTo(x + b * 2, y, x, y + h); c.quadraticCurveTo(x - b * 2, y, x, y - h); } else { c.moveTo(x - b, y - h); c.lineTo(x + b, y - h); c.quadraticCurveTo(x - b + 6, y, x + b, y + h); c.lineTo(x - b, y + h); c.quadraticCurveTo(x + b - 6, y, x - b, y - h); } c.closePath(); c.fillStyle = 'rgba(150,215,245,.35)'; c.fill(); c.strokeStyle = '#bfe6f7'; c.lineWidth = 2.5; c.stroke(); });
  }
  const LABELS = { cornea: [-176, -128, -140, -40], iris: [-60, -168, -98, -66], pupil: [-196, 128, -100, 0], lens: [-46, 168, -76, 30], retina: [104, -150, 122, -34], nerve: [196, 130, 172, 84] };
  function partLabels(P, only) { Object.entries(LABELS).forEach(([id, [x, y, x2, y2]]) => { if (only && !only.includes(id)) return; line([P(x, y + (y < 0 ? 14 : -14)), P(x2, y2)], '#8fb0c4', 1.5); text(M.PARTS.find(p => p.id === id).name.toLowerCase(), ...P(x, y), 20, '#fff', 'center', 700); }); }

  // ---- Things to look at, painted at 600 x 380 ----
  const W = 600, HT = 380, cache = {};
  const SCENES = {
    tree(c) { sky(c, '#a9daf5', '#eaf7ff'); c.fillStyle = '#7cc46a'; c.fillRect(0, 290, W, 90); c.fillStyle = '#7b5230'; c.fillRect(282, 190, 36, 130); c.fillStyle = '#2f9245'; [[300, 110, 84], [236, 160, 58], [364, 160, 58], [300, 176, 66]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); },
    mountains(c) { sky(c, '#7fbfe8', '#e8f6ff'); [['#8397ab', [[-20, 300], [130, 110], [230, 220], [350, 70], [500, 240], [560, 180], [640, 300]]], ['#4f7f5b', [[-20, 330], [90, 250], [220, 310], [380, 230], [520, 300], [640, 250], [640, 400], [-20, 400]]]].forEach(([f, p]) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.fill(); }); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(350, 70); c.lineTo(388, 114); c.lineTo(362, 106); c.lineTo(346, 124); c.lineTo(322, 102); c.fill(); c.fillStyle = '#2f5d3a'; for (let i = 0; i < 16; i++) { const x = i * 42 + 8, y = 352 + (i % 3) * 8; c.beginPath(); c.moveTo(x, y - 52); c.lineTo(x + 15, y); c.lineTo(x - 15, y); c.fill(); } },
    phone(c) { c.fillStyle = '#d8c7ac'; c.fillRect(0, 0, W, HT); c.fillStyle = '#15181d'; c.beginPath(); c.roundRect(150, 14, 300, 420, 30); c.fill(); c.fillStyle = '#f4f7fa'; c.fillRect(164, 44, 272, 380); msg(c, 180, 66, 200, 58, '#dfe5ea', '#1b2530', 'Where are you?'); msg(c, 244, 140, 176, 58, '#2f7ff0', '#fff', 'At the beach'); msg(c, 180, 214, 222, 58, '#dfe5ea', '#1b2530', 'Save me a chip!'); msg(c, 268, 288, 152, 58, '#2f7ff0', '#fff', 'Too late'); },
    beach(c) { sky(c, '#5db7ec', '#d7f1ff'); c.fillStyle = '#1f87b8'; c.fillRect(0, 170, W, 90); c.fillStyle = '#f3dfa6'; c.fillRect(0, 240, W, 140); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, 242 + 6 * Math.sin(x / 26)); c.stroke(); c.fillStyle = '#d33f3f'; c.beginPath(); c.arc(190, 250, 78, Math.PI, 0); c.fill(); c.fillStyle = '#ffd43b'; c.beginPath(); c.moveTo(150, 250); c.lineTo(190, 172); c.lineTo(230, 250); c.fill(); c.fillStyle = '#6b4a2f'; c.fillRect(187, 250, 6, 90); c.fillStyle = '#ffd43b'; c.fillRect(420, 130, 46, 30); c.fillStyle = '#d33f3f'; c.fillRect(420, 145, 46, 15); c.fillStyle = '#444'; c.fillRect(416, 128, 5, 190); },
    cinema(c) { c.fillStyle = '#2a2230'; c.fillRect(0, 0, W, HT); c.fillStyle = '#9fb8d8'; c.fillRect(120, 30, 360, 170); c.fillStyle = '#5a7292'; c.beginPath(); c.moveTo(120, 200); c.lineTo(230, 90); c.lineTo(320, 170); c.lineTo(390, 110); c.lineTo(480, 200); c.fill(); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { c.fillStyle = ['#8e3040', '#a5384a', '#bd4356'][r]; c.beginPath(); c.roundRect(i * 70 - 20 - r * 14, 220 + r * 54, 60, 70, 12); c.fill(); } c.fillStyle = '#56b06a'; c.fillRect(520, 90, 60, 28); c.fillStyle = '#fff'; c.font = '800 20px system-ui'; c.textAlign = 'center'; c.fillText('EXIT', 550, 111); },
    bus(c) { sky(c, '#a6d4ef', '#eef8fd'); c.fillStyle = '#b9b39f'; c.fillRect(30, 90, 120, 200); c.fillStyle = '#9da9b5'; c.fillRect(470, 60, 110, 230); c.fillStyle = '#e8eef2'; for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { c.fillRect(44 + x * 34, 108 + y * 40, 20, 24); c.fillRect(484 + x * 32, 78 + y * 44, 18, 26); } c.fillStyle = '#5b636b'; c.fillRect(0, 290, W, 90); c.fillStyle = '#1b7fc2'; c.beginPath(); c.roundRect(180, 60, 240, 260, 18); c.fill(); c.fillStyle = '#0e1114'; c.fillRect(200, 74, 200, 58); c.fillStyle = '#ffb02e'; c.font = '800 46px system-ui'; c.textAlign = 'center'; c.fillText('370', 250, 119); c.font = '700 24px system-ui'; c.fillText('Coogee', 345, 112); c.fillStyle = '#cfe9f5'; c.fillRect(200, 142, 200, 92); c.fillStyle = '#fff'; c.fillRect(200, 250, 200, 12); c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(214, 284, 13, 0, 7); c.arc(386, 284, 13, 0, 7); c.fill(); c.fillStyle = '#111'; c.fillRect(196, 316, 40, 24); c.fillRect(364, 316, 40, 24); },
    book(c) { c.fillStyle = '#8a6a4a'; c.fillRect(0, 0, W, HT); c.fillStyle = '#fffdf6'; c.fillRect(40, 20, 520, 380); c.fillStyle = '#e4ddcc'; c.fillRect(296, 20, 8, 380); c.fillStyle = '#1b1b1b'; c.font = '800 30px Georgia, serif'; c.textAlign = 'left'; c.fillText('Chapter 4', 62, 66); c.font = '24px Georgia, serif'; ['The old map had', 'been folded so', 'many times that', 'the island was', 'almost gone. She', 'held it up to the', 'light and smiled.'].forEach((t, i) => c.fillText(t, 62, 112 + i * 38)); c.font = '24px Georgia, serif'; ['“There,” she said.', '“Under the letter', 'B. Can you see it', 'now?” He leaned', 'in. Two lines, as', 'thin as hairs,', 'crossed.'].forEach((t, i) => c.fillText(t, 322, 74 + i * 42)); },
    dots(c) { c.fillStyle = '#f5f1e8'; c.fillRect(0, 0, W, HT); let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const num = (x, y) => { const d = (x > 250 && x < 290 && y > 90 && y < 200) || (x > 250 && x < 370 && y > 170 && y < 205) || (x > 330 && x < 370 && y > 90 && y < 300); return d; }; for (let i = 0; i < 1500; i++) { const x = r() * W, y = r() * HT, q = 5 + r() * 9; if (Math.hypot((x - 300) / 1.1, y - 190) > 176) continue; const l = r() * 34; c.fillStyle = num(x, y) ? `rgb(${196 + l},${86 + l},${60 + l * 0.5})` : `rgb(${116 + l},${146 + l},${62 + l * 0.5})`; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } },
  };
  function sky(c, a, b) { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, HT); }
  function msg(c, x, y, w, h, bg, fg, t) { c.fillStyle = bg; c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill(); c.fillStyle = fg; c.font = '600 24px system-ui'; c.textAlign = 'left'; c.fillText(t, x + 15, y + 37); }
  function scene(id, mode) {
    const key = id + (mode || ''); if (cache[key]) return cache[key]; const v = document.createElement('canvas'); v.width = W; v.height = HT; const c = v.getContext('2d'); SCENES[id](c);
    if (mode === 'cvd') { // red-green colour blindness (no green cones), using the matrix from Machado and others, 2009, on raw pixel values
      const d = c.getImageData(0, 0, W, HT), a = d.data; for (let i = 0; i < a.length; i += 4) { const [r, g, b] = [a[i], a[i + 1], a[i + 2]]; a[i] = 0.367 * r + 0.861 * g - 0.228 * b; a[i + 1] = 0.28 * r + 0.673 * g + 0.047 * b; a[i + 2] = -0.012 * r + 0.043 * g + 0.969 * b; } c.putImageData(d, 0, 0);
    }
    return (cache[key] = v);
  }
  // A framed picture. o: { off: focus error in D, pupil, bright, flip, name, fog, hole, mode, blur }
  function view(x, y, w, h, id, o) {
    const q = o || {}, off = Math.max(0, Math.abs(q.off || 0) - M.SHARP * 0.8), blur = q.blur !== undefined ? q.blur : Math.min(40, off * 3.4 * (q.pupil || 4) / 4 * w / 300);
    on(c => {
      c.beginPath(); c.roundRect(x, y, w, h, 10); c.clip(); c.fillStyle = '#000'; c.fillRect(x, y, w, h); c.translate(x + w / 2, y + h / 2); if (q.flip) c.rotate(Math.PI); O.blurDraw(c, scene(id, q.mode), -w / 2 - blur, -h / 2 - blur, w + 2 * blur, h + 2 * blur, blur);
      if (q.fog) { c.fillStyle = `rgba(236,228,200,${q.fog})`; c.fillRect(-w / 2, -h / 2, w, h); }
      if (q.hole) { const g = c.createRadialGradient(0, 0, 8, 0, 0, w * 0.2); g.addColorStop(0, '#0a0707'); g.addColorStop(0.65, 'rgba(10,7,7,.95)'); g.addColorStop(1, 'rgba(10,7,7,0)'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); }
      const b = q.bright === undefined ? 1 : q.bright; if (b < 0.95) { c.fillStyle = `rgba(0,0,0,${Math.min(0.94, 1 - b * 0.95)})`; c.fillRect(-w / 2, -h / 2, w, h); } if (b > 1.15) { c.fillStyle = `rgba(255,255,245,${Math.min(0.94, (b - 1) * 0.16)})`; c.fillRect(-w / 2, -h / 2, w, h); }
    });
    on(c => { c.beginPath(); c.roundRect(x, y, w, h, 10); c.strokeStyle = q.edge || '#8a97a3'; c.lineWidth = 3; c.stroke(); }); if (q.name) text(q.name, x + w / 2, y - 16, 18, GOLD, 'center', 800);
  }

  // ---- A slice through the cornea, for laser surgery. Outside is at the top. ----
  const MM = 68, UM = 0.3, CX = 520, TOP = 112, EPI = 50, FLAPW = 4.7;
  const sagY = x => 3.5 * x * x;
  // o: { thick, where, amount, cut: 0 to 1, lift: 0 to 1, laser: x in mm or null, labels }
  function slice(o) {
    const xs = Array.from({ length: 111 }, (_, i) => -5.5 + i * 0.1), depth = x => (o.where ? M.profile(o.where, x) * o.amount * M.PER_D * o.cut * UM : 0), inF = x => Math.abs(x) <= FLAPW + 0.01, X = x => CX + x * MM;
    const top = (x, d) => TOP + sagY(x) + d * UM, flapD = x => (inF(x) ? M.FLAP : M.FLAP), strip = (c, f, g, list) => { c.beginPath(); list.forEach((x, i) => (i ? c.lineTo(X(x), f(x)) : c.moveTo(X(x), f(x)))); [...list].reverse().forEach(x => c.lineTo(X(x), g(x))); c.closePath(); };
    const bed = x => top(x, flapD(x)) + depth(x), bot = x => top(x, o.thick), ins = xs.filter(inF);
    on(c => {
      // outside the flap: surface layer and stroma
      [xs.filter(x => x <= -FLAPW + 0.05), xs.filter(x => x >= FLAPW - 0.05)].forEach(l => { strip(c, x => top(x, 0), x => top(x, EPI), l); c.fillStyle = '#f2b6a0'; c.fill(); strip(c, x => top(x, EPI), bot, l); c.fillStyle = '#9fd4ea'; c.fill(); });
      strip(c, bed, bot, ins); c.fillStyle = '#9fd4ea'; c.fill();
      c.strokeStyle = 'rgba(40,110,140,.28)'; c.lineWidth = 1.5; for (let k = 1; k < 9; k++) { c.beginPath(); let pen = false; xs.forEach(x => { const y = top(x, M.FLAP + k * (o.thick - M.FLAP) / 9); if (y > bed(x) + 2) { pen ? c.lineTo(X(x), y) : c.moveTo(X(x), y); pen = true; } else pen = false; }); c.stroke(); }
      c.beginPath(); xs.forEach(x => c.lineTo(X(x), bot(x))); c.strokeStyle = '#7a5ea8'; c.lineWidth = 7; c.stroke();
      if (o.where && o.cut > 0) { c.beginPath(); ins.forEach(x => c.lineTo(X(x), top(x, M.FLAP) + (o.lift ? 0 : -M.FLAP * UM))); c.setLineDash([6, 6]); c.strokeStyle = '#ffb27a'; c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
      // the flap, hinged on the right
      const hx = X(FLAPW), hy = top(FLAPW, M.FLAP); c.translate(hx, hy); c.rotate(o.lift * 1.25); c.translate(-hx, -hy);
      const sink = x => depth(x) * (1 - o.lift); strip(c, x => top(x, 0) + sink(x), x => top(x, EPI) + sink(x), ins); c.fillStyle = '#f2b6a0'; c.fill(); strip(c, x => top(x, EPI) + sink(x), x => top(x, M.FLAP) + sink(x), ins); c.fillStyle = '#86c3de'; c.fill();
      if (o.lift < 0.02) { c.beginPath(); ins.forEach(x => c.lineTo(X(x), top(x, M.FLAP) + sink(x))); c.strokeStyle = 'rgba(30,70,95,.5)'; c.lineWidth = 1.5; c.stroke(); }
    });
    if (o.laser !== null && o.laser !== undefined) { const x = X(o.laser), y = bed(o.laser); line([[x, 40], [x, y]], 'rgba(190,90,255,.35)', 12); line([[x, 40], [x, y]], '#d9a3ff', 3); dot(x, y, 7, '#fff'); }
    if (o.labels) { const e = X(-5.5) - 8; text('outside', CX, 62, 17, PALE); text('surface layer', e - 2, top(-5.5, 20), 16, '#f6c9b8', 'right', 700); text('middle layer', e - 2, top(-5.5, 190), 16, '#bfe6f7', 'right', 700); text('(stroma)', e - 2, top(-5.5, 190) + 20, 16, '#bfe6f7', 'right', 700); }
    return { bed, bot, X };
  }
  root.EyeDraw = { PALE, GOLD, RAY, INK, on, title, eye, glass, partLabels, LABELS, view, slice, scene };
})(window);
