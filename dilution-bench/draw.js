// Dilution Bench: glassware and particles.
(function (root) {
  'use strict';
  const G = root.Stage;
  // half-width of a volumetric flask (in units of its radius) at each height above its base
  const PROFILE = [[0, 0.64], [0.12, 0.82], [0.35, 0.96], [0.65, 1], [0.95, 0.92], [1.25, 0.7], [1.5, 0.42], [1.66, 0.2], [1.8, 0.14], [3.1, 0.14], [3.2, 0.17]];
  const LINE = 2.55, TOP = 3.2;
  const half = h => {
    for (let i = 1; i < PROFILE.length; i++) if (h <= PROFILE[i][0]) { const [a, x] = PROFILE[i - 1], [b, y] = PROFILE[i]; return x + (y - x) * Math.max(0, h - a) / (b - a); }
    return 0.14;
  };
  const tint = (c, k) => `rgba(52,150,255,${(c > 0 ? 0.1 + 0.68 * Math.pow(Math.min(1, c), 0.4) : 0) * (k === undefined ? 1 : k) + 0.06})`;
  // the same "random" numbers every time, so particles stay put
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // n points spread evenly (by area) below height `top`
  function spread(n, top, seed) {
    const step = top / 80, area = [0];
    for (let i = 0; i < 80; i++) area.push(area[i] + half((i + 0.5) * step));
    return Array.from({ length: n }, (_, k) => {
      const want = rnd(seed + k * 2) * area[80]; let i = 0; while (i < 79 && area[i + 1] < want) i++;
      const h = (i + (want - area[i]) / (area[i + 1] - area[i] || 1)) * step;
      return [(rnd(seed + k * 2 + 1) * 2 - 1) * Math.max(0, half(h) - 0.05), h];
    });
  }
  function dots(list, clock) {
    list.forEach(([x, y], i) => G.dot(x + Math.sin(clock * 0.8 + i) * 1.6, y + Math.cos(clock * 0.7 + i * 2) * 1.6, 4, '#eaf6ff'));
  }
  // o: { x, y (base), r, fill (1 = up to the line), c (mol/L), n (particles), label, sub, seed, line }
  function flask(o) {
    const g = G.ctx, { x, y, r } = o, path = () => {
      g.beginPath();
      PROFILE.forEach(([h, w], i) => g[i ? 'lineTo' : 'moveTo'](x - w * r, y - h * r));
      for (let i = PROFILE.length - 1; i >= 0; i--) g.lineTo(x + PROFILE[i][1] * r, y - PROFILE[i][0] * r);
      g.closePath();
    };
    path(); g.fillStyle = 'rgba(190,220,245,.07)'; g.fill();
    const top = Math.min(TOP, (o.fill || 0) * LINE);
    if (top > 0) {
      g.save(); path(); g.clip(); g.fillStyle = tint(o.c); g.fillRect(x - r * 1.1, y - top * r, r * 2.2, top * r + 2);
      g.fillStyle = 'rgba(200,230,255,.55)'; g.fillRect(x - r * 1.1, y - top * r, r * 2.2, 2);
      if (o.n && G.on('particles')) dots(spread(o.n, top, o.seed || 1).map(([px, h]) => [x + px * r, y - h * r]), G.clock);
      g.restore();
    }
    path(); g.strokeStyle = '#a9c9e2'; g.lineWidth = 2.5; g.stroke();
    if (o.line !== false) {
      G.line([[x - 0.2 * r, y - LINE * r], [x + 0.2 * r, y - LINE * r]], '#ffd166', 2.5);
      if (o.lineLabel && G.on('labels')) G.text('line', x + 0.2 * r + 8, y - LINE * r, 13, '#ffd166', 'left');
    }
    if (o.label) G.text(o.label, x, y + 18, 15, '#eef6fb', 'center', 700);
    if (o.sub) G.text(o.sub, x, y + 38, 14, '#9fd0ff', 'center', 600);
  }
  // a pipette with its bulb; fill is 0 to 1
  function pipette(o) {
    const g = G.ctx, { x, y } = o, H = o.h || 250, path = () => {
      g.beginPath();
      const side = [[3.5, 0], [3.5, 0.3], [20, 0.4], [20, 0.62], [3.5, 0.72], [3.5, 0.93], [1.5, 1]];
      side.forEach(([w, t], i) => g[i ? 'lineTo' : 'moveTo'](x - w, y + t * H));
      for (let i = side.length - 1; i >= 0; i--) g.lineTo(x + side[i][0], y + side[i][1] * H);
      g.closePath();
    };
    path(); g.fillStyle = 'rgba(190,220,245,.08)'; g.fill();
    if (o.fill > 0) {
      const mark = 0.18, level = y + H - (H - mark * H) * Math.min(1, o.fill);
      g.save(); path(); g.clip(); g.fillStyle = tint(o.c, 1.2); g.fillRect(x - 24, level, 48, y + H - level);
      if (o.n && G.on('particles')) dots(Array.from({ length: o.n }, (_, k) => [x + (rnd(900 + k) * 2 - 1) * 16, y + H * (0.41 + 0.2 * rnd(1400 + k))]).filter(p => p[1] >= level), G.clock * 0.4);
      g.restore();
    }
    path(); g.strokeStyle = '#a9c9e2'; g.lineWidth = 2; g.stroke();
    G.line([[x - 9, y + 0.18 * H], [x + 9, y + 0.18 * H]], '#ffd166', 2);
  }
  function beaker(o) {
    const g = G.ctx, { x, y, w, h } = o, L = x - w / 2, level = y - h * o.fill;
    G.box(L, level, w, y - level, 4, tint(o.c));
    if (o.n && G.on('particles')) dots(Array.from({ length: o.n }, (_, k) => [L + 7 + rnd((o.seed || 50) + k * 2) * (w - 14), level + 7 + rnd((o.seed || 50) + k * 2 + 1) * (y - level - 14)]), G.clock);
    G.line([[L - 6, y - h - 4], [L, y - h + 4], [L, y], [L + w, y], [L + w, y - h]], '#a9c9e2', 2.5);
    g.lineWidth = 1;
    if (o.label) G.text(o.label, x, y + 18, 15, '#eef6fb', 'center', 700);
    if (o.sub) G.text(o.sub, x, y + 38, 14, '#9fd0ff', 'center', 600);
  }
  function arrow(x1, y1, x2, y2, colour, label) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    G.line([[x1, y1], [x2, y2]], colour, 3);
    G.line([[x2 - 11 * Math.cos(a - 0.45), y2 - 11 * Math.sin(a - 0.45)], [x2, y2], [x2 - 11 * Math.cos(a + 0.45), y2 - 11 * Math.sin(a + 0.45)]], colour, 3);
    if (label) G.text(label, (x1 + x2) / 2, (y1 + y2) / 2 - 16, 15, colour, 'center', 700);
  }
  root.DilutionDraw = { flask, pipette, beaker, arrow, tint };
})(window);
