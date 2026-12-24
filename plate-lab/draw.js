// Plate Boundary Lab pictures: a block of the Earth cut open, a world map, evidence boards and small diagrams.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.PlateModel, P = root.PlateData, TAU = Math.PI * 2, { clamp, ease, lerp, rnd, C, W } = M;
  let c = null;
  const fill = f => { c.fillStyle = f; c.fill(); };
  const path = (pts, close) => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); if (close) c.closePath(); };
  const poly = (pts, f) => { path(pts, true); fill(f); };
  const stroke = (pts, col, w, dash) => { path(pts); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  const oval = (x, y, rx, ry, f) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); fill(f); };
  const alpha = (a, fn) => { const o = c.globalAlpha; c.globalAlpha = o * clamp(a); fn(); c.globalAlpha = o; };
  const glow = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); alpha(a, () => { c.beginPath(); c.arc(x, y, r, 0, TAU); fill(g); }); };
  function chip(t, x, y, o) {
    o = o || {}; const size = o.size || 17; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 18; x = Math.max(w / 2 + 6, Math.min(994 - w / 2, x));
    if (o.to) { stroke([[x, y], o.to], 'rgba(255,255,255,.8)', 2); oval(o.to[0], o.to[1], 4, 4, '#fff'); }
    S.box(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85, o.col || 'rgba(8,16,30,.9)'); S.text(t, x, y + 1, size, o.ink || '#fff', 'center', 700);
  }
  const label = (t, x, y, to) => { if (S.on('labels')) chip(t, x, y, { to }); };
  const arrow = (x1, y1, x2, y2, col, w) => { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.4; stroke([[x1, y1], [x2 - Math.cos(a) * h * 0.8, y2 - Math.sin(a) * h * 0.8]], col, w); poly([[x2, y2], [x2 - h * Math.cos(a - 0.5), y2 - h * Math.sin(a - 0.5)], [x2 - h * Math.cos(a + 0.5), y2 - h * Math.sin(a + 0.5)]], col); };
  const begin = () => { c = S.ctx; };

  // ---- the block ----------------------------------------------------------------------------------------------------------
  const BX = 35, SY = 322, DX = 90, DY = 130, BOT = 606, NZ = 20, STEP = 12;
  const at = (x, z, h) => [BX + x + z * DX, SY - z * DY - h];
  const mixc = (a, b, k) => a.map((v, i) => Math.round(lerp(v, b[i], clamp(k)))), css = a => `rgb(${a.join(',')})`;
  const SAND = [205, 184, 130], GREEN = [98, 146, 82], BROWN = [132, 108, 82], SNOW = [244, 248, 252], ROCK = [86, 102, 122], NEWROCK = [150, 92, 74], LIME = [214, 204, 178];
  function groundColour(land, h, fresh) {
    if (!land && h < 4) return fresh ? mixc(NEWROCK, ROCK, fresh > 1 ? 0 : 0.25) : ROCK;
    if (h < 3) return SAND; if (h < 34) return mixc(GREEN, [120, 140, 84], h / 34); if (h < 74) return mixc([120, 140, 84], BROWN, (h - 34) / 30); return mixc(BROWN, SNOW, (h - 74) / 22);
  }
  function surface(key, p, pair) {
    const n = Math.round(W / STEP), H = [];
    for (let j = 0; j <= NZ; j++) { H[j] = []; for (let i = 0; i <= n; i++) H[j][i] = M.height(key, p, i * STEP, j / NZ, pair); }
    const wide = key === 'ridge' || key === 'rift' ? M.split(key, p) : 0;
    for (let j = NZ - 1; j >= 0; j--) for (let i = 0; i < n; i++) {
      const x = i * STEP, z0 = j / NZ, z1 = (j + 1) / NZ, h = (H[j][i] + H[j][i + 1]) / 2, slope = (H[j][i + 1] - H[j][i]) / STEP, mx = x + STEP / 2, d = Math.abs(mx - C);
      const fresh = d < wide ? (Math.floor(d / 25) % 2 ? 1 : 2) : 0; let col = groundColour(M.isLand(key, mx, pair) && !fresh, h, fresh);
      if (key === 'mountain' && d < 45 && p < 0.5) col = mixc(LIME, col, p / 0.5);
      const v = M.vents(key, p).find(q => Math.hypot(mx - q.x, (z0 + 0.025 - q.z) * 210) < q.r * 0.75); if (v && h > 4) col = mixc(col, [92, 70, 62], 0.75);
      col = mixc(col, slope > 0 ? [255, 255, 255] : [10, 14, 24], Math.min(0.42, Math.abs(slope) * 0.34));
      const a = at(x, z0, H[j][i]), b = at(x + STEP, z0, H[j][i + 1]), e = at(x + STEP, z1, H[j + 1][i + 1]), f = at(x, z1, H[j + 1][i]); c.fillStyle = c.strokeStyle = css(col); c.lineWidth = 0.8; path([a, b, e, f], true); c.fill(); c.stroke();
      if (h < 0) { const deep = clamp(-h / 90); poly([at(x, z0, 0), at(x + STEP + 0.6, z0, 0), at(x + STEP + 0.6, z1, 0), at(x, z1, 0)], `rgba(${Math.round(lerp(70, 14, deep))},${Math.round(lerp(168, 66, deep))},${Math.round(lerp(196, 122, deep))},.62)`); }
    }
  }
  const PLATE = '#7a6a60', PLATE2 = '#6b5d55', OCEAN = '#46596e', LANDC = '#b48e60';
  const xs = (a, b) => { const o = []; for (let x = a; x < b; x += 7) o.push(x); o.push(b); return o; };
  function face(key, p, pair, t) {
    const top = x => M.height(key, p, x, 0, pair), Y = d => SY + d, sink = key === 'trench' || key === 'arc';
    const g = c.createLinearGradient(0, SY + 40, 0, BOT); g.addColorStop(0, '#8e4326'); g.addColorStop(0.5, '#a94f28'); g.addColorStop(1, '#c9662f'); poly([[BX, SY + 20], [BX + W, SY + 20], [BX + W, BOT], [BX, BOT]], g);
    c.save(); path([[BX, SY - 200], [BX + W, SY - 200], [BX + W, BOT], [BX, BOT]], true); c.clip();
    if (S.on('flow')) flow(key, t);
    if (key === 'ridge' || key === 'rift') { const w = 40 + 60 * ease(p / 0.2), a = ease(p / 0.1), y = Y(-top(C) + M.plate(key, p, C)); glow(BX + C, y + 40, 150, 'rgba(255,190,80,.75)', a * 0.8); alpha(a, () => poly([[BX + C - w, BOT], [BX + C - 5, y - 10], [BX + C + 5, y - 10], [BX + C + w, BOT]], 'rgba(255,176,66,.55)')); }
    const band = (a, b, thick, col) => { const X = xs(a, b); poly([...X.map(x => [BX + x, Y(-top(x))]), ...X.reverse().map(x => [BX + x, Y(-M.base(key, p, x, pair) + thick(x))])], col); };
    if (sink) sinking(key, p, pair, top, t);
    else {
      band(0, C, x => M.plate(key, p, x, pair), PLATE); band(C, W, x => M.plate(key, p, x, pair), PLATE2);
      if (key === 'ridge' || key === 'rift') {
        const e = M.split(key, p), cr = x => M.crust(key, p, x, pair), old = key === 'rift' ? LANDC : OCEAN; if (C - e > 1) { band(0, C - e, cr, old); band(C + e, W, cr, old); }
        for (let d = 0; d < e; d += 25) { const b = Math.min(e, d + 25), col = Math.floor(d / 25) % 2 ? '#7d5a55' : '#a86650'; band(C - b, C - d, cr, col); band(C + d, C + b, cr, col); }
        if (key === 'rift') strata(key, p, [[0, C - e], [C + e, W]], top, cr, 0);
      } else { band(0, C, x => M.crust(key, p, x, pair), M.isLand(key, 10, pair) ? LANDC : OCEAN); band(C, W, x => M.crust(key, p, x, pair), M.isLand(key, W - 10, pair) ? '#a98458' : '#3f5164'); if (key === 'mountain') { const q = ease((p - 0.16) / 0.84), gap = 45 * Math.max(0, 1 - p / 0.2); if (gap > 0.5) band(C - gap, C + gap, () => 14, '#d6ccb2'); strata(key, p, [[0, C - gap], [C + gap, W]], top, x => M.crust(key, p, x, pair), q); } }
      if (key === 'slide') stroke([[BX + C, Y(-top(C))], [BX + C, Y(M.THICK)]], '#1b1210', 5);
    }
    // sea water on the cut face
    let run = null; const flush = () => { if (run && run.length > 1) poly([...run.map(x => [BX + x, SY]), ...run.reverse().map(x => [BX + x, Y(-top(x))])], 'rgba(26,96,150,.78)'); run = null; };
    xs(0, W).forEach(x => { if (top(x) < 0) (run = run || []).push(x); else flush(); }); flush();
    if (key === 'ridge' || key === 'rift') { const a = ease(p / 0.1), y = Y(-top(C)); glow(BX + C, y + 4, 34, 'rgba(255,214,110,.95)', a * (0.75 + 0.2 * Math.sin(t * 1.6))); alpha(a, () => poly([[BX + C - 8, y + M.plate(key, p, C) + 4], [BX + C, y + 1], [BX + C + 8, y + M.plate(key, p, C) + 4]], '#ffb648')); }
    if (key === 'slide') { [[-90, 1], [90, -1]].forEach(([dx, away]) => { const x = BX + C + dx, y = Y(pair === 'cc' ? 38 : 102); c.beginPath(); c.arc(x, y, 17, 0, TAU); fill('rgba(8,16,30,.75)'); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); if (away > 0) { stroke([[x - 8, y - 8], [x + 8, y + 8]], '#fff', 3); stroke([[x + 8, y - 8], [x - 8, y + 8]], '#fff', 3); } else oval(x, y, 6, 6, '#fff'); }); }
    c.restore();
  }
  // Lines in the land, so that folding can be seen.
  function strata(key, p, spans, top, thick, q) { spans.forEach(([a, b]) => { if (b - a < 8) return; [0.28, 0.55, 0.8].forEach((k, n) => stroke(xs(a, b).map(x => { const d = Math.abs(x - C), f = q * 11 * Math.exp(-Math.pow(d / 130, 2)) * Math.sin(x / 11 + n); return [BX + x, lerp(SY - top(x), SY - M.base(key, p, x) + thick(x), k) + f]; }), n % 2 ? 'rgba(90,60,34,.55)' : 'rgba(244,226,190,.6)', 4)); }); }
  function sinking(key, p, pair, top, t) {
    const len = M.slabTip(key, p), S0 = [], off = (s, d) => { const q = M.slabPoint(s); return [BX + q[0] - Math.sin(q[2]) * d, SY + q[1] + Math.cos(q[2]) * d]; };
    for (let s = -M.BEND; s <= len; s += 6) S0.push(s); S0.push(len);
    const edge = []; for (let s = 110; M.slabPoint(s)[1] < 135; s += 6) { const q = M.slabPoint(s); edge.push([BX + q[0], SY + q[1]]); } const X = xs(M.TRENCH, W), land = key === 'trench';
    poly([...X.map(x => [BX + x, SY - top(x)]), [BX + W, SY + 100], ...edge.slice().reverse()], PLATE2);
    const thick = land ? 46 : 16; poly([...X.map(x => [BX + x, SY - top(x)]), ...X.slice().reverse().map(x => { const lim = x < M.TRENCH + 150 ? M.slabPoint(110 + (x - M.TRENCH) * 1.25)[1] : 999; return [BX + x, Math.min(SY - top(x) + thick + (land ? Math.max(0, top(x) - 14) * 0.7 : 0), SY + lim)]; })], land ? LANDC : '#3f5164');
    poly([...S0.map(s => off(s, 0)), ...S0.slice().reverse().map(s => off(s, M.THICK - 14))], PLATE); poly([...S0.map(s => off(s, 0)), ...S0.slice().reverse().map(s => off(s, 14))], OCEAN); { const L = xs(0, M.TRENCH - 4); poly([...L.map(x => [BX + x, SY - top(x)]), ...L.reverse().map(x => [BX + x, SY - M.base(key, p, x) + 3])], OCEAN); }
    for (let s = (M.moved(key, p) % 46) - M.BEND; s < len; s += 46) stroke([off(s, 1), off(s, 13)], 'rgba(200,220,240,.45)', 3); // marks that travel with the plate
    const on = M.magmaOn(p); if (on <= 0) return;
    for (let i = 0; i < 9; i++) { const k = (t * 0.16 + i / 9) % 1, s0 = 262 + (i % 3) * 26, q = M.slabPoint(s0); if (s0 < len - 6) alpha(on * Math.sin(k * Math.PI), () => oval(BX + q[0] + 6 + k * 8, SY + q[1] - 6 - k * 44, 4, 5, '#7fd4ff')); } // water leaving the plate
    const vy = SY - top(M.ARC), y0 = SY + 122; glow(BX + M.ARC + 8, y0, 62, 'rgba(255,170,60,.95)', on * 0.8);
    alpha(on, () => { oval(BX + M.ARC + 8, y0 - 6, 32, 12, '#ffab3d'); stroke([[BX + M.ARC + 6, y0 - 8], [BX + M.ARC + 3, vy + 26], [BX + M.ARC, vy + 4]], '#ffab3d', 7); oval(BX + M.ARC + 3, vy + 40, 15, 9, '#ffbe55'); for (let i = 0; i < 4; i++) { const k = (t * 0.22 + i / 4) % 1; oval(BX + M.ARC + 6 - 5 * k, lerp(y0 - 8, vy + 6, k), 4.5, 6, '#ffe39a'); } });
  }
  function flow(key, t) {
    const y = SY + 190, sp = { ridge: [-1, 1], rift: [-1, 1], trench: [1, 0], arc: [1, 0], mountain: [1, -1], slide: [0, 0] }[key], col = 'rgba(255,226,170,.75)';
    sp.forEach((d, i) => { if (!d) return; for (let k = 0; k < 2; k++) { const x0 = i ? 560 + k * 130 : 90 + k * 130, m = ((t * 0.25 + k * 0.5) % 1) * 46 - 23; arrow(BX + x0 - d * 30 + d * m, y, BX + x0 + d * 30 + d * m, y, col, 5); } });
    if (key === 'ridge' || key === 'rift') { const m = ((t * 0.25) % 1) * 30; arrow(BX + C - 60, BOT - 6 - m, BX + C - 60, BOT - 66 - m, col, 5); arrow(BX + C + 60, BOT - 6 - m, BX + C + 60, BOT - 66 - m, col, 5); }
  }
  function flag(key, p, f, i, pair) { if ((key === 'trench' || key === 'arc') && !i && f.x > M.TRENCH - 4) return; const h = Math.max(0, M.height(key, p, f.x, f.z, pair)), [x, y] = at(f.x, f.z, h); stroke([[x, y], [x, y - 40]], '#fff', 3); poly([[x, y - 40], [x + 24, y - 32], [x, y - 23]], i ? '#ff6b6b' : '#ffd43b'); }
  function rings(key, p, pair, t) {
    for (let i = 0; i < 5; i++) {
      const cyc = t / 2.4 + i / 5, k = cyc % 1, q = M.quake(key, p, Math.floor(cyc) * 7 + i * 31); if (!q) continue;
      const y = q.y === undefined ? SY + (key === 'slide' ? (pair === 'cc' ? -12 : 62) : -M.height(key, p, q.x, 0, pair)) + q.d : SY + q.y; alpha(Math.sin(k * Math.PI), () => { oval(BX + q.x, y, 5, 5, '#fff36b'); c.beginPath(); c.arc(BX + q.x, y, 6 + 20 * k, 0, TAU); c.strokeStyle = '#fff36b'; c.lineWidth = 2.5; c.stroke(); });
    }
  }
  // o: { pair, t, moving, shells, bare }
  function block(key, p, o) {
    o = o || {}; begin(); const pair = o.pair || 'cc', t = o.t || 0;
    poly([[BX + W, SY], at(W, 1, 0), [BX + W + DX, BOT - DY + 10], [BX + W, BOT]], '#5a2f20'); poly([at(W, 0, M.height(key, p, W, 0, pair)), at(W, 1, M.height(key, p, W, 1, pair)), [BX + W + DX, SY - DY + 84], [BX + W, SY + 84]], '#4e433e');
    const hr = z => M.height(key, p, W, z, pair); if (hr(0) < 0) poly([at(W, 0, 0), at(W, 1, 0), at(W, 1, hr(1)), at(W, 0, hr(0))], '#17507f');
    surface(key, p, pair); face(key, p, pair, t);
    if (key === 'slide') { const q = M.slideOff(p), col = pair === 'cc' ? '#4db3e6' : '#f1c27a', pt = (x, z) => at(x, z, M.height(key, p, x, z, pair) + 1), side = (a, b, z) => { const o2 = []; for (let x = a; x <= b; x += 15) o2.push(pt(x, z + 0.02 * Math.sin(x / 28))); return o2; }; if (pair === 'oc') { stroke(side(0, C - 14, 0.5 + q), col, 7); stroke(side(C + 14, W, 0.5 - q), col, 7); } else stroke([...side(0, C - 5, 0.5 + q), pt(C, 0.5 + q), pt(C, 0.5 - q), ...side(C + 5, W, 0.5 - q)], col, 7); stroke([pt(C, 0), pt(C, 0.5), pt(C, 1)], 'rgba(30,16,12,.55)', 3); }
    M.vents(key, p).forEach((v, i) => { if (v.on <= 0) return; const [x, y] = at(v.x, v.z, M.height(key, p, v.x, v.z, pair)); glow(x, y, 20, 'rgba(255,150,50,.95)', v.on); for (let k = 0; k < 6; k++) { const q = (t * 0.13 + k / 6 + i * 0.3) % 1; alpha(v.on * 0.42 * (1 - q), () => oval(x + 26 * q + 5 * Math.sin(k + t), y - 6 - 54 * q, 6 + 14 * q, 5 + 11 * q, '#cfd6dd')); } });
    if (!o.bare) M.flags(key, p).forEach((f, i) => flag(key, p, f, i, pair));
    if (o.shells) { const [x, y] = [BX + C, SY - M.height(key, p, C, 0, pair)]; oval(x, y + 9, 13, 13, 'rgba(8,16,30,.85)'); shell(x, y + 9); label('Shells in the rock', x + 170, Math.max(70, y - 40), [x + 10, y + 6]); }
    if (S.on('quakes') && (o.moving || p > 0.02)) rings(key, p, pair, t);
    arrows(key, pair); if (!o.shells) names(key, p, pair, o);
    if (S.on('numbers')) numbers(key, p);
  }
  const shell = (x, y) => { c.beginPath(); c.arc(x, y + 5, 10, Math.PI, TAU); c.closePath(); fill('#ffe0b8'); [-0.9, -0.45, 0, 0.45, 0.9].forEach(a => stroke([[x, y + 5], [x + 9 * Math.sin(a), y + 5 - 9 * Math.cos(a)]], '#c98a5a', 1.3)); };
  function arrows(key) { const y = SY + (key === 'ridge' || key === 'trench' || key === 'arc' ? 101 : 50), w = 'rgba(255,255,255,.92)'; const d = { ridge: [-1, 1], rift: [-1, 1], trench: [1, 0], arc: [1, 0], mountain: [1, -1], slide: [0, 0] }[key]; if (d[0]) arrow(BX + 110 - d[0] * 38, y, BX + 110 + d[0] * 38, y, w, 8); if (d[1]) arrow(BX + 740 - d[1] * 38, y, BX + 740 + d[1] * 38, y, w, 8); if (key === 'slide') { const a = at(120, 0.25, 26), b = at(120, 0.8, 26), e = at(700, 0.85, 26), f = at(700, 0.3, 26); arrow(...a, ...b, w, 8); arrow(...e, ...f, w, 8); } }
  function numbers(key, p) { const s = M.SCENES[key], my = s.myr * p; S.box(20, 52, 352, 66, 12, 'rgba(8,16,30,.82)'); S.text(`Time: ${my.toFixed(1)} million years`, 34, 72, 18, '#fff', 'left', 700); S.text(`Plates have moved ${Math.round(M.moved(key, p))} km (${s.cm} cm each year)`, 34, 98, 14.5, '#cfe0ee', 'left', 600); }
  function names(key, p, pair, o) {
    if (o.quiet) return; const ly = 580, h = x => M.height(key, p, x, 0, pair);
    label('Mantle: hot rock that flows slowly', 200, ly);
    if (p < 0.03) { const n = k => (M.isLand(key, k, pair) ? 'Thick land crust: lighter for its size' : 'Thin ocean crust: heavier for its size'); label(n(20), BX + 180, SY + 128, [BX + 150, SY - h(150) + 9]); label(n(W - 20), BX + W - 175, SY + 160, [BX + W - 150, SY - h(W - 150) + 9]); return; }
    if (key === 'ridge') { label('Ridge', 520, 100, at(C, 0.75, h(C))); label('Magma rises', 640, 470, [BX + C + 6, SY + 90]); if (p > 0.4) label('New crust', 300, 470, [BX + C - M.split(key, p) * 0.6, SY - h(C - M.split(key, p) * 0.6) + 8]); }
    if (key === 'rift') { label(p < 0.32 ? 'Rift valley' : p < 0.7 ? 'A narrow new sea' : 'A new ocean', 520, 95, at(C, 0.75, Math.max(0, h(C)))); label('Magma rises', 640, 480, [BX + C + 6, SY + 90]); if (p > 0.55) label('New ocean crust', 300, 480, [BX + C - M.split(key, p) * 0.6, SY - h(C - M.split(key, p) * 0.6) + 8]); }
    if (key === 'trench' || key === 'arc') { const q = M.slabPoint(Math.min(300, M.slabTip(key, p) - 30)); label('Trench', 270, 148, at(M.TRENCH, 0.55, 0)); label('This plate sinks', 270, 520, [BX + q[0] - 14, SY + q[1] + 16]); if (M.magmaOn(p) > 0.3) { label('Magma', 790, 505, [BX + M.ARC + 34, SY + 118]); label(key === 'arc' ? 'Volcanic islands' : 'Volcanoes', 830, 75, at(M.ARC + 14, 0.52, h(M.ARC) + 40)); } if (M.magmaOn(p) > 0.8) label('Water leaves the plate', 800, 550, [BX + M.slabPoint(288)[0] + 8, SY + M.slabPoint(288)[1] - 14]); }
    if (key === 'mountain') { if (p < 0.2) label('The sea floor between them', 500, 120, at(C, 0.5, 0)); else { label('Mountains', 700, 80, at(C + 40, 0.5, h(C + 40))); label('Crust gets thicker', 720, 510, [BX + C + 20, SY + M.crust(key, p, C + 20) - M.base(key, p, C + 20) - 6]); if (p > 0.4) label('Folded rock', 250, 510, [BX + C - 60, SY + 20]); } }
    if (key === 'slide') { label('Fault', 560, 130, at(C, 0.9, 16)); label(pair === 'cc' ? 'River bent by the fault' : 'A line on the rock, now broken', 240, 146, at(C - 70, 0.5 + M.slideOff(p), h(C - 70))); const py = SY + (pair === 'cc' ? 55 : 119); label('Moving away from you', 250, 490, [BX + C - 90, py]); label('Moving towards you', 640, 490, [BX + C + 90, py]); }
  }

  // ---- the world ----------------------------------------------------------------------------------------------------------------
  const K = 1000 / 360, MY = 330, mx = lon => (((lon + 30) % 360) + 360) % 360 * K, my = lat => MY - lat * K;
  const EDGE = { apart: '#ff922b', together: '#e64980', past: '#74c0fc' };
  let cache = null;
  function land() { if (!cache) { cache = new Path2D(); P.land.forEach(r => { for (let i = 0; i < r.length; i += 2) cache[i ? 'lineTo' : 'moveTo'](r[i] * K, MY - r[i + 1] * K); cache.closePath(); }); } return cache; }
  const tri = (x, y, r, col) => poly([[x, y - r], [x + r * 0.95, y + r * 0.7], [x - r * 0.95, y + r * 0.7]], col);
  // o: { quakes: 0-1, faintQuakes, volcanoes: 0-1, edges: 0-1, types, boxes, pin }
  function world(o) {
    begin(); c.save(); c.beginPath(); c.rect(0, 84, 1000, 492); c.clip(); c.fillStyle = '#12395a'; c.fillRect(0, 84, 1000, 492); c.fillStyle = '#4f6f5c'; c.fill(land());
    if (o.edges) Object.entries(P.boundaries).forEach(([k, ls]) => alpha(o.edges, () => { c.strokeStyle = o.types ? EDGE[k] : '#ffffff'; c.lineWidth = o.types ? 4 : 2.4; c.setLineDash(o.types && k === 'past' ? [3, 5] : []); c.lineCap = 'round'; ls.forEach(l => { c.beginPath(); for (let i = 0; i < l.length; i += 2) c[i ? 'lineTo' : 'moveTo'](l[i] * K, MY - l[i + 1] * K); c.stroke(); }); c.setLineDash([]); }));
    const n = P.quakes.length / 2, shown = Math.floor(n * (o.quakes || 0)); alpha(o.faint ? 0.35 : 0.85, () => { c.fillStyle = '#fff36b'; for (let i = 0; i < shown; i++) { const fresh = !o.faint && o.quakes < 1 && shown - i < 25; c.beginPath(); c.arc(P.quakes[i * 2] * K, MY - P.quakes[i * 2 + 1] * K, fresh ? 6 : 2.7, 0, TAU); c.fill(); } });
    if (o.volcanoes) { const v = P.volcanoes; for (let i = 0; i < v.length / 2; i++) if (rnd(i + 3) < o.volcanoes) tri(v[i * 2] * K, MY - v[i * 2 + 1] * K, 5.5, '#ff7a3d'); }
    c.restore();
    (o.boxes || []).forEach(b => { const x = mx(b.w), y = my(b.n), w = (b.e - b.w) * K, h = (b.n - b.s) * K; c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(x, y, w, h); chip(b.count === undefined ? b.name : `${b.name}: ${b.count}`, x + w / 2 + (b.dx || 0), b.under ? y + h + 20 : y - 20, { size: 19 }); });
    if (o.pin) { const x = mx(o.pin.lon), y = my(o.pin.lat); poly([[x, y], [x - 13, y - 26], [x + 13, y - 26]], '#ff4d4f'); oval(x, y - 32, 15, 15, '#ff4d4f'); oval(x, y - 32, 6, 6, '#fff'); chip(o.pin.name, x, y - 66, { size: 21 }); }
  }
  function key(items, y) { let x = 40; items.forEach(([kind, col, t]) => { if (kind === 'dot') oval(x, y, 6, 6, col); if (kind === 'tri') tri(x, y, 9, col); if (kind === 'line') stroke([[x - 12, y], [x + 12, y]], col, 5, t.startsWith('Sl') ? [3, 7] : []); S.text(t, x + 20, y + 1, 17, '#e6eff6', 'left', 600); c.font = '600 17px system-ui, sans-serif'; x += c.measureText(t).width + 62; }); }
  const count = b => { let n = 0; const a = P.quakes; for (let i = 0; i < a.length; i += 2) { const lon = a[i] > 210 ? a[i] - 390 : a[i] - 30; if (lon >= b.w && lon <= b.e && a[i + 1] >= b.s && a[i + 1] <= b.n) n++; } return n; };

  // ---- evidence for a mystery place ------------------------------------------------------------------------------------------------
  const EX = km => 480 + km * 1.02, ED = d => 356 + d * 0.335;
  const bell = (x, m, w) => Math.exp(-Math.pow((x - m) / w, 2));
  const PROFILE = {
    iceland: x => -26 + 44 * bell(x, 0, 120) + 6 * Math.sin(x / 13) * bell(x, 0, 90), andes: x => (x < 0 ? -34 - 26 * bell(x, 0, 45) : -60 + 74 * clamp(x / 70)) + 66 * bell(x, 240, 95) + (x > 120 ? 5 * Math.sin(x / 9) * bell(x, 240, 90) : 0), nz: x => 5 + (x < -70 ? -34 * clamp((-x - 70) / 60) : 0) + 34 * bell(x, 45, 50) * (x > 0 ? 1 : 0.1) + (x > 170 ? -30 * clamp((x - 170) / 60) : 0),
    himalaya: x => 6 + (x > -60 ? 46 * clamp((x + 60) / 120) : 0) + 34 * bell(x, 30, 60) + 5 * Math.sin(x / 8) * bell(x, 40, 110), newcastle: x => (x > 60 ? 8 - 40 * clamp((x - 60) / 130) : 8) + 9 * bell(x, -200, 110), japan: x => (x < 0 ? -36 - 24 * bell(x, 0, 45) : -60 + 50 * clamp(x / 80)) + 46 * bell(x, 232, 75), rift: x => 24 - 26 * bell(x, 0, 42) + 9 * bell(Math.abs(x), 75, 26),
  };
  function evidence(pl, seen, name) {
    begin(); S.text(name, 500, 30, 26, '#ffd166', 'center', 800); const L = 110, R = 860;
    S.text('Seen from above', L, 62, 16, '#9fb4c6', 'left', 700); S.box(L, 76, R - L, 122, 10, '#25455c');
    stroke([[EX(0), 76], [EX(0), 198]], 'rgba(255,255,255,.35)', 2, [6, 7]);
    if (seen.gps) { const w = '#ffffff', y = 137, [k] = pl.gps; if (k === 'past') { arrow(320, 176, 320, 98, w, 9); arrow(640, 98, 640, 176, w, 9); } else if (k === 'same') { arrow(320, 176, 320, 98, w, 9); arrow(640, 176, 640, 98, w, 9); } else { const d = k === 'apart' ? 1 : -1; arrow(320 + d * 45, y, 320 - d * 45, y, w, 9); arrow(640 - d * 45, y, 640 + d * 45, y, w, 9); } }
    if (seen.volcanoes) { pl.volc.forEach((x, i) => { const y = 98 + i * 82 / Math.max(1, pl.volc.length - 1); tri(EX(x), y, 12, '#ff7a3d'); }); if (!pl.volc.length) chip('No volcanoes here', EX(0), 137, { size: 16 }); }
    S.text('Shape of the land', L, 222, 16, '#9fb4c6', 'left', 700);
    if (seen.land) { const X = []; for (let x = -350; x <= 372; x += 6) X.push(x); const f = PROFILE[pl.land], y0 = 306; poly([[EX(-350), y0], [EX(372), y0], [EX(372), 346], [EX(-350), 346]], '#1b5d8c'); poly([...X.map(x => [EX(x), y0 - f(x) * 0.66]), [EX(372), 346], [EX(-350), 346]], '#9a7a54'); const top = X.filter(x => f(x) > 62).map(x => [EX(x), y0 - f(x) * 0.66 + 1]); if (top.length) stroke(top, '#fff', 5); S.text('sea level', R + 8, y0, 14, '#9fb4c6', 'left', 600); }
    else { S.box(L, 236, R - L, 110, 8, '#1d3347'); S.text('?', 480, 292, 40, '#5f7b91', 'center', 800); }
    S.text('Under the ground', L + 8, ED(200), 16, '#9fb4c6', 'left', 700); c.strokeStyle = 'rgba(255,255,255,.16)'; [0, 100, 300, 500, 700].forEach(d => { stroke([[L, ED(d)], [R, ED(d)]], 'rgba(255,255,255,.16)', 1.5); S.text(`${d} km`, L - 10, ED(d), 14, '#9fb4c6', 'right', 600); });
    if (seen.quakes) M.pattern(pl.kind, pl.n).forEach(([x, d]) => alpha(0.85, () => oval(EX(x), ED(d), 5, 5, '#fff36b')));
    key([['dot', '#fff36b', 'Earthquake'], ['tri', '#ff7a3d', 'Volcano']], 618);
  }

  // ---- pictures for the tests -------------------------------------------------------------------------------------------------------
  // Two plates and a fence across the fault. years: 0 to 900. The fault only lets go every 300 years.
  function fence(years) {
    begin(); const cy = 300, cx = 500, v = 0.03, slip = Math.floor(years / 300) * 9, total = v * years, px = 8.5; S.box(60, 70, 880, 330, 12, '#5d8052'); c.save(); c.beginPath(); c.rect(60, 70, 880, 330); c.clip();
    const u = x => { const d = (x - cx) / 130, far = total * px / 2, near = slip * px / 2; return -Math.sign(d || 1) * (near + (far - near) * (2 / Math.PI) * Math.atan(Math.abs(d) * 2.2)) * -1; };
    for (let row = 0; row < 5; row++) for (let i = 0; i < 12; i++) { const x = 90 + i * 78 + (row % 2) * 30, y = 90 + row * 74 + u(x); oval(x, y, 13, 13, '#38623a'); oval(x - 3, y - 4, 7, 7, '#5b8d56'); }
    stroke([[cx, 60], [cx, 410]], '#2a1a12', 6); [[60, cx - 3], [cx + 3, 940]].forEach(([a, b]) => { const pts = []; for (let x = a; x <= b; x += 8) pts.push([x, cy - 65 + u(x === a && a > cx ? cx + 1 : x)]); pts.push([b, cy - 65 + u(b < cx ? cx - 1 : b)]); stroke(pts, '#fff4d6', 7); pts.forEach((q, i) => { if (i % 4 === 0) stroke([[q[0], q[1] - 9], [q[0], q[1] + 9]], '#fff4d6', 4); }); });
    const since = years % 300; if (years >= 300 && since < 26) alpha(1 - since / 26, () => { [40, 90, 150].forEach(r => { c.beginPath(); c.arc(cx, cy - 65, r + since * 3, 0, TAU); c.strokeStyle = '#fff36b'; c.lineWidth = 4; c.stroke(); }); }); c.restore();
    arrow(130, 130, 130, 85, '#fff', 8); arrow(870, 345, 870, 390, '#fff', 8); label('Fence', 260, 372, [250, cy - 65 + u(250)]); label('Fault', 590, 100, [cx, 120]);
    const gx = y => 130 + y * 0.82, gy = m => 600 - m * 5.4; S.text('How far the fence has moved', 60, 428, 16, '#cfe0ee', 'left', 700); stroke([[130, 446], [130, 602], [900, 602]], '#9fb4c6', 2); S.text(`${Math.round(years)} years`, 900, 428, 22, '#ffd166', 'right', 800); [0, 300, 600, 900].forEach(y => S.text(`${y}`, gx(y), 620, 14, '#9fb4c6')); [0, 9, 18, 27].forEach(m => S.text(`${m} m`, 118, gy(m), 14, '#9fb4c6', 'right'));
    const line = (f, col, dash) => { const pts = []; for (let y = 0; y <= years; y += 3) pts.push([gx(y), gy(f(y))]); if (pts.length > 1) stroke(pts, col, 4, dash); }; line(y => v * y, '#74c0fc', [2, 9]); line(y => Math.floor(y / 300) * 9, '#fff36b'); S.text('at the fault', 330, 428, 16, '#fff36b', 'left', 700); S.text('far from the fault', 450, 428, 16, '#74c0fc', 'left', 700);
  }
  // Earthquake depths at three kinds of edge, side by side.
  function depths(p) {
    begin(); [['Pulling apart', 'ridge', 0], ['One plate sinks', 'sink', 190], ['Sliding past', 'slide', 0]].forEach(([t, k, mid], i) => { const x0 = 100 + i * 300, w = 280, y = d => 140 + d * 0.62; S.text(t, x0 + w / 2, 82, 21, '#fff', 'center', 800); S.box(x0, 108, w, 480, 10, '#24384c'); c.fillStyle = '#8a7154'; c.fillRect(x0, 124, w, 16); const all = M.pattern(k, 90); all.slice(0, Math.floor(90 * p)).forEach(([x, d]) => alpha(0.85, () => oval(x0 + w / 2 + (x - mid) * 0.44, y(d), 5, 5, '#fff36b'))); if (!i) [0, 200, 400, 600].forEach(d => { S.text(`${d} km`, x0 - 8, y(d), 14, '#9fb4c6', 'right', 600); }); [200, 400, 600].forEach(d => stroke([[x0, y(d)], [x0 + w, y(d)]], 'rgba(255,255,255,.12)', 1.5)); });
  }
  // Drill holes in the sea floor on one side of a ridge.
  function drill(p, over, t) {
    block('ridge', p, { pair: 'oo', t, bare: true, quiet: true }); [['A', 14], ['B', 130], ['C', 245]].forEach(([n, d]) => { const [x, y] = at(C + d, 0, 0), top = SY - M.height('ridge', p, C + d, 0, 'oo'); stroke([[x, y - 60], [x, top + 10]], '#fff', 4); chip(n, x, y - 76, { size: 24, col: '#5a2f8c' }); if (over) chip(n === 'A' ? 'about 1 million years' : n === 'B' ? 'about 10 million years' : 'about 20 million years', x + (n === 'A' ? -70 : n === 'C' ? 60 : 0), SY + 110 + 44 * 'ABC'.indexOf(n), { size: 17, to: [x, top + 8] }); });
  }
  // Two ends of one plate: crust is made at a ridge and destroyed at a trench.
  function belt(p, t) {
    begin(); const y = 250, ride = p * 300, g = c.createLinearGradient(0, 300, 0, 600); g.addColorStop(0, '#8e4326'); g.addColorStop(1, '#c9662f'); S.box(40, 230, 920, 340, 12, g); c.fillStyle = 'rgba(26,96,150,.85)'; c.fillRect(40, 200, 920, 48);
    const go = s => { const q = M.slabPoint(s - 540); return [740 + q[0] - M.BEND, y + q[1] + M.FLOOR]; };
    c.save(); c.beginPath(); c.rect(40, 190, 920, 380); c.clip(); poly([[846, 236], [960, 236], [960, 350], [860, 290]], '#a98458'); for (let s = -30; s < 800; s += 10) { const a = go(Math.max(0, s)), b = go(Math.max(0, s + 11)); stroke([[a[0], a[1] + 14], [b[0], b[1] + 14]], '#7a6a60', 30); } for (let s = 0; s < 800; s += 10) { const m = Math.floor((s - ride + 1200) / 50) % 2, a = go(s), b = go(s + 11); stroke([[a[0], a[1] + 2], [b[0], b[1] + 2]], s < ride ? (m ? '#c9744f' : '#a86650') : m ? '#46596e' : '#5a7088', 14); }
    poly([[40, 243], [196, 243], [196, 285], [40, 285]], '#6b5d55'); stroke([[40, 250], [192, 250]], '#46596e', 14); c.restore(); glow(198, 262, 60, 'rgba(255,200,90,.95)', 0.9); poly([[150, 570], [194, 262], [204, 262], [248, 570]], 'rgba(255,176,66,.6)');
    arrow(430, 180, 540, 180, '#fff', 8); chip('Ridge: crust is made', 210, 160, { size: 18 }); chip('Trench: crust sinks and is destroyed', 760, 160, { size: 18 }); if (S.on('labels')) chip('Mantle', 480, 480, { size: 18 });
    const n = Math.round(p * 500); S.text(`Crust made: ${n} km`, 260, 606, 20, '#ffbe8a', 'center', 800); S.text(`Crust destroyed: ${n} km`, 720, 606, 20, '#a5c8e8', 'center', 800);
  }
  // A picture for a sum: a flag that has moved from A to B.
  function sum(q, st) {
    begin(); const y = 330, a = 150, b = 850; S.box(80, y, 840, 110, 12, '#7a6a60'); S.box(80, y, 840, 30, 12, q.key === 'cm' ? '#b48e60' : '#46596e'); [[a, 0.35], [b, 1]].forEach(([x, o]) => alpha(o, () => { stroke([[x, y], [x, y - 90]], '#fff', 5); poly([[x, y - 90], [x + 50, y - 72], [x, y - 54]], '#ffd43b'); }));
    arrow(a + 14, y - 26, b - 12, y - 26, '#fff', 6); S.text(st.solved ? `${q.key === 'myr' ? 25 * q.time + ' km' : q.answer + ' ' + q.unit}` : q.key === 'myr' ? `${25 * q.time} km` : '? ' + q.unit, 500, y - 58, 34, '#ffd166', 'center', 800);
    const sp = q.key === 'myr' ? '25 km each million years' : `${q.speed} cm each year`, tm = q.key === 'myr' ? (st.solved ? `${q.time} million years` : '? million years') : `${q.time} years`; [['Speed', sp, 285], ['Time', tm, 715]].forEach(([n, v, x]) => { S.box(x - 190, 130, 380, 84, 14, '#24384c'); S.text(n, x, 152, 17, '#9fb4c6', 'center', 700); S.text(v, x, 187, 26, '#fff', 'center', 800); });
    if (st.hint || st.solved) S.text(q.key === 'myr' ? 'time = distance ÷ speed' : 'distance = speed × time', 500, 510, 28, '#a5e8c0', 'center', 800); if ((q.key === 'm' || q.key === 'fault') && (st.hint || st.solved)) S.text('100 cm = 1 m', 500, 556, 22, '#cfe0ee', 'center', 700);
  }
  // A cracked eggshell for the walkthrough.
  function egg(t) { begin(); oval(300, 330, 170, 215, '#f3e2c4'); const cr = [[[170, 200], [230, 260], [215, 330], [280, 380], [260, 460], [300, 545]], [[230, 260], [320, 235], [360, 300], [470, 320]], [[320, 235], [330, 170], [300, 116]], [[360, 300], [345, 400], [280, 380]], [[345, 400], [440, 460]]]; cr.forEach(l => stroke(l, '#8a6a45', 5)); S.text('An egg’s shell…', 300, 590, 22, '#fff', 'center', 700); oval(710, 330, 190, 190, '#1b6f9c'); c.save(); c.beginPath(); c.arc(710, 330, 190, 0, TAU); c.clip(); const lon0 = 134; c.fillStyle = '#6d9a6a'; const proj = (l, b, limb) => { const a = (l - lon0) * Math.PI / 180, q = b * Math.PI / 180; let x = Math.cos(q) * Math.sin(a), y = Math.sin(q); if (Math.cos(a) * Math.cos(q) < 0) { if (!limb) return null; const r = Math.hypot(x, y) || 1; x /= r; y /= r; } return [710 + 190 * x, 330 - 190 * y]; }; P.land.forEach(r => { const pts = []; for (let i = 0; i < r.length; i += 2) { pts.push(proj(r[i] - 30, r[i + 1], true)); } if (pts.length > 2) poly(pts, '#6d9a6a'); }); Object.values(P.boundaries).flat().forEach(l => { let pts = []; for (let i = 0; i < l.length; i += 2) { const q = proj(l[i] - 30, l[i + 1]); if (q) pts.push(q); else { if (pts.length > 1) stroke(pts, '#fff', 3); pts = []; } } if (pts.length > 1) stroke(pts, '#fff', 3); }); c.restore(); S.text('…and the Earth’s plates', 710, 590, 22, '#fff', 'center', 700); }
  function crusts() { begin(); S.text('Two kinds of crust', 500, 60, 28, '#ffd166', 'center', 800); [['Ocean crust', 'Thin: about 7 km', 'Heavier for its size', '#46596e', 44, 250], ['Land crust', 'Thick: about 35 km', 'Lighter for its size', '#b48e60', 210, 750]].forEach(([n, a, b, col, h, x]) => { S.box(x - 180, 430 - h * 0.55, 360, h, 8, col); S.text(n, x, 150, 26, '#fff', 'center', 800); S.text(a, x, 188, 20, '#cfe0ee', 'center', 600); S.text(b, x, 218, 20, '#cfe0ee', 'center', 600); }); S.box(40, 546, 920, 60, 10, '#a94f28'); S.text('Mantle', 500, 577, 20, '#fff', 'center', 700); }

  root.PlateDraw = { begin, block, world, key, count, evidence, fence, depths, drill, belt, sum, egg, crusts, chip, EDGE };
})(window);
