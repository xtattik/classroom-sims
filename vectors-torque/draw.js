// Vectors and Torque Lab: the pictures. Arrows take a vector { x, y } with y pointing up.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.VecModel, { text, line, box, dot } = S;
  const C = { A: '#5cc0ff', B: '#ffa552', NET: '#ffd84d', PART: '#c9a4ff', GREEN: '#7fdc9a', RED: '#ff7f8c', PALE: '#cfe3ee', PANEL: '#1a2f43' };
  const FCOL = { W: C.A, N: C.GREEN, F: C.RED, P: C.B, T: C.PART, T1: C.PART, T2: C.B, M: '#fff', K: C.B };
  const mod = (a, n) => ((a % n) + n) % n;

  function arrow(x, y, v, s, col, w, dash) {
    const len = Math.hypot(v.x, v.y) * s; if (len < 3) return [x, y]; const c = S.ctx, ang = Math.atan2(-v.y, v.x); w = w || 12; const h = Math.min(w * 1.9, len);
    if (dash) line([[x, y], [x + v.x * s * (1 - h / len), y - v.y * s * (1 - h / len)]], col, Math.max(3, w * 0.45), [9, 7]);
    c.save(); c.translate(x, y); c.rotate(ang); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 5; c.fillStyle = col; c.beginPath();
    if (dash) { c.moveTo(len - h, -w * 0.9); c.lineTo(len, 0); c.lineTo(len - h, w * 0.9); } else { c.moveTo(0, -w / 2); c.lineTo(len - h, -w / 2); c.lineTo(len - h, -w); c.lineTo(len, 0); c.lineTo(len - h, w); c.lineTo(len - h, w / 2); c.lineTo(0, w / 2); }
    c.closePath(); c.fill(); c.restore(); return [x + v.x * s, y - v.y * s];
  }
  function chip(t, x, y, o) {
    if (!t) return; o = o || {}; const size = o.size || 16, c = S.ctx; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 16, a = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2, left = Math.max(o.min || 20, Math.min((o.max || 980) - w, a));
    box(left, y - size * 0.8, w, size * 1.6, 8, 'rgba(8,16,26,.86)'); text(t, left + w / 2, y + 1, size, o.col || '#fff', 'center', 700);
  }
  // A label placed just past the tip of an arrow.
  function tag(t, x, y, v, s, col, o) { const len = Math.hypot(v.x, v.y) || 1, ux = v.x / len, uy = v.y / len; chip(t, x + v.x * s + ux * 14, y - v.y * s - uy * 20, Object.assign({ col, align: ux > 0.35 ? 'left' : ux < -0.35 ? 'right' : 'center' }, o)); }
  const name = (n, v, unit, dp) => [S.on('labels') ? n : '', S.on('numbers') ? `${dp ? v.toFixed(dp) : Math.round(v)} ${unit}` : ''].filter(Boolean).join(' ');
  function clip(x, y, w, h, f) { const c = S.ctx; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip(); f(c); c.restore(); }
  function arc(x, y, r, from, to, col, label) { const c = S.ctx, a = -from * M.RAD, b = -to * M.RAD; c.beginPath(); c.arc(x, y, r, a, b, to > from); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); if (label) { const m = (from + to) / 2 * M.RAD; text(label, x + Math.cos(m) * (r + 22), y - Math.sin(m) * (r + 22), 16, col, 'center', 700); } }

  // The biggest of a few fixed scales that keeps the whole drawing on the paper.
  const LIGHT = { '#2b86cf': C.A, '#d9731a': C.B };
  function fit(list, w, h) { let x = 0, y = 0; const xs = [0], ys = [0]; list.forEach(l => { x += l[0].x; y += l[0].y; xs.push(x); ys.push(y); }); const a = Math.max(...xs) - Math.min(...xs), b = Math.max(...ys) - Math.min(...ys); return [0.7, 0.55, 0.42].find(s => a * s <= w && b * s <= h) || 0.3; }
  // A drawing on squared paper: each arrow starts at the tip of the one before. list: [[vector, colour, label]]
  function paper(x, y, w, h, list, o) {
    o = o || {}; const net = M.add(list.map(l => l[0])), s = o.scale || fit(list, w - 70, h - 150); box(x, y, w, h, 12, '#f5f1e4'); const c = S.ctx; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 12); c.clip();
    const g = (o.grid || 100) * s; let px = 0, py = 0; const xs = [0], ys = [0]; list.forEach(l => { px += l[0].x * s; py -= l[0].y * s; xs.push(px); ys.push(py); });
    const ox = x + w / 2 - (Math.max(...xs) + Math.min(...xs)) / 2, oy = y + h / 2 + 12 - (Math.max(...ys) + Math.min(...ys)) / 2;
    for (let i = mod(ox - x, g); i < w; i += g) line([[x + i, y], [x + i, y + h]], '#d9dccf', 1); for (let i = mod(oy - y, g); i < h; i += g) line([[x, y + i], [x + w, y + i]], '#d9dccf', 1);
    px = ox; py = oy; list.forEach(([v, col, lab]) => { const e = arrow(px, py, v, s, col, 9), n = Math.hypot(v.x, v.y) || 1; if (lab) chip(lab, (px + e[0]) / 2 - v.y / n * 30, (py + e[1]) / 2 - v.x / n * (v.x < 0 ? -1 : 1) * 20, { size: 14, col: LIGHT[col] || col, min: x + 4, max: x + w - 4 }); [px, py] = e; });
    if (o.net !== false) { if (net.size * s > 3) { arrow(ox, oy, net, s, '#c99a00', 11); chip(o.netLabel, (ox + px) / 2 + net.y / net.size * 34, (oy + py) / 2 + Math.abs(net.x) / net.size * 24, { size: 15, col: C.NET, min: x + 4, max: x + w - 4 }); } else chip(o.netLabel, x + w / 2, y + h - 24, { size: 15, col: C.NET }); }
    dot(ox, oy, 5, '#26384a'); c.restore(); text(o.title || 'Drawn tip to tail', x + 14, y + 20, 16, '#4a5a66', 'left', 700); if (o.key) text(o.key, x + w - 12, y + h - 14, 13, '#6b7680', 'right');
    return net;
  }

  // ---- harbour, from above -------------------------------------------------------------------
  function water(x, y, w, h, ox, oy) { const c = S.ctx, g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#14506b'); g.addColorStop(1, '#0f3e57'); c.fillStyle = g; c.fillRect(x, y, w, h); for (let i = 0; i < 44; i++) { const a = x + mod(i * 173 - ox, w + 60) - 30, b = y + mod(i * 97 + oy, h + 40) - 20; line([[a, b], [a + 9, b - 4], [a + 18, b], [a + 27, b - 4]], 'rgba(255,255,255,.17)', 2); } }
  function ship(x, y, k) { const c = S.ctx; c.save(); c.translate(x, y); c.scale(k, k); const hull = (a, b) => { c.beginPath(); c.moveTo(-110 + a, -30 + b); c.lineTo(55, -30 + b); c.quadraticCurveTo(105 - a, -22 + b, 122 - a * 2, 0); c.quadraticCurveTo(105 - a, 22 - b, 55, 30 - b); c.lineTo(-110 + a, 30 - b); c.closePath(); }; hull(0, 0); c.fillStyle = '#7e2f33'; c.fill(); hull(6, 5); c.fillStyle = '#b9a98c'; c.fill(); const cols = ['#c8553d', '#3f7cac', '#d9a441', '#5c946e', '#8a6fb0']; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { c.fillStyle = cols[(i * 2 + j * 3) % 5]; c.fillRect(-62 + i * 23, -20 + j * 21, 21, 19); } c.fillStyle = '#eef3f6'; c.fillRect(-98, -22, 28, 44); c.fillStyle = '#31475a'; c.fillRect(-74, -18, 5, 36); c.restore(); }
  function tug(x, y, deg, col, t) { const c = S.ctx; c.save(); c.translate(x, y); c.rotate(-deg * M.RAD); if (t) for (let i = 0; i < 3; i++) dot(-34 - mod(t * 40 + i * 14, 42), (i - 1) * 7, 5, 'rgba(255,255,255,.35)'); c.beginPath(); c.moveTo(-28, -14); c.lineTo(8, -14); c.quadraticCurveTo(30, -10, 34, 0); c.quadraticCurveTo(30, 10, 8, 14); c.lineTo(-28, 14); c.closePath(); c.fillStyle = '#22303d'; c.fill(); c.lineWidth = 4; c.strokeStyle = col; c.stroke(); c.fillStyle = '#eef3f6'; c.fillRect(-6, -8, 18, 16); c.fillStyle = col; c.fillRect(-16, -4, 7, 8); c.restore(); }
  function harbour(o) {
    const { x, y, w, h } = o, tx = x + w * 0.42, ty = y + h / 2, a = M.vec(o.fa, o.a), b = M.vec(o.fb, -o.b), net = M.add([a, b]), s = o.scale || 0.27, R = 208;
    clip(x, y, w, h, () => {
      water(x, y, w, h, o.px || 0, o.py || 0); if (o.trail && o.trail.length > 1) line(o.trail.map(p => [tx + p[0] - o.px, ty - p[1] + o.py]), 'rgba(255,255,255,.55)', 4, [4, 8]);
      if (S.on('labels')) { line([[tx, ty], [x + w, ty]], 'rgba(255,255,255,.35)', 2, [6, 8]); text('straight ahead', x + w - 12, ty + 15, 14, 'rgba(255,255,255,.6)', 'right'); }
      ship(tx - 42, ty, 1); [[o.a, C.A, a], [-o.b, C.B, b]].forEach(([d, col, v]) => { const e = M.vec(R, d), off = o.a + o.b < 22 ? (col === C.A ? -17 : 17) : 0; line([[tx, ty], [tx + e.x, ty - e.y + off]], '#e8dcc0', 2.5); tug(tx + e.x * 1.13, ty - e.y * 1.13 + off, d, col, o.run ? S.clock : 0); arrow(tx, ty, v, s, col, 13); });
      if (o.a > 8) arc(tx, ty, 46, 0, o.a, C.A, S.on('numbers') ? `${o.a}°` : ''); if (o.b > 8) arc(tx, ty, 46, -o.b, 0, C.B, S.on('numbers') ? `${o.b}°` : '');
      if (S.on('parts')) [[a, C.A], [b, C.B]].forEach(([v, col]) => { arrow(tx, ty, { x: v.x, y: 0 }, s, col, 9, true); arrow(tx + v.x * s, ty, { x: 0, y: v.y }, s, col, 9, true); });
      if (o.net) arrow(tx, ty, net, s, C.NET, 15); dot(tx, ty, 6, '#fff');
      const lab = (d, n, f, col) => { const e = M.vec(R * 1.13, d); chip(name(n, f, 'kN'), tx + e.x, ty - e.y + (col === C.A ? -1 : 1) * (o.a + o.b < 22 ? 50 : 34), { col, max: x + w - 6 }); }; lab(o.a, 'Tug A', o.fa, C.A); lab(-o.b, 'Tug B', o.fb, C.B);
    });
    return net;
  }

  // ---- sled on ice -----------------------------------------------------------------------------
  function sledScene(o) {
    const { x, y, w, h } = o, r = M.sled(o.f, o.deg), gy = y + h * 0.62, sx = x + w * 0.4, up = o.up || 0, s = o.scale || 0.78, v = M.vec(o.f, o.deg), show = o.show || (() => true);
    clip(x, y, w, h, c => {
      const g = c.createLinearGradient(0, y, 0, gy); g.addColorStop(0, '#27547c'); g.addColorStop(1, '#8db9d3'); c.fillStyle = g; c.fillRect(x, y, w, h); for (let i = 0; i < 7; i++) { const a = x + mod(i * 190 - (o.px || 0) * 0.25, w + 320) - 160; c.beginPath(); c.moveTo(a - 130, gy); c.lineTo(a, gy - 90 - (i % 3) * 35); c.lineTo(a + 130, gy); c.closePath(); c.fillStyle = i % 2 ? '#7fa8c4' : '#94bad1'; c.fill(); }
      c.fillStyle = '#dcedf4'; c.fillRect(x, gy, w, h); for (let i = 0; i < 12; i++) { const a = x + mod(i * 113 - (o.px || 0), w + 80) - 40; line([[a, gy + 16 + (i % 4) * 26], [a + 44, gy + 16 + (i % 4) * 26]], '#b7d2df', 3); }
      const Y = gy - up; line([[sx - 74, Y - 6], [sx + 66, Y - 6], [sx + 84, Y - 22]], '#6d3f22', 7); line([[sx - 48, Y - 6], [sx - 48, Y - 26]], '#6d3f22', 5); line([[sx + 44, Y - 6], [sx + 44, Y - 26]], '#6d3f22', 5); box(sx - 76, Y - 34, 150, 10, 4, '#a5673a'); box(sx - 50, Y - 74, 46, 40, 5, '#3f7cac'); box(sx + 2, Y - 66, 44, 32, 5, '#c8553d');
      const back = o.deg < 0, hx = back ? sx - 76 : sx + 76, hy = Y - 30, e = M.vec(back ? -190 : 210, o.deg); line([[hx, hy], [hx + e.x, hy - e.y]], back ? '#8a6a45' : '#5b3a1e', back ? 7 : 3); dot(hx + e.x, hy - e.y, 9, '#27364a');
      const bx = back ? hx - v.x * s : hx, by = back ? hy + v.y * s : hy;
      line([[bx, by], [bx + 130, by]], 'rgba(20,40,60,.5)', 2, [6, 6]); if (Math.abs(o.deg) > 8) arc(bx, by, 40, Math.min(0, o.deg), Math.max(0, o.deg), '#10283a', S.on('numbers') || o.all ? `${o.deg}°` : '');
      if (o.parts || S.on('parts') || o.all) { arrow(bx, by, { x: v.x, y: 0 }, s, C.PART, 11, true); arrow(bx + v.x * s, by, { x: 0, y: v.y }, s, C.PART, 11, true); if (show('parts')) { if (Math.abs(v.x) > 15) chip(name('along', v.x, 'N'), bx + v.x * s / 2, by + (o.deg < 0 ? -20 : 22), { size: 14, col: C.PART }); if (Math.abs(v.y) > 15) chip(name(v.y > 0 ? 'up' : 'down', Math.abs(v.y), 'N'), bx + v.x * s + 10, by - v.y * s / 2, { size: 14, col: C.PART, align: 'left' }); } }
      arrow(bx, by, v, s, C.B, 13); if (back) chip(name('Push', o.f, 'N'), bx - 10, by - 20, { col: C.B, align: 'right' }); else tag(name('Pull', o.f, 'N'), bx, by, v, s, C.B);
      const q = 0.42; arrow(sx - 34, Y - 34, { x: 0, y: -r.weight }, q, C.A, 13); chip(name('Weight', r.weight, 'N'), sx - 44, Y - 34 + r.weight * q + 14, { col: C.A }); if (r.normal > 1) { arrow(sx + 24, Y - 4, { x: 0, y: r.normal }, q, C.GREEN, 13); chip(show('normal') ? name('Ice pushes up', r.normal, 'N') : 'Ice pushes up ?', sx + 16, Y - 4 - r.normal * q - 16, { col: C.GREEN, align: 'right' }); }
    });
    return r;
  }

  // ---- river, from above. x and y in metres from the starting jetty ------------------------------
  function riverScene(o) {
    const q = M.river(o), x = 16, y = 56, w = 968, h = 568, X0 = 210, Y0 = 548, m = 3.9, s = 27, bx = X0 + (o.x || 0) * m, by = Y0 - (o.y || 0) * m, show = o.show || (() => true);
    clip(x, y, w, h, c => {
      water(x, y, w, h, -S.clock * o.current * 22, 0); c.fillStyle = '#4f7f45'; c.fillRect(x, y, w, Y0 - 100 * m - y); c.fillRect(x, Y0 + 16, w, 80); c.fillStyle = '#d8c48f'; c.fillRect(x, Y0 - 100 * m - 7, w, 7); c.fillRect(x, Y0 + 12, w, 7);
      for (let i = 0; i < 16; i++) { dot(x + 30 + i * 63, y + 30 + (i % 3) * 16, 13, i % 2 ? '#3c6b36' : '#447a3d'); dot(x + 10 + i * 66, Y0 + 58 + (i % 2) * 12, 12, '#3c6b36'); }
      const jet = (a, up, t) => { box(a - 13, up ? Y0 - 100 * m - 14 : Y0 - 4, 26, 24, 3, '#8b5e34'); if (S.on('labels')) chip(t, a, up ? Y0 - 100 * m - 30 : Y0 + 44, { size: 14 }); }; jet(X0, true, 'Straight across'); jet(X0 + 60 * m, true, 'Far jetty, 60 m along'); jet(X0, false, 'Start');
      for (let i = 0; i < 3; i++) arrow(700 + i * 90, 470 - i * 90, { x: o.current, y: 0 }, 16, 'rgba(255,255,255,.35)', 8); if (o.current && S.on('labels')) text('current', 720, 498, 15, 'rgba(255,255,255,.75)', 'center');
      if (o.trail && o.trail.length > 1) line(o.trail.map(p => [X0 + p[0] * m, Y0 - p[1] * m]), 'rgba(255,255,255,.8)', 3, [5, 7]);
      c.save(); c.translate(bx, by); c.rotate(-o.head * M.RAD); c.beginPath(); c.moveTo(0, -27); c.quadraticCurveTo(15, -8, 12, 19); c.lineTo(-12, 19); c.quadraticCurveTo(-15, -8, 0, -27); c.fillStyle = '#f3efe4'; c.fill(); c.strokeStyle = '#c8553d'; c.lineWidth = 3; c.stroke(); box(-6, -4, 12, 13, 3, '#31475a'); c.restore();
      if (!o.hide) { const v = { x: q.bx, y: q.by }, e = arrow(bx, by, v, s, C.A, 11), cu = { x: o.current, y: 0 }; arrow(e[0], e[1], cu, s, C.B, 11); if (o.net !== false) arrow(bx, by, { x: q.x, y: q.y }, s, C.NET, 13); if (!o.quiet) { chip(name('Boat', o.boat, 'm/s'), (bx + e[0]) / 2 - 16, (by + e[1]) / 2, { size: 14, col: C.A, align: 'right' }); if (o.current) chip(name('Current', o.current, 'm/s'), e[0] + o.current * s / 2, e[1] - 20, { size: 14, col: C.B }); if (o.net !== false) chip(show('net') ? name('Actual path', q.speed, 'm/s', 1) : '?', (bx + bx + q.x * s) / 2 + 26, by - q.y * s / 2 + 12, { size: 14, col: C.NET, align: 'left' }); } }
    });
    return q;
  }

  // ---- people, beams and tools ----------------------------------------------------------------
  const SKIN = ['#8d5a3b', '#e8b896', '#c68a5e', '#f2cdb0'];
  function sitter(x, y, wgt, i, col) { const k = 0.72 + wgt / 1500, c = S.ctx; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; line([[0, -12], [16, -10], [18, 12]], '#27364a', 11); line([[0, -14], [0, -46]], col, 23); line([[2, -42], [18, -22]], SKIN[i % 4], 8); dot(1, -72, 13, SKIN[i % 4]); c.beginPath(); c.arc(1, -75, 13, Math.PI, 0); c.fillStyle = ['#1d1512', '#7a4a22', '#2b2b33'][i % 3]; c.fill(); c.lineCap = 'butt'; c.restore(); return 96 * k; }
  function stander(x, y, k, step) { const c = S.ctx, a = Math.sin((step || 0) * 9) * 9; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; line([[0, -44], [a, -2]], '#27364a', 10); line([[0, -44], [-a, -2]], '#1f2c3d', 10); line([[0, -50], [0, -80]], '#d2603a', 21); line([[0, -78], [a * 0.8 + 6, -50]], SKIN[2], 7); dot(0, -106, 13, SKIN[2]); c.beginPath(); c.arc(0, -109, 13, Math.PI, 0); c.fillStyle = '#2b2b33'; c.fill(); c.lineCap = 'butt'; c.restore(); }
  // o: { people: [[weight, place, colour, label]], beam, tilt (degrees, clockwise is positive), props, level }
  function seesawScene(o) {
    const px = 500, py = 430, m = 130, c = S.ctx; clip(16, 56, 968, 568, () => { const g = c.createLinearGradient(0, 56, 0, 560); g.addColorStop(0, '#24506f'); g.addColorStop(1, '#5d93ad'); c.fillStyle = g; c.fillRect(16, 56, 968, 568); c.fillStyle = '#4f8f4a'; c.fillRect(16, 552, 968, 90);
      c.beginPath(); c.moveTo(px, py + 8); c.lineTo(px - 54, 556); c.lineTo(px + 54, 556); c.closePath(); c.fillStyle = '#6a4a2c'; c.fill(); if (o.props) [-1, 1].forEach(d => { box(px + d * 330 - 8, py + 8, 16, 122, 3, '#c9b48a'); box(px + d * 330 - 24, py + 122, 48, 8, 3, '#c9b48a'); });
      c.save(); c.translate(px, py); c.rotate(o.tilt * M.RAD); const off = o.beam ? o.beam[1] * m : 0, half = o.beam ? 2 * m + 20 : 3 * m + 30; box(off - half, -8, half * 2, 16, 5, '#c98d4b'); for (let i = -6; i <= 6; i++) if (Math.abs(i * m / 2 - off) <= half) { line([[i * m / 2, -8], [i * m / 2, 8]], '#7a4e22', i % 2 ? 2 : 3); if (S.on('numbers') && i && i % 2 === 0) text(`${Math.abs(i / 2)} m`, i * m / 2, 24, 15, '#fff', 'center', 700); }
      o.people.forEach(([w, p, col, lab], i) => { if (p === null) return; const top = sitter(p * m, -8, w, i, col); arrow(p * m, 34, { x: 0, y: -w }, 0.11, col, 10); chip(lab || `${w} N`, p * m, -8 - top - 18, { size: 15, col, min: -999, max: 999 }); });
      if (o.beam) { arrow(o.beam[1] * m, 34, { x: 0, y: -o.beam[0] }, 0.2, '#fff', 9); chip(`Plank ${o.beam[0]} N`, o.beam[1] * m, 90, { size: 14, min: -999, max: 999 }); } dot(0, 0, 9, '#ffe9a8'); c.restore();
      (o.wait || []).forEach(([w, col], i) => { sitter(400 + i * 150, 606, w, i + 1, col); chip(`${w} N`, 470 + i * 150, 590, { size: 15, col }); }); });
  }
  function bars(y, l, r, unit, max, o) { o = o || {}; const f = v => o.hide ? '?' : `${Math.round(v * 10) / 10} ${unit}`; box(30, y, 440, 26, 7, 'rgba(8,16,26,.6)'); box(530, y, 440, 26, 7, 'rgba(8,16,26,.6)'); if (!o.hide) { const a = Math.min(1, l / max) * 440, b = Math.min(1, r / max) * 440; box(470 - a, y, a, 26, 7, '#2a73ad'); box(530, y, b, 26, 7, '#b8621a'); } text(`${o.left || 'Turning left'}: ${f(l)}`, 250, y + 13, 16, '#fff', 'center', 800); text(`${o.right || 'Turning right'}: ${f(r)}`, 750, y + 13, 16, '#fff', 'center', 800); text(o.hide ? '' : Math.abs(l - r) < 1e-6 ? '=' : l > r ? '>' : '<', 500, y + 13, 26, C.NET, 'center', 800); }
  function craneScene(o) {
    const c = S.ctx, px = 380, gy = 584, jy = 240, m = 15; clip(16, 56, 968, 568, () => { const g = c.createLinearGradient(0, 56, 0, 600); g.addColorStop(0, '#23466b'); g.addColorStop(1, '#a5c3d2'); c.fillStyle = g; c.fillRect(16, 56, 968, 568); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(35,60,85,.45)'; c.fillRect(30 + i * 112, 400 + (i * 53) % 110, 78, 200); } c.fillStyle = '#6d6a60'; c.fillRect(16, gy, 968, 60);
      c.save(); c.translate(px, gy); c.rotate((o.tilt || 0) * M.RAD); c.translate(-px, -gy); box(px - 62, gy - 16, 124, 16, 3, '#8d929a'); const Y = '#e8b024', tr = (x1, y1, x2, y2, n, d) => { const dx = (x2 - x1) / n, dy = (y2 - y1) / n, ox = dy ? d : 0, oy = dx ? d : 0; line([[x1, y1], [x2, y2]], Y, 4); line([[x1 + ox, y1 + oy], [x2 + ox, y2 + oy]], Y, 4); for (let i = 0; i < n; i++) line([[x1 + dx * i, y1 + dy * i], [x1 + dx * (i + 1) + ox, y1 + dy * (i + 1) + oy]], Y, 2); }; tr(px - 13, jy, px - 13, gy - 16, 15, 26); tr(px - 11 * m, jy, px + 32 * m, jy, 26, -20); line([[px - 10 * m, jy - 20], [px, jy - 74], [px + 24 * m, jy - 20]], Y, 3); box(px + 14, jy + 2, 28, 34, 4, '#d9dfe5');
      const cx = px - o.back * m, lx = px + o.reach * m; box(cx - 17, jy - 4, 34, 52, 4, '#7d838c'); line([[lx, jy], [lx, 420]], '#222', 2.5); box(lx - 12, jy - 2, 24, 9, 3, '#333'); if (o.load) { const k = 12 + o.load * 0.55; box(lx - k, 420, k * 2, k * 1.3, 4, '#c8553d'); } else dot(lx, 424, 6, '#333');
      const s = 0.95; arrow(cx, jy + 52, { x: 0, y: -100 }, s, C.A, 13); chip('Counterweight 100 kN', cx, jy + 168, { size: 15, col: C.A }); if (o.load) { const k = (12 + o.load * 0.55) * 1.3; arrow(lx, 424 + k, { x: 0, y: -o.load }, s, C.B, 13); chip(`Load ${o.load} kN`, lx, 442 + k + o.load * s, { size: 15, col: C.B }); }
      if (S.on('numbers')) { line([[cx, jy - 92], [px, jy - 92]], C.A, 3); chip(`${o.back} m`, (cx + px) / 2, jy - 108, { size: 15, col: C.A }); line([[px, jy - 92], [lx, jy - 92]], C.B, 3); chip(`${o.reach} m`, (lx + px) / 2, jy - 108, { size: 15, col: C.B }); } c.restore(); });
  }
  function plankScene(o) {
    const c = S.ctx, A = 270, m = 115, B = A + 4 * m, y = 400, r = M.plank(o.x), show = o.show || (() => true); clip(16, 56, 968, 568, () => { const g = c.createLinearGradient(0, 56, 0, 600); g.addColorStop(0, '#27405a'); g.addColorStop(1, '#3f5f79'); c.fillStyle = g; c.fillRect(16, 56, 968, 568); c.fillStyle = '#59636f'; c.fillRect(16, 540, 968, 90);
      [[A, 'A', r.a], [B, 'B', r.b]].forEach(([x, n, v]) => { c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x - 22, y + 62); c.lineTo(x + 22, y + 62); c.closePath(); c.fillStyle = '#c9ced6'; c.fill(); box(x - 62, y + 62, 124, 78, 8, '#e9edf2'); box(x - 50, y + 84, 100, 40, 5, '#16222e'); text(show(n) ? `${Math.round(v)} N` : '?', x, y + 105, 22, '#9df5b4', 'center', 800); text(`Scale ${n}`, x, y + 73, 14, '#31475a', 'center', 700); });
      c.save(); c.translate(B, y); c.rotate((o.tilt || 0) * M.RAD); c.translate(-B, -y); box(A - m, y - 8, 6 * m, 16, 4, '#c98d4b'); const X = A + o.x * m; stander(X, y - 8, 1.15, o.step); arrow(X, y + 14, { x: 0, y: -600 }, 0.12, C.B, 13); chip('Person 600 N', X, y - 160, { size: 15, col: C.B }); arrow(A + 2 * m, y + 12, { x: 0, y: -100 }, 0.3, '#fff', 9); chip('Plank 100 N', A + 2 * m, y + 58, { size: 14 }); c.restore();
      [[A, 'A', r.a], [B, 'B', r.b]].forEach(([x, n, v]) => { if (v > 5 && (S.on('labels'))) arrow(x - 34, y + 54, { x: 0, y: show(n) ? v : 250 }, 0.24, C.GREEN, 11); }); if (S.on('numbers')) { for (let i = 0; i <= 5; i++) { line([[A + i * m, y + 156], [A + i * m, y + 164]], '#fff', 2); text(`${i} m`, A + i * m, y + 178, 14, '#dfe8ef', 'center'); } } });
    return r;
  }
  // The spanner. phi is how far the bolt has turned.
  function spannerScene(o) {
    const c = S.ctx, x = o.x || 16, w = o.w || 640, px = x + 120, py = 400, m = 820, s = 0.72, phi = o.phi || 0, show = o.show || (() => true); clip(x, 56, w, 568, () => { box(x, 56, w, 568, 14, '#2b3945'); for (let i = 0; i < 9; i++) line([[x, 90 + i * 64], [x + w, 90 + i * 64]], 'rgba(255,255,255,.04)', 2); dot(px, py, 84, '#46535f'); dot(px, py, 78, '#55636f');
      c.save(); c.translate(px, py); c.rotate(-phi * M.RAD); box(0, -13, 352, 26, 13, '#aab4bf'); box(20, -5, 316, 10, 5, '#8b96a2'); dot(0, 0, 42, '#aab4bf'); c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(28 * Math.cos(i * Math.PI / 3), 28 * Math.sin(i * Math.PI / 3)); c.closePath(); c.fillStyle = '#d8b15a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#7c6128'; c.stroke(); dot(0, 0, 5, '#5b451a'); c.restore();
      const p = M.vec(o.r * m, phi), hx = px + p.x, hy = py - p.y, v = M.vec(o.f, phi + o.deg); if (S.on('parts')) { const t = M.vec(o.f * Math.sin(o.deg * M.RAD), phi + 90), l = M.vec(o.f * Math.cos(o.deg * M.RAD), phi); arrow(hx, hy, t, s, C.GREEN, 11, true); arrow(hx, hy, l, s, C.PART, 11, true); if (Math.abs(o.deg - 90) > 5 && S.on('labels')) { if (Math.sin(o.deg * M.RAD) > 0.15) tag('turns it', hx, hy, t, s, C.GREEN, { size: 14 }); if (Math.sin(o.deg * M.RAD) > 0.15) tag('wasted', hx, hy, l, s, C.PART, { size: 14, max: x + w - 6 }); } }
      arrow(hx, hy, v, s, C.B, 14); dot(hx, hy, 11, '#e8b896'); if (Math.abs(o.deg - 90) > 5 && o.deg > 5) arc(hx, hy, 36, phi, phi + o.deg, '#fff', S.on('numbers') ? `${o.deg}°` : ''); tag(show('f') ? name('Push', o.f, 'N') : 'Push ?', hx, hy, v, s, C.B, { min: x + 6, max: x + w - 6 }); const d = M.vec(66, phi - 90); line([[px + d.x, py - d.y], [hx + d.x, hy - d.y]], C.A, 3); chip(name('Distance', o.r, 'm', 2), (px + hx) / 2 + d.x * 1.3, (py + hy) / 2 - d.y * 1.35, { col: C.A }); });
  }

  // ---- free-body scenes: the object is always centred near (500, 330) ---------------------------
  function bodyScene(key, t) {
    const c = S.ctx; box(16, 56, 968, 568, 14, '#20384d'); const fl = (y, col) => { box(16, y, 968, 624 - y, 0, col || '#4c5c6b'); line([[16, y], [984, y]], '#93a5b4', 3); };
    if (key === 'book') { box(270, 372, 460, 20, 4, '#8b5e34'); [300, 684].forEach(x => box(x, 392, 18, 180, 2, '#744d2a')); fl(572); box(425, 338, 150, 34, 4, '#3f7cac'); box(431, 343, 142, 24, 2, '#f3efe4'); box(425, 338, 150, 7, 3, '#3f7cac'); return [500, 355]; }
    if (key === 'crate') { fl(410); for (let i = 0; i < 12; i++) line([[16 + mod(i * 90 - t * 40, 1000), 424], [6 + mod(i * 90 - t * 40, 1000), 460]], '#5f7181', 3); box(430, 290, 140, 120, 5, '#b9793b'); box(441, 301, 118, 98, 3, '#cf924f'); line([[441, 399], [559, 301]], '#a56a30', 12); return [500, 350]; }
    if (key === 'ball') { fl(540, '#4f8f4a'); c.save(); c.translate(500, 320); c.rotate(-0.5 + t * 0.6); c.beginPath(); c.ellipse(0, 0, 52, 33, 0, 0, 7); c.fillStyle = '#b5522b'; c.fill(); line([[-20, 0], [20, 0]], '#fff', 4); c.restore(); line([[170, 530], [230, 480], [300, 428], [372, 382], [440, 347]], 'rgba(255,255,255,.5)', 3, [6, 8]); return [500, 320]; }
    if (key === 'car') { fl(400); for (let i = 0; i < 8; i++) box(16 + mod(i * 140 - t * 60, 1000), 470, 70, 7, 2, '#c9d2da'); c.beginPath(); c.moveTo(370, 372); c.lineTo(378, 330); c.lineTo(430, 322); c.lineTo(462, 286); c.lineTo(552, 286); c.lineTo(592, 324); c.lineTo(636, 336); c.lineTo(640, 372); c.closePath(); c.fillStyle = '#c8553d'; c.fill(); c.beginPath(); c.moveTo(446, 322); c.lineTo(470, 295); c.lineTo(546, 295); c.lineTo(576, 322); c.closePath(); c.fillStyle = '#bfe0ee'; c.fill(); [425, 585].forEach(x => { dot(x, 374, 27, '#1b232b'); dot(x, 374, 13, '#aab4bf'); }); box(366, 336, 9, 16, 3, '#ff4d4d'); return [505, 345]; }
    if (key === 'lift') { box(400, 56, 200, 568, 0, '#172734'); line([[500, 56], [500, 255]], '#aab4bf', 5); box(425, 255, 150, 170, 6, '#8996a3'); box(436, 266, 128, 148, 3, '#d8dfe5'); stander(480, 414, 0.95); stander(528, 414, 0.85); [150, 330, 510].forEach(y => { box(340, y, 60, 8, 0, '#93a5b4'); box(600, y, 60, 8, 0, '#93a5b4'); }); return [500, 340]; }
    if (key === 'sled') { fl(400, '#cfe5ee'); line([[420, 394], [560, 394], [580, 376]], '#6d3f22', 7); box(424, 364, 146, 10, 4, '#a5673a'); box(450, 324, 48, 40, 5, '#3f7cac'); box(504, 332, 40, 32, 5, '#c8553d'); line([[572, 368], [810, 230]], '#e8dcc0', 3); return [500, 360]; }
    if (key === 'picture') { box(410, 330, 180, 130, 4, '#8b5e34'); box(424, 344, 152, 102, 2, '#9fd0e4'); c.beginPath(); c.moveTo(424, 446); c.lineTo(480, 380); c.lineTo(520, 420); c.lineTo(548, 394); c.lineTo(576, 446); c.closePath(); c.fillStyle = '#4f8f4a'; c.fill(); line([[500, 330], [330, 160]], '#e8dcc0', 3); line([[500, 330], [670, 160]], '#e8dcc0', 3); dot(330, 160, 6, '#fff'); dot(670, 160, 6, '#fff'); return [500, 330]; }
    c.beginPath(); c.moveTo(120, 560); c.lineTo(880, 560); c.lineTo(880, 560 - 760 * Math.tan(30 * M.RAD)); c.closePath(); c.fillStyle = '#5d6f7f'; c.fill(); arc(120, 560, 90, 0, 30, '#fff', '30°'); c.save(); c.translate(500, 560 - 380 * Math.tan(30 * M.RAD)); c.rotate(-30 * M.RAD); box(-60, -84, 120, 84, 5, '#b9793b'); box(-50, -74, 100, 64, 3, '#cf924f'); c.restore(); return [500 - 21, 560 - 380 * Math.tan(30 * M.RAD) - 36];
  }

  root.VecDraw = { C, FCOL, mod, arrow, chip, tag, name, arc, clip, paper, harbour, sledScene, riverScene, seesawScene, bars, craneScene, plankScene, spannerScene, bodyScene, stander };
})(window);
