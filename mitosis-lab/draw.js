// Mitosis Lab pictures. cell() draws a dividing cell at time u, in full colour or as a stained slide.
(function (root) {
  'use strict';
  const M = root.MitosisModel, G = root.Stage, { lerp } = M;
  const COL = ['#ff6f7d', '#56c2ff', '#ffd166', '#86e08f'], LIGHT = ['#ffc4ca', '#c5eaff', '#fff0c4', '#d3f7d6'], STAIN = '#4a1c74';
  const SCATTER = [[-42, -36, 0.7], [40, -44, -0.5], [-34, 44, -0.9], [44, 34, 0.5]];
  const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

  // One loose thread of DNA, wandering around inside a nucleus.
  function loose(k, s) {
    let x = 46 * Math.sin((2.6 + 0.6 * k) * s + k * 1.7) + 32 * Math.sin((8.6 - 0.7 * k) * s + k * 2.9), y = 46 * Math.cos((3.9 - 0.5 * k) * s + k * 2.3) + 32 * Math.cos((6.4 + 0.8 * k) * s + k * 4.1);
    const r = Math.hypot(x, y); if (r > 78) { x *= 78 / r; y *= 78 / r; }
    return [x, y];
  }
  // Places in a new nucleus where coiled chromosomes sit, so that they can be counted (st.count).
  const PLACE = [[-26, -27], [24, -29], [-26, 29], [26, 29]];
  const centromere = (st, k, side, which) => {
    const [sx, sy] = SCATTER[k], x = lerp(sx, 0, st.line), y = lerp(sy, M.PLATE[k], st.line);
    const gx = side * lerp(0, lerp(135, st.d + (st.plant ? 24 : 8), st.newNucleus), st.sep);
    if (st.count) { const t = st.newNucleus, twin = M.sides(k, st.fault)[0] === 1 && which === 0 && k === 1 && st.fault === 'lopsided'; return [lerp(x + gx, side * st.d + PLACE[k][0] + (twin ? -22 : 0), t), lerp(y * lerp(1, 0.76, st.sep), PLACE[k][1] + (twin ? 26 : 0), t)]; }
    return [x + gx, y * lerp(lerp(1, 0.76, st.sep), 0.33, st.newNucleus)];
  };
  // Points along one copy of chromosome k. which: 0 or 1. side: the end it is pulled to.
  function strand(st, k, which, side) {
    const pts = [], L = M.LEN[k] / 2 * (st.count ? lerp(1, 0.55, st.newNucleus) : 1), [cx, cy] = centromere(st, k, side, which), rot = SCATTER[k][2] * (1 - st.line), c = Math.cos(rot), sn = Math.sin(rot);
    const single = st.fault === 'nocopy', lean = which ? 1 : -1, trail = 0.95 * st.sep * (st.count ? 1 - 0.6 * st.newNucleus : 1), late = st.newNucleus > 0;
    for (let i = 0; i <= 44; i++) {
      const s = i / 22 - 1, a = Math.sqrt(s * s + 0.02) - 0.14, bow = single ? 0 : lean * (6 + 9 * s * s) * (1 - st.sep);
      const lx = bow - side * a * L * Math.sin(trail), ly = s * L * Math.cos(trail * 0.8);
      const tight = [cx + lx * c - ly * sn, cy + lx * sn + ly * c], q = loose(k, s), z = late ? 0.7 : 1;
      const base = late ? side * st.d : 0;
      pts.push(mix([base + q[0] * z + (late ? 0 : which * 6), q[1] * z + (late ? 0 : which * 5)], tight, st.coil));
    }
    return pts;
  }
  const strands = st => { const out = []; for (let k = 0; k < M.N; k++) M.sides(k, st.fault).forEach((side, which) => out.push({ k, which, side, pts: strand(st, k, which, side) })); return out; };

  function path(c, pts, n) { c.beginPath(); pts.slice(0, n).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); }
  function thread(c, pts, w, colour, light, stain, n) {
    c.lineCap = c.lineJoin = 'round';
    if (!stain) { path(c, pts, n); c.globalAlpha = 0.16; c.strokeStyle = colour; c.lineWidth = w + 11; c.stroke(); c.globalAlpha = 1; }
    if (w > 6 && !stain) { path(c, pts, n); c.strokeStyle = '#0c1a29'; c.lineWidth = w + 3; c.stroke(); }
    path(c, pts, n); c.strokeStyle = stain ? STAIN : colour; c.lineWidth = w; c.stroke();
    if (w > 6 && !stain) { c.save(); c.translate(-1.5, -1.5); path(c, pts, n); c.strokeStyle = light; c.globalAlpha = 0.65; c.lineWidth = w * 0.24; c.stroke(); c.restore(); }
  }

  // Outline of an animal cell: an oval, then two circles joined by a waist that narrows until they come apart.
  function animalPath(c, st, grow) {
    const R = st.R + grow, d = st.d, n = Math.min(R - 0.5, st.neck + grow);
    c.beginPath();
    if (st.split >= 1) { c.arc(-d, 0, R, 0, 7); c.closePath(); c.moveTo(d + R, 0); c.arc(d, 0, R, 0, 7); c.closePath(); return; }
    if (st.split <= 0) { c.ellipse(0, 0, R + d, R, 0, 0, 7); return; }
    const f = Math.max(1, (d * d + n * n - R * R) / (2 * (R - n))), k = n + f, a = Math.atan2(k, d), pts = [], blend = Math.min(1, st.split / 0.35);
    const arc = (x, y, r, from, to) => { for (let i = 0; i <= 90; i++) { const t = lerp(from, to, i / 90); pts.push([x + r * Math.cos(t), y + r * Math.sin(t)]); } };
    arc(d, 0, R, -Math.PI + a, Math.PI - a); arc(0, k, f, -a, -Math.PI + a); arc(-d, 0, R, a, 2 * Math.PI - a); arc(0, -k, f, Math.PI - a, a);
    // Ease from the oval into the waisted shape.
    pts.forEach(([x, y], i) => { const r = Math.hypot(x, y) || 1, oval = 1 / Math.hypot(x / r / (R + d), y / r / R), q = lerp(oval, r, blend) / r; if (i) c.lineTo(x * q, y * q); else c.moveTo(x * q, y * q); });
    c.closePath();
  }
  // Mitochondria: the end each one goes to, its angle early on, its angle around the new nucleus, and its tilt.
  const MITO = [[-1, 112, 80, 0.4], [-1, 146, 140, -0.6], [-1, 214, 215, 1.2], [-1, 250, 280, -0.3], [1, -70, -80, -0.3], [1, -34, -35, 0.6], [1, 30, 40, 1.5], [1, 66, 100, -0.2]];
  function mito(c, x, y, a) {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 21, 10, 0, 0, 7); c.fillStyle = '#c9743b'; c.fill(); c.strokeStyle = '#f0b183'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(-14, 0); for (let i = 0; i < 6; i++) c.lineTo(-11 + i * 4.6, i % 2 ? 4.5 : -4.5); c.stroke(); c.restore();
  }
  function mitoAt(st, i, clock) {
    const [side, a0, a1, tilt] = MITO[i], q = Math.PI / 180, ex = st.plant ? 225 : 170, ey = st.plant ? 145 : 170;
    const squash = lerp(1, st.plant ? 1 : 0.8, st.stretch), early = [ex * st.size * Math.cos(a0 * q) + side * st.d * 0.8, ey * st.size * squash * Math.sin(a0 * q)], end = [side * st.d + 110 * Math.cos(a1 * q), 110 * Math.sin(a1 * q)];
    const p = mix(early, end, st.split); return [p[0] + 4 * Math.sin(clock * 0.5 + i * 2), p[1] + 3 * Math.cos(clock * 0.4 + i), tilt];
  }
  function nucleus(c, x, y, r, alpha, stain, gaps, spot) {
    if (alpha <= 0.01) return;
    c.save(); c.globalAlpha = alpha; c.beginPath(); c.arc(x, y, r, 0, 7);
    c.fillStyle = stain ? 'rgba(150,95,180,.35)' : 'rgba(126,140,255,.17)'; c.fill();
    if (gaps) { const q = 2 * Math.PI * r / 14; c.setLineDash([q * (1 - gaps * 0.65), q * gaps * 0.65]); }
    c.strokeStyle = stain ? 'rgba(110,60,150,.6)' : '#a9b4ff'; c.lineWidth = stain ? 2.5 : 5; c.stroke();
    if (!stain) { c.strokeStyle = '#4d58a8'; c.lineWidth = 1.4; c.stroke(); }
    c.setLineDash([]);
    if (spot) { c.globalAlpha = alpha * spot; c.beginPath(); c.arc(x + r * 0.32, y + r * 0.25, r * 0.19, 0, 7); c.fillStyle = stain ? '#6b3a94' : '#8f7fe6'; c.fill(); }
    c.restore();
  }

  // Where the two centrosomes are: together above the nucleus, then at opposite ends.
  function centrosome(st, side) { const th = lerp(0.12, Math.PI / 2, st.poles), r = lerp(118, st.pole, st.poles); return [side * r * Math.sin(th), -r * Math.cos(th) * (1 - st.poles)]; }

  // o: { x, y, scale, u, kind, fault, stain, clock, tilt, count }. count keeps the chromosomes coiled up at the end.
  function cell(o) {
    const c = G.ctx, st = M.state(o.u, o.kind, o.fault), stain = !!o.stain, clock = o.clock || 0;
    if (o.count) { st.count = true; st.coil = M.seg(o.u, 1, 1.45); }
    if (stain) st.hw = 270; // cells on the slide are packed side by side
    c.save(); c.translate(o.x, o.y); c.scale(o.scale || 1, o.scale || 1);
    // body
    if (st.plant) {
      const { hw, hh } = st;
      c.beginPath(); c.roundRect(-hw, -hh, 2 * hw, 2 * hh, 22); c.fillStyle = stain ? '#f3e3f0' : '#133a35'; c.fill();
      c.strokeStyle = stain ? '#b596bb' : '#6fae5c'; c.lineWidth = stain ? 9 : 15; c.stroke();
      if (!stain) { c.beginPath(); c.roundRect(-hw + 12, -hh + 12, 2 * hw - 24, 2 * hh - 24, 14); c.strokeStyle = '#7fe3d2'; c.lineWidth = 2.5; c.stroke(); }
    } else {
      const g = c.createRadialGradient(0, -40, 30, 0, 0, 360); g.addColorStop(0, '#1f5561'); g.addColorStop(1, '#123342');
      animalPath(c, st, 6); c.strokeStyle = 'rgba(127,227,210,.18)'; c.lineWidth = 12; c.stroke();
      animalPath(c, st, 0); c.fillStyle = g; c.fill(); c.strokeStyle = '#7fe3d2'; c.lineWidth = 5; c.stroke();
    }
    if (o.tilt) c.rotate(o.tilt);
    if (!stain) MITO.forEach((_, i) => { const m = mitoAt(st, i, clock); mito(c, m[0], m[1], m[2]); });
    // nuclei
    nucleus(c, 0, 0, 98, st.nucleus, stain, M.seg(o.u, 1.35, 1.7), 1 - st.coil);
    if (st.newNucleus) [-1, 1].forEach(s => nucleus(c, s * st.d, 0, st.nucR, st.newNucleus, stain, 0, (1 - st.coil) * 0.9));
    // fibres
    const list = strands(st);
    if (st.fibres > 0.01) {
      c.lineCap = 'round'; c.strokeStyle = stain ? 'rgba(120,80,150,.35)' : '#cdd6e6';
      c.globalAlpha = st.fibres * 0.4; c.lineWidth = 2;
      [-1.25, -0.85, 0.85, 1.25].forEach(b => { c.beginPath(); c.moveTo(-st.pole, 0); c.quadraticCurveTo(0, b * 190, st.pole, 0); c.stroke(); });
      c.globalAlpha = st.fibres * 0.9; c.lineWidth = stain ? 2 : 2.6;
      list.forEach(q => { const p = q.pts[22], x0 = q.side * st.pole; c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo(lerp(x0, p[0], 0.5), p[1] * 0.72, lerp(x0, p[0], st.fibres), p[1] * st.fibres); c.stroke(); });
      c.globalAlpha = 1;
    }
    if (!stain && !st.plant && o.fault !== 'nofibres') {
      const a = lerp(1, 0.5, st.newNucleus), two = M.seg(o.u, 0.35, 0.9);
      [-1, 1].forEach(s => { if (s > 0 && two < 0.5) return; c.globalAlpha = a; const [x, y] = centrosome(st, s); for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 15 * Math.cos(i * 0.785), y + 15 * Math.sin(i * 0.785)); c.strokeStyle = '#ffb86b'; c.lineWidth = 1.6; c.stroke(); } c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fillStyle = '#ffb86b'; c.fill(); });
      c.globalAlpha = 1;
    }
    // DNA
    const w = lerp(stain ? 2.6 : 3.4, stain ? 17 : 15, st.coil) * (st.count ? lerp(1, 0.75, st.newNucleus) : 1);
    [1, 0].forEach(which => list.filter(q => q.which === which).forEach(q => {
      if (which === 1 && st.copy < 0.01) return;
      const n = which === 1 ? Math.ceil(st.copy * 45) : 45;
      thread(c, q.pts, w, COL[q.k], LIGHT[q.k], stain, n);
      if (which === 1 && st.copy < 0.99 && !stain) { const p = q.pts[Math.min(44, n - 1)]; c.beginPath(); c.arc(p[0], p[1], 6, 0, 7); c.fillStyle = '#fff'; c.fill(); }
    }));
    if (st.coil > 0.8 && st.sep < 0.02 && st.copy > 0.9 && !stain) for (let k = 0; k < M.N; k++) { const p = centromere(st, k, 1); c.beginPath(); c.arc(p[0], p[1], 5.5, 0, 7); c.fillStyle = '#fff'; c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1; }
    // new wall in a plant cell
    if (st.plant && st.split > 0) {
      const h = (st.hh - 4) * st.split;
      c.beginPath(); c.moveTo(0, -h); c.lineTo(0, h); c.strokeStyle = stain ? '#b596bb' : '#6fae5c'; c.lineWidth = stain ? 8 : 12; c.lineCap = 'round'; if (st.split < 0.9) c.setLineDash([3, 17]); c.stroke(); c.setLineDash([]);
    }
    c.restore();
    return st;
  }

  // ---- labels -----------------------------------------------------------------------------
  // Each label: [words, where the box goes, the point it shows (cell coordinates)]
  function labels(u, kind, extra, clock) {
    const st = M.state(u, kind), plant = st.plant, i = M.stageAt(u), a = [], list = strands(st);
    const mid = q => q.pts[22], end = q => q.pts[4], tl = [130, 92], tr = [870, 92], bl = [130, 592], br = [870, 592];
    const edge = plant ? [-st.hw, -120] : [-st.d - st.R * 0.8, -st.R * 0.6], fibre = [st.pole * 0.62, -8];
    const edgeName = plant ? 'cell wall' : 'cell membrane';
    if (i === 0) {
      a.push([edgeName, tl, edge], ['nucleus', tr, [70, -70]], [u < 0.35 ? 'DNA: long, loose threads' : u < 0.85 ? 'DNA being copied' : 'DNA: now two copies', br, list[2].pts[30]]);
      const m = mitoAt(st, 1, clock); a.push([extra ? 'mitochondrion' : 'mitochondria', bl, m]);
      if (extra && !plant) a.push(['centrosome', [500, 76], centrosome(st, -1)]);
    } else if (i === 1) {
      a.push([st.coil > 0.8 ? 'chromosome (two copies joined)' : 'DNA coiling up', br, list[6].pts[36]]);
      if (st.nucleus > 0.05) a.push([u > 1.4 ? 'nucleus breaking down' : 'nucleus', tr, [70, -70]]);
      if (st.fibres > 0.3) a.push(['fibres', bl, [-st.pole * 0.7, 25]]);
      if (extra && st.coil > 0.8) a.push(['centromere', tl, centromere(st, 0, 1)]);
      if (extra && !plant && st.poles < 0.98) a.push(['centrosomes move to the ends', [500, 76], centrosome(st, 1)]);
    } else if (i === 2) {
      a.push([extra ? 'spindle fibres' : 'fibres', tl, [-fibre[0], fibre[1]]], ['chromosomes in the middle', tr, end(list[1])]);
      a.push([extra ? 'two chromatids' : 'one copy faces each end', br, end({ pts: list[7].pts.slice().reverse() })]);
      if (extra) a.push([plant ? 'end of the cell (pole)' : 'centrosome', bl, [-st.pole, 0]]);
    } else if (i === 3) {
      a.push(['one full set', tl, mid(list[0])], ['the same full set', tr, mid(list[1])]);
      if (st.sep < 0.98) a.push(['fibres pull the copies apart', bl, [-lerp(st.pole, Math.abs(mid(list[4])[0]), 0.5), 6]]);
      if (st.sep > 0.5) a.push(['arms trail behind', br, end(list[7])]);
    } else if (i === 4) {
      if (st.newNucleus > 0.3) a.push(['new nucleus', tl, [-st.d - 50, -50]], ['new nucleus', tr, [st.d + 50, -50]]);
      a.push([st.coil < 0.7 ? 'DNA uncoiling' : 'chromosomes', br, list[7].pts[30]]);
      if (st.split > 0.03) a.push([plant ? 'new wall starting' : 'starting to pinch in', bl, [plant ? 0 : -4, plant ? 6 : st.neck]]);
    } else {
      if (st.split < 1) a.push([plant ? (extra ? 'new wall (cell plate)' : 'new cell wall') : (extra ? 'pinching in (cleavage furrow)' : 'pinching in'), bl, [0, plant ? st.hh * st.split * 0.9 : st.neck]]);
      else a.push(['daughter cell', bl, plant ? [-st.hw + 40, st.hh - 6] : [-st.d - 80, 125]], ['daughter cell', br, plant ? [st.hw - 40, st.hh - 6] : [st.d + 80, 125]]);
      a.push(['nucleus', tl, [-st.d - 50, -50]], ['same DNA in both', tr, list[1].pts[14]]);
    }
    return a;
  }
  function tag(words, x, y, size) {
    const c = G.ctx, s = size || 20; c.font = `700 ${s}px system-ui, sans-serif`;
    const w = c.measureText(words).width + 24, cx = Math.min(1000 - w / 2 - 8, Math.max(w / 2 + 8, x));
    G.box(cx - w / 2, y - 18, w, 36, 10, 'rgba(8,18,30,.9)'); c.strokeStyle = '#ffd166'; c.lineWidth = 1.6; c.beginPath(); c.roundRect(cx - w / 2, y - 18, w, 36, 10); c.stroke();
    G.text(words, cx, y + 1, s, '#fff', 'center', 700); return cx;
  }
  function drawLabels(list, x, y, scale) {
    list.forEach(([words, at, p]) => {
      const tx = x + p[0] * scale, ty = y + p[1] * scale, up = at[1] > ty;
      G.line([[Math.min(960, Math.max(40, at[0])), at[1] + (up ? -18 : 18)], [tx, ty]], '#0b1726', 5); G.line([[Math.min(960, Math.max(40, at[0])), at[1] + (up ? -18 : 18)], [tx, ty]], '#ffd166', 2.2);
      G.dot(tx, ty, 5, '#ffd166'); tag(words, at[0], at[1]);
    });
  }

  function wrap(t, x, y, width, size, colour, align) {
    const c = G.ctx; c.font = `650 ${size}px system-ui, sans-serif`; const rows = ['']; t.split(' ').forEach(w => { const n = rows.length - 1, s = rows[n] ? rows[n] + ' ' + w : w; if (c.measureText(s).width > width && rows[n]) rows.push(w); else rows[n] = s; });
    rows.forEach((r, i) => G.text(r, x, y + (i - (rows.length - 1) / 2) * size * 1.3, size, colour || '#fff', align || 'center', 650));
  }

  // ---- small cells for the walkthrough and the "why" cases ----------------------------------
  function blob(x, y, r, o) {
    o = o || {}; const c = G.ctx; c.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = o.fill || '#1f5561'; c.fill(); c.strokeStyle = o.edge || '#7fe3d2'; c.lineWidth = Math.max(1.5, r * 0.07); c.stroke();
    G.dot(x, y, r * 0.36, o.nuc || '#a9b4ff'); c.globalAlpha = 1;
  }
  // A ball of n cells packed around a point.
  const HEX = [];
  for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) HEX.push([a + b / 2 + 0.25, b * 0.866 + 0.43]);
  HEX.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
  function cluster(x, y, n, r) {
    const p = HEX.slice(0, n), mx = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n;
    p.forEach(q => blob(x + (q[0] - mx) * r * 1.98, y + (q[1] - my) * r * 1.98, r));
  }
  function brick(x, y, w, h, o) {
    o = o || {}; const c = G.ctx; c.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
    c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, Math.min(w, h) * 0.24); c.fillStyle = o.fill || '#b9705c'; c.fill(); c.strokeStyle = o.edge || '#f0b6a1'; c.lineWidth = 2; c.stroke();
    if (!o.bare) G.dot(x + w / 2, y + h / 2, Math.min(w, h) * 0.19, o.nuc || '#5d2f6e'); c.globalAlpha = 1;
  }
  root.MitosisDraw = { COL, cell, labels, drawLabels, tag, wrap, blob, cluster, brick, strands };
})(window);
