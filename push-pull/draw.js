// Push and Pull Lab: the pictures. A warehouse floor, a crate, people pushing or pulling, force arrows, a friction close-up and a speed graph.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.PushModel, { text, line, box, dot } = S;
  const RIGHT = '#5cc0ff', LEFT = '#ffa552', FRIC = '#ff6f7d', NET = '#ffd84d', PALE = '#cfe3ee', GREEN = '#7fdc9a';
  const FLOOR = { air: ['#46586e', '#2a3748'], ice: ['#bfe3f2', '#7fb3cc'], tiles: ['#8d97a6', '#5d6675'], carpet: ['#8a4458', '#5e2c3c'], rubber: ['#3b3f46', '#23262b'], grass: ['#4f8f4a', '#2f5e2f'] };
  const mod = (a, n) => ((a % n) + n) % n;
  const SKIN = ['#8d5a3b', '#e8b896', '#c68a5e', '#f2cdb0'], HAIR = ['#1d1512', '#7a4a22', '#2b2b33', '#c9973f'];

  function arrow(x, y, len, col, w) {
    if (Math.abs(len) < 2) return; const c = S.ctx, s = Math.sign(len), h = Math.min(w * 1.7, Math.abs(len)), b = x + len - s * h;
    c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 6; c.fillStyle = col; c.beginPath(); c.moveTo(x, y - w / 2); c.lineTo(b, y - w / 2); c.lineTo(b, y - w * 1.05); c.lineTo(x + len, y); c.lineTo(b, y + w * 1.05); c.lineTo(b, y + w / 2); c.lineTo(x, y + w / 2); c.closePath(); c.fill(); c.restore();
  }
  function chip(t, x, y, o) {
    o = o || {}; const size = o.size || 17, c = S.ctx; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 18, a = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2, left = Math.max(20, Math.min(980 - w, a));
    if (o.to) line([[x, y], o.to], 'rgba(255,255,255,.6)', 2); box(left, y - size * 0.8, w, size * 1.6, 8, o.bg || 'rgba(8,16,26,.86)'); text(t, left + w / 2, y + 1, size, o.col || '#fff', 'center', 700);
  }
  // A leg or arm with one bend. side says which way the joint points.
  function limb(x1, y1, x2, y2, len, side, col, w) {
    const dx = x2 - x1, dy = y2 - y1, d = Math.max(1, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, len * len - d * d / 4)), mx = (x1 + x2) / 2 + dy / d * h * side, my = (y1 + y2) / 2 - dx / d * h * side, c = S.ctx;
    c.lineCap = c.lineJoin = 'round'; line([[x1, y1], [mx, my], [x2, y2]], col, w); c.lineCap = 'butt'; c.lineJoin = 'miter';
  }
  // face: the way they look (1 = right). pull: lean away from the crate and hold a rope. hx is where the hands go, measured from the feet.
  function person(x, y, k, face, pull, gait, i, shirt) {
    const c = S.ctx, skin = SKIN[i % 4], lean = pull ? -15 : 19; c.save(); c.translate(x, y); c.scale(k * face, k);
    const step = p => { const u = mod(p, 1); return u < 0.5 ? [22 - u * 88, 0] : [-22 + (u - 0.5) * 88, -13 * Math.sin((u - 0.5) * 6.283)]; }, base = pull ? 8 : -12;
    const a = gait === null ? [17, 0] : step(gait), b = gait === null ? [-21, 0] : step(gait + 0.5), hip = [pull ? -3 : -3, -54], sh = [hip[0] + lean, -97], hand = [pull ? 26 : 45, pull ? -76 : -84];
    limb(hip[0], hip[1], base + b[0], b[1] - 4, 30, -1, '#22304a', 11); limb(base + b[0], b[1] - 4, base + b[0] + 9, b[1] - 3, 5, 0, '#0f141b', 8);
    limb(sh[0], sh[1] + 6, hand[0] - 2, hand[1] + 5, 22, -1, skin, 7);
    c.lineCap = 'round'; line([hip, sh], shirt, 21); c.lineCap = 'butt';
    limb(hip[0], hip[1] + 2, base + a[0], a[1] - 4, 30, -1, '#2f4264', 12); limb(base + a[0], a[1] - 4, base + a[0] + 9, a[1] - 3, 5, 0, '#141b25', 9);
    limb(sh[0], sh[1] + 3, hand[0], hand[1], 22, -1, skin, 8);
    const hx = sh[0] + (pull ? 1 : 6), hy = sh[1] - 21; dot(hx, hy, 12.5, skin); c.fillStyle = HAIR[i % 4]; c.beginPath(); c.arc(hx - 1, hy - 2, 13.5, Math.PI * 0.86, Math.PI * 1.88); c.fill(); if (i % 2) dot(hx - 12, hy + 2, 6, HAIR[i % 4]); dot(hx + 7, hy, 1.8, '#1b1512');
    c.restore();
  }
  function crate(x, y, w, h, o) {
    const c = S.ctx; o = o || {}; const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#d7a468'); g.addColorStop(1, '#9a6632'); c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 12; box(x - w / 2, y - h, w, h, 4, g); c.restore();
    const t = Math.min(w, h) * 0.12; c.strokeStyle = '#6f4520'; c.lineWidth = 2; for (let i = 1; i < 4; i++) line([[x - w / 2 + t, y - h + h * i / 4], [x + w / 2 - t, y - h + h * i / 4]], 'rgba(80,48,20,.55)', 2);
    c.save(); c.beginPath(); c.rect(x - w / 2, y - h, w, h); c.clip(); line([[x - w / 2, y], [x + w / 2, y - h]], '#b98145', t); c.restore();
    [[x - w / 2, y - h, w, t], [x - w / 2, y - t, w, t], [x - w / 2, y - h, t, h], [x + w / 2 - t, y - h, t, h]].forEach(r => { box(...r, 2, '#c08a4c'); }); c.strokeRect(x - w / 2 + 1, y - h + 1, w - 2, h - 2);
    if (o.glass) { box(x - 31, y - h / 2 - 15, 62, 30, 5, '#fff6df'); text(o.broken ? 'broken' : 'glass', x, y - h / 2 + 1, 17, '#a33a2a', 'center', 800); }
  }
  function trolley(x, y, k, roll) {
    const c = S.ctx, m = '#c9d6e2'; c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-62, -104); c.lineTo(64, -96); c.lineTo(50, -44); c.lineTo(-48, -40); c.closePath(); c.fillStyle = 'rgba(160,190,215,.18)'; c.fill();
    [['#e2694f', -30, -78, 17], ['#f0c24b', 4, -76, 14], ['#6fbf73', 30, -72, 16], ['#b98ae0', -10, -58, 15]].forEach(([q, a, b, r]) => dot(a, b, r, q));
    for (let i = 0; i <= 6; i++) line([[-62 + i * 21, -104 + i * 1.3], [-48 + i * 16.3, -40 - i * 0.7]], m, 2); [0, 0.5, 1].forEach(u => line([[-62 + 14 * u, -104 + 64 * u], [64 - 14 * u, -96 + 52 * u]], m, u === 0.5 ? 2 : 4));
    line([[-82, -112], [-62, -104], [-44, -18], [50, -18]], m, 5); [-36, 42].forEach(q => { dot(q, -9, 9, '#1c232c'); const s = roll / 9; line([[q - 6 * Math.cos(s), -9 - 6 * Math.sin(s)], [q + 6 * Math.cos(s), -9 + 6 * Math.sin(s)]], '#8fa0b0', 2.5); }); c.restore();
  }
  // The room and floor inside a panel. cam is the world position (m) at the middle, ppm is pixels per metre.
  function room(p, surf, cam, ppm, o) {
    const c = S.ctx, f = p.floor, W = 968, off = cam * ppm; o = o || {}; c.save(); c.beginPath(); c.roundRect(16, p.y, W, p.h, 14); c.clip();
    const g = c.createLinearGradient(0, p.y, 0, f); g.addColorStop(0, '#16283d'); g.addColorStop(1, '#31506d'); c.fillStyle = g; c.fillRect(16, p.y, W, p.h);
    const wh = Math.min(120, (f - p.y) * 0.42), wy = p.y + (f - p.y) * 0.1; for (let i = -1; i < 6; i++) { const x = 16 + i * 210 - mod(off * 0.35, 210) + 60; box(x, wy, 120, wh, 6, 'rgba(255,214,140,.15)'); line([[x + 60, wy], [x + 60, wy + wh]], 'rgba(20,34,52,.6)', 4); line([[x, wy + wh / 2], [x + 120, wy + wh / 2]], 'rgba(20,34,52,.6)', 4); }
    c.fillStyle = 'rgba(14,26,40,.4)'; c.fillRect(16, f - 16, W, 16);
    const q = c.createLinearGradient(0, f, 0, p.y + p.h); FLOOR[surf].forEach((v, i) => q.addColorStop(i, v)); c.fillStyle = q; c.fillRect(16, f, W, p.y + p.h - f); const b = p.y + p.h, every = (n, fn, a) => { for (let x = 16 - mod(off + (a || 0), n); x < 990; x += n) fn(x); };
    if (surf === 'tiles') { every(60, x => line([[x, f], [x + (x - 500) * 0.25, b]], 'rgba(30,38,50,.45)', 2)); line([[16, f + (b - f) * 0.4], [984, f + (b - f) * 0.4]], 'rgba(30,38,50,.4)', 2); }
    if (surf === 'carpet' || surf === 'grass') { every(surf === 'grass' ? 9 : 7, x => line([[x, f + 3], [x + 3, f - (surf === 'grass' ? 13 : 5)]], surf === 'grass' ? '#6fb765' : '#b56a80', surf === 'grass' ? 3 : 2.5)); every(22, x => { for (let y = f + 14; y < b; y += 15) dot(x + (y % 2) * 9, y, 1.6, 'rgba(255,255,255,.17)'); }); }
    if (surf === 'rubber') { every(28, x => { for (let y = f + 9; y < b; y += 17) { c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.ellipse(x + (Math.round((y - f - 9) / 17) % 2) * 14, y, 8, 4, 0, 0, 7); c.fill(); } }); }
    if (surf === 'ice') { every(230, x => line([[x, f + 14], [x + 90, f + 8]], 'rgba(255,255,255,.55)', 3)); every(310, x => line([[x + 60, f + 34], [x + 130, f + 26]], 'rgba(255,255,255,.4)', 2), 80); }
    if (surf === 'air') { every(28, x => { dot(x, f + 9, 2.5, '#0e1722'); dot(x + 14, f + 24, 3, '#0e1722'); }); }
    line([[16, f], [984, f]], 'rgba(255,255,255,.55)', 2);
    if (o.zone) { const a = 500 + (o.zone[0] - cam) * ppm, w = (o.zone[1] - o.zone[0]) * ppm; c.fillStyle = 'rgba(95,225,140,.32)'; c.fillRect(a, f - 150, w, 150 + b - f); line([[a, f - 150], [a, b]], GREEN, 4); line([[a + w, f - 150], [a + w, b]], GREEN, 4); text('Park here', a + w / 2, f - 134, 20, '#d8ffe4', 'center', 800); }
    if (o.marks) { const m0 = Math.ceil(cam - 500 / ppm); for (let m = m0; m < cam + 500 / ppm; m++) { const x = 500 + (m - cam) * ppm; line([[x, b - 24], [x, b - (m % 2 ? 18 : 14)]], 'rgba(255,255,255,.75)', 2); if (m % 2 === 0) chip(`${m} m`, x, b - 9, { size: 12, bg: 'rgba(8,16,26,.55)' }); } }
    c.restore();
  }
  // One crate with everyone on it. o: { y, h, floor, k, ppm, cam, s (state from the model), pull, hideFriction, scale, name, zone, marks, all }
  const V = { y: 56, h: 384, floor: 382 };
  function scene(o) {
    const s = o.s, k = o.k || 1, ppm = o.ppm || 60, f = o.floor, load = s.load || 1, X = 500 + (s.x - o.cam) * ppm, w = 116 * k, h = 100 * k, on = n => o.all || S.on(n); room(o, s.surf, o.cam, ppm, o);
    const lift = s.surf === 'air' ? 4 * k : 0, half = w / 2;
    if (lift) for (let i = 0; i < 7; i++) { const u = mod(S.clock * 1.6 + i * 0.37, 1), side = i % 2 ? 1 : -1; dot(X + side * (half + u * 26 * k), f - 2 - u * 5, (1 - u) * 5 * k, 'rgba(190,230,255,.5)'); }
    const moving = Math.abs(s.v) > 0.02, gd = s.x * 0.8; const draw = (n, d) => {
      const side = o.pull ? d : -d, col = d > 0 ? '#2b86cf' : '#dd7a1f', ropeY = f - 78 * k; if (!n) return; const at = i => X + side * (half + (o.pull ? 92 : 46) * k + i * 56 * k);
      if (o.pull) line([[X + side * half, ropeY], [at(n - 1) + side * 14 * k, ropeY + 1]], '#e6d3a3', 5 * k);
      for (let i = n - 1; i >= 0; i--) person(at(i), f + 3, k, -side, o.pull, moving ? gd * -side + i * 0.27 : null, i + (d > 0 ? 0 : 2), col);
    };
    draw(s.right, 1); draw(s.left, -1);
    for (let i = 0; i < load; i++) crate(X, f - lift - i * h, w, h, o); const top = f - lift - load * h, sc = (o.scale || 0.55) * (o.scale ? 1 : k), aw = 24 * Math.max(0.75, k), P = M.PERSON, num = v => (on('numbers') ? ` ${Math.round(Math.abs(v))} N` : '');
    if (on('arrows')) {
      const y = Math.min(top, f - 124 * k) - 30 * k - 4, each = [[s.right, 1, RIGHT], [s.left, -1, LEFT]];
      each.forEach(([n, d, col]) => { if (!n) return; arrow(X, y, d * n * P * sc, col, aw); for (let i = 1; i < n; i++) line([[X + d * i * P * sc, y - aw / 2], [X + d * i * P * sc, y + aw / 2]], 'rgba(8,16,26,.55)', 2); if (on('labels') || on('numbers')) chip(((on('labels') ? (o.pull ? 'Pull' : 'Push') : '') + num(n * P)).trim(), X + d * (n * P * sc + 10), y, { align: d > 0 ? 'left' : 'right', col, size: 17 * Math.max(0.88, k) }); });
      if (s.right || s.left) dot(X, y, 6 * k, '#fff');
      const fr = s.friction; if (!o.hideFriction && Math.abs(fr) > 1) { const d = Math.sign(fr), y2 = f + (o.y + o.h - f) * 0.38, len = Math.max(16, Math.abs(fr) * sc); arrow(X, y2, d * len, FRIC, aw * 0.9); if (on('labels') || on('numbers')) chip(((on('labels') ? 'Friction' : '') + num(fr)).trim(), X + d * (len + 10), y2, { align: d > 0 ? 'left' : 'right', col: '#ffc2c8', size: 17 * Math.max(0.88, k) }); }
      if (o.hideFriction) chip('Friction: ?', X, f + (o.y + o.h - f) * 0.38, { col: '#ffc2c8' });
    }
    if (o.name) chip(o.name, 30, o.y + 22, { align: 'left', size: 18 });
    if (moving && o.speedTag) chip(`${Math.abs(s.v).toFixed(1)} m/s ${s.v > 0 ? '→' : '←'}`, 970, o.y + 22, { align: 'right', size: 17 }); else if (o.speedTag) chip('not moving', 970, o.y + 22, { align: 'right', size: 17 });
    return X;
  }
  // Speed against time. trace: [[t, v], ...]. Blue while it moves right, orange while it moves left.
  function speedGraph(x, y, w, h, trace, span, limit) {
    box(x, y, w, h, 12, '#1a2f43'); const l = x + 56, r = x + w - 16, t = y + 32, b = y + h - 30, last = trace.length ? trace[trace.length - 1][0] : 0, t0 = Math.max(0, last - span), max = M.TOP, X = q => l + (q - t0) / span * (r - l), Y = v => b - Math.min(max, Math.abs(v)) / max * (b - t);
    text('Speed (m/s)', x + 14, y + 16, 16, NET, 'left', 700); text('time →', r, y + h - 13, 14, PALE, 'right'); [0, 2, 4, 6].forEach(v => { line([[l, Y(v)], [r, Y(v)]], 'rgba(255,255,255,.13)', 1); text(String(v), l - 9, Y(v), 14, PALE, 'right'); }); line([[l, t], [l, b], [r, b]], '#a9c6d8', 2);
    if (limit) { line([[l, Y(limit)], [r, Y(limit)]], FRIC, 2.5, [7, 6]); text('glass breaks above this', r, Y(limit) - 11, 14, '#ffb3bb', 'right', 700); }
    const c = S.ctx; c.save(); c.beginPath(); c.rect(l, t - 6, r - l, b - t + 10); c.clip(); for (let i = 1; i < trace.length; i++) if (trace[i][0] >= t0) line([[X(trace[i - 1][0]), Y(trace[i - 1][1])], [X(trace[i][0]) + 0.5, Y(trace[i][1])]], trace[i][1] < 0 ? LEFT : RIGHT, 4); c.restore();
    if (trace.length) dot(X(last), Y(trace[trace.length - 1][1]), 6, '#fff');
  }
  function netBox(x, y, w, h, net, motion) {
    box(x, y, w, h, 12, '#1a2f43'); text('Net force (what is left over)', x + w / 2, y + 20, 16, NET, 'center', 700); const n = Math.round(net), len = Math.sign(n) * Math.min(w / 2 - 24, 18 + Math.abs(n) * 0.28);
    line([[x + w / 2, y + 40], [x + w / 2, y + 84]], 'rgba(255,255,255,.4)', 2); if (n) arrow(x + w / 2, y + 62, len, NET, 24); else text('0', x + w / 2 + 16, y + 63, 26, '#fff', 'left', 800);
    if (n && S.on('numbers')) text(`${Math.abs(n)} N to the ${n > 0 ? 'right' : 'left'}`, x + w / 2, y + 106, 20, '#fff', 'center', 800); else if (!n) text('The forces are balanced', x + w / 2, y + 106, 19, GREEN, 'center', 800);
    if (motion) text(motion, x + w / 2, y + h - 22, 18, PALE, 'center', 700);
  }
  // Friction close-up: two bumpy surfaces. rough 0 to 1, shift in pixels, press 1 to 3, look: plain, rough, wet, oil, roll, air
  function closeup(x, y, r, o) {
    const c = S.ctx, amp = 5 + o.rough * 24, sq = (o.press || 1) - 1, look = o.look || 'plain', gap = look === 'air' ? 34 : look === 'oil' ? amp * 0.9 + 14 : look === 'roll' ? 58 : look === 'wet' ? 14 : 3 - sq * amp * 0.09;
    const wave = u => amp * 0.5 * (Math.sin(u / 17) + 0.6 * Math.sin(u / 7.3 + 1.4) + 0.4 * Math.sin(u / 29 + 0.5)); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = look === 'oil' ? '#c98f1f' : look === 'wet' ? '#3f86ad' : '#0d1a28'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    // The top surface rides at the height where its lowest bump just reaches the bottom one.
    const lower = [], upper = []; let rise = -1e9; for (let u = -r; u <= r; u += 3) { const a = -wave(u), b = wave(u * 1.07 - o.shift + 40); lower.push([u, a]); upper.push([u, b]); rise = Math.max(rise, b - a); }
    const dy = -rise - gap + sq * amp * 0.24, base = 14; const poly = (pts, off, edge, col) => { c.beginPath(); c.moveTo(x - r, edge); pts.forEach(([u, v]) => c.lineTo(x + u, y + base + v + off)); c.lineTo(x + r, edge); c.closePath(); c.fillStyle = col; c.fill(); };
    poly(upper, dy, y - r, o.top || '#b9824a'); poly(lower, 0, y + r, o.bottom || '#7f8a99');
    if (look === 'roll') [-1, 0, 1].forEach(i => { const q = x + mod(i * 90 + o.shift * 0.5 + 135, 270) - 135, ry = y + base - amp - 14; dot(q, ry, 27, '#d6dfe8'); dot(q, ry, 7, '#53606d'); const a = o.shift / 27; line([[q, ry], [q + 22 * Math.cos(a), ry + 22 * Math.sin(a)]], '#53606d', 3); });
    if (look !== 'oil' && look !== 'roll' && look !== 'air' && look !== 'wet') upper.forEach(([u, v], i) => { if (v + dy - lower[i][1] > -4.5) dot(x + u, y + base + lower[i][1], 3.4, '#ffe08a'); });
    c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = '#e4eef5'; c.lineWidth = 5; c.stroke();
  }
  root.PushDraw = { arrow, chip, person, crate, trolley, room, scene, speedGraph, netBox, closeup, V, C: { RIGHT, LEFT, FRIC, NET, PALE, GREEN } };
})(window);
