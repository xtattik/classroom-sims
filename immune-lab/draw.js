// Pictures for the Immune Response Lab: germs, white blood cells, antibodies, a living scene, a person, bars and graphs.
(function (root) {
  'use strict';
  const COL = { germ: '#ff6b6b', vaccine: '#ffb347', phago: '#8fd3f4', lymph: '#b79bf2', tcell: '#ff9f6b', anti: '#ffd166', memory: '#7fe0a8', cell: '#8a5a6b', temp: '#ff9a8f' };
  const TAU = Math.PI * 2, calm = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---- antigen shapes: each is an outline from (-0.5, 0) to (0.5, 0) that sticks up by about 1 ----------
  const SHAPES = {
    tri: [[-0.5, 0], [0, 1], [0.5, 0]],
    trap: [[-0.5, 0], [-0.3, 0.75], [0.3, 0.75], [0.5, 0]],
    sq: [[-0.4, 0], [-0.4, 0.8], [0.4, 0.8], [0.4, 0]],
    round: Array.from({ length: 13 }, (_, i) => [-0.45 * Math.cos(i / 12 * Math.PI), 0.85 * Math.sin(i / 12 * Math.PI)]),
    zig: [[-0.5, 0], [-0.27, 0.9], [0, 0.3], [0.27, 0.9], [0.5, 0]],
  };
  // The antigen itself, standing on (x, y) and pointing along angle a.
  function antigen(g, x, y, s, shape, a, colour) {
    const c = g.ctx; c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.beginPath();
    SHAPES[shape].forEach(([px, py], i) => (i ? c.lineTo(px * s, -py * s) : c.moveTo(px * s, -py * s)));
    c.closePath(); c.fillStyle = colour || COL.germ; c.fill(); c.restore();
  }
  // A receptor: a block with a notch of that shape cut out of its outer end.
  function receptor(g, x, y, s, shape, a, colour) {
    const c = g.ctx; c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2);
    c.beginPath(); c.moveTo(-0.9 * s, 0); c.lineTo(-0.9 * s, -1.5 * s);
    SHAPES[shape].forEach(([px, py]) => c.lineTo(px * s * 1.06, (-1.5 + py * 1.04) * s));
    c.lineTo(0.9 * s, -1.5 * s); c.lineTo(0.9 * s, 0); c.closePath(); c.fillStyle = colour || COL.anti; c.fill(); c.restore();
  }
  function germ(g, x, y, r, shape, turn, colour) {
    for (let i = 0; i < 8; i++) { const a = (turn || 0) + i / 8 * TAU; antigen(g, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.62, shape, a, colour || COL.germ); }
    g.dot(x, y, r, colour || '#c9414a'); g.dot(x - r * 0.25, y - r * 0.25, r * 0.35, 'rgba(255,255,255,.22)');
  }
  // Y-shaped antibody. Big ones show the notch that gives the fit.
  function antibody(g, x, y, s, a, shape, colour) {
    const c = g.ctx, col = colour || COL.anti; c.save(); c.translate(x, y); c.rotate((a || 0) + Math.PI / 2);
    c.lineCap = 'round'; c.lineWidth = s * 0.3; c.strokeStyle = col; c.beginPath();
    c.moveTo(0, s); c.lineTo(0, 0); c.moveTo(0, 0); c.lineTo(-s * 0.62, -s * 0.62); c.moveTo(0, 0); c.lineTo(s * 0.62, -s * 0.62); c.stroke(); c.restore();
    if (s > 16 && shape) [-1, 1].forEach(k => { const b = (a || 0) + k * Math.PI / 4, d = s * 0.72; receptor(g, x + Math.cos(b) * d, y + Math.sin(b) * d, s * 0.46, shape, b, col); });
  }
  function phagocyte(g, x, y, r, t) {
    const c = g.ctx; c.beginPath();
    for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, d = r * (1 + 0.13 * Math.sin(a * 3 + t * 1.6) + 0.07 * Math.sin(a * 5 - t)); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    c.fillStyle = 'rgba(143,211,244,.78)'; c.fill(); c.strokeStyle = '#d8f2ff'; c.lineWidth = 2; c.stroke();
    [[-0.28, -0.1], [0.05, 0.16], [0.32, -0.12]].forEach(([a, b]) => g.dot(x + a * r, y + b * r, r * 0.26, '#3d6f96'));
  }
  // kind: 'lymph' | 'memory' | 'tcell'
  function lymphocyte(g, x, y, r, shape, kind) {
    const col = COL[kind || 'lymph'];
    const arms = r > 26 ? 5 : 6;
    for (let i = 0; i < arms; i++) { const a = i / arms * TAU - Math.PI / 2; if (r > 26) receptor(g, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.55, shape, a, col); else g.line([[x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9], [x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35]], col, Math.max(2, r * 0.2)); }
    g.dot(x, y, r, col); g.dot(x, y, r * 0.66, { lymph: '#6a4bb0', memory: '#2c8557', tcell: '#b3522a' }[kind || 'lymph']);
    if (kind === 'memory') g.text('M', x, y + 1, Math.max(11, r * 0.8), '#fff', 'center', 800);
  }

  // ---- a living scene inside the body, driven by one sample of the model ----------------------------------
  // place: 'airway' or 'arm'. Everything stays inside the box x, y, w, h.
  function Scene(x, y, w, h, place, shape) {
    const list = { germ: [], bit: [], phago: [], lymph: [], memory: [], anti: [] }, floor = h - 86;
    const spot = () => ({ x: 24 + Math.random() * (w - 48), y: 60 + Math.random() * (floor - 90), vx: (Math.random() - 0.5) * 34, vy: (Math.random() - 0.5) * 34, a: Math.random() * TAU, size: 0 });
    const want = s => ({
      germ: s.germs < 0.002 ? 0 : Math.max(2, Math.round(34 * Math.pow(s.germs, 0.6) * Math.min(1, w / 700 + 0.3))),
      bit: Math.round(20 * (s.vaccine || 0)), phago: 1 + Math.round(5 * s.phago),
      lymph: s.lymphCount !== undefined ? s.lymphCount : s.lymph > 0.004 ? Math.round(1 + 11 * s.lymph) : 0,
      memory: s.memory > 0.05 ? Math.min(5, 1 + Math.round(4 * s.memory)) : 0, anti: Math.min(34, Math.round(24 * s.anti)),
    });
    const wander = (e, dt, v) => {
      e.vx += (Math.random() - 0.5) * 90 * dt; e.vy += (Math.random() - 0.5) * 90 * dt; const m = Math.hypot(e.vx, e.vy) || 1, lim = v; if (m > lim) { e.vx *= lim / m; e.vy *= lim / m; }
      e.x += e.vx * dt; e.y += e.vy * dt; if (e.x < 22) { e.x = 22; e.vx = Math.abs(e.vx); } if (e.x > w - 22) { e.x = w - 22; e.vx = -Math.abs(e.vx); } if (e.y < 34) { e.y = 34; e.vy = Math.abs(e.vy); } if (e.y > floor - 24) { e.y = floor - 24; e.vy = -Math.abs(e.vy); }
    };
    const chase = (e, t, dt, v) => { const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1; e.vx += (dx / d * v - e.vx) * Math.min(1, dt * 2); e.vy += (dy / d * v - e.vy) * Math.min(1, dt * 2); e.x += e.vx * dt; e.y += e.vy * dt; };
    const nearest = (e, arr) => arr.reduce((b, t) => { const d = Math.hypot(t.x - e.x, t.y - e.y); return !t.eaten && d < b[1] ? [t, d] : b; }, [null, 1e9])[0];
    let clock = 0, hurt = 0;
    function update(dt, s) {
      if (calm) dt *= 0.3; clock += dt; hurt += (s.damage - hurt) * Math.min(1, dt * 3);
      const n = want(s);
      Object.keys(list).forEach(k => {
        const arr = list[k], live = arr.filter(e => !e.eaten);
        for (let i = live.length; i < n[k]; i++) { const e = spot(); if ((k === 'germ' || k === 'lymph') && live.length) { const p = live[i % live.length]; e.x = p.x + 6; e.y = p.y + 6; } arr.push(e); }
        for (let i = n[k]; i < live.length; i++) { // take away the ones that a phagocyte can reach first
          const left = arr.filter(e => !e.eaten), eater = (k === 'germ' || k === 'bit') && list.phago[i % Math.max(1, list.phago.length)], e = eater ? nearest(eater, left) : left[left.length - 1];
          if (e) { e.eaten = 0.001; e.eater = eater; }
        }
        arr.forEach(e => { if (e.eaten) { e.eaten += dt * 1.8; if (e.eater) { e.x += (e.eater.x - e.x) * Math.min(1, dt * 5); e.y += (e.eater.y - e.y) * Math.min(1, dt * 5); } } else e.size = Math.min(1, e.size + dt * 2.5); });
        list[k] = arr.filter(e => !e.eaten || e.eaten < 1);
      });
      const prey = [...list.germ, ...list.bit];
      list.germ.forEach(e => { const held = Math.min(1, (e.tags || 0) / 3); wander(e, dt, 38 * (1 - 0.75 * held)); e.a += dt * 0.4 * (1 - held); });
      list.bit.forEach(e => wander(e, dt, 16));
      list.phago.forEach(e => { const t = nearest(e, prey); if (t && s.phago > 0.05) chase(e, t, dt, 46); wander(e, dt, 52); });
      [...list.lymph, ...list.memory].forEach(e => wander(e, dt, 24));
      list.germ.forEach(e => { e.tags = 0; });
      list.anti.forEach(e => {
        if (e.on && (e.on.eaten || !list.germ.includes(e.on))) e.on = null;
        if (!e.on) { const t = nearest(e, list.germ.filter(q => (q.tags || 0) < 4)); if (t && s.fits !== false) { chase(e, t, dt, 80); if (Math.hypot(t.x - e.x, t.y - e.y) < 26) { e.on = t; e.at = Math.atan2(e.y - t.y, e.x - t.x); } } else wander(e, dt, 34); e.a += dt * 0.6; }
        if (e.on) { e.on.tags = (e.on.tags || 0) + 1; e.x = e.on.x + Math.cos(e.at) * 23; e.y = e.on.y + Math.sin(e.at) * 23; e.a = e.at + Math.PI * 1.25; }
      });
      // germs with antibodies on them clump together
      const tagged = list.germ.filter(e => e.tags > 1); if (tagged.length > 1) { const cx = tagged.reduce((q, e) => q + e.x, 0) / tagged.length, cy = tagged.reduce((q, e) => q + e.y, 0) / tagged.length; tagged.forEach(e => { if (Math.hypot(cx - e.x, cy - e.y) > 46) { e.x += (cx - e.x) * dt * 0.5; e.y += (cy - e.y) * dt * 0.5; } }); }
    }
    function tissue(g, s) {
      const c = g.ctx, grad = c.createLinearGradient(0, y, 0, y + h);
      if (place === 'arm') { grad.addColorStop(0, '#3a2230'); grad.addColorStop(1, '#241620'); } else { grad.addColorStop(0, '#17334a'); grad.addColorStop(1, '#2a1f33'); }
      c.fillStyle = grad; c.fillRect(x, y, w, h);
      if (place === 'arm') {
        for (let i = 0; i < 4; i++) { const yy = y + floor + 2 + i * 22; g.box(x - 10, yy, w + 20, 18, 9, '#8d4a55'); for (let k = 0; k < w; k += 16) g.line([[x + k + (i % 2) * 8, yy + 2], [x + k + (i % 2) * 8, yy + 16]], 'rgba(255,220,220,.16)', 3); }
        if (s.arm > 0.05) { const q = c.createRadialGradient(x + w / 2, y + floor, 10, x + w / 2, y + floor, w * 0.5); q.addColorStop(0, `rgba(255,120,90,${0.34 * s.arm})`); q.addColorStop(1, 'rgba(255,120,90,0)'); c.fillStyle = q; c.fillRect(x, y, w, h); }
      } else {
        const n = Math.round(w / 46), cw = w / n, bad = Math.round(hurt * n);
        for (let i = 0; i < n; i++) {
          const dead = ((i * 7) % n) < bad, px = x + i * cw, py = y + floor + (dead ? 10 : 0);
          if (!dead) for (let k = 0; k < 6; k++) { const bx = px + 7 + k * (cw - 14) / 5, sway = Math.sin(clock * 3 + i * 0.7 + k * 0.3) * 4; g.line([[bx, py + 2], [bx + sway, py - 11]], '#e6c4d2', 2); }
          g.box(px + 2, py, cw - 4, 84, 9, dead ? '#4a4048' : '#a9657c'); g.dot(px + cw / 2, py + 48, 9, dead ? '#2f2a30' : '#6d3550');
          if (dead) g.line([[px + 10, py + 14], [px + cw / 2, py + 32], [px + cw - 12, py + 20]], '#8b7d86', 2.5);
        }
        if (s.sick > 0.1) { c.fillStyle = `rgba(255,90,70,${0.13 * s.sick})`; c.fillRect(x, y, w, h); }
      }
    }
    function draw(g, s, opts) {
      opts = opts || {}; const c = g.ctx, small = w < 600 ? 0.82 : 1;
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip(); tissue(g, s); c.translate(x, y);
      const k = e => (e.eaten ? 1 - e.eaten : e.size) * small;
      list.bit.forEach(e => { if (k(e) > 0.05) { g.dot(e.x, e.y, 6 * k(e), '#a86a1e'); antigen(g, e.x, e.y, 19 * k(e), shape, e.a, COL.vaccine); } });
      list.phago.forEach((e, i) => phagocyte(g, e.x, e.y, 27 * k(e), clock + i));
      list.germ.forEach(e => { if (k(e) > 0.05) germ(g, e.x, e.y, 12 * k(e), shape, e.a); });
      list.lymph.forEach((e, i) => lymphocyte(g, e.x, e.y, 14 * k(e), shape, opts.tcells && i % 3 === 2 ? 'tcell' : 'lymph'));
      list.memory.forEach(e => lymphocyte(g, e.x, e.y, 14 * k(e), shape, 'memory'));
      list.anti.forEach(e => antibody(g, e.x, e.y, 11 * k(e), e.a));
      c.restore();
    }
    return { update, draw, list, x, y, w, h, reset() { Object.keys(list).forEach(k => { list[k] = []; }); hurt = 0; }, shape: v => { shape = v; } };
  }
  // Names for what is in the scene right now.
  function key(g, sc, x, y, w, opts) {
    opts = opts || {}; const n = k => sc.list[k].some(e => !e.eaten), items = [];
    if (n('germ')) items.push(['germ', 'virus']); if (n('bit')) items.push(['bit', 'vaccine antigen']); items.push(['phago', 'phagocyte']);
    if (n('lymph')) items.push(['lymph', opts.tcells ? 'B cell' : 'lymphocyte']); if (opts.tcells && sc.list.lymph.length > 2) items.push(['tcell', 'killer T cell']);
    if (n('memory')) items.push(['memory', 'memory cell']); if (n('anti')) items.push(['anti', 'antibody']);
    g.ctx.font = '600 16px system-ui, sans-serif'; let px = x, py = y;
    items.forEach(([k, t]) => {
      const tw = g.ctx.measureText(t).width + 52; if (px + tw > x + w) { px = x; py += 28; }
      ({ germ: () => germ(g, px + 14, py, 7, 'tri', 0), bit: () => antigen(g, px + 14, py + 8, 17, 'tri', -Math.PI / 2, COL.vaccine), phago: () => phagocyte(g, px + 14, py, 11, 0), lymph: () => lymphocyte(g, px + 14, py, 8), tcell: () => lymphocyte(g, px + 14, py, 8, '', 'tcell'), memory: () => { lymphocyte(g, px + 14, py, 9, '', 'memory'); }, anti: () => antibody(g, px + 14, py, 9, -Math.PI / 2) })[k]();
      g.text(t, px + 30, py + 1, 16, '#e6f1f8', 'left', 600); px += tw;
    });
  }

  // ---- a person: how the body feels from the outside ------------------------------------------------------
  // s: { sick, arm, germs }, size is about the height
  function person(g, x, y, size, s, t) {
    const c = g.ctx, u = size / 200, skin = '#d9a27e', sick = s.sick || 0;
    g.box(x - 34 * u, y + 62 * u, 68 * u, 108 * u, 22 * u, '#4f86b5'); g.box(x - 58 * u, y + 68 * u, 22 * u, 88 * u, 11 * u, '#4f86b5'); g.box(x + 36 * u, y + 68 * u, 22 * u, 88 * u, 11 * u, '#4f86b5');
    g.dot(x - 47 * u, y + 160 * u, 11 * u, skin); g.dot(x + 47 * u, y + 160 * u, 11 * u, skin);
    if (sick > 0.02) [-1, 1].forEach(k => { c.beginPath(); c.ellipse(x + k * 13 * u, y + 98 * u, 11 * u, 22 * u, 0, 0, 7); c.fillStyle = `rgba(255,90,80,${0.25 + 0.65 * sick})`; c.fill(); });
    if (s.arm > 0.1) g.dot(x + 47 * u, y + 90 * u, 9 * u, `rgba(255,110,80,${Math.min(1, s.arm)})`);
    g.box(x - 9 * u, y + 46 * u, 18 * u, 20 * u, 4 * u, skin); g.dot(x, y + 30 * u, 30 * u, skin);
    if (sick > 0.1) { g.dot(x - 17 * u, y + 38 * u, 7 * u, `rgba(255,70,60,${0.6 * sick})`); g.dot(x + 17 * u, y + 38 * u, 7 * u, `rgba(255,70,60,${0.6 * sick})`); }
    c.beginPath(); c.arc(x, y + 24 * u, 30 * u, Math.PI * 1.03, Math.PI * 1.97); c.closePath(); c.fillStyle = '#3b2a23'; c.fill();
    const lid = sick > 0.5; [-1, 1].forEach(k => (lid ? g.line([[x + k * 11 * u - 5 * u, y + 31 * u], [x + k * 11 * u + 5 * u, y + 31 * u]], '#2b1d18', 3 * u) : g.dot(x + k * 11 * u, y + 30 * u, 3.4 * u, '#2b1d18')));
    c.beginPath(); const bend = (0.5 - sick) * 14 * u; c.moveTo(x - 10 * u, y + 45 * u); c.quadraticCurveTo(x, y + 45 * u + bend, x + 10 * u, y + 45 * u); c.strokeStyle = '#7a3b30'; c.lineWidth = 3 * u; c.stroke();
    if (s.germs > 0.06) for (let i = 0; i < 5; i++) { const p = ((t || 0) * 0.35 + i / 5) % 1; g.dot(x + (34 + p * 62) * u, y + (44 + Math.sin(i * 2.4) * 22 * p) * u, 4 * u, `rgba(255,107,107,${0.9 * (1 - p)})`); }
  }

  // ---- level bars and graphs -------------------------------------------------------------------------------
  function bars(g, x, y, w, rows, gap) {
    rows.forEach(([name, v, colour, shown], i) => {
      const yy = y + i * (gap || 34); g.text(name, x + 128, yy + 9, 16, '#dfeef5', 'right', 600);
      g.box(x + 138, yy, w - 138, 18, 9, '#20364a'); if (v > 0.004) g.box(x + 138, yy, Math.max(12, (w - 138) * Math.min(1, v)), 18, 9, colour);
      if (shown !== undefined) g.text(shown, x + w - 8, yy + 10, 14, v > 0.8 ? '#10202e' : '#fff', 'right', 800);
    });
  }
  const LINES = { germs: ['virus', COL.germ, 1], anti: ['antibodies', COL.anti, 2.2], lymph: ['lymphocytes', COL.lymph, 1.1], sick: ['how sick', COL.temp, 1.05] };
  // runs: [{ run, meet, dash, names: ['germs','anti'], upTo }]; days shown: 0..span after the meeting
  function graph(g, x, y, w, h, runs, opts) {
    opts = opts || {}; const span = opts.span || 21, X = d => x + d / span * w, Y = v => y + h - Math.min(1, v) * h * 0.94;
    g.box(x - 34, y - 34, w + 52, h + 78, 12, '#0f1f30');
    if (opts.title) g.text(opts.title, x + w / 2, y - 16, 17, '#fff', 'center', 700);
    g.line([[x, y], [x, y + h], [x + w, y + h]], '#9fb4c6', 2); const step = span > 16 ? 7 : 2;
    for (let d = 0; d <= span; d += step) { g.text(d, X(d), y + h + 14, 14, '#dfeef5'); g.line([[X(d), y + h], [X(d), y + h + 5]], '#9fb4c6', 2); }
    g.text(opts.xname || 'days', x + w / 2, y + h + 32, 15, '#9fb4c6'); g.ctx.save(); g.ctx.translate(x - 18, y + h / 2); g.ctx.rotate(-Math.PI / 2); g.text('level', 0, 0, 15, '#9fb4c6'); g.ctx.restore();
    if (opts.names !== false) { const list = [...new Set(runs.flatMap(r => r.names))]; let lx = x + 14; list.forEach(k => { g.line([[lx, y + 6], [lx + 18, y + 6]], LINES[k][1], 5); g.text(LINES[k][0], lx + 24, y + 7, 15, '#fff', 'left', 600); lx += 46 + g.ctx.measureText(LINES[k][0]).width; }); }
    runs.forEach(r => r.names.forEach(k => {
      const pts = r.run.filter(s => s.day >= r.meet - 1e-9 && s.day - r.meet <= Math.min(span, r.upTo === undefined ? span : r.upTo)).map(s => [X(s.day - r.meet), Y(s[k] / LINES[k][2])]);
      if (pts.length > 1) { g.ctx.globalAlpha = r.dash ? 0.6 : 1; g.line(pts, LINES[k][1], r.dash ? 2.5 : 4, r.dash ? [7, 6] : []); g.ctx.globalAlpha = 1; }
    }));
  }
  root.ImmuneDraw = { COL, SHAPES, antigen, receptor, germ, antibody, phagocyte, lymphocyte, Scene, key, person, bars, graph };
})(window);
