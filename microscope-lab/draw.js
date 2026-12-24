// Microscope Lab: pictures. view() is what you see down the eyepiece; scope() is the microscope itself.
(function (root) {
  'use strict';
  const M = root.ScopeModel, S = root.Stage, { text, line, box, dot } = S;
  const GOLD = '#ffd166', PALE = '#cfe3ee';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  // ---- specimens, drawn in mm on context c. d: { x0, x1, y0, y1 } visible area, obj, stain, t ------------
  const range = (a, b) => { const o = []; for (let i = Math.floor(a); i <= Math.ceil(b); i++) o.push(i); return o; };
  const blob = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fillStyle = fill; c.fill(); };
  const SPEC = {
    e(c, d) {
      c.fillStyle = '#f3eee0'; c.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); c.lineCap = 'round';
      for (let n = 0; n < 900; n++) { // paper fibres
        const x = (M.hash(n, 1) - 0.5) * 7, y = (M.hash(n, 2) - 0.5) * 7; if (x < d.x0 - 0.5 || x > d.x1 + 0.5 || y < d.y0 - 0.5 || y > d.y1 + 0.5) continue;
        const a = M.hash(n, 3) * 6.28, l = 0.2 + M.hash(n, 4) * 0.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 0.05, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
        c.strokeStyle = n % 3 ? 'rgba(150,135,100,.28)' : 'rgba(255,255,255,.7)'; c.lineWidth = 0.012 + 0.012 * M.hash(n, 5); c.stroke();
      }
      c.fillStyle = '#1b1b20'; c.save(); c.scale(0.01, 0.01); c.font = '700 210px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('e', 0, 50); c.restore();
      for (let n = 0; n < 420; n++) { // ink doesn't cover the paper perfectly
        const a = M.hash(n, 8) * 6.28, q = 0.2 + 0.42 * M.hash(n, 9), x = Math.cos(a) * q, y = Math.sin(a) * q; if (x < d.x0 || x > d.x1 || y < d.y0 || y > d.y1) continue;
        blob(c, x, y, 0.003 + 0.006 * M.hash(n, 10), 'rgba(235,228,210,.55)');
      }
    },
    onion(c, d) {
      const st = d.stain, K = d.kind || M.ONION; c.fillStyle = st ? '#f7e3a8' : '#fbfaf2'; c.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0);
      const wall = st ? '#a8671c' : 'rgba(150,152,140,.55)', w = Math.max(0.0035, 0.008 - (d.obj === 40 ? 0.003 : 0));
      range(d.y0 / K.H - 1, d.y1 / K.H).forEach(r => range((d.x0 + (d.even ? 0.9 : 0)) / K.L - 2, (d.x1 + (d.even ? 0.9 : 0)) / K.L + 1).forEach(i => {
        const b = d.even ? { x0: i * K.L - 0.9, x1: (i + 1) * K.L - 0.9, y0: (r - 0.5) * K.H, y1: (r + 0.5) * K.H } : M.brick(M.ONION, r, i); if (b.x1 < d.x0 || b.x0 > d.x1) return;
        const v = M.hash(r, i, 5), sl = k => (d.even ? 0 : (M.hash(r, k, 6) - 0.5) * 0.03), a0 = sl(i), a1 = sl(i + 1); c.beginPath(); c.moveTo(b.x0 + a0, b.y0); c.lineTo(b.x1 + a1, b.y0); c.lineTo(b.x1 - a1, b.y1); c.lineTo(b.x0 - a0, b.y1); c.closePath();
        c.fillStyle = st ? `rgba(${226 + v * 14},${168 + v * 26},${70 + v * 30},.62)` : `rgba(238,240,232,${0.3 + v * 0.3})`; c.fill(); c.strokeStyle = wall; c.lineWidth = w; c.stroke();
        if (d.obj === 40) { c.strokeStyle = st ? 'rgba(120,70,10,.45)' : 'rgba(160,160,150,.35)'; c.lineWidth = 0.001; c.beginPath(); c.moveTo(b.x0 + a0 + 0.006, b.y0 + 0.005); c.lineTo(b.x1 + a1 - 0.006, b.y0 + 0.005); c.lineTo(b.x1 - a1 - 0.006, b.y1 - 0.005); c.lineTo(b.x0 - a0 + 0.006, b.y1 - 0.005); c.closePath(); c.stroke(); for (let k = 0; k < 40; k++) blob(c, b.x0 + (b.x1 - b.x0) * M.hash(r * 9 + i, k, 1), b.y0 + (b.y1 - b.y0) * M.hash(r * 9 + i, k, 2), 0.0007, st ? 'rgba(130,80,20,.4)' : 'rgba(150,150,140,.35)'); }
        const n = d.even ? { x: b.x0 + K.L * (0.25 + 0.5 * v), y: b.y0 + 0.018, r: 0.0085 } : M.onionNucleus(r, i);
        blob(c, n.x, n.y, n.r, st ? 'rgba(122,62,12,.85)' : 'rgba(170,172,160,.4)'); if (d.obj === 40) blob(c, n.x + 0.002, n.y - 0.001, 0.0022, st ? '#4d2405' : 'rgba(140,140,130,.5)');
      }));
    },
    cheek(c, d) {
      const st = d.stain; c.fillStyle = st ? '#eef5fb' : '#fbfaf4'; c.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0);
      const g = M.CHEEK.gap;
      range(d.y0 / g - 1, d.y1 / g).forEach(r => range(d.x0 / g - 1, d.x1 / g).forEach(i => {
        const q = M.cheekCell(r, i); if (!q) return; const p = q.pts, mid = k => { const a = p[k % 9], b = p[(k + 1) % 9]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
        c.beginPath(); c.moveTo(...mid(0)); for (let k = 1; k <= 9; k++) c.quadraticCurveTo(...p[k % 9], ...mid(k)); c.closePath();
        c.fillStyle = st ? 'rgba(120,170,220,.5)' : 'rgba(225,225,215,.45)'; c.fill(); c.strokeStyle = st ? 'rgba(50,95,160,.75)' : 'rgba(165,165,155,.6)'; c.lineWidth = 0.0013; c.stroke();
        if (d.obj > 4) for (let k = 0; k < 26; k++) { const a = M.hash(r * 17 + i, k, 3) * 6.28, u = q.R * 0.75 * Math.sqrt(M.hash(r * 17 + i, k, 4)); blob(c, q.x + Math.cos(a) * u, q.y + Math.sin(a) * u, 0.0008, st ? 'rgba(50,90,150,.5)' : 'rgba(150,150,140,.4)'); }
        blob(c, q.nx, q.ny, q.nr, st ? '#1d3f86' : 'rgba(165,165,155,.6)');
      }));
    },
    weed(c, d) {
      const K = M.WEED, st = d.stain; c.fillStyle = st ? '#e2cf94' : '#eef7dc'; c.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0);
      const kc = d.obj === 4 ? 0 : M.GREENS;
      range(d.y0 / K.H - 1, d.y1 / K.H).forEach(r => range(d.x0 / K.L - 2, d.x1 / K.L + 1).forEach(i => {
        const b = M.brick(K, r, i); if (b.x1 < d.x0 || b.x0 > d.x1) return; const v = M.hash(r, i, 6);
        c.fillStyle = st ? (d.obj === 4 ? '#7a6a35' : 'rgba(190,165,90,.6)') : d.obj === 4 ? `rgb(${105 + v * 25},${165 + v * 25},${70 + v * 20})` : `rgba(${190 + v * 20},${226 + v * 12},${150 + v * 20},.75)`; c.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
        c.strokeStyle = st ? '#5d4a18' : '#5f8a3c'; c.lineWidth = 0.0026; c.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
        for (let k = 0; k < kc; k++) { const p = M.chloroplast(r, i, k, st ? 0 : d.t); blob(c, p.x, p.y, 0.0032, st ? '#2b2a1a' : k % 2 ? '#2f8a2b' : '#3f9d38'); if (d.obj === 40 && !st) blob(c, p.x - 0.0008, p.y - 0.0008, 0.001, 'rgba(190,240,150,.5)'); }
      }));
    },
    hair(c, d) {
      c.fillStyle = '#fbfaf4'; c.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); const W = (d.kind && d.kind.w) || M.HAIR, step = d.obj === 40 ? 0.01 : 0.05, xs = []; for (let x = d.x0 - 0.1; x <= d.x1 + 0.1; x += step) xs.push(x);
      const path = (off, w, col) => { c.beginPath(); xs.forEach((x, k) => c[k ? 'lineTo' : 'moveTo'](x, M.hairY(x) + off)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
      path(0, W, '#4a2c17'); path(0, W * 0.82, '#7d4d28'); path(0, W * 0.5, '#9a6536'); path(0, W * 0.14, '#5e3a1e');
      if (d.obj > 4) { c.strokeStyle = 'rgba(50,28,12,.4)'; c.lineWidth = 0.0011; range(d.x0 / 0.014, d.x1 / 0.014).forEach(k => { const x = k * 0.014, y = M.hairY(x), h = W / 2; c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + 0.012 + 0.006 * M.hash(k, 1), y + (M.hash(k, 2) - 0.5) * 0.02, x, y + h); c.stroke(); }); }
    },
    ruler(c, d) {
      c.fillStyle = '#eef6fa'; c.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); c.fillStyle = '#22303a';
      range(-6, 6).forEach(k => c.fillRect(k - 0.03, -3, 0.06, 6));
    },
    pond(c, d) {
      c.fillStyle = '#eef6e6'; c.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0);
      for (let n = 0; n < 160; n++) { const x = (M.hash(n, 31) - 0.5) * 8, y = (M.hash(n, 32) - 0.5) * 8; blob(c, x, y, 0.004 + 0.012 * M.hash(n, 33), n % 3 ? 'rgba(120,130,80,.35)' : 'rgba(90,150,60,.55)'); }
      [[-2.4, -1.5, 0.35], [-1.2, 1.9, -0.5], [1.6, 1.5, 0.15], [1.9, -1.6, 1.2]].forEach(([x, y, a], n) => { // threads of green algae
        c.save(); c.translate(x, y); c.rotate(a); const w = 0.07; c.fillStyle = 'rgba(200,235,170,.6)'; c.strokeStyle = '#6f9a48'; c.lineWidth = 0.004;
        range(0, 9).forEach(k => { c.fillRect(k * 0.16, 0, 0.16, w); c.strokeRect(k * 0.16, 0, 0.16, w); }); c.beginPath(); for (let u = 0; u <= 1.6; u += 0.01) c.lineTo(u, w / 2 + Math.sin(u * 42 + n) * w * 0.36); c.strokeStyle = '#2f8a2b'; c.lineWidth = 0.013; c.stroke(); c.restore();
      });
      M.CREATURES.forEach((_, n) => {
        const p = M.creature(n, d.t || 0), L = p.len; c.save(); c.translate(p.x, p.y); c.rotate(p.dir); const body = () => { c.beginPath(); c.moveTo(-L / 2, 0); c.bezierCurveTo(-L * 0.45, -L * 0.24, L * 0.3, -L * 0.24, L / 2, -L * 0.02); c.bezierCurveTo(L * 0.4, L * 0.16, -L * 0.35, L * 0.2, -L / 2, 0); c.closePath(); };
        c.strokeStyle = 'rgba(90,110,90,.55)'; c.lineWidth = 0.0016; for (let k = 0; k < 44; k++) { const a = k / 44 * 6.283, s = Math.sin((d.t || 0) * 9 + k) * 0.05; c.beginPath(); c.moveTo(Math.cos(a) * L * 0.47, Math.sin(a) * L * 0.16); c.lineTo(Math.cos(a + s) * L * 0.55, Math.sin(a + s) * L * 0.225); c.stroke(); }
        body(); c.fillStyle = 'rgba(196,212,190,.92)'; c.fill(); c.strokeStyle = '#6d8068'; c.lineWidth = 0.003; c.stroke();
        for (let k = 0; k < 12; k++) blob(c, (M.hash(k, n, 1) - 0.5) * L * 0.65, (M.hash(k, n, 2) - 0.5) * L * 0.18, L * 0.022, k % 2 ? 'rgba(110,150,80,.7)' : 'rgba(150,140,110,.6)');
        c.beginPath(); c.ellipse(0, 0, L * 0.11, L * 0.06, 0.3, 0, 7); c.fillStyle = 'rgba(110,120,115,.75)'; c.fill(); blob(c, -L * 0.3, 0, L * 0.035, 'rgba(255,255,255,.85)'); blob(c, L * 0.28, -L * 0.03, L * 0.035, 'rgba(255,255,255,.85)'); c.restore();
      });
    },
  };
  function bubbles(c, list) {
    list.forEach(([x, y, r]) => { const g = c.createRadialGradient(x, y, r * 0.55, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.96)'); g.addColorStop(0.45, 'rgba(225,230,232,.96)'); g.addColorStop(0.72, 'rgba(30,34,38,.97)'); g.addColorStop(0.9, 'rgba(8,10,12,1)'); g.addColorStop(1, 'rgba(90,96,100,.9)'); blob(c, x, y, r, g); });
  }

  // Blur by shrinking and growing the picture in small steps (works in every browser, unlike canvas filters).
  const pool = [];
  function soften(src, amount) {
    if (amount <= 1.05) return src; const n = Math.ceil(Math.log2(amount)), step = k => (k < n ? 2 ** k : amount);
    let from = src; const sizes = [[src.width, src.height]];
    const at = (k, w, h) => { const p = pool[k] || (pool[k] = mk(1, 1)); p.width = Math.max(1, Math.round(w)); p.height = Math.max(1, Math.round(h)); return p; };
    for (let k = 1; k <= n; k++) { sizes.push([src.width / step(k), src.height / step(k)]); const to = at(k, ...sizes[k]); to.getContext('2d').drawImage(from, 0, 0, to.width, to.height); from = to; }
    for (let k = n - 1; k >= 0; k--) { const to = at(20 + k, ...sizes[k]); to.getContext('2d').drawImage(from, 0, 0, to.width, to.height); from = to; }
    return from;
  }

  // What you see down the eyepiece.
  // s: { spec, obj, x, y, z, light, stain, t, bubbles, thick, dry, open, even, kind, upright, cover (0 to 1: lens not clicked in), broken, focusFree }
  const cache = {};
  const still = s => !(s.spec === 'pond' || (s.spec === 'weed' && s.obj === 40 && !s.stain && !s.dry));
  function view(cx, cy, r, s) {
    const key = cx + ':' + r, px = Math.round(r * 2 * 1.5), mem = cache[key] || (cache[key] = { base: mk(px, px) }), scale = px / M.field(s.obj);
    const amount = s.z === undefined ? 0 : M.blur(s.obj, s.z) * r / 270 * 1.5;
    const id = JSON.stringify([s.spec, s.obj, s.x, s.y, s.stain, amount, s.bubbles, s.thick, s.dry, s.open, s.even, s.kind, s.upright, still(s) ? 0 : S.clock]);
    if (mem.id !== id) {
      mem.id = id; const c = mem.base.getContext('2d'), sg = s.upright ? 1 : -1, half = M.field(s.obj) / 2 * 1.05, x = s.x || 0, y = s.y || 0;
      const d = { x0: x - half, x1: x + half, y0: y - half, y1: y + half, obj: s.obj, stain: s.stain, t: s.t === undefined ? S.clock : s.t, even: s.even, kind: s.kind };
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, px, px);
      const base = () => c.setTransform(sg * scale, 0, 0, sg * scale, px / 2 - sg * x * scale, px / 2 - sg * y * scale);
      base(); SPEC[s.spec](c, d);
      if (s.thick) { // more layers of cells, out of focus and in each other's way
        const one = mk(px, px); one.getContext('2d').drawImage(mem.base, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply';
        [[7, 40, 23], [12, -60, 51], [18, 90, -70]].forEach(([b, dx, dy]) => c.drawImage(soften(one, b), dx - 100, dy - 100, px + 200, px + 200)); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(50,30,5,.35)'; c.fillRect(0, 0, px, px); base();
      }
      if (s.dry) { c.strokeStyle = 'rgba(40,36,28,.8)'; for (let n = 0; n < 70; n++) { c.lineWidth = half * 0.008 * (1 + 3 * M.hash(n, 71)); let a = x + (M.hash(n, 72) - 0.5) * 2 * half, b = y + (M.hash(n, 73) - 0.5) * 2 * half; c.beginPath(); c.moveTo(a, b); for (let k = 0; k < 5; k++) { a += (M.hash(n, k, 74) - 0.5) * half * 0.35; b += (M.hash(n, k, 75) - 0.5) * half * 0.2; c.lineTo(a, b); } c.stroke(); } }
      if (s.bubbles) bubbles(c, s.bubbles === true ? M.BUBBLES[s.spec] : s.bubbles);
      mem.out = soften(mem.base, amount);
      if (s.open) { const sharp = mk(px, px); sharp.getContext('2d').drawImage(mem.out, 0, 0); const soft = soften(sharp, 18), m = mk(px, px), mc = m.getContext('2d'); mc.drawImage(soft, 0, 0, px, px); mc.globalCompositeOperation = 'destination-in'; const g = mc.createRadialGradient(px * 0.5, px * 0.5, px * 0.12, px * 0.5, px * 0.5, px * 0.42); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); mc.fillStyle = g; mc.fillRect(0, 0, px, px); sharp.getContext('2d').drawImage(m, 0, 0); mem.out = sharp; }
    }
    const c = S.ctx, gl = s.light === undefined ? 0 : M.glare(s.obj, s.light);
    dot(cx, cy, r + 26, '#05080c'); dot(cx, cy, r + 12, '#0d141b');
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); c.drawImage(mem.out, cx - r, cy - r, r * 2, r * 2);
    if (s.broken) { c.strokeStyle = 'rgba(20,25,30,.85)'; for (let n = 0; n < 9; n++) { let a = n * 0.7, x = cx + r * 0.1, y = cy - r * 0.05; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (M.hash(n, k, 5) - 0.5) * 0.9; x += Math.cos(a) * r * 0.24; y += Math.sin(a) * r * 0.24; c.lineTo(x, y); } c.stroke(); } }
    if (gl < 0) { c.fillStyle = `rgba(6,6,4,${-gl * 0.9})`; c.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
    if (gl > 0) { c.fillStyle = `rgba(255,255,248,${gl * 0.92})`; c.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
    if (s.cover) { dot(cx + r * 2.1 * (1 - s.cover), cy, r * 1.15, '#040608'); }
    const g = c.createRadialGradient(cx, cy, r * 0.75, cx, cy, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = g; c.fillRect(cx - r, cy - r, 2 * r, 2 * r); c.restore();
  }
  // Place on the slide <-> place in the picture
  const toView = (cx, cy, r, s, x, y) => { const k = 2 * r / M.field(s.obj); return [cx - (x - s.x) * k, cy - (y - s.y) * k]; };
  const toSlide = (cx, cy, r, s, px, py) => { const k = 2 * r / M.field(s.obj); return [s.x - (px - cx) / k, s.y - (py - cy) / k]; };
  const tag = (t, x, y, tx, ty) => { S.ctx.font = '700 17px system-ui, sans-serif'; const w = S.ctx.measureText(t).width + 18; line([[x, y], [tx, ty]], '#fff', 4); line([[x, y], [tx, ty]], '#10202c', 2); dot(x, y, 4, '#10202c'); box(tx - w / 2, ty - 14, w, 28, 7, 'rgba(8,18,28,.88)'); text(t, tx, ty + 1, 17, '#fff', 'center', 700); };
  // Labels for the parts you can really see on each slide.
  function labels(cx, cy, r, s) {
    const V = (x, y) => toView(cx, cy, r, s, x, y), inside = ([a, b]) => Math.hypot(a - cx, b - cy) < r * 0.72;
    if (s.obj === 4 || (s.obj === 10 && s.spec !== 'onion')) return;
    if (s.spec === 'onion' || s.spec === 'weed') {
      const K = s.spec === 'onion' ? M.ONION : M.WEED, c = M.brickAt(K, s.x, s.y), mid = (c.x0 + c.x1) / 2;
      const w = V(Math.max(c.x0 + 0.01, Math.min(c.x1 - 0.01, s.x + M.field(s.obj) * 0.12)), c.y0); tag('cell wall', w[0], w[1], w[0] - r * 0.08, cy + r * 0.62);
      if (s.spec === 'onion') { let best = null; for (let a = c.r - 4; a <= c.r + 4; a++) for (let i = c.i - 2; i <= c.i + 2; i++) { const n = M.onionNucleus(a, i), v = V(n.x, n.y), dd = Math.hypot(v[0] - cx, v[1] - cy); if (inside(v) && (!best || dd < best[0])) best = [dd, v]; } if (best) tag('nucleus', ...best[1], best[1][0] + r * 0.2, cy - r * 0.6); } else { const p = M.chloroplast(c.r, c.i, 3, 0), v = V(p.x, p.y); if (inside(v)) tag('chloroplast', ...v, v[0], cy - r * 0.6); }
      return mid;
    }
    if (s.spec === 'cheek') { let best = null; const g = M.CHEEK.gap, r0 = Math.floor(s.y / g), i0 = Math.floor(s.x / g); for (let a = r0 - 2; a <= r0 + 2; a++) for (let i = i0 - 2; i <= i0 + 2; i++) { const q = M.cheekCell(a, i); if (!q) continue; const v = V(q.x, q.y), dd = Math.hypot(v[0] - cx, v[1] - cy); if (dd < r * 0.6 && (!best || dd < best[0])) best = [dd, q]; }
      if (best) { const q = best[1], n = V(q.nx, q.ny), e = q.pts.map((a, j) => { const b = q.pts[(j + 1) % 9]; return V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }).sort((a, b) => a[0] - b[0])[0]; tag('nucleus', ...n, n[0] + r * 0.15, Math.max(cy - r * 0.75, n[1] - r * 0.42)); tag('cell membrane', ...e, Math.max(cx - r * 0.5, e[0] - 20), Math.min(cy + r * 0.72, e[1] + r * 0.4)); const m = V(q.x - q.R * 0.45, q.y + q.R * 0.1); tag('cytoplasm', ...m, Math.min(cx + r * 0.55, m[0] + r * 0.3), Math.min(cy + r * 0.55, m[1] + r * 0.3)); } }
  }
  function scaleBar(cx, cy, r, obj) { const mm = { 4: 1, 10: 0.5, 40: 0.1 }[obj], w = mm * 2 * r / M.field(obj); box(cx - w / 2 - 12, cy + r - 62, w + 24, 42, 8, 'rgba(8,18,28,.82)'); line([[cx - w / 2, cy + r - 32], [cx + w / 2, cy + r - 32]], '#fff', 5); text(`${mm} mm`, cx, cy + r - 48, 16, '#fff', 'center', 700); }

  // ---- the microscope. Drawn in a 330 x 500 space, at (x, y), size k. ------------------------------------
  // s: { obj, z, light, x, broken, on: { part: true }, ghost: how far to dim the rest }
  const HIT = { eyepiece: [92, 4, 50, 44], objectives: [66, 224, 118, 92], stage: [20, 336, 196, 26], clips: [38, 316, 158, 20], coarse: [244, 274, 62, 62], fine: [252, 346, 48, 46], light: [84, 410, 82, 56], arm: [170, 100, 110, 160], base: [14, 466, 280, 34] };
  function scope(x, y, k, s) {
    const c = S.ctx, on = s.on || {}, obj = s.obj || 4; c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
    const metal = (x0, x1, a, b) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(0.35, b); g.addColorStop(1, a); return g; };
    const glow = p => { c.shadowColor = on[p] ? GOLD : 'transparent'; c.shadowBlur = on[p] ? 26 * k : 0; };
    const shape = (p, d, fill) => { glow(p); const q = new Path2D(d); c.fillStyle = fill; c.fill(q); c.shadowColor = 'transparent'; c.strokeStyle = on[p] ? GOLD : '#0b141c'; c.lineWidth = on[p] ? 4 : 2; c.stroke(q); };
    const rect = (p, a, b, w, h, r, fill) => { glow(p); c.beginPath(); c.roundRect(a, b, w, h, r); c.fillStyle = fill; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = on[p] ? GOLD : '#0b141c'; c.lineWidth = on[p] ? 4 : 2; c.stroke(); };
    const z = s.z === undefined ? 0 : s.z, drop = z > 0 ? -z * 5 : -z * 11, st = 340 + drop, L = s.light === undefined ? 3 : s.light;
    // arm and base
    shape('arm', 'M176 118 C262 118 292 190 288 280 L282 470 L222 470 L232 300 C234 220 214 176 168 172 Z', metal(170, 292, '#7e93a3', '#c3d2dc'));
    shape('base', 'M30 500 Q14 500 16 484 L22 474 Q26 466 38 466 L276 466 Q290 466 292 482 Q294 500 278 500 Z', metal(14, 294, '#53687a', '#93a8b8'));
    // light
    rect('light', 88, 426, 74, 42, 8, metal(88, 162, '#3f5160', '#7990a1')); glow('light'); c.beginPath(); c.ellipse(125, 426, 30, 8, 0, 0, 7); c.fillStyle = `rgba(255,244,190,${0.35 + L * 0.13})`; c.fill(); c.shadowColor = 'transparent';
    const beam = c.createLinearGradient(0, 426, 0, st); beam.addColorStop(0, `rgba(255,240,170,${0.12 + L * 0.13})`); beam.addColorStop(1, `rgba(255,240,170,${0.04 + L * 0.05})`); c.fillStyle = beam; c.beginPath(); c.moveTo(97, 424); c.lineTo(153, 424); c.lineTo(133, st + 12); c.lineTo(117, st + 12); c.fill();
    // stage, slide and clips
    rect('stage', 24, st, 200, 14, 4, metal(24, 224, '#2b3b48', '#5b7283')); c.fillStyle = '#fff2b8'; c.fillRect(115, st, 20, 3);
    const sx = 125 - (s.x || 0) * 4; if (!s.empty) { c.fillStyle = 'rgba(190,232,250,.9)'; c.strokeStyle = '#4c93b5'; c.lineWidth = 1.5; if (s.broken) { c.save(); c.translate(sx, st - 3); c.rotate(-0.06); c.fillRect(-62, -4, 60, 6); c.rotate(0.14); c.fillRect(3, -5, 58, 6); c.restore(); } else { c.fillRect(sx - 62, st - 7, 124, 6); c.strokeRect(sx - 62, st - 7, 124, 6); c.fillStyle = 'rgba(224,160,60,.9)'; c.fillRect(sx - 12, st - 9, 24, 3); } }
    [44, 178].forEach((a, i) => shape('clips', `M${a} ${st - 1} q${i ? -4 : 4} -18 ${i ? -18 : 18} -10 l${i ? -16 : 16} 4`.replace('Z', ''), 'rgba(0,0,0,0)')); [44, 178].forEach((a, i) => { c.strokeStyle = on.clips ? GOLD : '#dfe9ef'; c.lineWidth = 4; c.beginPath(); c.moveTo(a, st); c.quadraticCurveTo(a, st - 16, a + (i ? -14 : 14), st - 12); c.lineTo(a + (i ? -26 : 26), st - 8); c.stroke(); });
    // tube, nosepiece and lenses
    rect('', 158, 128, 40, 34, 4, metal(158, 198, '#6e8494', '#aebfcb'));
    rect('', 98, 48, 54, 156, 6, metal(98, 152, '#8fa3b1', '#e2ebf1')); rect('eyepiece', 101, 8, 48, 42, 6, metal(101, 149, '#1e2a34', '#5b6f7e'));
    c.fillStyle = '#9ad1ea'; c.fillRect(108, 6, 34, 5);
    const order = [4, 10, 40], at = order.indexOf(obj), LEN = { 4: 58, 10: 66, 40: 96 }, RING = { 4: '#e03c3c', 10: '#f0c419', 40: '#3b8de0' };
    order.map((m, i) => [m, i - at]).map(([m, o]) => [m, o > 1 ? -1 : o < -1 ? 1 : o]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).forEach(([m, o]) => {
      c.save(); c.translate(125, 214); c.rotate(-o * 0.72 + (s.skew || 0)); const h = LEN[m] * (o ? 0.78 : 1), w = 13; glow('objectives'); c.beginPath(); c.moveTo(-w, 8); c.lineTo(w, 8); c.lineTo(w, h * 0.72 + 10); c.lineTo(6, h + 14); c.lineTo(-6, h + 14); c.lineTo(-w, h * 0.72 + 10); c.closePath(); c.fillStyle = metal(-w, w, '#8294a1', '#f2f7fa'); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = on.objectives ? GOLD : '#0b141c'; c.lineWidth = on.objectives ? 3.5 : 2; c.stroke(); c.fillStyle = RING[m]; c.fillRect(-w + 1, h * 0.72 - 4, w * 2 - 2, 7); c.restore();
      if (!o) text(`×${m}`, 125, 242, 12, '#10202c', 'center', 800);
    });
    shape('', 'M88 202 L162 202 L152 224 Q125 236 98 224 Z', metal(88, 162, '#3d4f5d', '#8398a7'));
    // knobs turn as the stage moves
    [['coarse', 275, 305, 28, 1.6], ['fine', 276, 369, 19, 60]].forEach(([p, a, b, r, rate]) => { glow(p); c.beginPath(); c.arc(a, b, r, 0, 7); c.fillStyle = metal(a - r, a + r, '#26343f', '#6b8192'); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = on[p] ? GOLD : '#0b141c'; c.lineWidth = on[p] ? 4 : 2; c.stroke(); c.strokeStyle = 'rgba(230,240,246,.55)'; c.lineWidth = 2; for (let n = 0; n < 10; n++) { const t = n * 0.628 + z * rate; c.beginPath(); c.moveTo(a + Math.cos(t) * r * 0.72, b + Math.sin(t) * r * 0.72); c.lineTo(a + Math.cos(t) * r * 0.94, b + Math.sin(t) * r * 0.94); c.stroke(); } });
    c.restore();
  }
  // Which part is at this place? Small parts win over big ones behind them.
  const hit = (x, y, k, px, py) => { const a = (px - x) / k, b = (py - y) / k; const list = Object.keys(HIT).filter(p => { const h = HIT[p]; return a >= h[0] && a <= h[0] + h[2] && b >= h[1] && b <= h[1] + h[3]; }); return list.sort((p, q) => HIT[p][2] * HIT[p][3] - HIT[q][2] * HIT[q][3])[0] || null; };

  // ---- a student's pencil drawing of cheek cells. bad: which mistake it has -------------------------------
  function drawing(x, y, w, h, bad) {
    const c = S.ctx; box(x, y, w, h, 6, '#fdfcf7'); for (let i = 1; i < 14; i++) line([[x, y + i * h / 14], [x + w, y + i * h / 14]], 'rgba(120,170,210,.22)', 1); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const k = bad === 'tiny' ? 0.3 : 1, cx = x + w * 0.42, cy = y + h * 0.5, ink = '#2d2f36', P = [[-0.95, -0.2], [-0.62, -0.78], [0.05, -0.9], [0.72, -0.62], [0.98, 0.05], [0.6, 0.72], [-0.05, 0.92], [-0.72, 0.62]], R = Math.min(w * 0.33, h * 0.3) * k, mid = n => { const a = P[n % 8], b = P[(n + 1) % 8]; return [(a[0] + b[0]) / 2 * R, (a[1] + b[1]) / 2 * R]; };
    c.translate(cx, cy); const outline = (dx, dy) => { c.beginPath(); c.moveTo(mid(0)[0] + dx, mid(0)[1] + dy); for (let n = 1; n <= 8; n++) c.quadraticCurveTo(P[n % 8][0] * R + dx, P[n % 8][1] * R + dy, mid(n)[0] + dx, mid(n)[1] + dy); };
    c.strokeStyle = ink; c.lineWidth = 2.2;
    if (bad === 'shade') { outline(0, 0); c.save(); c.clip(); c.strokeStyle = 'rgba(60,62,72,.5)'; c.lineWidth = 3; for (let n = -40; n < 40; n++) { c.beginPath(); c.moveTo(n * 9 - R, -R); c.lineTo(n * 9 + R * 0.4, R); c.stroke(); } c.restore(); }
    if (bad === 'sketchy') { c.lineWidth = 1.4; for (let n = 0; n < 5; n++) { c.setLineDash([22 + n * 7, 6 + n * 3]); outline((M.hash(n, 1) - 0.5) * 13, (M.hash(n, 2) - 0.5) * 13); c.stroke(); } c.setLineDash([]); c.lineWidth = 2.2; } else { outline(0, 0); c.stroke(); }
    c.beginPath(); c.ellipse(R * 0.1, -R * 0.02, R * 0.17, R * 0.15, 0, 0, 7); c.stroke();
    if (bad === 'invent') { [[-0.5, -0.35, 0.4], [0.5, 0.35, -0.5], [-0.3, 0.5, 0.2]].forEach(([a, b, q]) => { c.beginPath(); c.ellipse(a * R, b * R, R * 0.18, R * 0.08, q, 0, 7); c.stroke(); c.beginPath(); for (let u = -4; u <= 4; u++) c.lineTo(a * R + u * R * 0.034 * Math.cos(q), b * R + u * R * 0.034 * Math.sin(q) + (u % 2 ? 5 : -5)); c.stroke(); }); }
    c.restore();
    const lab = (t, px, py, ty) => { line([[cx + px * R, cy + py * R], [x + w * 0.75, ty]], ink, 1.5); text(t, x + w * 0.76, ty, 15, ink, 'left', 600); };
    lab('nucleus', 0.24, -0.05, y + h * 0.36); lab('cytoplasm', 0.45, 0.32, y + h * 0.52); lab('membrane', 0.79, 0.385, y + h * 0.68); if (bad === 'invent') lab('mitochondria', 0.55, 0.42, y + h * 0.6);
    text('Human cheek cell', x + w * 0.5, y + 28, 20, ink, 'center', 700); if (bad !== 'nomag') text('Magnification: ×400', x + w * 0.5, y + h - 24, 17, ink, 'center', 600);
  }
  // Side view of a slide being made. s: { cut, drop, cover, p (cover slip 0 to 1) }
  function bench(s, sample) {
    const c = S.ctx, y = 470, col = sample === 'weed' ? '#4fa03f' : '#efdcae'; box(60, y + 40, 880, 26, 8, '#5a4634'); box(170, y, 660, 24, 4, 'rgba(180,225,245,.75)'); line([[170, y], [830, y]], '#dff5ff', 2);
    const th = s.cut === 'thick' ? 64 : 9, drop = s.drop && s.drop !== 'none', flatTop = s.cover === 'slow' || s.cover === 'flat', p = s.cover ? s.p : 0;
    if (drop) { const top = flatTop ? th + 8 + 26 * (1 - p) : th + 34; c.beginPath(); c.moveTo(360, y); c.bezierCurveTo(390, y - top * 1.25, 610, y - top * 1.25, 640, y); c.closePath(); c.fillStyle = s.drop === 'iodine' ? 'rgba(190,110,25,.6)' : 'rgba(120,195,235,.5)'; c.fill(); }
    if (s.cut) { if (th > 20) { for (let n = 0; n < 6; n++) box(410, y - 11 * (n + 1), 180, 10, 4, col); } else box(410, y - th, 180, 7, 3, col); }
    if (flatTop) {
      const lay = y - th - 7; c.save(); if (s.cover === 'slow') { c.translate(372, lay); c.rotate(-(1 - p) * 0.75); c.fillStyle = 'rgba(215,240,252,.95)'; c.fillRect(0, -6, 256, 6); c.strokeStyle = '#5fa8c8'; c.strokeRect(0, -6, 256, 6); } else { c.translate(372, lay - (1 - Math.min(1, p * 1.6)) * 170); c.fillStyle = 'rgba(215,240,252,.95)'; c.fillRect(0, -6, 256, 6); c.strokeStyle = '#5fa8c8'; c.strokeRect(0, -6, 256, 6); } c.restore();
      if (s.cover === 'flat' && p > 0.6 && drop) [[425, 9], [470, 12], [540, 10], [585, 7]].forEach(([a, r]) => { c.beginPath(); c.ellipse(a, y - th * 0.6 - 4, r * 1.5, r * 0.6, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.strokeStyle = '#222'; c.lineWidth = 2; c.stroke(); });
    }
  }
  root.ScopeDraw = { view, scope, hit, HIT, toView, toSlide, labels, scaleBar, tag, drawing, bench, GOLD, PALE };
})(window);
