// Power Grid Lab: the pictures. The region with its power stations and town, the balance meter, day graphs and bars.
(function (root) {
  'use strict';
  const M = root.GridModel, G = root.Stage, { text, line, box, dot } = G;
  const COL = { solar: '#ffd23f', wind: '#6fe0c0', coal: '#a3aeba', nuclear: '#ff86b8', hydro: '#4aa3ff', battery: '#c08bff', gas: '#ff8a5c' };
  const ORDER = ['solar', 'wind', 'coal', 'nuclear', 'hydro', 'battery', 'gas'];   // bottom of the graph to the top
  const RED = '#ff6b5e', GREEN = '#7dffb0', PALE = '#cfe3ef', GOLD = '#ffd166', CARD = '#1a2f43', NAME = k => M.SOURCES[k].name;
  const mix = (a, b, f) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',')})`; };
  function glow(x, y, r, colour) { const c = G.ctx, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function pill(t, x, y, size, colour, back) { const c = G.ctx; c.font = `800 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 14; box(x - w / 2, y - size * 0.8, w, size * 1.6, 7, back || 'rgba(8,14,22,.82)'); text(t, x, y + 1, size, colour || '#fff', 'center', 800); }
  const poly = (pts, fill) => { const c = G.ctx; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = fill; c.fill(); };
  function puffs(x, y, n, size, speed, colour, clock) { for (let i = 0; i < n; i++) { const f = ((clock * speed + i / n) % 1), r = size * (0.5 + f * 1.4); G.ctx.globalAlpha = (1 - f) * 0.55; dot(x + f * size * 2.6, y - f * size * 3.4, r, colour); } G.ctx.globalAlpha = 1; }

  // One picture for each source. (x, y) is the middle of its base. on: 0 to 1, how hard it is working.
  const PIC = {
    coal(x, y, on, k) { const c = G.ctx, tower = tx => { c.beginPath(); c.moveTo(tx - 24, y); c.quadraticCurveTo(tx - 10, y - 46, tx - 17, y - 82); c.lineTo(tx + 17, y - 82); c.quadraticCurveTo(tx + 10, y - 46, tx + 24, y); c.closePath(); const g = c.createLinearGradient(tx - 24, 0, tx + 24, 0); g.addColorStop(0, '#d8dde2'); g.addColorStop(1, '#8a949e'); c.fillStyle = g; c.fill(); };
      if (on > 0.02) { puffs(x - 26, y - 88, 5, 7 + on * 8, 0.16, '#eef3f7', k); puffs(x + 47, y - 100, 5, 4 + on * 6, 0.2, '#77716c', k + 3); }
      tower(x - 26); box(x + 2, y - 42, 38, 42, 2, '#5d6770'); box(x + 42, y - 98, 10, 98, 2, '#7d5a4c'); box(x + 42, y - 98, 10, 9, 0, '#c9584a'); [0, 1, 2].forEach(i => box(x + 7 + i * 11, y - 32, 7, 9, 1, on > 0.02 ? '#ffcf70' : '#38424c')); poly([[x - 4, y], [x + 8, y - 12], [x + 22, y]], '#1f2226'); },
    gas(x, y, on, k) { if (on > 0.02) { glow(x + 26, y - 62, 34 * (0.4 + on), 'rgba(255,150,80,.75)'); puffs(x + 26, y - 66, 4, 3 + on * 5, 0.32, '#c9c2bb', k); } box(x - 40, y - 34, 52, 34, 5, '#8896a4'); box(x - 40, y - 34, 52, 7, 4, '#b9c6d1'); box(x + 18, y - 62, 16, 62, 2, '#6b7680'); box(x + 18, y - 62, 16, 7, 0, COL.gas); c3(x - 23, y - 15, 10, on, k); },
    hydro(x, y, on, k) { const c = G.ctx; poly([[x - 56, y - 74], [x + 6, y - 74], [x + 6, y], [x - 56, y]], '#2b7fd0'); box(x - 56, y - 74, 62, 4, 0, '#8fc7ff'); poly([[x + 4, y - 82], [x + 16, y - 82], [x + 38, y], [x + 4, y]], '#b4bdc5'); if (on > 0.02) { c.globalAlpha = 0.35 + 0.6 * on; for (let i = 0; i < 9; i++) { const f = (k * 0.9 + i / 9) % 1; dot(x + 32 + f * 26, y - 22 + f * f * 22, 3.5, '#d8efff'); } c.globalAlpha = 1; } box(x + 28, y - 4, 34, 5, 0, '#4a9ee6'); },
    wind(x, y, on, k, speed) { const c = G.ctx; [[-36, 88, 34], [4, 112, 40], [40, 80, 30]].forEach(([dx, h, r], i) => { line([[x + dx, y], [x + dx, y - h]], '#e4ebf0', 4); for (let b = 0; b < 3; b++) { const a = k * (0.25 + speed * 3.2) + i + b * Math.PI * 2 / 3; line([[x + dx, y - h], [x + dx + Math.cos(a) * r, y - h + Math.sin(a) * r]], '#f7fafc', 4); } dot(x + dx, y - h, 4, '#9fb0bc'); }); c.lineCap = 'butt'; },
    solar(x, y, on) { [[-40, 0], [4, 0], [-26, -20], [18, -20]].forEach(([dx, dy]) => { const px = x + dx, py = y + dy; line([[px + 18, py], [px + 18, py - 10]], '#8a949e', 3); poly([[px, py - 6], [px + 32, py - 6], [px + 42, py - 24], [px + 10, py - 24]], mix('#16304f', '#3f7fd0', on)); line([[px + 5, py - 15], [px + 37, py - 15]], 'rgba(255,255,255,.4)', 1); line([[px + 16, py - 6], [px + 26, py - 24]], 'rgba(255,255,255,.4)', 1); if (on > 0.15) { G.ctx.globalAlpha = on * 0.6; line([[px + 12, py - 22], [px + 22, py - 22]], '#fff', 2); G.ctx.globalAlpha = 1; } }); },
    battery(x, y, on, k, soc) { [-34, 2].forEach(dx => { box(x + dx, y - 42, 32, 42, 4, '#dfe7ed'); box(x + dx + 6, y - 36, 20, 30, 2, '#2a3440'); const h = 28 * soc; box(x + dx + 7, y - 7 - h, 18, h, 1, COL.battery); }); if (on > 0.02) glow(x, y - 22, 50, `rgba(192,139,255,${0.15 + on * 0.35})`); },
    nuclear(x, y, on, k) { if (on > 0.02) puffs(x - 24, y - 84, 5, 7 + on * 8, 0.16, '#eef3f7', k); const c = G.ctx; c.beginPath(); c.moveTo(x - 48, y); c.quadraticCurveTo(x - 34, y - 46, x - 41, y - 80); c.lineTo(x - 7, y - 80); c.quadraticCurveTo(x - 14, y - 46, x, y); c.closePath(); c.fillStyle = '#c4ccd3'; c.fill(); box(x + 6, y - 34, 40, 34, 0, '#aab4bd'); c.beginPath(); c.arc(x + 26, y - 34, 20, Math.PI, 0); c.fillStyle = '#e4e9ed'; c.fill(); dot(x + 26, y - 18, 7, COL.nuclear); },
  };
  function c3(x, y, r, on, k) { dot(x, y, r, '#2a3440'); for (let b = 0; b < 6; b++) { const a = k * on * 9 + b * Math.PI / 3; line([[x, y], [x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)]], '#dfe7ed', 2); } }

  function sky(t, y, h, floor, sun) {
    const c = G.ctx, d = Math.max(0, Math.min(1, Math.min(t - 5, 20 - t) / 1.6)), dusk = Math.max(0, 1 - Math.abs(t - 18.6) / 1.5) + Math.max(0, 1 - Math.abs(t - 5.9) / 1.2);
    const g = c.createLinearGradient(0, y, 0, floor); g.addColorStop(0, mix('#070d1c', sun < 0.5 ? '#7c8b98' : '#3f8fd6', d)); g.addColorStop(1, mix(mix2('#18243c', sun < 0.5 ? '#b3bec6' : '#bfe2f7', d), '#ff9b5c', Math.min(0.6, dusk * 0.6))); c.fillStyle = g; c.fillRect(16, y, 968, h);
    if (d < 0.4) { c.globalAlpha = 1 - d / 0.4; for (let i = 0; i < 34; i++) dot(24 + (i * 137) % 950, y + 8 + (i * 53) % (h * 0.42), i % 5 ? 1 : 1.7, '#dfe9ff'); c.globalAlpha = 1; }
    const f = (t - 5.8) / 12.9; if (f > 0 && f < 1) { const sx = 60 + f * 700, sy = floor - 4 - Math.sin(f * Math.PI) * (h - 108); if (sun >= 0.5) { glow(sx, sy, 80, 'rgba(255,236,150,.7)'); dot(sx, sy, 19, '#fff0a8'); } }
    if (sun < 0.5) for (let i = 0; i < 6; i++) { const x = 80 + i * 165 + Math.sin(G.clock * 0.05 + i) * 14, q = mix('#1c2532', '#dbe1e6', d); [[0, 0, 30], [30, -10, 34], [62, 2, 27]].forEach(([dx, dy, r]) => dot(x + dx, y + 62 + (i % 2) * 22 + dy, r, q)); }
    return d;
  }
  function mix2(a, b, f) { const m = mix(a, b, f).match(/\d+/g).map(Number); return '#' + m.map(v => v.toString(16).padStart(2, '0')).join(''); }

  // o: { y, h, t, fleet, now, sun (how sunny the day is), meter }
  function world(o) {
    const c = G.ctx, { y, h, t, fleet: f, now: n } = o, k = G.clock, floor = y + h - 62, labels = G.on('labels'), nums = G.on('numbers');
    c.save(); c.beginPath(); c.roundRect(16, y, 968, h, 14); c.clip();
    const d = sky(t, y, h, floor, o.sun);
    poly([[16, floor], [16, floor - 40], [180, floor - 78], [330, floor - 40], [470, floor - 92], [640, floor - 36], [800, floor - 66], [984, floor - 30], [984, floor]], mix('#0e1b22', '#5f8f6a', d));
    c.fillStyle = mix('#0b1613', '#43713f', d); c.fillRect(16, floor - 4, 968, 70);
    const list = ['coal', 'nuclear', 'gas', 'hydro', 'wind', 'solar', 'battery'].filter(s => f[s] > 0), w = 740 / Math.max(5, list.length), cable = floor + 14, tx = 800;
    if (list.length) line([[36 + w / 2, cable], [tx, cable]], '#16202a', 7);
    list.forEach((s, i) => {
      const x = 36 + w * (i + 0.5), out = n[s] || 0, on = Math.min(1, Math.abs(out) / f[s]);
      PIC[s](x, floor, on, k, s === 'battery' ? (n.soc || 0) / (f.battery * M.HOURS) : s === 'wind' ? (n.windAll === undefined ? out : n.windAll) / f.wind : 0);
      line([[x, floor], [x, cable]], '#16202a', 5);
      const back = out < 0; if (on > 0.02) for (let q = 0; q < 1 + on * 5; q++) { const span = tx - x, u = ((k * 0.22 * 740 / span + q / (1 + on * 5)) % 1), px = back ? tx - u * span : x + u * span; dot(px, cable, 3.4, COL[s]); }
      if (labels || nums) { const txt = nums ? `${labels ? '' : NAME(s) + ' '}${s === 'battery' && out < -0.5 ? `in ${Math.round(-out)}` : Math.round(out)} MW` : ''; if (labels) pill(NAME(s), x, floor + (nums ? 31 : 40), 15, COL[s]); if (nums) pill(txt, x, floor + (labels ? 51 : 40), 14, '#fff'); }
    });
    town(tx, floor, d, n, cable);
    c.restore();
    if (o.meter !== false) meter(500, y + 24, n);
    pill(M.clock(t), 66, y + 24, 19, '#fff');
  }
  const BUILD = [[0, 62, 28], [31, 96, 26], [60, 50, 30], [93, 118, 27], [123, 74, 28], [153, 44, 26]];
  function town(x0, floor, d, n, cable) {
    const off = n.demand ? Math.min(1, n.short / n.demand) : 0, dark = off > 0.002 ? Math.max(1, Math.ceil(off * 1.6 * BUILD.length)) : 0;
    BUILD.forEach(([dx, h, w], i) => { const out = i < Math.min(dark, BUILD.length), x = x0 + dx; box(x, floor - h, w, h, 2, mix('#27313c', '#7c8a97', d * 0.8)); for (let r = 0; r < Math.floor((h - 10) / 13); r++) for (let q = 0; q < 2; q++) box(x + 5 + q * 11, floor - h + 7 + r * 13, 7, 8, 1, out ? '#0a0d11' : (r * 3 + q + i) % 5 ? '#ffe08a' : mix('#4a5560', '#a9b6c0', d)); if (!out && d < 0.6) glow(x + w / 2, floor - h / 2, h * 0.6, 'rgba(255,220,130,.13)'); });
    line([[x0, cable], [x0 + 178, cable]], '#16202a', 7);
    if (dark) pill('Lights out', x0 + 88, floor - 138, 17, '#fff', 'rgba(190,40,32,.95)');
    else if (n.over > 0) pill('Too much power', x0 + 88, floor - 138, 17, '#fff', 'rgba(190,90,20,.95)');
    if (G.on('labels')) pill('Town', x0 + 88, floor + (G.on('numbers') ? 31 : 40), 15, '#fff'); if (G.on('numbers')) pill(`needs ${Math.round(n.demand)} MW`, x0 + 88, floor + (G.on('labels') ? 51 : 40), 14, '#fff');
  }
  // The balance meter: green in the middle when supply matches demand.
  function meter(x, y, n) {
    const w = 300, r = n.demand ? n.raw / n.demand : 0, px = x + Math.max(-1, Math.min(1, r / 0.3)) * w / 2, ok = Math.abs(r) <= M.RESERVE + 1e-6;
    box(x - w / 2 - 12, y - 17, w + 24, 50, 10, 'rgba(8,14,22,.86)'); box(x - w / 2, y - 6, w, 12, 6, '#3a4652'); box(x - w / 2 * M.RESERVE / 0.3, y - 6, w * M.RESERVE / 0.3, 12, 2, '#2fae6c'); dot(px, y, 10, '#fff'); dot(px, y, 7, ok ? '#2fae6c' : r < 0 ? RED : '#ffb03a');
    text(ok ? 'balanced' : r < 0 ? 'not enough power' : 'more than the town needs', x, y + 22, 15, ok ? GREEN : r < 0 ? '#ff9c92' : GOLD, 'center', 800);
  }

  // ---- Day graph: the sources stacked up, with the demand line on top -----------------------
  // o: { x, y, w, h, rows, demand(t), ghost(t), from, to, max, title, until, small }
  function dayGraph(o) {
    const c = G.ctx, { x, y, w, h } = o, s = o.small, L = x + (s ? 40 : 58), R = x + w - 12, T = y + 34, B = y + h - (s ? 24 : 28), X = t => L + (R - L) * (t - o.from) / (o.to - o.from), Y = v => B - (B - T) * Math.min(1, v / o.max);
    box(x, y, w, h, 12, CARD); text(o.title, x + 14, y + 18, s ? 16 : 17, GOLD, 'left', 800);
    const st = s ? 500 : 250; for (let v = st; v <= o.max; v += st) { line([[L, Y(v)], [R, Y(v)]], 'rgba(255,255,255,.1)', 1); if (v < o.max) text(String(v), L - 7, Y(v), 13, PALE, 'right'); } text('MW', L - 7, T + 2, 13, PALE, 'right');
    if (o.ghost) { const pts = [[L, B]]; for (let t = o.from; t <= o.to + 1e-9; t += 0.25) pts.push([X(t), Y(o.ghost(t))]); pts.push([R, B]); poly(pts, 'rgba(255,210,63,.17)'); }
    const rows = o.until === undefined ? o.rows : o.rows.filter(r => r.t <= o.until + 1e-6);
    if (rows.length > 1) {
      let low = rows.map(() => 0); c.save(); c.beginPath(); c.rect(L, T - 6, R - L, B - T + 6); c.clip();
      for (const k of ORDER) { const up = rows.map((r, i) => low[i] + Math.max(0, r[k] || 0)); if (up.some((v, i) => v > low[i] + 0.5)) poly(rows.map((r, i) => [X(r.t), Y(up[i])]).concat(rows.map((r, i) => [X(r.t), Y(low[i])]).reverse()), COL[k]); low = up; }
      rows.forEach((r, i) => { if (i && r.short > 0.5 && low[i] < r.demand) { const a = rows[i - 1]; poly([[X(a.t), Y(a.demand)], [X(r.t) + 0.7, Y(r.demand)], [X(r.t) + 0.7, Y(low[i])], [X(a.t), Y(low[i - 1])]], RED); } }); c.restore();
    }
    const dl = []; for (let t = o.from; t <= o.to + 1e-9; t += 0.25) dl.push([X(t), Y(o.demand(t))]); line(dl, '#0b1420', s ? 5 : 6); line(dl, '#fff', s ? 2.5 : 3);
    line([[L, T - 4], [L, B], [R, B]], '#a9c6d8', 1.5); for (let t = Math.ceil(o.from / (s ? 6 : 4)) * (s ? 6 : 4); t <= o.to; t += s ? 6 : 4) { line([[X(t), B], [X(t), B + 4]], '#a9c6d8', 1.5); text(M.clock(t === 24 ? 0 : t), Math.min(R - 12, Math.max(L + 10, X(t))), B + 14, 13, PALE); }
    if (o.mark !== undefined) line([[X(o.mark), T - 4], [X(o.mark), B]], 'rgba(255,255,255,.75)', 2, [5, 5]);
    return { X, Y };
  }
  function legend(keys, x, y, step, extra) { let px = x; keys.forEach(k => { box(px, y - 7, 13, 13, 3, COL[k]); text(NAME(k), px + 18, y, 14, '#fff', 'left', 700); px += step; }); (extra || []).forEach(([t, col]) => { box(px, y - 2, 16, 4, 1, col); text(t, px + 21, y, 14, '#fff', 'left', 700); px += step; }); }
  // rows for one planned day, so that they match the rows of a day run by hand
  function rowsOf(r) { const rows = r.t.map((t, i) => { const o = { t, demand: r.demand[i], short: r.short[i], over: 0, waste: r.waste[i], raw: r.waste[i] - r.short[i], soc: r.level[i], charge: r.charge[i] }; ORDER.forEach(k => { o[k] = r[k][i]; }); return o; }); rows.push(Object.assign({}, rows[0], { t: 24 })); return rows; }
  const nowOf = (rows, t) => { const r = rows[Math.min(rows.length - 1, Math.floor(t / M.DT))]; return Object.assign({}, r, { battery: r.battery > 0.5 ? r.battery : -r.charge }); };
  // Horizontal bars: [{ name, v, label, colour }]
  function bars(x, y, w, list, max, o) { const left = o.left || 200, gap = o.gap || 40; list.forEach((b, i) => { const by = y + i * gap; text(b.name, x + left - 12, by, 17, b.dim ? PALE : '#fff', 'right', 700); const len = (w - left - 100) * Math.min(1, b.v / max) * (o.grow === undefined ? 1 : o.grow); box(x + left, by - 11, Math.max(3, len), 22, 5, b.colour); text(b.label, x + left + len + 10, by, 17, '#fff', 'left', 800); }); }
  root.GridScene = { COL, ORDER, C: { RED, GREEN, PALE, GOLD, CARD }, NAME, PIC, glow, pill, poly, world, meter, dayGraph, legend, rowsOf, nowOf, bars };
})(window);
