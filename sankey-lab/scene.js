// Sankey Lab: the pictures. Sankey diagrams drawn to scale, energy moving through them, and the devices.
(function (root) {
  'use strict';
  const M = root.SankeyModel, G = root.Stage, { text, line, box, dot } = G;
  const FORM = { electrical: '#ffd23f', light: '#fff3b0', heat: '#ff6b4a', heat2: '#d9485f', kinetic: '#4fd1a5', chemical: '#b08cff', sound: '#ff9bd2' };
  const PALE = '#cfe3ef', GOLD = '#ffd166', GREEN = '#7dffb0', RED = '#ff8b75', CARD = '#1a2f43';
  const still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function glow(x, y, r, colour) { const c = G.ctx, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function pill(t, x, y, size, colour, align) { const c = G.ctx; c.font = `800 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 18, l = align === 'right' ? x - w : align === 'left' ? x : x - w / 2; box(l, y - size * 0.85, w, size * 1.7, 8, 'rgba(8,14,22,.86)'); text(t, l + w / 2, y + 1, size, colour || '#fff', 'center', 800); return w; }
  function panel(x, y, w, h, title) { const c = G.ctx, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1b2f43'); g.addColorStop(1, '#101d2b'); box(x, y, w, h, 14, g); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x, y, w, h, 14); c.stroke(); if (title) text(title, x + w / 2, y + 18, 16, PALE, 'center', 700); }
  function grid(x, y, w, h, cell, colour) { const c = G.ctx; c.strokeStyle = colour || 'rgba(160,200,225,.13)'; c.lineWidth = 1; c.beginPath(); for (let a = x; a <= x + w + 0.5; a += cell) { c.moveTo(a, y); c.lineTo(a, y + h); } for (let b = y; b <= y + h + 0.5; b += cell) { c.moveTo(x, b); c.lineTo(x + w, b); } c.stroke(); }
  // Split a long label into two rows.
  function rows(t, max) { if (t.length <= max || !t.includes(' ')) return [t]; const w = t.split(' '); let best = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const k = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (k < d) { d = k; best = i; } } return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; }

  // ---- The diagram -------------------------------------------------------------------------
  // o: { x, y      top left of the energy-in arrow
  //      xj, xe    where the arrow splits, and where the useful arrowhead starts
  //      yd        where the wasted arrowheads start
  //      px        pixels for one unit of energy;  r: bend radius;  gap: least space between bends
  //      E, inName, inForm, unit;  cell: grid square in pixels, to line the bends up with the grid
  //      outs: [{ name, J, form, useful, bend, draw, label, tail }]   draw: drawn size if it differs from J
  //      reveal    0 to 1;  clock;  size: label size;  bare: no labels;  noHead: no useful arrowhead }
  // Returns the places of each arrow, for handles and drop zones.
  function layout(o) {
    const px = o.px, r = o.r || 20, H = o.E * px, list = o.outs.map((d, i) => ({ d, i, w: (d.draw === undefined ? d.J : d.draw) * px, bend: d.bend === undefined ? !d.useful : d.bend }));
    let top = 0; const order = list.filter(b => !b.bend).concat(list.filter(b => b.bend)); order.forEach(b => { b.a = top; top += b.w; });
    let xb = o.xj + 16; order.slice().reverse().forEach(b => { if (!b.bend) return; if (o.cell) xb = o.x + Math.ceil((xb + r - o.x) / o.cell) * o.cell - r; b.xb = xb; xb += Math.max(b.w + 16, o.gap || 150); });
    order.forEach(b => {
      if (b.bend) { b.yb = o.y + b.a + b.w; b.yd = Math.max((o.yd || 0) + (b.d.tail || 0), b.yb + r + 4); b.L = [b.xb - o.xj, Math.PI / 2 * (r + b.w / 2), b.yd - b.yb - r]; } else b.L = [o.xe - o.xj, 0, 0];
      b.len = b.L[0] + b.L[1] + b.L[2];
      // A point along the arrow. t: 0 to 1 along it, off: distance down from its top edge.
      b.at = (t, off) => { let s = t * b.len; const y = o.y + b.a + off; if (!b.bend) return [o.xj + s, y]; if (s <= b.L[0]) return [o.xj + s, y]; s -= b.L[0]; const q = r + b.w - off; if (s <= b.L[1]) { const a = s / (r + b.w / 2); return [b.xb + q * Math.sin(a), b.yb + r - q * Math.cos(a)]; } return [b.xb + q, b.yb + r + s - b.L[1]]; };
    });
    return { bands: order, by: i => order.find(b => b.i === i), H, total: top, right: xb };
  }
  const headLen = w => Math.max(16, Math.min(46, w * 0.42 + 8));
  function sankey(o) {
    const c = G.ctx, k = layout(o), p = o.reveal === undefined ? 1 : o.reveal, inP = Math.min(1, p / 0.35), outP = Math.max(0, (p - 0.35) / 0.65), lab = !o.bare && G.on('labels'), nums = !o.bare && G.on('numbers'), z = o.size || 18, unit = o.unit || 'J';
    const inC = FORM[o.inForm] || GOLD, r0 = o.r || 20;
    // energy in
    if (k.H > 0.5 && !o.noIn) { const g = c.createLinearGradient(o.x, 0, o.xj, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.18, inC); g.addColorStop(1, inC); c.save(); c.globalAlpha = 0.9; c.fillStyle = g; c.fillRect(o.x, o.y, (o.xj - o.x + 0.5) * inP, k.H); c.restore(); }
    // energy out
    k.bands.forEach(b => {
      if (b.w < 0.5) { if (o.ghost) { const e = b.bend ? [[o.xj, o.y + b.a], [b.xb, o.y + b.a], [b.xb + 20, o.y + b.a + 20], [b.xb + 20, b.yd]] : [[o.xj, o.y + b.a], [o.xe, o.y + b.a]]; line(e, 'rgba(255,255,255,.45)', 2, [7, 7]); } return; }
      if (outP <= 0) return;
      const col = FORM[b.d.form] || PALE, n = 40, g = c.createLinearGradient(o.xj, 0, o.xj + (b.bend ? Math.min(150, b.xb - o.xj + r0 + b.w * 0.6) : 150), 0); g.addColorStop(0, o.chainC || inC); g.addColorStop(1, col);
      c.beginPath(); for (let i = 0; i <= n; i++) { const q = b.at(i / n * outP, 0); i ? c.lineTo(...q) : c.moveTo(...q); } for (let i = n; i >= 0; i--) c.lineTo(...b.at(i / n * outP, b.w)); c.closePath();
      c.globalAlpha = 0.92; c.fillStyle = g; c.fill(); c.globalAlpha = 1; c.strokeStyle = 'rgba(8,16,26,.55)'; c.lineWidth = 1.5; c.stroke();
      if (outP >= 1 && !(o.noHead && !b.bend)) { const h = headLen(b.w), f = Math.min(12, 5 + b.w * 0.12), [ax, ay] = b.at(1, 0), [bx, by] = b.at(1, b.w); c.beginPath(); if (b.bend) { c.moveTo(ax + f, ay); c.lineTo(bx - f, by); c.lineTo((ax + bx) / 2, ay + h); } else { c.moveTo(ax, ay - f); c.lineTo(bx, by + f); c.lineTo(ax + h, (ay + by) / 2); } c.closePath(); c.fillStyle = col; c.fill(); }
    });
    // squares with nowhere to go, or squares that came from nowhere
    if (o.check && Math.abs(k.total - k.H) > 0.5) {
      const over = k.total > k.H, y0 = o.y + Math.min(k.total, k.H), h = Math.abs(k.total - k.H); c.save(); c.beginPath(); c.rect(o.xj - 26, y0, 26, h); c.clip(); c.fillStyle = over ? 'rgba(255,90,80,.45)' : 'rgba(10,20,30,.55)'; c.fillRect(o.xj - 26, y0, 26, h); c.strokeStyle = over ? RED : '#fff'; c.lineWidth = 3; for (let i = -30; i < h + 30; i += 12) { c.beginPath(); c.moveTo(o.xj - 28, y0 + i + 26); c.lineTo(o.xj + 2, y0 + i); c.stroke(); } c.restore();
    }
    // the grid shows through the arrows, so that the squares can be counted
    if (o.cell && G.on('grid')) grid(o.x, o.y, Math.floor(700 / o.cell) * o.cell, Math.floor(374 / o.cell) * o.cell, o.cell, 'rgba(8,16,26,.24)');
    // moving energy
    if (G.on('flow') && p >= 1 && o.clock !== undefined) {
      const N = o.dots || 70, sp = 90, t = still ? 1.7 : o.clock; c.save(); c.shadowColor = '#fff'; 
      for (let i = 0; i < N; i++) {
        const off = ((i * 0.569840) % 1) * k.H, b = k.bands.find(v => off >= v.a && off < v.a + v.w), l0 = o.noIn ? 0 : o.xj - o.x, L = l0 + (b ? b.len : 0), s = (t * sp + (i * 0.754878 % 1) * L) % L; let q;
        if (s < l0 || !b) q = [o.x + s, o.y + off]; else q = b.at((s - l0) / b.len, off - b.a);
        const e = Math.min(1, s / 40, (L - s) / 25 + 0.2); c.globalAlpha = 0.75 * Math.max(0, e); dot(q[0], q[1], 3, '#fff'); c.globalAlpha = 0.2 * Math.max(0, e); dot(q[0], q[1], 6.5, '#fff');
      }
      c.restore();
    }
    // labels
    const amount = (d, J) => (d.label !== undefined ? d.label : `${M.num(J)} ${unit}`);
    if (!o.noIn && (lab || nums) && inP >= 1) text([lab && (o.inName || 'Energy in') + (o.inTag === false ? '' : ' in'), nums && (o.inLabel !== undefined ? o.inLabel : `${M.num(o.E)} ${unit}`)].filter(Boolean).join(': '), o.x + 4, o.y - z * 0.95, z, inC, 'left', 800);
    if (outP >= 1) k.bands.forEach(b => {
      const d = b.d, use = d.useful, col = FORM[d.form], tag = o.tags === false ? '' : use ? 'useful' : 'wasted';
      const rs = [...(lab ? rows(d.name, o.wrap || 16).map(t => [t, '#fff', 800, z]) : []), ...(nums ? [[amount(d, d.J), col, 800, z * 1.1]] : []), ...(lab && tag ? [[tag, use ? GREEN : RED, 700, z * 0.82]] : [])], lh = z * 1.2;
      if (b.bend) { const x = (b.at(1, 0)[0] + b.at(1, b.w)[0]) / 2, y = b.yd + (b.w < 0.5 ? 4 : headLen(b.w)) + z * 0.8; rs.forEach((q, i) => text(q[0], x, y + i * lh, q[3], q[1], 'center', q[2])); }
      else if (!o.noHead) { const x = o.xe + (b.w < 0.5 ? 0 : headLen(b.w)) + 10, y = o.y + b.a + b.w / 2 - (rs.length - 1) * lh / 2; rs.forEach((q, i) => text(q[0], x, Math.max(o.y - 6, y - 0) + i * lh, q[3], q[1], 'left', q[2])); }
    });
    return k;
  }

  // ---- The devices -------------------------------------------------------------------------
  // Each is drawn in a 200 by 150 space. t: seconds. on: is it running?
  const wave = (x, y, h, t, col) => { const pts = []; for (let i = 0; i <= 14; i++) pts.push([x + Math.sin(i * 0.8 + t * 3) * 4, y - i / 14 * h]); line(pts, col, 3); };
  const R = (x, y, w, h, r, f) => box(x, y, w, h, r, f);
  const wheel = (x, y, r, a) => { dot(x, y, r, '#11161c'); dot(x, y, r * 0.6, '#aab6c0'); for (let i = 0; i < 5; i++) { const q = a + i * 1.2566; line([[x, y], [x + Math.cos(q) * r * 0.55, y + Math.sin(q) * r * 0.55]], '#4a5661', 3); } dot(x, y, r * 0.14, '#4a5661'); };
  function globe(t, on, led) {
    const c = G.ctx; if (on) glow(100, 58, led ? 88 : 80, led ? 'rgba(255,250,215,.75)' : 'rgba(255,190,90,.7)');
    c.beginPath(); c.arc(100, 56, 38, Math.PI * 0.75, Math.PI * 0.25); c.quadraticCurveTo(118, 92, 116, 104); c.lineTo(84, 104); c.quadraticCurveTo(82, 92, 73, 83); c.closePath(); c.fillStyle = on ? (led ? '#fffbe6' : 'rgba(255,214,140,.55)') : 'rgba(210,225,235,.35)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.stroke();
    if (led) { R(82, 84, 36, 24, 4, '#dfe6ea'); for (let i = 0; i < 4; i++) line([[87 + i * 9, 86], [87 + i * 9, 106]], '#9fb0bb', 2); } else { line([[92, 104], [88, 62], [94, 54], [100, 62], [106, 54], [112, 62], [108, 104]], on ? '#fff1c0' : '#8c97a0', 2.5); if (on) glow(100, 58, 26, 'rgba(255,240,180,.95)'); }
    R(85, 108, 30, 22, 3, '#a9b3bb'); [113, 119, 125].forEach(y => line([[84, y], [116, y - 2]], '#6e7a84', 2)); R(93, 130, 14, 6, 3, '#4b555e');
    if (on && !led) [[58, 34], [142, 34]].forEach(([x, y]) => wave(x, y, 26, t, 'rgba(255,107,74,.8)'));
  }
  const PICS = {
    led: (t, on) => globe(t, on, true), old: (t, on) => globe(t, on, false),
    fan(t, on) {
      const c = G.ctx; R(62, 134, 76, 9, 4, '#8593a0'); R(95, 92, 10, 44, 2, '#9fb0bd'); c.strokeStyle = '#b9c7d2'; c.lineWidth = 3; c.beginPath(); c.arc(100, 56, 46, 0, 7); c.stroke(); c.lineWidth = 1.2; [18, 32].forEach(r => { c.beginPath(); c.arc(100, 56, r, 0, 7); c.stroke(); });
      const a = on ? t * 5 : 0.3; for (let i = 0; i < 3; i++) { c.save(); c.translate(100, 56); c.rotate(a + i * 2.094); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(14, -8, 26, -34, 6, -41); c.bezierCurveTo(-8, -36, -8, -12, 0, 0); c.fillStyle = '#4fb8d1'; c.fill(); c.restore(); } dot(100, 56, 7, '#e6eef3');
      if (on) [36, 56, 76].forEach((y, i) => { const x = 154 + (t * 40 + i * 14) % 26; line([[x, y], [x + 14, y]], 'rgba(125,255,200,.8)', 3); });
    },
    car(t, on, ev) {
      const c = G.ctx; R(0, 128, 200, 5, 2, '#46535f'); for (let i = 0; i < 6; i++) { const x = ((i * 40 - (on ? t * 90 : 0)) % 240 + 240) % 240 - 30; if (x > 0 && x < 180) R(x, 129.5, 18, 2, 0, '#e4edf2'); }
      const g = c.createLinearGradient(0, 40, 0, 118); g.addColorStop(0, ev ? '#5cc7a0' : '#ff7a6b'); g.addColorStop(1, ev ? '#1d7a5c' : '#b2362a'); c.beginPath(); c.moveTo(26, 112); c.lineTo(26, 84); c.quadraticCurveTo(28, 76, 48, 74); c.lineTo(66, 50); c.quadraticCurveTo(70, 45, 78, 45); c.lineTo(118, 45); c.quadraticCurveTo(126, 45, 134, 54); c.lineTo(150, 72); c.quadraticCurveTo(180, 76, 182, 92); c.lineTo(182, 112); c.closePath(); c.fillStyle = g; c.fill();
      c.fillStyle = '#cfe9f5'; c.beginPath(); c.moveTo(60, 73); c.lineTo(74, 53); c.lineTo(94, 53); c.lineTo(94, 73); c.fill(); c.beginPath(); c.moveTo(100, 53); c.lineTo(118, 53); c.lineTo(138, 73); c.lineTo(100, 73); c.fill(); R(174, 84, 8, 8, 3, '#fff6c9'); wheel(62, 113, 17, on ? t * 6 : 0); wheel(148, 113, 17, on ? t * 6 : 0);
      if (ev) text('⚡', 100, 94, 22, '#fff'); else if (on) for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; c.globalAlpha = 0.5 * (1 - q); dot(22 - q * 24, 108 - q * 14, 4 + q * 7, '#ff9c82'); c.globalAlpha = 1; }
    },
    ev(t, on) { PICS.car(t, on, true); },
    kettle(t, on) {
      const c = G.ctx, g = c.createLinearGradient(56, 0, 144, 0); g.addColorStop(0, '#dbe6ec'); g.addColorStop(0.4, '#a5b6c1'); g.addColorStop(1, '#6d7f8b'); c.beginPath(); c.moveTo(66, 44); c.lineTo(134, 44); c.lineTo(146, 126); c.lineTo(54, 126); c.closePath(); c.fillStyle = g; c.fill(); c.beginPath(); c.moveTo(66, 52); c.lineTo(42, 58); c.lineTo(62, 78); c.fillStyle = '#8fa1ad'; c.fill();
      R(84, 34, 32, 10, 4, '#2a333b'); c.strokeStyle = '#2a333b'; c.lineWidth = 10; c.beginPath(); c.arc(138, 82, 30, -1.2, 1.3); c.stroke(); R(48, 126, 104, 10, 4, '#2a333b'); R(80, 66, 14, 48, 6, '#12344b'); R(80, 80, 14, 34, 6, '#5fc4f2');
      if (on) { dot(120, 118, 4, '#ff5b45'); for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i / 5) % 1; c.globalAlpha = 0.45 * (1 - q); dot(42 - q * 10 + Math.sin(q * 9 + i) * 4, 52 - q * 40, 4 + q * 8, '#eaf6fc'); c.globalAlpha = 1; } }
    },
    solar(t, on) {
      const c = G.ctx; if (on) glow(34, 30, 48, 'rgba(255,220,110,.9)'); dot(34, 30, 16, '#ffd95a'); if (on) for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; const x = 52 + q * 44, y = 40 + q * 26 + i * 6 - 6; c.globalAlpha = 1 - q * 0.6; line([[x, y], [x + 12, y + 7]], '#fff3b0', 3); c.globalAlpha = 1; }
      R(112, 106, 8, 32, 2, '#8b99a5'); R(92, 136, 48, 6, 3, '#8b99a5'); c.beginPath(); c.moveTo(76, 112); c.lineTo(160, 112); c.lineTo(182, 52); c.lineTo(98, 52); c.closePath(); c.fillStyle = '#17407a'; c.fill(); c.strokeStyle = '#dfe8ef'; c.lineWidth = 3; c.stroke(); for (let i = 1; i < 4; i++) { line([[76 + i * 21, 112], [98 + i * 21, 52]], '#6fa0d8', 1.5); line([[76 + i * 5.5, 112 - i * 15], [160 + i * 5.5, 112 - i * 15]], '#6fa0d8', 1.5); }
    },
    motor(t, on) {
      const c = G.ctx, g = c.createLinearGradient(0, 40, 0, 86); g.addColorStop(0, '#ffb04a'); g.addColorStop(1, '#c8641b'); c.beginPath(); c.roundRect(48, 38, 92, 44, 12); c.fillStyle = g; c.fill(); R(52, 78, 26, 48, 6, '#38424b'); R(46, 122, 40, 16, 5, '#22292f'); R(78, 84, 7, 14, 3, '#e04b3a'); R(138, 46, 16, 28, 4, '#5a6670'); [58, 66, 74].forEach(x => R(x, 48, 4, 22, 2, 'rgba(60,30,5,.55)'));
      R(154, 56, 40, 8, 2, '#c6d2da'); for (let i = 0; i < 5; i++) { const x = 156 + ((i * 9 + (on ? t * 30 : 0)) % 36); line([[x, 64], [x + 5, 56]], '#6e7c87', 2); } if (on) { wave(68, 34, 20, t, 'rgba(255,107,74,.8)'); wave(92, 34, 20, t + 1, 'rgba(255,107,74,.8)'); }
    },
    blender(t, on) {
      const c = G.ctx; c.beginPath(); c.moveTo(66, 22); c.lineTo(134, 22); c.lineTo(124, 96); c.lineTo(76, 96); c.closePath(); c.fillStyle = 'rgba(200,230,245,.35)'; c.fill(); c.strokeStyle = '#dcebf3'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(70, 50 + (on ? Math.sin(t * 5) * 3 : 0)); c.quadraticCurveTo(100, on ? 62 : 50, 130, 50 - (on ? Math.sin(t * 5) * 3 : 0)); c.lineTo(124, 95); c.lineTo(76, 95); c.fillStyle = '#e2598b'; c.fill(); const w = on ? Math.cos(t * 9) * 18 : 18; line([[100 - w, 88], [100 + w, 84]], '#f3f7fa', 4); R(62, 16, 76, 8, 4, '#38424b'); c.beginPath(); c.moveTo(74, 98); c.lineTo(126, 98); c.lineTo(138, 138); c.lineTo(62, 138); c.fillStyle = '#59748a'; c.fill(); dot(100, 120, 8, '#dfe9ef');
    },
    toaster(t, on) { R(56, 34, 38, 34, 7, '#d9a35c'); R(106, 34, 38, 34, 7, '#d9a35c'); if (on) glow(100, 58, 60, 'rgba(255,110,60,.5)'); const c = G.ctx, g = c.createLinearGradient(0, 54, 0, 130); g.addColorStop(0, '#e3ebf0'); g.addColorStop(1, '#8496a3'); R(38, 54, 124, 76, 16, g); R(52, 54, 44, 5, 2, '#2a333b'); R(104, 54, 44, 5, 2, '#2a333b'); R(162, 76, 10, 18, 4, '#2a333b'); dot(146, 112, 7, '#2a333b'); R(48, 130, 16, 7, 3, '#2a333b'); R(136, 130, 16, 7, 3, '#2a333b'); if (on) { wave(76, 28, 20, t, 'rgba(255,107,74,.85)'); wave(124, 28, 20, t + 1, 'rgba(255,107,74,.85)'); } },
    tank(t, on, jacket) { const c = G.ctx, g = c.createLinearGradient(60, 0, 140, 0); g.addColorStop(0, '#9fb0bb'); g.addColorStop(0.35, '#eef4f7'); g.addColorStop(1, '#8496a3'); if (jacket) R(50, 14, 100, 122, 18, '#e8b04a'); R(60, 22, 80, 108, 12, g); R(70, 34, 60, 86, 8, 'rgba(255,120,80,.55)'); text('hot', 100, 66, 18, '#4a1a0e', 'center', 800); text('water', 100, 86, 18, '#4a1a0e', 'center', 800); if (!jacket) [[44, 60], [156, 60], [44, 110], [156, 110]].forEach(([x, y], i) => wave(x, y, 30, t + i, 'rgba(255,107,74,.85)')); },
    jacket(t, on) { PICS.tank(t, on, true); },
    bike(t, on) { const a = on ? t * 4 : 0, c = G.ctx, ring = (x) => { c.strokeStyle = '#cfdbe3'; c.lineWidth = 5; c.beginPath(); c.arc(x, 102, 30, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) line([[x, 102], [x + Math.cos(a + i * 0.785) * 28, 102 + Math.sin(a + i * 0.785) * 28]], 'rgba(207,219,227,.5)', 1.5); dot(x, 102, 5, '#8b99a5'); }; ring(46); ring(154); line([[46, 102], [72, 56], [132, 56], [92, 102], [46, 102]], '#4fb8d1', 5); line([[92, 102], [68, 46]], '#4fb8d1', 5); line([[154, 102], [128, 40], [144, 36]], '#4fb8d1', 5); R(56, 40, 26, 7, 3, '#20272e'); c.strokeStyle = '#e8c45a'; c.lineWidth = 3; c.beginPath(); c.arc(92, 102, 11, 0, 7); c.stroke(); line([[92, 91], [46, 97]], '#e8c45a', 2); line([[92, 113], [46, 107]], '#e8c45a', 2); line([[92 + Math.cos(a) * 18, 102 + Math.sin(a) * 18], [92 - Math.cos(a) * 18, 102 - Math.sin(a) * 18]], '#f1f6f9', 4); },
gen(t, on) { const c = G.ctx, g = c.createLinearGradient(0, 40, 0, 120); g.addColorStop(0, '#f6c544'); g.addColorStop(1, '#b9791a'); box(44, 44, 112, 76, 10, g); box(54, 32, 92, 14, 6, '#38424b'); box(38, 118, 124, 10, 4, '#38424b'); [66, 134].forEach(x => dot(x, 132, 9, '#14181d')); [60, 68, 76, 84].forEach(x => box(x, 58, 4, 30, 2, 'rgba(60,30,5,.55)')); box(100, 58, 46, 34, 5, '#2a333b'); text('⚡', 123, 76, 22, '#ffd23f'); box(156, 62, 14, 8, 2, '#6e7a84'); if (on) for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; c.globalAlpha = 0.5 * (1 - q); dot(172 + q * 22, 62 - q * 24, 4 + q * 7, '#ff9c82'); c.globalAlpha = 1; } },
    pump(t, on) { const c = G.ctx; box(20, 74, 62, 18, 3, '#7f909c'); box(94, 14, 18, 50, 3, '#7f909c'); dot(103, 84, 40, '#2f86a8'); dot(103, 84, 30, '#123447'); const a = on ? t * 4 : 0.4; for (let i = 0; i < 4; i++) { const q = a + i * 1.571; line([[103, 84], [103 + Math.cos(q) * 26, 84 + Math.sin(q) * 26]], '#dfe9ef', 6); } dot(103, 84, 7, '#dfe9ef'); box(74, 122, 58, 10, 3, '#38424b'); if (on) for (let i = 0; i < 5; i++) { const q = (t * 0.6 + i / 5) % 1; c.globalAlpha = 1 - q; dot(103 + q * 46, 12 - Math.sin(q * 3.1) * 12 + q * 40, 5, '#5fc4f2'); dot(24 + q * 44, 83, 4, '#5fc4f2'); c.globalAlpha = 1; } },
    emotor(t, on) { const c = G.ctx, g = c.createLinearGradient(0, 42, 0, 116); g.addColorStop(0, '#7fb6d6'); g.addColorStop(1, '#2c5a7a'); box(40, 42, 100, 74, 14, g); for (let i = 0; i < 6; i++) box(52 + i * 14, 48, 5, 62, 2, 'rgba(10,30,45,.4)'); box(28, 54, 14, 50, 5, '#4a5661'); box(138, 52, 10, 54, 4, '#4a5661'); box(148, 73, 34, 12, 2, '#c6d2da'); const y = 73 + ((on ? t * 18 : 4) % 12); line([[150, y], [180, y]], '#6e7c87', 2); box(54, 116, 20, 12, 2, '#38424b'); box(108, 116, 20, 12, 2, '#38424b'); if (on) { wave(70, 36, 20, t, 'rgba(255,107,74,.8)'); wave(106, 36, 20, t + 1, 'rgba(255,107,74,.8)'); } },
    scooter(t, on) { const a = on ? t * 6 : 0; line([[40, 108], [128, 108], [148, 100]], '#4fb8d1', 9); line([[158, 114], [138, 24]], '#cfdbe3', 6); line([[122, 26], [150, 20]], '#20272e', 7); box(62, 96, 44, 8, 3, '#ffd23f'); wheel(36, 116, 15, a); wheel(160, 116, 15, a); if (on) [70, 84].forEach((y, i) => { const x = 20 + (t * -40 + i * 14) % 20; line([[x, y], [x + 16, y]], 'rgba(125,255,200,.7)', 3); }); },
  };
  function pic(name, x, y, w, on) { const f = PICS[name]; if (!f) return; const c = G.ctx, k = w / 200; c.save(); c.translate(x, y); c.scale(k, k); f(still ? 0.6 : G.clock, on !== false); c.restore(); }
  // Outside this file, everything is drawn with these.
  root.Scene = { sankey, layout, headLen, pic, panel, grid, glow, pill, wave, C: { FORM, PALE, GOLD, GREEN, RED, CARD } };
})(window);
