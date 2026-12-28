// Kirchhoff Checker: drawing a circuit flat, or raised so that height shows voltage.
(function () {
  'use strict';
  const M = window.KirchhoffModel, G = window.Stage, { text, line, box, dot } = G;
  const GOLD = '#ffd166', WIRE = '#c9d8e6', DIM = '#9fb4c6', DOT = '#ffe27a';
  const lerp = (a, b, t) => a + (b - a) * t;
  // blue at 0 V through to red at the highest voltage
  const hue = f => `hsl(${Math.round(215 - 215 * Math.max(0, Math.min(1, f)))} 85% 66%)`;

  // v: { ox, oy, s, tilt 0..1, vmax }. Returns screen position of a plan point at a voltage.
  function project(v, x, y, volts) {
    const flat = [v.ox + x * v.s, v.oy + y * v.s];
    const k = 150 * v.s / Math.max(1, v.vmax);
    const up = [v.ox + 40 * v.s + x * v.s * 0.9 - (y - 200) * v.s * 0.22, v.oy + 270 * v.s + (y - 200) * v.s * 0.5 - volts * k];
    return [lerp(flat[0], up[0], v.tilt), lerp(flat[1], up[1], v.tilt)];
  }
  // the path of one element as [x, y, volts], from its `from` end to its `to` end
  function path(c, s, e) {
    const a = c.nodes[e.from], b = c.nodes[e.to], Va = s.V[e.from], Vb = s.V[e.to];
    const at = (t, volts, off) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len; return [lerp(a[0], b[0], t) + nx * (off || 0), lerp(a[1], b[1], t) + ny * (off || 0), volts]; };
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (e.kind === 'wire') return [at(0, Va), at(1, Vb)];
    const half = Math.min(0.32, (e.kind === 'cell' ? 34 : 110) / len / 2), lo = 0.5 - half, hi = 0.5 + half;
    if (e.kind === 'cell') return [at(0, Va), at(lo, Va), at(hi, Vb), at(1, Vb)];
    const pts = [at(0, Va), at(lo, Va)];
    for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8; pts.push(at(lerp(lo, hi, t), lerp(Va, Vb, t), i % 2 ? -13 : 13)); }
    pts.push(at(hi, Vb), at(1, Vb));
    return pts;
  }
  // a point a given way along a path, measured on the plan
  function along(pts, d) {
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (d <= l || i === pts.length - 1) { const t = l ? Math.min(1, d / l) : 0; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; }
      d -= l;
    }
  }
  const lengthOf = pts => pts.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

  function tag(t, x, y, colour, size, border) {
    const w = (size || 15) * 0.56 * t.length + 12, cx = Math.max(w / 2 + 20, Math.min(980 - w / 2, x));
    box(cx - w / 2, y - 12, w, 24, 7, 'rgba(8,18,30,.88)');
    if (border) { const c = G.ctx; c.strokeStyle = border; c.lineWidth = 2; c.beginPath(); c.roundRect(cx - w / 2, y - 12, w, 24, 7); c.stroke(); }
    text(t, cx, y, size || 15, colour, 'center', 700);
  }
  function arrowHead(x, y, ux, uy, colour, h) { const c = G.ctx; c.beginPath(); c.moveTo(x + ux * h, y + uy * h); c.lineTo(x - ux * h * 0.6 - uy * h * 0.8, y - uy * h * 0.6 + ux * h * 0.8); c.lineTo(x - ux * h * 0.6 + uy * h * 0.8, y - uy * h * 0.6 - ux * h * 0.8); c.closePath(); c.fillStyle = colour; c.fill(); }

  // o: { c, s, view, dots, colour, labels: fn(element) -> [lines] | null, hi: {node} | {loop: [ids], upto}, marks: [[elementId, text, colour]] }
  function circuit(o) {
    const { c, s, view: v } = o, ctx = G.ctx;
    const P = p => project(v, p[0], p[1], p[2]);
    const paths = c.els.map(e => [e, path(c, s, e)]);
    if (v.tilt > 0.02) {
      // the floor at 0 V and posts under each corner, so that height can be read
      ctx.globalAlpha = v.tilt;
      const F = (x, y) => project(v, x, y, 0);
      ctx.beginPath(); [[40, 30], [760, 30], [760, 370], [40, 370]].forEach((p, i) => { const q = F(...p); if (i) ctx.lineTo(...q); else ctx.moveTo(...q); }); ctx.closePath(); ctx.fillStyle = 'rgba(80,120,160,.16)'; ctx.fill();
      for (let x = 40; x <= 760; x += 90) line([F(x, 30), F(x, 370)], '#ffffff14', 1);
      for (let y = 30; y <= 370; y += 68) line([F(40, y), F(760, y)], '#ffffff14', 1);
      paths.forEach(([, pts]) => line(pts.map(p => F(p[0], p[1])), '#00000055', 5));
      Object.entries(c.nodes).forEach(([n, p]) => { if (s.V[n] > 0.01) line([F(p[0], p[1]), project(v, p[0], p[1], s.V[n])], '#ffffff44', 2, [4, 4]); });
      // a height scale at the front corner, marked at each voltage the circuit has
      const levels = [...new Set(Object.values(s.V).map(x => +x.toFixed(1)))].sort((a, b) => a - b), rx = -30, ry = 370;
      line([F(rx, ry), project(v, rx, ry, Math.max(...levels))], '#ffffffaa', 2);
      let last = 1e9;
      levels.forEach(volts => { const q = project(v, rx, ry, volts); line([[q[0] - 7, q[1]], [q[0] + 7, q[1]]], '#ffffffaa', 2); if (last - q[1] > 22) { tag(`${volts} V`, q[0] - 34, q[1], '#cfe3f3', 13); last = q[1]; } });
      ctx.globalAlpha = 1;
    }
    // far elements first
    paths.sort((a, b) => (a[1][0][1] + a[1][a[1].length - 1][1]) - (b[1][0][1] + b[1][b[1].length - 1][1]));
    const hiLoop = o.hi && o.hi.loop;
    paths.forEach(([e, pts]) => {
      const lit = !hiLoop || hiLoop.includes(e.id);
      for (let i = 1; i < pts.length; i++) {
        const col = o.colour ? hue((pts[i][2] + pts[i - 1][2]) / 2 / v.vmax) : WIRE;
        if (e.kind === 'cell' && i === 2) continue;
        ctx.globalAlpha = lit ? 1 : 0.28; line([P(pts[i - 1]), P(pts[i])], col, e.kind === 'res' && i > 1 && i < pts.length - 1 ? 4 : 5); ctx.globalAlpha = 1;
      }
      if (e.kind === 'cell') {
        const p = pts[1], q = pts[2], mid = t => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
        const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
        const plate = (t, w, width, col) => { const m = mid(t); line([P([m[0] + nx * w, m[1] + ny * w, m[2]]), P([m[0] - nx * w, m[1] - ny * w, m[2]])], col, width); };
        if (v.tilt > 0.02) line([P(p), P(q)], '#ffb454', 3, [3, 5]);
        plate(0.2, 16, 9, '#4da3ff'); plate(0.8, 30, 4, '#ff6b6b');
        const plus = P([q[0] + nx * 38, q[1] + ny * 38, q[2]]), minus = P([p[0] + nx * 38, p[1] + ny * 38, p[2]]);
        text('+', plus[0], plus[1], 22, '#ff8a8a', 'center', 800); text('−', minus[0], minus[1], 22, '#8ac2ff', 'center', 800);
      }
    });
    // moving charge: the same spacing everywhere, speed in proportion to the current
    if (o.dots) paths.forEach(([e, pts]) => {
      const I = s.I[e.id]; if (Math.abs(I) < 1e-6) return;
      const len = lengthOf(pts), gap = 36, shift = ((G.clock * I * (o.speed || 24)) % gap + gap) % gap;
      for (let d = shift; d < len; d += gap) { const q = P(along(pts, d)); ctx.globalAlpha = !hiLoop || hiLoop.includes(e.id) ? 1 : 0.3; dot(q[0], q[1], 4.5, DOT); ctx.globalAlpha = 1; }
    });
    // junction dots
    M.junctions(c).forEach(n => { const q = project(v, ...c.nodes[n], s.V[n]); dot(q[0], q[1], 8, '#fff'); if (o.hi && o.hi.node === n) { ctx.beginPath(); ctx.arc(q[0], q[1], 19 + Math.sin(G.clock * 3) * 2, 0, 7); ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.stroke(); } });
    // labels beside each part
    if (o.labels) c.els.forEach(e => {
      const rows = o.labels(e); if (!rows || !rows.length) return;
      const pts = path(c, s, e), m = along(pts, lengthOf(pts) / 2), a = c.nodes[e.from], b = c.nodes[e.to];
      const vertical = Math.abs(a[0] - b[0]) < 1;
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, m[2]], q = P(mid);
      let x = q[0], y = q[1];
      // left-hand battery: label outside; other upright parts: label to the right; level parts: above or below
      if (vertical) { x += (a[0] < 100 ? -1 : 1) * (e.kind === 'cell' ? 82 : 76); } else y += (a[1] < 200 ? -1 : 1) * 34 - (rows.length - 1) * (a[1] < 200 ? 12 : 0);
      rows.forEach(([t, col, border], i) => tag(t, x, y + (i - (vertical ? (rows.length - 1) / 2 : 0)) * 25, col || '#fff', 15, border));
    });
  }
  // arrows showing what goes in and out of one junction
  function flows(c, s, v, node) {
    M.atNode(c, s, node).list.forEach(({ el, into }) => {
      if (Math.abs(into) < 1e-6) return;
      const a = c.nodes[node], b = c.nodes[el.from === node ? el.to : el.from], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
      const d = Math.abs(uy) > 0.5 ? Math.min(115, len * 0.42) : Math.min(70, len * 0.3), mx = a[0] + ux * d, my = a[1] + uy * d, q = project(v, mx, my, s.V[node]), r = project(v, mx + ux * (into > 0 ? -10 : 10), my + uy * (into > 0 ? -10 : 10), s.V[node]);
      const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, col = into > 0 ? '#7dffb0' : '#ff9ec4';
      arrowHead(q[0], q[1], (r[0] - q[0]) / l, (r[1] - q[1]) / l, col, 16);
      tag(`${+Math.abs(into).toFixed(2)} A ${into > 0 ? 'in' : 'out'}`, q[0] + (Math.abs(uy) > 0.5 ? -56 : 0), q[1] + (Math.abs(uy) > 0.5 ? 0 : 26), col);
    });
  }
  window.KirchhoffDraw = { project, path, along, lengthOf, circuit, flows, tag, hue };
})();
