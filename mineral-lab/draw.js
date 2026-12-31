// Mineral ID Kit: pictures of samples, tools and rock textures on the 1000 x 640 stage.
(function (root) {
  'use strict';
  const G = root.Stage, K = root.Kit, M = root.MineralModel, { path, rnd, clamp, ease, glow, oval } = K;
  // Lighter (f > 0) or darker (f < 0) version of a #rrggbb colour.
  function shade(c, f, a) { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).map(q => Math.round(f > 0 ? q + (255 - q) * f : q * (1 + f))); return `rgba(${v},${a === undefined ? 1 : a})`; }
  const edge = (pts, col, w) => G.line([...pts, pts[0]], col, w || 1.5);
  // A box with a slanting top and side. sx leans the front face (0 is square).
  function block(x, y, w, h, dx, dy, c, sx, a) {
    sx = sx || 0; const A = [x + sx, y - h], B = [x + w + sx, y - h], C = [x + w, y], D = [x, y], up = p => [p[0] + dx, p[1] - dy];
    path([A, B, C, D], shade(c, -0.08, a)); path([A, up(A), up(B), B], shade(c, 0.35, a)); path([B, up(B), up(C), C], shade(c, -0.35, a));
    [[A, B, C, D], [A, up(A), up(B), B], [B, up(B), up(C), C]].forEach(p => edge(p, shade(c, 0.6, 0.45), 1.3));
  }
  function lump(x, y, s, c, seed, spark) {
    const n = 11, pts = []; for (let i = 0; i < n; i++) { const t = i / n * K.TAU, r = s * (0.82 + 0.3 * rnd(seed + i)); pts.push([x + Math.cos(t) * r * 1.15, y - s * 0.75 + Math.sin(t) * r * 0.85]); }
    path(pts, shade(c, -0.2)); const m = [x - s * 0.12, y - s * 0.9];
    pts.forEach((p, i) => { const q = pts[(i + 1) % n], f = (Math.cos((i + 0.5) / n * K.TAU + 2.3) * 0.4) + (rnd(seed + i + 30) - 0.5) * 0.25; path([m, p, q], shade(c, f)); });
    if (spark) for (let i = 0; i < 16; i++) { const t = rnd(seed + i * 3) * 6.28, r = rnd(seed + i * 5) * s * 0.8, b = 0.25 + 0.75 * Math.abs(Math.sin(G.clock * 1.3 + i)); G.dot(x + Math.cos(t) * r, y - s * 0.75 + Math.sin(t) * r * 0.7, 2.2, `rgba(255,255,255,${0.7 * b})`); }
  }
  const HAB = {
    quartz: (x, y, s, c) => { const pr = (cx, w, h, l) => { const L = cx - w / 2, R = cx + w / 2, a = cx - w * 0.17, b = cx + w * 0.23, T = y - h, tip = [cx + l * 6, T - w * 0.75]; path([[L, y], [a, y], [a, T + 8], [L, T]], shade(c, -0.12, 0.9)); path([[a, y], [b, y], [b, T + 8], [a, T + 8]], shade(c, 0.25, 0.9)); path([[b, y], [R, y], [R, T], [b, T + 8]], shade(c, -0.38, 0.9)); path([[L, T], [a, T + 8], tip], shade(c, 0.05, 0.95)); path([[a, T + 8], [b, T + 8], tip], shade(c, 0.6, 0.95)); path([[b, T + 8], [R, T], tip], shade(c, -0.25, 0.95)); for (let i = 1; i < 6; i++) G.line([[a, y - h * i / 6.5], [b, y - h * i / 6.5]], 'rgba(120,140,160,.35)', 1); }; pr(x - s * 0.62, s * 0.5, s * 0.8, -1); pr(x + s * 0.62, s * 0.46, s * 0.65, 1); pr(x, s * 0.72, s * 1.35, 0); },
    kspar: (x, y, s, c) => { block(x - s, y, s * 1.6, s * 1.1, s * 0.45, s * 0.35, c); },
    plag: (x, y, s, c) => { block(x - s, y, s * 1.6, s * 1.1, s * 0.45, s * 0.35, c); },
    muscovite: (x, y, s, c) => { for (let i = 0; i < 9; i++) { const o = (rnd(i + 4) - 0.5) * s * 0.18; path([[x - s + o, y - i * s * 0.09], [x + s * 0.6 + o, y - i * s * 0.09], [x + s * 1.15 + o, y - s * 0.55 - i * s * 0.09], [x - s * 0.4 + o, y - s * 0.6 - i * s * 0.09]], shade(c, i % 2 ? 0.25 : -0.12, 0.92)); } },
    hornblende: (x, y, s, c) => { for (let i = 0; i < 6; i++) { const X = x - s * 0.95 + i * s * 0.34, h = s * (1.05 + 0.5 * rnd(i + 2)); block(X, y, s * 0.27, h, s * 0.13, s * 0.09, c, s * (0.12 - i * 0.02)); } },
    augite: (x, y, s, c) => { block(x - s * 0.95, y, s * 0.85, s * 0.95, s * 0.28, s * 0.22, c); block(x + s * 0.05, y, s * 0.75, s * 1.25, s * 0.28, s * 0.22, c); },
    olivine: (x, y, s, c) => { for (let i = 0; i < 90; i++) { const r = Math.sqrt(rnd(i)) * s, t = rnd(i + 50) * 6.28, q = s * (0.09 + 0.05 * rnd(i + 9)); G.dot(x + Math.cos(t) * r * 1.1, y - s * 0.7 + Math.sin(t) * r * 0.7, q, shade(c, (rnd(i + 70) - 0.4) * 0.7, 0.95)); } },
    calcite: (x, y, s, c) => { block(x - s * 1.05, y, s * 1.45, s * 0.95, s * 0.55, s * 0.32, c, s * 0.36, 0.92); },
    halite: (x, y, s, c) => { block(x - s * 0.9, y, s * 1.2, s * 1.15, s * 0.45, s * 0.36, c, 0, 0.88); block(x + s * 0.35, y + 4, s * 0.6, s * 0.55, s * 0.22, s * 0.18, c, 0, 0.92); },
    galena: (x, y, s, c) => { block(x - s * 0.95, y, s * 1.05, s * 1.05, s * 0.4, s * 0.32, c); block(x + s * 0.2, y + 5, s * 0.72, s * 0.7, s * 0.27, s * 0.22, c); block(x - s * 0.5, y - s * 1.12, s * 0.5, s * 0.42, s * 0.2, s * 0.15, c); },
    pyrite: (x, y, s, c) => { const lines = (X, Y, w, h) => { for (let i = 1; i < 6; i++) G.line([[X + 3, Y - h * i / 6], [X + w - 3, Y - h * i / 6]], 'rgba(70,50,0,.35)', 1); }; block(x - s * 0.9, y, s * 1.05, s * 1.0, s * 0.42, s * 0.32, c); lines(x - s * 0.9, y, s * 1.05, s); block(x + s * 0.28, y + 6, s * 0.75, s * 0.72, s * 0.28, s * 0.22, c); lines(x + s * 0.28, y + 6, s * 0.75, s * 0.72); },
    magnetite: (x, y, s, c) => { const o = (X, Y, r) => { const t = [X, Y - r * 1.15], b = [X, Y + r * 1.15], l = [X - r, Y + r * 0.1], rr = [X + r, Y - r * 0.1], m = [X + r * 0.15, Y + r * 0.28]; path([t, l, m], shade(c, 0.25)); path([t, m, rr], shade(c, 0.45)); path([b, l, m], shade(c, -0.3)); path([b, m, rr], shade(c, 0.08)); }; o(x - s * 0.25, y - s * 0.85, s * 0.85); o(x + s * 0.7, y - s * 0.42, s * 0.42); },
    gypsum: (x, y, s, c) => { [-0.55, 0.45, -0.05].forEach((o, i) => { const X = x + o * s, h = s * (i === 2 ? 1.55 : 1.05); path([[X - s * 0.2, y], [X + s * 0.25, y], [X + s * 0.25 + o * s * 0.3, y - h], [X - s * 0.2 + o * s * 0.3, y - h - s * 0.22]], shade(c, i === 2 ? 0.2 : -0.12, 0.88)); G.line([[X + s * 0.03, y], [X + s * 0.03 + o * s * 0.3, y - h]], 'rgba(130,140,150,.4)', 1.4); }); },
  };
  HAB.biotite = HAB.muscovite;
  // y is the bench line the sample sits on.
  function sample(k, x, y, s) { oval(x, y + 3, s * 1.25, s * 0.16, 'rgba(0,0,0,.35)'); const c = M.MIN[k].col; if (HAB[k]) HAB[k](x, y, s, c); else lump(x, y, s, c, k.length * 7, /metallic|resin/.test(M.MIN[k].lustre)); }
  // The pieces after a tap with a hammer. p from 0 to 1.
  function pieces(k, x, y, s, p) {
    const m = M.MIN[k], c = m.col, e = ease(p);
    if (m.sheets || k === 'gypsum' || k === 'talc') { for (let i = 0; i < 5; i++) { const o = (i - 2) * s * 0.5 * e, b = m.sheets ? Math.sin(G.clock * 2 + i) * 5 * e : 0; path([[x - s * 0.7, y - s * 1.05 - o], [x + s * 0.5, y - s * 1.05 - o + b], [x + s * 0.95, y - s * 1.45 - o + b], [x - s * 0.25, y - s * 1.45 - o]], shade(c, i % 2 ? 0.2 : -0.1, 0.9)); } return; }
    const g = [[-1.05, 0], [0, 0.1], [1.0, 0], [-0.5, -0.95], [0.5, -0.9]];
    g.forEach(([a, b], i) => {
      const X = x + a * s * (0.65 + 0.6 * e), Y = y + b * s * (0.75 + 0.25 * e), q = s * 0.55;
      if (k === 'halite' || k === 'galena') block(X - q / 2, Y, q, q, q * 0.35, q * 0.28, c);
      else if (k === 'calcite') block(X - q / 2, Y, q, q * 0.75, q * 0.35, q * 0.25, c, q * 0.28);
      else if (k === 'hornblende') path([[X - q * 0.8, Y - q * 0.42], [X, Y - q * 0.85], [X + q * 0.8, Y - q * 0.42], [X, Y]], shade(c, 0.15 + 0.1 * i / 5));
      else if (m.angle) block(X - q * 0.55, Y, q * 1.05, q * 0.75, q * 0.3, q * 0.24, c);
      else if (m.grains) for (let j = 0; j < 14; j++) G.dot(X + (rnd(j + i * 9) - 0.5) * q * 1.6, Y - rnd(j + i * 4) * q, q * 0.14, shade(c, (rnd(j + 60) - 0.4) * 0.7));
      else { lump(X, Y, q * 0.62, c, i * 13 + 3); for (let j = 1; j < 4; j++) { G.ctx.beginPath(); G.ctx.arc(X - q * 0.3, Y - q * 0.7, q * 0.17 * j, 0, 1.4); G.ctx.strokeStyle = 'rgba(255,255,255,.4)'; G.ctx.lineWidth = 1.2; G.ctx.stroke(); } }
    });
  }
  // The end of one broken piece, drawn large, with the angle between its flat breaks.
  function corner(k, x, y, s) {
    const m = M.MIN[k]; if (!m.angle) return false; const half = m.angle / 2 * Math.PI / 180, w = Math.sin(half) * s, h = Math.cos(half) * s;
    path([[x, y - h], [x + w, y], [x, y + h], [x - w, y]], shade(m.col, 0.18)); edge([[x, y - h], [x + w, y], [x, y + h], [x - w, y]], '#eef6fb', 2.5);
    G.ctx.beginPath(); G.ctx.arc(x, y - h, 26, Math.PI / 2 - half, Math.PI / 2 + half); G.ctx.strokeStyle = '#ffd166'; G.ctx.lineWidth = 3; G.ctx.stroke(); return true;
  }
  // A round slice of rock seen up close: parts is a list of [colour, share].
  let cache = {};
  function slice(x, y, r, parts, seed, size) {
    const key = JSON.stringify([parts, seed, size, r]); let cells = cache[key];
    if (!cells) {
      cells = []; const q = size || 34, tot = parts.reduce((a, b) => a + b[1], 0) || 1; const spots = [];
      for (let j = -Math.ceil(r / q) - 1; j <= Math.ceil(r / q) + 1; j++) for (let i = -Math.ceil(r / q) - 1; i <= Math.ceil(r / q) + 1; i++) spots.push([i, j]);
      const pt = (i, j) => [(i + (rnd(i * 17 + j * 31 + seed) - 0.5) * 0.75 + (j % 2 ? 0.5 : 0)) * q, (j + (rnd(i * 29 + j * 13 + seed + 5) - 0.5) * 0.75) * q];
      const order = spots.map((p, i) => [rnd(i * 3.7 + seed + 40), p]).sort((a, b) => a[0] - b[0]);
      order.forEach(([, [i, j]], n) => { let u = (n + 0.5) / order.length * tot, c = parts[0] ? parts[0][0] : '#444444'; for (const [pc, w] of parts) { if (u <= w) { c = pc; break; } u -= w; } cells.push([[pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], shade(c, (rnd(n + seed) - 0.5) * 0.28)]); });
      const ks = Object.keys(cache); if (ks.length > 40) cache = {}; cache[key] = cells;
    }
    const c = G.ctx; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = '#1b2530'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    cells.forEach(([p, col]) => { const q = p.map(v => [v[0] + x, v[1] + y]); path(q, col); edge(q, 'rgba(10,18,28,.35)', 1); }); c.restore();
    c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = '#6d849a'; c.lineWidth = 5; c.stroke();
  }
  function hand(x, y) { path([[x, y], [x + 16, y - 20], [x + 120, y - 62], [x + 130, y - 28], [x + 22, y + 6]], '#d9a382'); path([[x - 2, y + 1], [x + 12, y - 18], [x + 26, y - 14], [x + 14, y + 5]], '#f6d9cb'); }
  function tool(t, x, y) {
    if (t === 'nail') hand(x, y);
    else if (t === 'copper') { G.dot(x + 32, y - 30, 40, '#7c4a24'); G.dot(x + 30, y - 32, 38, '#c9793f'); G.ctx.beginPath(); G.ctx.arc(x + 30, y - 32, 30, 0, 7); G.ctx.strokeStyle = '#e9a26d'; G.ctx.lineWidth = 2; G.ctx.stroke(); }
    else if (t === 'steel') { path([[x, y], [x + 12, y - 14], [x + 128, y - 82], [x + 134, y - 72], [x + 18, y - 4]], '#aebac5'); path([[x + 122, y - 94], [x + 144, y - 62], [x + 150, y - 66], [x + 128, y - 98]], '#dfe7ee'); }
    else { path([[x, y], [x + 34, y - 26], [x + 124, y - 78], [x + 138, y - 44], [x + 44, y + 2]], 'rgba(214,232,246,.92)'); path([[x, y], [x + 34, y - 26], [x + 44, y + 2]], '#ffffff'); }
  }
  // One test acted out on the bench. x, y: where the sample sits. p from 0 to 1.
  function act(k, t, p, x, y, s) {
    const m = M.MIN[k], e = ease(p), c = G.ctx;
    if (t === 'split') { if (p < 0.3) { sample(k, x, y, s); K.put(x + 40, y - s * 1.7 - 40 + 130 * p, -0.5 + p, () => { G.box(-34, -14, 68, 28, 5, '#97a4b0'); G.box(-7, 14, 14, 120, 5, '#8a6236'); }); } else pieces(k, x, y, s, clamp((p - 0.3) / 0.5)); return; }
    if (t === 'weigh') {
      G.box(x - 235, y - 16, 190, 44, 8, '#51677b'); G.box(x - 220, y - 28, 160, 12, 4, '#c3ced8'); sample(k, x - 140, y - 30, s * 0.55); G.box(x - 190, y + 34, 100, 34, 5, '#0b1826'); G.text(p > 0.35 ? `${(m.d * 20).toFixed(1)} g` : '…', x - 140, y + 52, 20, '#7dffb0', 'center', 800);
      const cx = x + 130, top = y - 250, V = v => y + 30 - v * 2.6, lev = 50 + 20 * clamp((p - 0.5) / 0.3); G.box(cx - 40, V(lev), 80, y + 30 - V(lev), 0, 'rgba(90,170,235,.55)'); if (p > 0.5) sample(k, cx, y + 28, 24); else if (p > 0.35) sample(k, cx, top + 40 + (p - 0.35) * 500, 24);
      G.line([[cx - 42, top], [cx - 42, y + 32], [cx + 42, y + 32], [cx + 42, top]], '#cfe3f3', 4); for (let v = 10; v <= 100; v += 10) { G.line([[cx - 40, V(v)], [cx - (v % 50 ? 22 : 10), V(v)]], '#cfe3f3', 2); if (v % 20 === 0) G.text(String(v), cx + 24, V(v), 13, '#fff'); } G.text(p < 0.5 ? 'before: 50 mL' : p < 0.8 ? 'rising…' : 'after: 70 mL', cx, y + 56, 17, '#ffd166', 'center', 800); return;
    }
    if (t === 'streak') { G.box(x + 10, y - 150, 220, 160, 8, '#f3efe6'); G.box(x + 10, y + 4, 220, 12, 4, '#c9c3b4'); const u = clamp(p * 1.25), X0 = x + 45, X1 = X0 + 150 * u; if (m.streak) { c.save(); c.lineCap = 'round'; c.globalAlpha = 0.9; G.line([[X0, y - 60], [X1, y - 72]], m.streak[1] === '#ffffff' ? '#ffffff' : m.streak[1], 15); if (m.streak[1] === '#ffffff') { G.line([[X0, y - 68], [X1, y - 80]], '#ddd6c6', 1.5); G.line([[X0, y - 52], [X1, y - 64]], '#ddd6c6', 1.5); } c.restore(); } else for (let i = 0; i < 4; i++) G.line([[X0, y - 62 + i * 3], [X1, y - 74 + i * 3]], '#a69f8d', 1.4); sample(k, X1 + 6, y - 60, 40); sample(k, x - 130, y, s * 0.7); return; }
    sample(k, x, y, s);
    if (M.TOOL[t]) { const X = x - s * 0.45, Y = y - s * 0.62, u = clamp(p * 1.3), hit = M.result(k, t) === 'Leaves a scratch', L = s * 0.85; if (hit) { G.line([[X, Y], [X + L * u, Y - 14 * u]], '#ffffff', 4); G.line([[X, Y + 3], [X + L * u, Y - 14 * u + 3]], 'rgba(0,0,0,.5)', 2); } tool(t, X + L * u, Y - 14 * u); }
    else if (t === 'look') { const a = -0.5 + e; c.save(); c.globalAlpha = 0.28; path([[x - 200, y - 330], [x + a * 110 - 90, y], [x + a * 110 + 90, y]], '#fff3c4'); c.restore(); G.dot(x - 200, y - 330, 20, '#ffe9a8'); glow(x - 200, y - 330, 60, 'rgba(255,233,168,.6)'); if (/metallic/.test(m.lustre)) [0, 1, 2].forEach(i => { const X = x - s * 0.4 + i * s * 0.4, Y = y - s * (0.6 + 0.2 * (i % 2)), q = 26 * Math.abs(Math.sin(p * 3 + i)); G.line([[X - q, Y], [X + q, Y]], '#ffffff', 2); G.line([[X, Y - q], [X, Y + q]], '#ffffff', 2); }); else glow(x - s * 0.2 + a * 20, y - s * 0.85, s * 0.5, 'rgba(255,255,255,.4)'); }
    else if (t === 'acid') { const dy = clamp(p / 0.25); path([[x - 9, y - s * 1.9 - 70], [x + 9, y - s * 1.9 - 70], [x + 9, y - s * 1.9], [x, y - s * 1.9 + 16], [x - 9, y - s * 1.9]], 'rgba(190,225,245,.8)'); G.box(x - 16, y - s * 1.9 - 112, 32, 44, 12, '#c2554a'); if (dy < 1) G.dot(x, y - s * 1.9 + 16 + dy * s * 0.85, 6, '#bfe5ff'); else { oval(x, y - s * 1.0, 34, 8, 'rgba(190,230,255,.7)'); if (m.acid) for (let i = 0; i < 34; i++) { const u = (G.clock * (0.6 + rnd(i)) + rnd(i + 5)) % 1; c.beginPath(); c.arc(x + (rnd(i + 20) - 0.5) * 80, y - s - u * 60, 3 + 5 * rnd(i + 3), 0, 7); c.strokeStyle = `rgba(255,255,255,${1 - u})`; c.lineWidth = 2; c.stroke(); } } }
    else if (t === 'magnet') { const X = x + s * 1.5 + 120 - (m.mag ? 105 * e : 40 * e); K.put(X, y - s * 0.75, 0, () => { c.lineWidth = 34; c.beginPath(); c.arc(60, 0, 44, -Math.PI / 2, Math.PI / 2); c.strokeStyle = '#d64545'; c.stroke(); [-44, 44].forEach(q => { G.box(0, q - 17, 62, 34, 0, '#d64545'); G.box(0, q - 17, 26, 34, 0, '#dfe7ee'); }); }); if (m.mag && p > 0.8) G.text('click!', X + 40, y - s * 0.75 - 90, 24, '#ffd166', 'center', 800); }
    else if (t === 'lens') { const X = x + s * 0.55, Y = y - s * 0.5; G.line([[X + 70, Y + 70], [X + 135, Y + 135]], '#8a6236', 16); c.save(); c.beginPath(); c.arc(X, Y, 92 * e + 1, 0, 7); c.clip(); c.fillStyle = shade(m.col, 0.05); c.fillRect(X - 100, Y - 100, 200, 200); if (m.lines) for (let i = -10; i < 11; i++) G.line([[X + i * 10 - 14, Y - 100], [X + i * 10 + 14, Y + 100]], i % 2 ? 'rgba(60,75,90,.75)' : 'rgba(255,255,255,.7)', 2.2); else for (let i = 0; i < 9; i++) { const v = rnd(i) * 180 - 90; G.line([[X - 100, Y + v], [X - 30, Y + v + 12 * rnd(i + 3)], [X + 40, Y + v - 10 * rnd(i + 8)], [X + 100, Y + v + 6]], 'rgba(255,255,255,.35)', 3 + 3 * rnd(i + 11)); } c.restore(); c.beginPath(); c.arc(X, Y, 92 * e + 1, 0, 7); c.strokeStyle = '#dfe7ee'; c.lineWidth = 9; c.stroke(); }
  }
  // Text broken over lines. Returns the y after the last line.
  function wrap(t, x, y, w, size, col, weight) { G.ctx.font = `${weight || 600} ${size}px system-ui, sans-serif`; let l = ''; t.split(' ').forEach(q => { if (l && G.ctx.measureText(l + ' ' + q).width > w) { G.text(l, x, y, size, col, 'left', weight); y += size * 1.3; l = q; G.ctx.font = `${weight || 600} ${size}px system-ui, sans-serif`; } else l = l ? l + ' ' + q : q; }); G.text(l, x, y, size, col, 'left', weight); return y + size * 1.3; }
  root.MineralDraw = { shade, sample, pieces, corner, slice, act, wrap, block, lump };
})(window);
