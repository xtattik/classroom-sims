// Crash Lab: the pictures. A crash-test hall, a trolley with a dummy, force arrows, force bars and graphs.
(function (root) {
  'use strict';
  const M = root.CrashModel, G = root.Stage, { text, line, box, dot } = G;
  const RED = '#ff6b5e', GREEN = '#7dffb0', BLUE = '#7cc4ff', PALE = '#cfe3ef', GOLD = '#ffd166', CARD = '#1a2f43';
  const NOSE = 0.75, CHEST = -1.15, FACE = -0.55;              // metres from the front of the cabin
  const RUNUP = 1.5, LEAD = 1.1, HOLD = 4.6;                    // metres of run-up, seconds to show it, seconds to show the crash

  function arrow(x, y, len, colour, w) {
    const s = Math.sign(len), tip = x + len, c = G.ctx, h = Math.min(24, Math.abs(len) * 0.6);
    line([[x, y], [tip - s * h * 0.8, y]], colour, w || 10); c.beginPath(); c.moveTo(tip, y); c.lineTo(tip - s * h, y - h * 0.75); c.lineTo(tip - s * h, y + h * 0.75); c.closePath(); c.fillStyle = colour; c.fill();
  }
  function glow(x, y, r, colour) { const c = G.ctx, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function pill(t, x, y, size, colour, align) { const c = G.ctx; c.font = `800 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 18, l = align === 'right' ? x - w : align === 'left' ? x : x - w / 2; box(l, y - size * 0.85, w, size * 1.7, 8, 'rgba(8,14,22,.86)'); text(t, l + w / 2, y + 1, size, colour || '#fff', 'center', 800); }

  // The hall. Returns the y of the floor. wall: x of the wall's face (or null). shift: scrolls the background, in pixels.
  function hall(y, h, wall, shift) {
    const c = G.ctx, floor = y + h - 26, s = shift || 0; c.save(); c.beginPath(); c.roundRect(16, y, 968, h, 14); c.clip();
    const b = c.createLinearGradient(0, y, 0, floor); b.addColorStop(0, '#16222f'); b.addColorStop(1, '#30475a'); c.fillStyle = b; c.fillRect(16, y, 968, h);
    for (let i = -1; i < 8; i++) { const x = 16 + i * 150 - (s % 150); line([[x, y], [x, floor]], 'rgba(255,255,255,.05)', 3); }
    [170, 470, 770].forEach(x => { glow(x, y + 4, h * 0.75, 'rgba(255,244,210,.2)'); box(x - 34, y, 68, 7, 3, '#fff4d2'); });
    const f = c.createLinearGradient(0, floor, 0, y + h); f.addColorStop(0, '#59646e'); f.addColorStop(1, '#39434c'); c.fillStyle = f; c.fillRect(16, floor, 968, 40);
    for (let i = -1; i < 26; i++) box(16 + i * 40 - (s % 40), floor + 10, 20, 7, 0, 'rgba(255,255,255,.28)');
    if (wall) {
      const g = c.createLinearGradient(wall, 0, 984, 0); g.addColorStop(0, '#a7adb3'); g.addColorStop(1, '#6d757d'); c.fillStyle = g; c.fillRect(wall, y + h * 0.16, 984 - wall, floor - y - h * 0.16);
      c.save(); c.beginPath(); c.rect(wall, y + h * 0.16, 16, floor - y - h * 0.16); c.clip(); c.fillStyle = '#f2b632'; c.fillRect(wall, y, 16, h); for (let i = 0; i < h; i += 28) { c.fillStyle = '#20262c'; c.beginPath(); c.moveTo(wall, y + i); c.lineTo(wall + 16, y + i - 14); c.lineTo(wall + 16, y + i); c.lineTo(wall, y + i + 14); c.fill(); } c.restore();
    }
    c.restore(); return floor;
  }

  // The dummy. X and Y turn metres into pixels. ch is where its chest is.
  function dummy(X, Y, k, ch, o) {
    const c = G.ctx, z = o.size || 1, seat = 0.62, U = m => X(ch + m * z), V = m => Y(seat + (m - seat) * z), skin = '#e8b84a', dark = '#a97c1e', joint = '#2a2f36', lag = o.headLag || 0;
    const limb = (pts, w, col) => { c.lineCap = 'round'; c.lineJoin = 'round'; line(pts.map(([a, b]) => [U(a), V(b)]), col, w * k * z); c.lineCap = 'butt'; c.lineJoin = 'miter'; };
    limb([[-0.13, 0.72], [0.3, 0.73], [0.36, 0.5]], 0.13, dark); limb([[0.36, 0.49], [0.45, 0.47]], 0.09, joint);
    const g = c.createLinearGradient(U(-0.25), 0, U(0), 0); g.addColorStop(0, dark); g.addColorStop(1, skin);
    limb([[-0.12, 1.2], [-0.1 - lag, 1.3]], 0.08, joint); box(U(-0.25), V(1.22), 0.25 * k * z, 0.58 * k * z, 0.08 * k * z, g);
    const hx = U(-0.105 - lag), hy = V(1.385), r = 0.115 * k * z; dot(hx, hy, r, skin);
    const mark = (x, y, q) => { dot(x, y, q, '#fff'); c.fillStyle = '#15191e'; [0, Math.PI].forEach(a => { c.beginPath(); c.moveTo(x, y); c.arc(x, y, q, a, a + Math.PI / 2); c.fill(); }); }; // crash-test marker
    mark(hx - r * 0.15, hy - r * 0.05, r * 0.46); mark(U(-0.13), V(1.06), 0.045 * k * z); dot(hx + r * 0.72, hy - r * 0.2, r * 0.13, joint);
    limb([[-0.13, 1.13], [-0.02, 0.9], [0.18, 0.83]], 0.075, dark);
    dot(U(-0.13), V(1.13), 0.045 * k * z, joint); dot(U(0.3), V(0.73), 0.05 * k * z, joint); dot(U(-0.13), V(0.73), 0.05 * k * z, joint);
  }

  // o: { bx: x of the bumper, y: floor, k: pixels per metre, nose, crush, dx, belt, bag (0 to 1), size, headrest, headLag, roll, mass }
  function sled(o) {
    const c = G.ctx, k = o.k, len = NOSE - (o.crush || 0), X = m => o.bx + (m - len) * k, Y = m => o.y - m * k, ch = CHEST + (o.dx || 0);
    // nose
    const top = Y(0.8), hgt = 0.46 * k, w = len * k;
    if (o.nose === 'crumple') {
      const folds = 7, fold = (o.crush || 0) / M.NOSE.crumple.crush, up = [], dn = []; for (let i = 0; i <= folds * 2; i++) { const x = X(0) + w * i / (folds * 2), out = (i % 2 ? 1 : -1) * fold * 0.035 * k; up.push([x, top - out - fold * 0.02 * k]); dn.push([x, top + hgt + out + fold * 0.02 * k]); }
      c.beginPath(); up.concat(dn.reverse()).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = '#d98a3a'; c.fill();
      for (let i = 1; i < folds * 2; i += 1) line([[up[i][0], up[i][1]], [up[i][0], dn[folds * 2 - i][1]]], i % 2 ? 'rgba(90,45,10,.75)' : 'rgba(255,220,170,.5)', Math.max(1.2, 0.012 * k));
    } else { const g = c.createLinearGradient(0, top, 0, top + hgt); g.addColorStop(0, '#c3ccd4'); g.addColorStop(0.5, '#8a96a1'); g.addColorStop(1, '#5a6570'); box(X(0), top, w, hgt, 3, g); [0.16, 0.42].forEach(f => [0.15, 0.85].forEach(v => dot(X(0) + w * (f + 0.18), top + hgt * v, 0.018 * k, '#48525c'))); }
    box(X(len) - 0.05 * k, top - 0.03 * k, 0.05 * k, hgt + 0.06 * k, 3, '#2c343c');
    // seat, cabin, dashboard
    box(X(-2), Y(0.44), 2 * k, 0.1 * k, 4, '#3b6f9c'); box(X(-2), Y(0.44), 2 * k, 0.025 * k, 2, '#79b2dd');
    box(X(CHEST - 0.36), Y(1.24), 0.11 * k, 0.8 * k, 0.04 * k, '#37424d'); if (o.headrest) { box(X(CHEST - 0.33), Y(1.34), 0.03 * k, 0.12 * k, 0, '#9aa6b1'); box(X(CHEST - 0.34), Y(1.5), 0.1 * k, 0.2 * k, 0.04 * k, '#4d5a67'); }
    box(X(CHEST - 0.33), Y(0.62), 0.55 * k, 0.12 * k, 0.04 * k, '#4d5a67'); box(X(CHEST - 0.25), Y(0.52), 0.36 * k, 0.09 * k, 0, '#2b343d');
    box(X(-0.09), Y(1.5), 0.09 * k, 1.07 * k, 3, '#3b6f9c');
    const squash = Math.max(0, (o.dx || 0) - M.GAP), face = FACE + squash;
    box(X(face), Y(1.5), (-0.05 - face) * k, 0.54 * k, 0.05 * k, '#26303a'); box(X(face), Y(1.48), 0.045 * k, 0.5 * k, 0.02 * k, '#8d99a6');
    if (o.bag) { const front = Math.max(FACE - M.BAG * o.bag, ch), mid = (front + FACE) / 2; c.beginPath(); c.ellipse(X(mid), Y(1.23), Math.max(2, (FACE - front) / 2 * k + 3), 0.3 * k * o.bag, 0, 0, 7); const g = c.createRadialGradient(X(mid), Y(1.3), 0, X(mid), Y(1.23), 0.32 * k); g.addColorStop(0, '#fff'); g.addColorStop(1, '#b9c9d6'); c.fillStyle = g; c.fill(); }
    dummy(X, Y, k, ch, o);
    if (o.belt) { const bw = 0.045 * k, z = o.size || 1, s = m => 0.62 + (m - 0.62) * z, col = '#e8453c'; line([[X(CHEST - 0.27), Y(s(1.2))], [X(ch - 0.1), Y(s(1.21))], [X(ch - 0.015), Y(s(1.02))], [X(ch - 0.03), Y(s(0.76))]], col, bw); line([[X(ch - 0.03), Y(s(0.76))], [X(ch - 0.2), Y(s(0.7))], [X(CHEST - 0.27), Y(0.66)]], col, bw); box(X(ch - 0.06), Y(s(0.79)), 0.06 * k, 0.05 * k, 2, '#dfe6ec'); }
    [-1.65, -0.35].forEach(m => { const x = X(m), y = Y(0.16), r = 0.16 * k; dot(x, y, r, '#14181d'); dot(x, y, r * 0.58, '#aeb9c4'); c.save(); c.translate(x, y); c.rotate((o.roll || 0) / r); for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); line([[-r * 0.52, 0], [r * 0.52, 0]], '#4a5561', 2.5); } c.restore(); });
    return { back: X(CHEST - 0.4), chest: X(ch), Y, X, head: X(ch - 0.105) };
  }

  // How long the crash takes to show, and the crash time for each moment on screen.
  const slowness = runs => Math.max(10, Math.round(HOLD / Math.max(...runs.map(r => r.time)) / 5) * 5);
  const length = runs => LEAD + Math.max(...runs.map(r => r.time)) * slowness(runs) + 0.6;
  const crashTime = (runs, s) => (s < LEAD ? null : (s - LEAD) / slowness(runs));
  const ALEN = f => 26 + Math.sqrt(f) * 0.5;

  // One crash in one panel. o: { y, h, k, run, s: seconds on screen, slow, name, wall }
  function view(o) {
    const r = o.run, k = o.k, wall = o.wall || 850, t = o.s < LEAD ? null : (o.s - LEAD) / o.slow, floor = hall(o.y, o.h, wall), nums = G.on('numbers'), labels = G.on('labels'), c = G.ctx;
    const st = t === null ? { tx: -RUNUP * (1 - o.s / LEAD), dx: 0, tv: o.s > 0 ? r.u : 0, pv: o.s > 0 ? r.u : 0, force: 0, phase: 'before' } : M.at(r, t), crush = Math.max(0, st.tx);
    const inflate = r.bag && t !== null ? Math.min(1, t / 0.02) : 0;
    c.save(); c.beginPath(); c.roundRect(16, o.y, 968, o.h, 14); c.clip();
    if (t !== null && t < 0.05) { const a = 1 - t / 0.05; glow(wall, floor - 0.55 * k, 0.55 * k, `rgba(255,214,140,${0.4 * a})`); }
    const p = sled({ bx: wall + Math.min(0, st.tx) * k, y: floor, k, nose: r.nose, crush, dx: st.dx, belt: r.belt, bag: inflate, size: Math.pow(r.mass / 60, 1 / 3), headrest: true, roll: st.tx * k });
    if (st.force && G.on('forces')) { const y = p.Y(0.99), len = Math.min(ALEN(r.force), p.back - 30); arrow(p.back, y, -len, RED, 12); if (labels || nums) pill([labels ? r.by : '', nums ? M.num(r.shown) + ' N' : ''].filter(Boolean).join(' '), p.back + 4, y - 32, 17, '#fff', 'right'); }
    c.restore();
    if (o.name) text(o.name, 32, o.y + 22, 20, '#fff', 'left', 800);
    const ly = o.y + (o.name ? 48 : 24);
    if (labels) { const m = { before: o.s > 0 ? 'Rolling towards the wall' : 'Ready', free: st.tv > 0.01 ? 'The trolley is slowing. The dummy isn’t.' : 'The trolley has stopped. The dummy hasn’t.', slowing: `The ${r.by} ${r.by === 'belt and airbag' ? 'are' : 'is'} stopping the dummy`, stopped: 'Stopped' }[st.phase]; text(m, 32, ly, 17, { before: PALE, free: GOLD, slowing: RED, stopped: GREEN }[st.phase], 'left', 700); }
    if (nums) { pill(`trolley ${M.kmh(st.tv).toFixed(0)} km/h`, 976, o.y + 22, 16, BLUE, 'right'); pill(`dummy ${M.kmh(st.pv).toFixed(0)} km/h`, 820, o.y + 22, 16, GOLD, 'right'); if (t !== null) pill(`${Math.min(t, r.time).toFixed(3)} s after hitting the wall`, 664, o.y + 22, 15, PALE, 'right'); }
    return st;
  }
  const niceForce = f => [5000, 10000, 20000, 30000, 40000, 60000, 80000, 120000, 200000, 300000].find(v => v >= f * 1.02) || 500000;
  // Rows of average forces, drawn to scale. rows: [{ name, force, now }]
  function bars(x, y, w, rows, max, o) {
    o = o || {}; const left = x + (o.left || 285), full = w - (o.left || 285) - 92, gap = o.gap || 36;
    rows.forEach((r, i) => { const yy = y + i * gap, g = o.grow === undefined ? 1 : o.grow; text(r.name, left - 12, yy + 13, 16, r.now ? '#fff' : PALE, 'right', r.now ? 800 : 600); if (r.force === undefined) return; box(left, yy, full, 25, 3, 'rgba(255,255,255,.06)'); const bw = Math.max(3, full * r.force / max * g); box(left, yy, bw, 25, 3, r.now ? RED : '#c9695f'); if (g >= 1 && G.on('numbers')) text(`${M.num(Math.round(r.force / 100) * 100)} N`, left + bw + 8, yy + 14, 16, '#fff', 'left', 800); });
  }
  // What each graph shows: runs: [{ run, colour, dash }], up to time t (seconds after hitting the wall).
  function axes(o, title, xmax, ymax, ticks) {
    box(o.x, o.y, o.w, o.h, 12, CARD); const l = o.x + 62, r = o.x + o.w - 20, t = o.y + 40, b = o.y + o.h - 44, X = v => l + (r - l) * v / xmax, Y = v => b - (b - t) * v / ymax;
    text(title, o.x + 14, o.y + 19, 16, GOLD, 'left', 700); text('time (s)', (l + r) / 2, o.y + o.h - 11, 14, PALE);
    for (let i = 0; i <= 4; i++) { const v = ymax * i / 4; line([[l, Y(v)], [r, Y(v)]], 'rgba(255,255,255,.12)', 1); text(ticks(v), l - 8, Y(v), 13, PALE, 'right'); }
    const step = [0.02, 0.05, 0.1, 0.2].find(s => xmax / s <= 6) || 0.5; for (let v = 0; v <= xmax + 1e-9; v += step) text(String(+v.toFixed(2)), X(v), b + 14, 13, PALE);
    line([[l, t], [l, b], [r, b]], '#a9c6d8', 2); return { X, Y, b };
  }
  const tMax = runs => Math.max(...runs.map(q => q.run.time)) * 1.12;
  function forceGraph(o) {
    const xm = tMax(o.runs), ym = niceForce(Math.max(...o.runs.map(q => q.run.force))), { X, Y, b } = axes(o, 'Force on the dummy (N)', xm, ym, v => M.num(v)), t = o.t === undefined ? 1e9 : o.t === null ? -1 : o.t, c = G.ctx;
    o.runs.forEach(({ run, colour }) => { const x0 = X(run.tc), end = Math.min(t, run.tc + run.ts); if (end <= run.tc) return; c.globalAlpha = 0.3; c.fillStyle = colour || RED; c.fillRect(x0, Y(run.force), X(end) - x0, b - Y(run.force)); c.globalAlpha = 1; const pts = [[X(0), b], [x0, b], [x0, Y(run.force)], [X(end), Y(run.force)]]; if (t >= run.tc + run.ts) pts.push([X(end), b]); line(pts, colour || RED, 3.5); });
  }
  function speedGraph(o) {
    const xm = tMax(o.runs), ym = Math.max(20, Math.ceil(Math.max(...o.runs.map(q => q.run.speed)) / 20) * 20), { X, Y } = axes(o, 'Speed (km/h)', xm, ym, v => v.toFixed(0)), t = o.t === undefined ? 1e9 : o.t === null ? -1 : o.t;
    o.runs.forEach(({ run, colour, trolley }) => { const end = Math.min(t, xm); if (end < 0) return; const v = [run.u, 0].map(q => M.kmh(q)); const draw = (from, dur, col, dash) => { const e = Math.min(end, from + dur), pts = [[X(0), Y(v[0])], [X(Math.min(end, from)), Y(v[0])]]; if (end > from) pts.push([X(e), Y(v[0] * (1 - (e - from) / dur))]); if (end > from + dur) pts.push([X(end), Y(0)]); line(pts, col, 3.5, dash); }; if (trolley) draw(0, run.tt, BLUE, [8, 6]); draw(run.tc, run.ts, colour || GOLD); });
    if (o.runs[0].trolley) { text('trolley', o.x + o.w - 78, o.y + 19, 14, BLUE, 'right', 700); text('dummy', o.x + o.w - 20, o.y + 19, 14, GOLD, 'right', 700); }
  }
  root.Scene = { view, sled, hall, bars, forceGraph, speedGraph, arrow, pill, glow, slowness, length, crashTime, niceForce, ALEN, LEAD, C: { RED, GREEN, BLUE, PALE, GOLD, CARD } };
})(window);
