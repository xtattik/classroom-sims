// Pictures for the Conservation of Mass Lab: balances, glassware, burning wool, flames and gas.
(function (root) {
  'use strict';
  const rand = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const clamp = v => Math.max(0, Math.min(1, v));
  const GLASS = 'rgba(190,225,245,.75)', GLASS_FILL = 'rgba(150,200,230,.10)';

  function shape(g, pts, fill, stroke, width) {
    const c = g.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width || 3; c.lineJoin = 'round'; c.stroke(); }
  }
  function ellipse(g, x, y, rx, ry, fill, stroke, width) {
    const c = g.ctx; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7);
    if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width || 3; c.stroke(); }
  }
  function glow(g, x, y, r, colour, alpha) {
    const c = g.ctx, k = c.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, colour); k.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(alpha); c.fillStyle = k; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  function wrap(g, t, x, y, w, size, colour, align, weight, gap) {
    g.ctx.font = `${weight || 600} ${size}px system-ui, sans-serif`;
    let row = ''; const rows = [];
    t.split(' ').forEach(word => { const n = row ? row + ' ' + word : word; if (row && g.ctx.measureText(n).width > w) { rows.push(row); row = word; } else row = n; });
    rows.push(row); rows.forEach((r, i) => g.text(r, x, y + i * (gap || size * 1.3), size, colour, align || 'center', weight));
    return rows.length;
  }
  function arrow(g, x1, y1, x2, y2, colour, width) {
    const a = Math.atan2(y2 - y1, x2 - x1), w = width || 5, h = 8 + w * 1.6;
    g.line([[x1, y1], [x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6]], colour, w);
    shape(g, [[x2, y2], [x2 - h * Math.cos(a - 0.5), y2 - h * Math.sin(a - 0.5)], [x2 - h * Math.cos(a + 0.5), y2 - h * Math.sin(a + 0.5)]], colour);
  }

  // ---- seven-segment readout ----------------------------------------------------------------
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
  function digits(g, str, right, y, h, colour) {
    const w = h * 0.52, t = h * 0.13, step = w + h * 0.2; let x = right;
    [...str].reverse().forEach(ch => {
      if (ch === '.') { g.box(x - t * 0.6, y + h - t * 1.2, t * 1.2, t * 1.2, 1, colour); x -= t * 1.9; return; }
      x -= w;
      const m = y + h / 2, H = (px, py) => shape(g, [[px, py], [px + t / 2, py - t / 2], [px + w - t * 1.5, py - t / 2], [px + w - t, py], [px + w - t * 1.5, py + t / 2], [px + t / 2, py + t / 2]], colour);
      const V = (px, a, b) => shape(g, [[px, a], [px + t / 2, a + t / 2], [px + t / 2, b - t / 2], [px, b], [px - t / 2, b - t / 2], [px - t / 2, a + t / 2]], colour);
      const L = x + t / 2, R = x + w - t / 2, T = y + t / 2, B = y + h - t / 2, k = 1.5;
      const P = { a: () => H(L, T), g: () => H(L, m), d: () => H(L, B), f: () => V(L, T + k, m - k), e: () => V(L, m + k, B - k), b: () => V(R, T + k, m - k), c: () => V(R, m + k, B - k) };
      [...(SEG[ch] || '')].forEach(s => P[s]());
      x -= step - w;
    });
  }
  // Digital balance. (cx, y) is the middle of the top of its pan.
  function balance(g, cx, y, value, places) {
    g.box(cx - 112, y, 224, 9, 4, '#cdd8e0'); g.box(cx - 24, y + 9, 48, 12, 0, '#7f909c');
    shape(g, [[cx - 120, y + 20], [cx + 120, y + 20], [cx + 138, y + 92], [cx - 138, y + 92]], '#e3eaef', '#9fb0bc', 2);
    g.box(cx - 88, y + 32, 152, 46, 6, '#0b1a14');
    digits(g, value === null ? '---' : value.toFixed(places === undefined ? 2 : places), cx + 52, y + 40, 30, '#7dffb0'); g.text('g', cx + 82, y + 62, 24, '#33444f', 'center', 800);
  }

  // ---- steel wool ---------------------------------------------------------------------------
  // Each strand lights, glows and cools to dark iron oxide in turn as p goes from 0 to 1.
  const STRANDS = Array.from({ length: 90 }, (_, i) => {
    const a = rand(i) * 6.28, r = Math.sqrt(rand(i + 200)), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.62, b = rand(i + 400) * 6.28, l = 0.3 + rand(i + 500) * 0.35;
    return { x, y, dx: Math.cos(b) * l, dy: Math.sin(b) * l * 0.7, bx: (rand(i + 600) - 0.5) * 0.7, by: (rand(i + 700) - 0.5) * 0.6, at: clamp(0.04 + Math.hypot(x + 0.8, y) / 2.1 * 0.82), burns: rand(i + 800) < 0.72 };
  });
  function wool(g, x, y, r, p, clock) {
    const c = g.ctx; let hot = 0;
    STRANDS.forEach((s, i) => {
      const age = p - s.at, lit = s.burns && age > 0 && age < 0.13 && p < 1, done = s.burns && age >= 0.13 || (p >= 1 && s.burns);
      c.beginPath(); c.moveTo(x + (s.x - s.dx / 2) * r, y + (s.y - s.dy / 2) * r);
      c.quadraticCurveTo(x + (s.x + s.bx) * r, y + (s.y + s.by) * r, x + (s.x + s.dx / 2) * r, y + (s.y + s.dy / 2) * r);
      c.strokeStyle = lit ? '#ffb13d' : done ? '#46505f' : i % 2 ? '#aab8c2' : '#8a99a4'; c.lineWidth = lit ? 3.4 : 2.4; c.stroke();
      if (lit) { hot++; glow(g, x + s.x * r, y + s.y * r, r * 0.34, '#ff7a1e', 0.35 + 0.1 * Math.sin(clock * 5 + i)); }
    });
    return hot;
  }
  function flame(g, x, y, h, clock) {
    const c = g.ctx, sway = Math.sin(clock * 3.1) * h * 0.05 + Math.sin(clock * 5.3) * h * 0.03;
    glow(g, x, y - h * 0.5, h * 1.6, '#ff9a2e', 0.5);
    [[1, '#ff9d2e', 0.30], [0.72, '#ffd55e', 0.21], [0.4, '#fff6d2', 0.12]].forEach(([k, col, w]) => {
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - h * w * 1.5, y - h * 0.2 * k, x - h * w * 0.6, y - h * 0.6 * k, x + sway * k, y - h * k);
      c.bezierCurveTo(x + h * w * 0.6, y - h * 0.6 * k, x + h * w * 1.5, y - h * 0.2 * k, x, y); c.fillStyle = col; c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1;
    });
  }
  function candle(g, x, base, w, h, p, lit, clock) {
    const top = base - h * (1 - 0.22 * p); g.box(x - w / 2, top, w, base - top, 5, '#f2e6c9'); ellipse(g, x, top, w / 2, w * 0.13, '#fff5dc');
    g.line([[x, top], [x + 1, top - 12]], '#2c2c2c', 3);
    if (lit) flame(g, x + 1, top - 5, h * 0.62, clock);
  }
  // Soft puffs that drift between two points: gas you could not really see.
  function puffs(g, from, to, clock, colour, strength) {
    if (strength <= 0) return;
    for (let i = 0; i < 9; i++) {
      const u = (clock * 0.32 + i / 9) % 1, x = from[0] + (to[0] - from[0]) * u + Math.sin(i * 2 + clock * 1.3) * 16, y = from[1] + (to[1] - from[1]) * u;
      g.ctx.globalAlpha = Math.sin(u * Math.PI) * 0.34 * strength; g.dot(x, y, 9 + 9 * u, colour); g.ctx.globalAlpha = 1;
    }
  }
  function bubbles(g, x, bottom, top, w, clock, strength) {
    for (let i = 0; i < 26 * strength; i++) { const u = (clock * (0.5 + rand(i) * 0.5) + rand(i + 50)) % 1; ellipse(g, x + (rand(i + 90) - 0.5) * w, bottom - (bottom - top) * u, 2 + 3 * rand(i + 30), 2 + 3 * rand(i + 30), null, 'rgba(255,255,255,.8)', 1.5); }
  }
  const blend = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

  // ---- glassware. (x, y) is the middle of the base. Returns the height of the mouth. ----------
  function flask(g, x, y, liquid, level, stopper) {
    const nw = 21, bw = 82, sh = y - 128, m = y - 178, at = k => bw + (nw - bw) * k; // conical flask
    if (liquid) shape(g, [[x - bw + 5, y - 5], [x + bw - 5, y - 5], [x + at(level / 128) - 4, y - level], [x - at(level / 128) + 4, y - level]], liquid);
    shape(g, [[x - nw, m], [x - nw, sh], [x - bw, y - 6], [x - bw + 6, y], [x + bw - 6, y], [x + bw, y - 6], [x + nw, sh], [x + nw, m]], GLASS_FILL);
    g.line([[x - nw - 4, m], [x - nw, m], [x - nw, sh], [x - bw, y - 6], [x - bw + 6, y], [x + bw - 6, y], [x + bw, y - 6], [x + nw, sh], [x + nw, m], [x + nw + 4, m]], GLASS, 4);
    if (stopper) shape(g, [[x - 26, m - 20], [x + 26, m - 20], [x + 19, m + 16], [x - 19, m + 16]], '#c8553d', '#8f3526', 2);
    return m;
  }
  function bottle(g, x, y, liquid, level) {
    const c = g.ctx, m = y - 206;
    if (liquid) g.box(x - 53, y - level, 106, level - 4, 6, liquid);
    c.beginPath(); c.moveTo(x - 15, m + 16); c.lineTo(x - 15, m + 34); c.quadraticCurveTo(x - 56, m + 62, x - 56, m + 98); c.lineTo(x - 56, y - 8); c.quadraticCurveTo(x - 56, y, x - 46, y);
    c.lineTo(x + 46, y); c.quadraticCurveTo(x + 56, y, x + 56, y - 8); c.lineTo(x + 56, m + 98); c.quadraticCurveTo(x + 56, m + 62, x + 15, m + 34); c.lineTo(x + 15, m + 16);
    c.fillStyle = GLASS_FILL; c.fill(); c.strokeStyle = GLASS; c.lineWidth = 4; c.stroke();
    g.box(x - 21, m - 6, 42, 23, 4, '#c8553d'); return m;
  }
  function roundFlask(g, x, y) {
    const c = g.ctx, r = 98, cy = y - r - 6; c.beginPath(); c.arc(x, cy, r, -1.30, Math.PI + 1.30); c.lineTo(x - 26, cy - r - 34); c.moveTo(x + 26, cy - r - 34); c.lineTo(x + 26, cy - r + 4);
    c.strokeStyle = GLASS; c.lineWidth = 4; c.stroke(); ellipse(g, x, cy, r, r, GLASS_FILL); ellipse(g, x, y - 4, 48, 7, null, '#7f909c', 6);
    shape(g, [[x - 31, cy - r - 52], [x + 31, cy - r - 52], [x + 23, cy - r - 16], [x - 23, cy - r - 16]], '#c8553d', '#8f3526', 2); return cy;
  }
  function jar(g, x, y, w, h) {
    const c = g.ctx; g.box(x - w / 2 - 12, y - 9, w + 24, 9, 4, '#8fa3b0'); c.beginPath(); c.moveTo(x - w / 2, y - 9); c.lineTo(x - w / 2, y - h + 40); c.quadraticCurveTo(x - w / 2, y - h, x, y - h); c.quadraticCurveTo(x + w / 2, y - h, x + w / 2, y - h + 40); c.lineTo(x + w / 2, y - 9);
    c.fillStyle = GLASS_FILL; c.fill(); c.strokeStyle = GLASS; c.lineWidth = 4; c.stroke();
  }
  function dish(g, x, y, w) { g.ctx.beginPath(); g.ctx.moveTo(x - w, y - 22); g.ctx.quadraticCurveTo(x - w * 0.8, y, x - w * 0.5, y); g.ctx.lineTo(x + w * 0.5, y); g.ctx.quadraticCurveTo(x + w * 0.8, y, x + w, y - 22); g.ctx.fillStyle = '#dfe6ea'; g.ctx.fill(); g.ctx.strokeStyle = '#9fb0bc'; g.ctx.lineWidth = 3; g.ctx.stroke(); }
  function heap(g, x, y, w, h, colour) { g.ctx.beginPath(); g.ctx.moveTo(x - w, y); g.ctx.quadraticCurveTo(x, y - h * 2, x + w, y); g.ctx.fillStyle = colour; g.ctx.fill(); }

  // One experiment on the pan at (x, y). p: fraction finished. on: reacting now.
  const CO2 = '#cfe0ea', O2 = '#ff9b8f';
  const RIG = {
    bicarb(g, x, y, sealed, p, on, clock) {
      const level = 46, tipped = clamp(p * 9), m = sealed ? bottle(g, x, y, 'rgba(235,225,170,.45)', level) : flask(g, x, y, 'rgba(235,225,170,.45)', level);
      if (p < 0.12) { if (tipped < 1) for (let i = 0; i < 24; i++) g.dot(x + (rand(i) - 0.5) * 20, (sealed ? m + 40 : m + 24) + (y - 60 - m) * tipped * rand(i + 9), 3, '#fff'); }
      else heap(g, x, y - 5, 34 * (1 - p), 9 * (1 - p), '#fff');
      if (on) { bubbles(g, x, y - 8, y - level - 6, 90, clock, 1 - p * 0.75); ellipse(g, x, y - level, 48, 6 * (1 - p), 'rgba(255,255,255,.55)'); }
      if (on && !sealed) puffs(g, [x, y - level - 10], [x, m - 80], clock, CO2, 1 - p * 0.6);
      if (sealed && p > 0.1) puffs(g, [x, y - level - 6], [x, m + 60], clock * 0.6, CO2, Math.min(1, p * 1.4) * 0.8);
      return { top: m, gas: 'carbon dioxide' };
    },
    wool(g, x, y, sealed, p, on, clock) {
      if (sealed) { const cy = roundFlask(g, x, y); g.line([[x - 9, cy - 150], [x - 9, cy + 8]], '#d8a25a', 3); g.line([[x + 9, cy - 150], [x + 9, cy + 8]], '#d8a25a', 3); wool(g, x, cy + 28, 62, p, clock); if (p < 1) puffs(g, [x - 40, cy - 60], [x, cy + 10], clock * 0.5, O2, 1 - p); return { top: cy - 150 }; }
      dish(g, x, y, 104); const hot = wool(g, x, y - 48, 88, p, clock); if (on && hot) { puffs(g, [x - 150, y - 210], [x - 20, y - 60], clock, O2, 0.9); puffs(g, [x + 150, y - 210], [x + 20, y - 60], clock + 1, O2, 0.9); }
      return { top: y - 110 };
    },
    mix(g, x, y, sealed, p, on, clock) {
      const t = clamp(p * 2.2), blue = blend([60, 140, 225], [120, 195, 235], t), m = flask(g, x, y, blue, 62, sealed);
      if (p < 0.08) { g.line([[x - 14, y - 92], [x - 14, y - 14], [x + 14, y - 14], [x + 14, y - 92]], GLASS, 3); g.box(x - 11, y - 70, 22, 54, 3, 'rgba(240,248,255,.75)'); }
      for (let i = 0; i < 70 * t; i++) { const s = clamp((p - rand(i) * 0.5) * 2), yy = y - 58 + (rand(i + 10) * 50 * (0.35 + 0.65 * s)) + Math.sin(clock + i) * (1 - s) * 3; g.ctx.globalAlpha = 0.75; g.dot(x + (rand(i + 20) - 0.5) * (76 + (yy - y + 60) * 0.95), Math.min(y - 8, yy), 5, '#4fb0e6'); g.ctx.globalAlpha = 1; }
      return { top: m };
    },
    carbonate(g, x, y, sealed, p, on, clock) {
      const heat = on ? 1 : 0, col = blend([88, 176, 128], [42, 42, 46], clamp(p * 1.1));
      g.box(x - 62, y - 14, 124, 14, 4, '#58656f'); g.line([[x - 48, y - 8], [x + 48, y - 8]], heat ? '#ff6a2c' : '#8a5a48', 5); if (heat) glow(g, x, y - 12, 90, '#ff6a2c', 0.4);
      if (sealed) { const m = flask(g, x, y - 14, null, 0, true); heap(g, x, y - 20, 52, 16, col); if (p > 0.08) puffs(g, [x, y - 50], [x, m + 50], clock * 0.6, CO2, Math.min(1, p * 1.4) * 0.8); return { top: m, gas: 'carbon dioxide' }; }
      dish(g, x, y - 14, 72); heap(g, x, y - 34, 52, 16, col); if (on) puffs(g, [x, y - 60], [x, y - 230], clock, CO2, 1 - p * 0.6);
      return { top: y - 90, gas: 'carbon dioxide' };
    },
    candle(g, x, y, sealed, p, on, clock) {
      const lit = on || (p === 0 && false); candle(g, x, y - (sealed ? 9 : 14), 40, 96, sealed ? p * 0.08 : p, lit, clock);
      if (sealed) { jar(g, x, y, 180, 220); if (p > 0.05) puffs(g, [x + 40, y - 120], [x - 40, y - 180], clock * 0.5, CO2, p * 0.8); return { top: y - 224 }; }
      dish(g, x, y, 52); if (on) { puffs(g, [x, y - 170], [x + 10, y - 300], clock, CO2, 0.9); puffs(g, [x - 150, y - 120], [x - 26, y - 100], clock, O2, 0.7); }
      return { top: y - 180 };
    },
  };

  // Pivot balance. tilt: how far the left end has dropped (-1 to 1). hangs: functions that draw each side.
  function beam(g, tilt, left, right) {
    const a = tilt * 0.26, px = 500, py = 128, L = 300, lx = px - Math.cos(a) * L, ly = py + Math.sin(a) * L, rx = px + Math.cos(a) * L, ry = py - Math.sin(a) * L;
    shape(g, [[430, 590], [570, 590], [545, 566], [455, 566]], '#5d6f7d'); g.box(px - 8, py, 16, 442, 4, '#7f909c');
    g.line([[120, py], [180, py]], 'rgba(255,255,255,.3)', 2, [6, 6]); g.line([[820, py], [880, py]], 'rgba(255,255,255,.3)', 2, [6, 6]);
    g.line([[lx, ly], [rx, ry]], '#d9b98a', 15); g.line([[lx, ly - 4], [rx, ry - 4]], 'rgba(255,255,255,.28)', 3); g.dot(px, py, 13, '#46545f'); g.dot(px, py, 5, '#cfd9e0');
    const hook = (x, y) => { g.line([[x, y], [x, y + 74]], '#cfd9e0', 3); g.ctx.beginPath(); g.ctx.arc(x, y + 82, 8, -1.57, 2.6); g.ctx.strokeStyle = '#cfd9e0'; g.ctx.lineWidth = 3; g.ctx.stroke(); };
    hook(lx, ly); hook(rx, ry); left(lx, ly + 86); right(rx, ry + 86);
  }
  function clay(g, x, y) { ellipse(g, x, y + 34, 44, 34, '#4d8fc4', '#2f6592', 3); ellipse(g, x - 12, y + 22, 13, 8, 'rgba(255,255,255,.25)'); }

  function graph(g, x, y, w, h, pts, lo, hi, p) {
    g.box(x, y, w, h, 12, '#1a2f43'); const l = x + 66, r = x + w - 16, t = y + 34, b = y + h - 30;
    g.text('Balance reading (g)', x + 14, y + 18, 15, '#ffd166', 'left', 700); g.text('time', (l + r) / 2, y + h - 13, 15, '#cfe3ef');
    [hi, (hi + lo) / 2, lo].forEach((v, i) => { const yy = t + (b - t) * i / 2; g.line([[l, yy], [r, yy]], 'rgba(255,255,255,.14)', 1); g.text(v.toFixed(1), l - 8, yy, 14, '#cfe3ef', 'right'); });
    g.line([[l, t], [l, b], [r, b]], '#a9c6d8', 2);
    const n = Math.max(1, Math.round(p * 60)), line = []; for (let i = 0; i <= n; i++) { const u = i / 60; line.push([l + (r - l) * u, b - (b - t) * (pts(u) - lo) / (hi - lo)]); }
    g.line(line, '#7dffb0', 3.5); const e = line[line.length - 1]; g.dot(e[0], e[1], 5, '#fff');
  }

  root.MassDraw = { rand, clamp, shape, ellipse, glow, wrap, arrow, digits, balance, wool, flame, candle, puffs, bubbles, flask, bottle, jar, dish, heap, RIG, beam, clay, graph, CO2, O2 };
})(window);
