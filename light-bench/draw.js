// Light Bench: pictures on the Stage canvas (1000 x 640).
(function (root) {
  'use strict';
  const S = root.Stage, O = root.Optics, M = root.BenchModel, { text, line, box, dot } = S;
  const PALE = '#cfe3ef', GOLD = '#ffd166', RAY = '#ffe27a', GHOST = '#8fd3ff';
  const on = f => { const c = S.ctx; c.save(); f(c); c.restore(); };
  const path = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
  const title = t => text(t, 500, 28, 26, GOLD, 'center', 800);

  function grid(numbers) { // a faint 1 cm grid, like the paper under a ray box
    on(c => { c.strokeStyle = 'rgba(160,200,225,.07)'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= 1000; x += M.CM) { c.moveTo(x, 0); c.lineTo(x, 640); } for (let y = 20; y <= 640; y += M.CM) { c.moveTo(0, y); c.lineTo(1000, y); } c.stroke(); });
    if (numbers) { line([[40, 612], [40 + 5 * M.CM, 612]], PALE, 3); line([[40, 604], [40, 620]], PALE, 3); line([[40 + 5 * M.CM, 604], [40 + 5 * M.CM, 620]], PALE, 3); text('5 cm', 40 + 2.5 * M.CM, 594, 16, PALE, 'center', 700); }
  }
  function piece(p, sel) {
    const pts = O.outline(p).map(([x, y]) => O.toWorld(p, x, y));
    on(c => {
      c.lineJoin = 'round'; path(c, pts); c.closePath();
      if (p.kind === 'wall') { c.fillStyle = '#6b4a3a'; c.fill(); c.strokeStyle = '#a47b64'; c.lineWidth = 2; c.stroke(); return; }
      const mirror = p.kind === 'flat' || p.kind === 'mirror';
      c.fillStyle = mirror ? '#4b5c6b' : 'rgba(150,215,245,.26)'; c.fill();
      c.strokeStyle = sel ? GOLD : mirror ? '#6f8394' : '#bfe6f7'; c.lineWidth = sel ? 3 : 2; c.stroke();
      if (mirror) { const n = p.kind === 'flat' ? [[0, -O.H], [0, O.H]] : O.outline(p).slice(0, 17); path(c, n.map(([x, y]) => O.toWorld(p, x, y))); c.strokeStyle = '#f4fbff'; c.lineWidth = 4; c.stroke(); }
    });
  }
  const HANDLE = 112;
  function handle(p) { const [x, y] = O.toWorld(p, 0, -HANDLE), [a, b] = O.toWorld(p, 0, -84); line([[a, b], [x, y]], GOLD, 2, [4, 4]); dot(x, y, 11, GOLD); text('↻', x, y + 1, 18, '#1b2a36', 'center', 800); }
  function rayBox(b, sel) {
    on(c => { c.translate(b.x, b.y); c.rotate(b.a * O.RAD); c.fillStyle = '#37495a'; c.strokeStyle = sel ? GOLD : '#7f95a6'; c.lineWidth = sel ? 3 : 2; c.beginPath(); c.roundRect(-84, -52, 82, 104, 10); c.fill(); c.stroke(); c.shadowColor = '#fff3b0'; c.shadowBlur = 24; c.fillStyle = b.white ? '#fff' : '#ffe58a'; c.beginPath(); c.arc(-48, 0, 15, 0, 7); c.fill(); });
  }
  const boxHandle = b => { const c = Math.cos(b.a * O.RAD), s = Math.sin(b.a * O.RAD); return [b.x - 43 * c + 78 * s, b.y - 43 * s - 78 * c]; };

  function arrow(a, b, col, t) { // small arrowhead part of the way along a stretch of ray
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 46) return; const d = Math.min(l * (t || 0.5), 160), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, x = a[0] + ux * d, y = a[1] + uy * d;
    on(c => { c.fillStyle = col; c.beginPath(); c.moveTo(x + ux * 9, y + uy * 9); c.lineTo(x - ux * 5 - uy * 6, y - uy * 5 + ux * 6); c.lineTo(x - ux * 5 + uy * 6, y - uy * 5 - ux * 6); c.closePath(); c.fill(); });
  }
  // upTo: 0 to 1, how much of each path to show (for tests that play out).
  function rays(ts, upTo) {
    const white = ts.some(t => t.rgb);
    on(c => {
      c.lineCap = 'round'; c.lineJoin = 'round'; if (white) c.globalCompositeOperation = 'lighter';
      ts.forEach(t => {
        let pts = t.pts; if (upTo !== undefined && upTo < 1) pts = cut(pts, upTo * 1900);
        if (white) { path(c, pts); c.strokeStyle = `rgb(${t.rgb.map(v => Math.min(255, v * 2.3))})`; c.lineWidth = 4; c.stroke(); return; }
        path(c, pts); c.strokeStyle = 'rgba(255,226,122,.2)'; c.lineWidth = 9; c.stroke(); path(c, pts); c.strokeStyle = RAY; c.lineWidth = 2.5; c.stroke();
      });
    });
    if (!white) ts.forEach(t => { const pts = upTo !== undefined && upTo < 1 ? cut(t.pts, upTo * 1900) : t.pts; for (let i = 0; i < pts.length - 1; i++) arrow(pts[i], pts[i + 1], RAY); });
  }
  function cut(pts, len) { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l >= len) { out.push([a[0] + (b[0] - a[0]) * len / l, a[1] + (b[1] - a[1]) * len / l]); return out; } out.push(b); len -= l; } return out; }
  // Where the rays seem to come from: dashed lines drawn backwards.
  function back(ts, to) { ts.forEach(t => { const e = t.pts[t.pts.length - 2]; line([e, [to.x, to.y]], GHOST, 1.6, [7, 7]); }); dot(to.x, to.y, 6, GHOST); }

  // The normal (dashed) and the two angles at each surface that one ray meets.
  function angles(t, numbers) {
    t.hits.forEach((h, k) => {
      if (h.angIn < 2) return; // straight on: nothing to measure
      const [x, y] = t.pts[h.i], L = 62; line([[x - h.nx * L, y - h.ny * L], [x + h.nx * L, y + h.ny * L]], '#ff9ecb', 2, [6, 5]);
      const flip = h.kind === 'in' || h.kind === 'out', from = t.pts[h.i - 1], to = t.pts[h.i + 1];
      [[from, 1, h.angIn], [to, flip ? -1 : 1, h.angOut]].forEach(([p, s, a]) => {
        const l = Math.hypot(p[0] - x, p[1] - y) || 1, a1 = Math.atan2(h.ny * s, h.nx * s), a2 = Math.atan2((p[1] - y) / l, (p[0] - x) / l); let d = a2 - a1; d = Math.atan2(Math.sin(d), Math.cos(d));
        on(c => { c.strokeStyle = '#ff9ecb'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 30, a1, a1 + d, d < 0); c.stroke(); });
        if (numbers !== false) { const m = a1 + d / 2 + (Math.abs(d) < 0.35 ? Math.sign(d || 1) * 0.35 : 0), r = 52 + (k % 2) * 14; text(`${Math.round(a)}°`, x + Math.cos(m) * r, y + Math.sin(m) * r, 16, '#ffc4e0', 'center', 800); }
      });
    });
  }
  function star(x, y, hit) {
    on(c => { c.translate(x, y); c.fillStyle = hit ? '#7ef0a0' : GOLD; c.shadowColor = c.fillStyle; c.shadowBlur = hit ? 26 : 10; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 18, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); });
  }

  // ---- Candle, used for images. h: height, negative is upside down. ----
  function candle(c, x, y, h, ghost) {
    const k = h / 100; c.save(); c.translate(x, y); c.scale(Math.abs(k), k); c.globalAlpha *= ghost ? 0.5 : 1;
    c.fillStyle = '#e9425b'; c.fillRect(-13, -62, 26, 62); c.fillStyle = '#fff'; c.fillRect(-13, -62, 7, 62); c.fillStyle = '#ff8a9b'; c.beginPath(); c.ellipse(0, -62, 13, 4, 0, 0, 7); c.fill(); c.fillStyle = '#3a2a1a'; c.fillRect(-1.5, -71, 3, 10);
    const g = c.createLinearGradient(0, -100, 0, -66); g.addColorStop(0, '#ff8a1f'); g.addColorStop(1, '#ffef8a'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -100); c.bezierCurveTo(13, -82, 11, -66, 0, -66); c.bezierCurveTo(-11, -66, -13, -82, 0, -100); c.fill(); c.restore();
  }
  // A lens or mirror standing on the axis. half: half height.
  function standing(dev, x, y, half, f) {
    const mirror = dev === 'flat' || dev.endsWith('M'), bend = dev === 'flat' ? 0 : Math.min(30, 190 / f) * (dev.startsWith('convex') ? 1 : -1);
    on(c => {
      c.beginPath();
      if (mirror) { c.moveTo(x - (bend > 0 ? -bend : 0), y - half); c.quadraticCurveTo(x - bend * 1.0, y, x + (bend > 0 ? bend : 0), y + half); c.strokeStyle = '#5c7080'; c.lineWidth = 14; c.stroke(); c.translate(-6, 0); c.strokeStyle = '#f4fbff'; c.lineWidth = 4; c.stroke(); return; }
      if (bend > 0) { c.moveTo(x, y - half); c.quadraticCurveTo(x + bend * 1.6, y, x, y + half); c.quadraticCurveTo(x - bend * 1.6, y, x, y - half); } else { const e = 7 - bend; c.moveTo(x - e, y - half); c.lineTo(x + e, y - half); c.quadraticCurveTo(x + 7 + bend * 0.9, y, x + e, y + half); c.lineTo(x - e, y + half); c.quadraticCurveTo(x - 7 - bend * 0.9, y, x - e, y - half); }
      c.closePath(); c.fillStyle = 'rgba(150,215,245,.3)'; c.fill(); c.strokeStyle = '#bfe6f7'; c.lineWidth = 2; c.stroke();
    });
  }
  function eye(x, y, k) { on(c => { c.translate(x, y); c.scale(k || 1, k || 1); c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#8a97a3'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(-21, 0, 6, 13, 0, 0, 7); c.fillStyle = '#4f86c9'; c.fill(); c.beginPath(); c.ellipse(-24, 0, 3, 7, 0, 0, 7); c.fillStyle = '#000'; c.fill(); }); }

  // ---- What you see through the telescope. 20 pixels = 1 degree in the view, so it is 16 degrees wide. ----
  const VIEW = 320, off = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let moonPic = null;
  function moon() { // as seen from Australia, so the bright crater Tycho is near the top
    if (moonPic) return moonPic; moonPic = off(300, 300); const c = moonPic.getContext('2d'), r = rng(11);
    c.beginPath(); c.arc(150, 150, 148, 0, 7); c.clip(); const g = c.createRadialGradient(130, 130, 20, 150, 150, 150); g.addColorStop(0, '#f3f0e6'); g.addColorStop(1, '#b9b4a6'); c.fillStyle = g; c.fillRect(0, 0, 300, 300);
    c.fillStyle = 'rgba(96,98,104,.5)'; [[206, 190, 40, 34], [196, 232, 36, 26], [112, 236, 46, 34], [232, 158, 26, 22], [252, 200, 15, 12], [62, 180, 40, 60], [122, 122, 30, 20], [78, 128, 20, 18]].forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, y, a, b, 0.3, 0, 7); c.fill(); });
    for (let i = 0; i < 190; i++) { const x = r() * 300, y = r() * 300, s = 1.5 + r() * r() * 9; c.beginPath(); c.arc(x, y, s, 0, 7); c.fillStyle = 'rgba(80,78,72,.25)'; c.fill(); c.beginPath(); c.arc(x + s * 0.2, y + s * 0.2, s * 0.8, 0, 7); c.fillStyle = 'rgba(255,253,244,.35)'; c.fill(); }
    c.strokeStyle = 'rgba(255,255,250,.35)'; c.lineWidth = 2.5; for (let i = 0; i < 13; i++) { const a = i * 0.483, l = 36 + r() * 62; c.beginPath(); c.moveTo(160, 40); c.lineTo(160 + Math.cos(a) * l, 40 + Math.sin(a) * l); c.stroke(); } c.beginPath(); c.arc(160, 40, 7, 0, 7); c.fillStyle = '#fffef6'; c.fill();
    return moonPic;
  }
  // The brightest stars of the Pleiades: degrees east and north of the middle, and magnitude.
  const PLEIADES = [[0, 0, 2.9], [-0.38, 0.01, 3.7], [-0.29, 0.26, 3.9], [-0.35, 0.36, 4.3], [-0.15, -0.16, 4.1], [0.38, -0.05, 3.6], [0.39, 0.03, 5.1], [-0.46, 0.19, 5.5]];
  const FAINT = (() => { const r = rng(4); return Array.from({ length: 90 }, () => { const a = r() * 6.283, d = 1.25 * Math.sqrt(r()); return [Math.cos(a) * d, Math.sin(a) * d, 5.6 + 3.6 * Math.sqrt(r())]; }); })();
  const starsSeen = (wide, mag) => [...PLEIADES, ...FAINT].filter(s => s[2] < limit(wide) && Math.hypot(s[0], s[1]) * mag < 8).length;
  const limit = wide => 5.6 + 5 * Math.log10(wide / 3) + 0.9;
  const pic = off(VIEW * 2, VIEW * 2);
  function paint(target, mag, wide) {
    const c = pic.getContext('2d'), W = VIEW * 2, deg = 40 * mag; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = target === 'ship' ? '#9fd0ee' : '#04070d'; c.fillRect(0, 0, W, W); c.translate(W / 2, W / 2);
    const star = (x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col || '#fff'; c.fill(); };
    if (target === 'moon') { const d = 0.52 * deg; c.drawImage(moon(), -d / 2, -d / 2, d, d); } else if (target === 'jupiter') {
      const d = Math.max(7, 0.0125 * deg * 2.2); c.save(); c.rotate(0.4); star(0, 0, d / 2, '#f5dfbf'); if (d > 9) { c.fillStyle = 'rgba(150,95,60,.7)'; c.fillRect(-d * 0.44, -d * 0.18, d * 0.88, d * 0.1); c.fillRect(-d * 0.44, d * 0.08, d * 0.88, d * 0.1); }
      [-0.155, -0.066, 0.045, 0.098].forEach((m, i) => { c.globalAlpha = Math.min(1, mag / 9); if (mag > 3) star(m * deg * 0.95, 0, 3.4 + (i === 0 ? 0.6 : 0)); }); c.restore();
    } else if (target === 'stars') [...PLEIADES, ...FAINT].forEach(([x, y, m]) => { if (m < limit(wide)) star(x * deg, -y * deg, Math.max(1.6, Math.min(7, 2 + (limit(wide) - m) * 0.95)), m < 5 ? '#dce9ff' : '#fff'); });
    else { // a ship 0.9 degrees long on the horizon
      c.fillStyle = '#2f6f96'; c.fillRect(-W, 0, W * 2, W); const k = 0.9 * deg / 200; c.scale(k, k); c.fillStyle = '#7a3b2a'; c.beginPath(); c.moveTo(-100, -26); c.lineTo(100, -26); c.lineTo(78, 8); c.lineTo(-80, 8); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(30, -64, 52, 38); c.fillStyle = '#35506a'; [38, 54, 70].forEach(x => c.fillRect(x, -56, 8, 8)); c.fillStyle = '#d9a13b'; c.fillRect(-4, -130, 5, 104); c.fillStyle = '#fbfbf5'; c.beginPath(); c.moveTo(-8, -124); c.lineTo(-8, -38); c.lineTo(-76, -38); c.closePath(); c.fill(); c.fillStyle = '#e0322b'; c.beginPath(); c.moveTo(1, -130); c.lineTo(34, -120); c.lineTo(1, -110); c.closePath(); c.fill();
    }
    return pic;
  }
  function view(x, y, r, o) { // o: { target, mag, flip, wide, wrong }
    const src = paint(o.target, o.mag, o.wide), blur = Math.min(46, Math.max(0, Math.abs(o.wrong) - 0.35) * 2.4);
    on(c => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#000'; c.fill(); c.clip(); c.translate(x, y); if (o.flip) c.rotate(Math.PI); O.blurDraw(c, src, -r, -r, 2 * r, 2 * r, blur); });
    on(c => { c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = '#8a97a3'; c.lineWidth = 6; c.stroke(); });
  }
  root.BenchDraw = { PALE, GOLD, RAY, GHOST, on, title, grid, piece, handle, HANDLE, rayBox, boxHandle, rays, back, angles, star, candle, standing, eye, view, starsSeen, arrow };
})(window);
