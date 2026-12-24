// Power Bill Lab: the pictures. A cutaway house, a meter, appliances, energy bars, a power graph, energy labels and a cost graph.
(function (root) {
  'use strict';
  const M = root.BillModel, G = root.Stage, { text, line, box, dot } = G;
  const AMBER = '#ffb74d', RED = '#ff6b5e', GREEN = '#7dffb0', BLUE = '#7cc4ff', PALE = '#cfe3ef', GOLD = '#ffd166';
  const still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLOURS = { heater: '#ff8a5c', shower: '#5cc8ff', dryer: '#ffd166', fridge: '#9be7c4', standby: '#e06a6a', washer: '#7aa7ff', tv: '#c69bff', lights: '#fff0a8', kettle: '#ff9ecb', console: '#8fe388', laptop: '#a9c6d8', phone: '#d8d8d8' };
  const pulse = () => (still ? 0.5 : 0.5 + 0.5 * Math.sin(G.clock * 2));

  function glow(x, y, r, colour) { const c = G.ctx, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function frame(x, y, w, h, r, colour, width) { const c = G.ctx; c.beginPath(); c.roundRect(x, y, w, h, r); c.strokeStyle = colour; c.lineWidth = width || 2; c.stroke(); }

  // Each appliance stands on (0, 0), about 60 to 80 pixels tall.
  const ICONS = {
    heater(on, kind) {
      if (kind === 'split') { box(-42, -84, 84, 28, 7, '#e8eef2'); box(-34, -63, 68, 4, 2, '#8fa1ad'); dot(33, -76, 2.5, on ? GREEN : '#7a8791'); if (on) for (let i = 0; i < 4; i++) { const p = still ? 0.4 : (G.clock * 0.5 + i / 4) % 1; G.ctx.globalAlpha = 1 - p; line([[-27 + i * 18, -52 + p * 26], [-30 + i * 18, -42 + p * 26]], '#ffb48a', 4); G.ctx.globalAlpha = 1; } return; }
      if (on) glow(0, -26, 80, `rgba(255,120,60,${0.42 + 0.12 * pulse()})`);
      box(-36, -52, 72, 46, 6, '#59636d'); for (let i = 0; i < 3; i++) box(-29, -45 + i * 12, 58, 6, 3, on ? '#ff8a3c' : '#30383f'); box(-30, -6, 10, 6, 1, '#30383f'); box(20, -6, 10, 6, 1, '#30383f');
    },
    shower(on) {
      box(-34, -84, 34, 76, 9, '#dfe7ec'); box(-29, -26, 24, 12, 3, on ? '#ff8a3c' : '#94a3ad'); line([[-17, -84], [-17, -94], [24, -94], [24, -80]], '#b9c7d1', 5); box(12, -82, 24, 7, 3, '#b9c7d1');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const p = still ? j / 3 : (G.clock * 1.1 + j / 3 + i * 0.13) % 1; if (on) line([[15 + i * 6, -72 + p * 62], [15 + i * 6, -64 + p * 62]], 'rgba(124,196,255,.8)', 2); }
    },
    dryer(on, kind) {
      if (kind === 'line') { line([[-40, 0], [-40, -76]], '#a98f6d', 4); line([[40, 0], [40, -76]], '#a98f6d', 4); line([[-40, -72], [40, -72]], '#e8eef2', 2); [['#7cc4ff', -32], ['#ffd166', -8], ['#ff9ecb', 16]].forEach(([c, x]) => box(x, -71, 17, 30, 2, c)); return; }
      if (on) glow(0, -32, 62, 'rgba(255,190,90,.3)'); box(-31, -66, 62, 66, 5, '#e8eef2'); box(-25, -61, 34, 6, 2, '#9fb0bb'); dot(20, -58, 3.5, on ? GREEN : '#7a8791'); dot(0, -28, 22, '#8d9ba6'); dot(0, -28, 17, on ? '#5a4630' : '#2a343c');
      const a = on && !still ? G.clock * 3 : 0; [0, 2.1, 4.2].forEach((o, i) => dot(Math.cos(a + o) * 9, -28 + Math.sin(a + o) * 9, 5, ['#7cc4ff', '#ffd166', '#ff9ecb'][i]));
    },
    washer(on) { box(-31, -66, 62, 66, 5, '#e8eef2'); box(-25, -61, 34, 6, 2, '#9fb0bb'); dot(20, -58, 3.5, on ? GREEN : '#7a8791'); dot(0, -28, 22, '#6d8aa0'); dot(0, -28, 17, '#1f4d6b'); const a = on && !still ? G.clock * 2 : 0.6; [0, 2.1, 4.2].forEach(o => dot(Math.cos(a + o) * 9, -28 + Math.sin(a + o) * 9, 4, on ? '#bfe6ff' : '#4c7590')); },
    fridge(on) { box(-24, -92, 48, 92, 5, '#dbe4ea'); line([[-24, -60], [24, -60]], '#9fb0bb', 3); line([[-16, -82], [-16, -68]], '#7b8a95', 3); line([[-16, -52], [-16, -28]], '#7b8a95', 3); if (on) dot(16, -84, 2.5, BLUE); },
    standby() { box(-18, -9, 36, 9, 3, '#e8eef2'); for (let i = 0; i < 4; i++) dot(-12 + i * 8, -4.5, 2, '#ff3b30'); glow(0, -5, 24, `rgba(255,60,45,${0.22 + 0.12 * pulse()})`); },
    tv(on) { if (on) glow(0, -38, 72, 'rgba(120,170,255,.35)'); box(-44, -64, 88, 52, 4, '#0c0f13'); box(-40, -60, 80, 44, 2, on ? '#3f6fb8' : '#1b232b'); if (on) { G.ctx.fillStyle = '#7dc27a'; G.ctx.fillRect(-40, -30, 80, 14); dot(14, -46, 7, '#ffe08a'); } box(-14, -12, 28, 5, 1, '#30383f'); box(-24, -7, 48, 7, 2, '#7b6650'); },
    lights(on, kind) { line([[0, -84], [0, -66]], '#a9c6d8', 2); if (on) glow(0, -50, 56, kind === 'old' ? 'rgba(255,190,90,.5)' : 'rgba(255,240,180,.45)'); dot(0, -48, 15, on ? (kind === 'old' ? '#ffc868' : '#fff6cf') : '#66747f'); box(-7, -68, 14, 9, 2, '#9fb0bb'); },
    kettle(on) { box(-17, -38, 32, 34, 7, '#c9d4dc'); box(-20, -5, 38, 5, 2, '#30383f'); line([[14, -32], [25, -30], [24, -12], [14, -10]], '#30383f', 4); line([[-17, -30], [-26, -36]], '#c9d4dc', 6); dot(-1, -40, 3, '#30383f'); if (on) { glow(0, -20, 34, 'rgba(120,190,255,.45)'); for (let i = 0; i < 3; i++) { const p = still ? 0.4 : (G.clock * 0.6 + i / 3) % 1; dot(-26 + p * 8, -42 - p * 24, 3 + p * 4, `rgba(230,240,250,${0.5 * (1 - p)})`); } } },
    console(on) { box(-32, -15, 64, 15, 4, '#5d6975'); dot(24, -8, 3, on ? GREEN : '#59636d'); box(-26, -30, 26, 11, 5, '#7b8894'); dot(-20, -25, 2.5, '#cfd8de'); dot(-7, -25, 2.5, RED); },
    laptop(on) { box(-22, -34, 44, 29, 3, '#8d99a6'); box(-19, -31, 38, 23, 1, on ? '#9fd0ff' : '#1b232b'); box(-28, -5, 56, 5, 2, '#b9c7d1'); },
    phone(on) { box(-9, -32, 18, 32, 4, '#8d99a6'); box(-7, -28, 14, 22, 1, on ? '#4fa36d' : '#2a343c'); if (on) text('+', 0, -17, 14, '#fff', 'center', 800); },
    microwave(on) { if (on) glow(0, -24, 54, 'rgba(255,210,120,.3)'); box(-42, -48, 84, 48, 5, '#c9d4dc'); box(-36, -42, 54, 36, 3, on ? '#ffd98a' : '#27303a'); box(-22, -16, 26, 5, 2, '#e8eef2'); [0, 1, 2].forEach(i => dot(30, -36 + i * 11, 3, '#59636d')); },
    globeOld(on) { ICONS.lights(on, 'old'); },
  };
  function icon(id, x, y, k, on, kind) { const c = G.ctx; c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); ICONS[id](on, kind); c.restore(); }

  // ---- the house ---------------------------------------------------------------------------
  const FLOOR1 = 200, FLOOR2 = 346, L = 40, R = 756;
  const ROOMS = [[L, 78, 176, '#2b4452'], [L + 176, 78, 270, '#3a3550'], [L + 446, 78, 270, '#33434a'], [L, 208, 230, '#34404c'], [L + 230, 208, 216, '#45402f'], [L + 446, 208, 270, '#3b3a48']];
  const PLACES = { shower: [126, FLOOR1, 1], lights: [372, 158, 0.9], phone: [450, FLOOR1 - 30, 0.9], laptop: [560, FLOOR1 - 32, 0.9], console: [690, FLOOR1 - 32, 0.95], washer: [90, FLOOR2, 1], dryer: [196, FLOOR2, 1], kettle: [330, FLOOR2 - 46, 0.95], fridge: [446, FLOOR2, 1.15], tv: [540, FLOOR2, 1], standby: [620, FLOOR2, 1], heater: [700, FLOOR2, 1] };
  const clock = t => { const m = Math.round((t % 24) * 60) % 1440, h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };

  // o: { home, t, sel, price, picks }. Draws the top 372 pixels: the house on the left and the meter on the right.
  function house(o) {
    const c = G.ctx, day = Math.max(0, Math.min(1, (o.t < 12 ? o.t - 5.5 : 19 - o.t) / 1.5)), sky = c.createLinearGradient(0, 0, 0, 372);
    sky.addColorStop(0, '#101c38'); sky.addColorStop(1, '#2b3a5c'); c.fillStyle = sky; c.fillRect(0, 0, 1000, 372);
    c.globalAlpha = day; const blue = c.createLinearGradient(0, 0, 0, 372); blue.addColorStop(0, '#3c78a8'); blue.addColorStop(1, '#8dbdd6'); c.fillStyle = blue; c.fillRect(0, 0, 1000, 372); c.globalAlpha = 1;
    c.fillStyle = '#1d3a2c'; c.fillRect(0, 352, 1000, 20);
    c.fillStyle = '#6b3f36'; c.beginPath(); c.moveTo(16, 76); c.lineTo(130, 14); c.lineTo(666, 14); c.lineTo(780, 76); c.fill(); box(L - 8, 72, R - L + 16, 282, 4, '#c8b79d');
    const lightsOn = M.powerAt(o.home, M.find('lights'), o.t) > 0;
    ROOMS.forEach(([x, y, w, col], i) => { box(x + 2, y, w - 4, i < 3 ? 122 : 138, 3, col); c.fillStyle = `rgba(10,16,26,${0.45 - 0.45 * Math.max(day * 0.7, lightsOn ? 1 : 0)})`; c.fillRect(x + 2, y, w - 4, i < 3 ? 122 : 138); if (lightsOn) glow(x + w / 2, y + 10, 110, 'rgba(255,236,170,.20)'); });
    // furniture
    box(330, 176, 100, 24, 4, '#7d8fb5'); box(330, 162, 22, 18, 4, '#dfe7ec'); box(434, 170, 34, 30, 3, '#7b6650'); box(520, 168, 206, 6, 2, '#a98f6d'); line([[530, 172], [530, 200]], '#a98f6d', 5); line([[716, 172], [716, 200]], '#a98f6d', 5); box(276, 300, 130, 46, 3, '#8a775d'); box(272, 297, 138, 6, 2, '#d8cbb3');
    if (G.on('labels')) ['Bathroom', 'Bedroom', 'Study', 'Laundry', 'Kitchen', 'Living room'].forEach((n, i) => text(n, ROOMS[i][0] + 10, ROOMS[i][1] + 14, 15, 'rgba(255,255,255,.75)', 'left', 600));
    M.APPLIANCES.forEach(a => {
      const [x, y, k] = PLACES[a.id], on = M.powerAt(o.home, a, o.t) > 0, kind = o.home[a.id].kind;
      if (o.sel === a.id || (o.picks && o.picks.includes(a.id))) { const [bx, by, bw, bh] = hitBox(a.id); frame(bx, by, bw, bh, 9, GOLD, 3); }
      icon(a.id, x, y, k, on, kind);
    });
    // meter box
    const p = M.APPLIANCES.reduce((s, a) => s + M.powerAt(o.home, a, o.t), 0), e = M.total(o.home, o.t), now = o.t >= 24 ? M.APPLIANCES.reduce((s, a) => s + M.powerAt(o.home, a, 23.99), 0) : p;
    box(796, 24, 190, 322, 14, '#24303b'); box(804, 32, 174, 306, 10, '#dfe7ec'); text(o.t >= 24 ? 'end of day' : clock(o.t), 891, 54, 22, '#16262b', 'center', 800);
    const cell = (y, name, v, col) => { text(name, 891, y, 16, '#40525b', 'center', 700); box(816, y + 12, 150, 44, 6, '#0c151c'); text(v, 891, y + 35, 24, col, 'center', 800); };
    cell(84, 'Power right now', `${M.num(now, 0)} W`, AMBER); cell(166, 'Energy so far', `${e.toFixed(2)} kWh`, GREEN); cell(248, 'Cost so far', M.money(e * o.price), GOLD);
    const spin = still ? 0 : G.clock * Math.min(6, now / 700); box(830, 316, 122, 12, 4, '#9fb0bb'); const sx = 830 + ((spin * 40) % 110); box(sx, 316, 12, 12, 2, RED);
  }
  function hitBox(id) { const [x, y, k] = PLACES[id], s = { heater: [80, 92], shower: [84, 104], dryer: [88, 82], fridge: [58, 100], standby: [48, 28], washer: [72, 74], tv: [96, 74], lights: [46, 74], kettle: [66, 56], console: [72, 42], laptop: [64, 44], phone: [36, 42] }[id], w = s[0] * k, h = s[1] * k; return [x - w / 2, y - h + (id === 'lights' ? -16 : 4), w, h]; }
  function hit(x, y) { const a = M.APPLIANCES.find(q => { const [bx, by, w, h] = hitBox(q.id); return x >= bx - 4 && x <= bx + w + 4 && y >= by - 4 && y <= by + h + 4; }); return a && a.id; }

  // Energy bars under the house, biggest first. o: { home, t, price, before }
  function bars(o) {
    const graph = G.on('graph'), nums = G.on('numbers'), rows = M.ranked(o.home).filter(r => r.kwh > 0 || (o.before && M.energy(o.before, r.a) > 0)), show = rows.slice(0, graph ? 6 : 12);
    const max = Math.max(2, ...rows.map(r => r.kwh), ...(o.before ? M.ranked(o.before).map(r => r.kwh) : [0]));
    text(`Energy used by each appliance${nums ? ' (kWh, and cost)' : ''}`, 24, 394, 18, GOLD, 'left', 800);
    show.forEach((r, i) => {
      const x = i < 6 ? 24 : 516, y = 412 + (i % 6) * 37, e = M.energy(o.home, r.a, o.t), left = x + 150, w = 196, u = o.before && M.energy(o.before, r.a);
      text(r.a.name, left - 10, y + 15, 17, o.sel === r.a.id ? '#fff' : PALE, 'right', o.sel === r.a.id ? 800 : 600); box(left, y, w, 28, 4, 'rgba(255,255,255,.07)');
      if (u) { G.ctx.setLineDash([5, 4]); frame(left, y + 1, Math.max(3, w * u / max), 26, 4, 'rgba(255,255,255,.75)', 1.5); G.ctx.setLineDash([]); }
      if (e > 0) box(left, y, Math.max(3, w * e / max), 28, 4, COLOURS[r.a.id]);
      if (nums) text(`${e < 0.095 && e > 0 ? e.toFixed(3) : e.toFixed(1)}  ${e > 0 && e * o.price < 0.01 ? 'under 1c' : M.money(e * o.price)}`, left + w + 8, y + 15, 16, '#fff', 'left', 700);
    });
    if (o.before) text('Dashed outline: the day before your changes', 976, 394, 16, PALE, 'right');
    if (graph) powerGraph({ x: 506, y: 408, w: 478, h: 222, home: o.home, t: o.t });
  }
  // Power through the day, stacked by appliance. The coloured area is the energy.
  function powerGraph(o) {
    box(o.x, o.y, o.w, o.h, 12, '#1a2f43'); const l = o.x + 50, r = o.x + o.w - 14, t = o.y + 32, b = o.y + o.h - 42, N = 192, sum = new Array(N).fill(0);
    M.APPLIANCES.forEach(a => { for (let i = 0; i < N; i++) sum[i] += M.powerAt(o.home, a, (i + 0.5) / 8); });
    const max = Math.max(2000, Math.ceil(Math.max(...sum) / 2000) * 2000), low = new Array(N).fill(0), X = i => l + (r - l) * i / N, Y = v => b - (b - t) * v / max;
    text('Power (kW)', o.x + 12, o.y + 17, 15, GOLD, 'left', 700); text('coloured area = energy', r, o.y + 17, 15, PALE, 'right');
    for (let i = 0; i <= 2; i++) { const v = max * i / 2; line([[l, Y(v)], [r, Y(v)]], 'rgba(255,255,255,.13)', 1); text(M.num(v / 1000, 1), l - 8, Y(v), 14, PALE, 'right'); }
    M.APPLIANCES.forEach(a => { G.ctx.fillStyle = COLOURS[a.id]; for (let i = 0; i < N && (i + 0.5) / 8 <= o.t; i++) { const p = M.powerAt(o.home, a, (i + 0.5) / 8); if (p) { G.ctx.fillRect(X(i), Y(low[i] + p), (r - l) / N + 0.6, Y(low[i]) - Y(low[i] + p)); low[i] += p; } } });
    [0, 6, 12, 18, 24].forEach(h => text(['midnight', '6 am', 'noon', '6 pm', 'midnight'][h / 6], X(h * 8), b + 15, 13, PALE, h === 0 ? 'left' : h === 24 ? 'right' : 'center')); line([[l, t], [l, b], [r, b]], '#a9c6d8', 2);
  }

  // ---- two things side by side -------------------------------------------------------------
  // o: { y, h, name, icon, kind, on, sub, kwh, max, price, colour, note }
  function row(o) {
    const mid = o.y + o.h / 2; box(24, o.y, 952, o.h, 14, '#1a2f43'); icon(o.icon, 110, mid + 46, 1.15, o.on, o.kind);
    text(o.name, 210, o.y + 30, 23, '#fff', 'left', 800); if (G.on('labels')) text(o.sub, 210, o.y + 60, 19, PALE, 'left');
    const y = o.y + o.h - 78, w = 560; box(210, y, w, 40, 6, 'rgba(255,255,255,.08)'); if (o.kwh > 0) box(210, y, Math.max(3, w * Math.min(1, o.kwh / o.max)), 40, 6, o.colour);
    if (G.on('numbers')) { text(`${o.kwh < 10 ? o.kwh.toFixed(2) : M.num(o.kwh, 0)} kWh`, 790, y + 12, 22, '#fff', 'left', 800); if (o.price) text(o.kwh * o.price < 0.995 ? `${(o.kwh * o.price * 100).toFixed(0)}c` : M.money(o.kwh * o.price), 790, y + 38, 19, GOLD, 'left', 700); }
    if (o.note) text(o.note, 210, o.y + o.h - 18, 17, GREEN, 'left', 700);
  }

  // ---- energy label and cost graph ---------------------------------------------------------
  function star(x, y, r, fill) { const c = G.ctx, p = () => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)); } c.closePath(); }; p(); c.fillStyle = '#d8dfe3'; c.fill(); if (fill > 0) { c.save(); c.beginPath(); c.rect(x - r, y - r, 2 * r * Math.min(1, fill), 2 * r); c.clip(); p(); c.fillStyle = '#d9372b'; c.fill(); c.restore(); } }
  // A simplified label: the stars and the kWh number are the two parts students need. 204 × 236 pixels.
  function label(x, y, item, note, hi) {
    if (hi) frame(x - 5, y - 5, 214, 246, 18, GOLD, 4); box(x, y, 204, 236, 14, '#fff7d6'); box(x + 8, y + 8, 188, 92, 10, '#f5c531'); text(`${item.stars} stars`, x + 102, y + 28, 21, '#16262b', 'center', 800);
    const n = item.stars > 6 ? 10 : 6, per = n === 10 ? 5 : 6; for (let i = 0; i < n; i++) star(x + 102 + (i % per - (per - 1) / 2) * 30, y + (n === 10 ? 56 + Math.floor(i / 5) * 27 : 68), n === 10 ? 12.5 : 14, item.stars - i);
    text('Energy use', x + 102, y + 120, 17, '#16262b', 'center', 700); box(x + 34, y + 132, 136, 52, 8, '#d9372b'); text(String(item.kwh), x + 102, y + 159, 34, '#fff', 'center', 800); text('kWh per year', x + 102, y + 199, 17, '#16262b', 'center', 700); text(note, x + 102, y + 220, 15, '#40525b');
  }
  // Total cost (price + electricity) against years. o: { x, y, w, h, pair, use, price, upto, years }
  function costGraph(o) {
    box(o.x, o.y, o.w, o.h, 12, '#1a2f43'); const l = o.x + 74, r = o.x + o.w - 20, t = o.y + 74, b = o.y + o.h - 50, yrs = o.years || 15, p = o.pair, C = (i, y) => M.owned(i, p, o.use, o.price, y);
    const top = Math.max(C(p.a, yrs), C(p.b, yrs)), step = [250, 500, 1000, 2000, 5000].find(s => top / s <= 6) || 10000, max = Math.ceil(top / step) * step, X = v => l + (r - l) * v / yrs, Y = v => b - (b - t) * v / max;
    text('Total cost: price + electricity', o.x + 16, o.y + 22, 19, GOLD, 'left', 800); box(o.x + 16, o.y + 42, 18, 14, 3, BLUE); text(p.a.name, o.x + 40, o.y + 50, 16, PALE, 'left', 700); box(o.x + 220, o.y + 42, 18, 14, 3, GREEN); text(p.b.name, o.x + 244, o.y + 50, 16, PALE, 'left', 700);
    for (let v = 0; v <= max; v += step) { line([[l, Y(v)], [r, Y(v)]], 'rgba(255,255,255,.13)', 1); text('$' + v.toLocaleString('en-AU'), l - 8, Y(v), 15, PALE, 'right'); }
    for (let v = 0; v <= yrs; v += 5) text(String(v), X(v), b + 16, 15, PALE); text('years', (l + r) / 2, b + 34, 15, PALE); line([[l, t], [l, b], [r, b]], '#a9c6d8', 2);
    [[p.a, BLUE], [p.b, GREEN]].forEach(([i, col]) => { line([[X(0), Y(C(i, 0))], [X(o.upto), Y(C(i, o.upto))]], col, 5); dot(X(0), Y(C(i, 0)), 6, col); if (o.upto > 0) dot(X(o.upto), Y(C(i, o.upto)), 6, col); });
    const pay = M.payback(p, o.use, o.price); if (o.upto >= 10 && G.on('labels')) line([[X(10), t], [X(10), b]], GOLD, 2, [6, 6]);
    if (pay <= o.upto) { const px = X(pay), py = Y(C(p.a, pay)); dot(px, py, 10, 'rgba(255,209,102,.35)'); dot(px, py, 5, GOLD); if (G.on('labels')) { const s = `same total after ${M.num(pay, 1)} years`, below = py < t + 60 ? 38 : 0; box(px + 14, py + 20 + below - 14, 234, 28, 6, 'rgba(8,14,22,.85)'); text(s, px + 24, py + 20 + below, 16, GOLD, 'left', 700); } }
  }
  // Before and after bars for a year. o: { y, before, after, grow }
  function yearBars(o) {
    const max = Math.max(o.before, o.after || 0) * 1.05, w = 560; [['Now', o.before, RED, 1], ['After your change', o.after, GREEN, o.grow]].forEach(([n, v, c, g], i) => { const y = o.y + i * 66; if (v === null) return; text(n, 236, y + 22, 20, '#fff', 'right', 700); box(252, y, w, 44, 6, 'rgba(255,255,255,.07)'); box(252, y, Math.max(3, w * v / max * g), 44, 6, c); if (G.on('numbers') && g >= 1) text(`${M.money(Math.round(v)).replace('.00', '')} a year`, 826, y + 23, 20, GOLD, 'left', 800); });
  }
  const facts = (lines, y, solved) => { box(190, y, 620, 36 + lines.length * 42, 14, '#1a2f43'); lines.forEach((l, i) => text(l, 500, y + 40 + i * 42, 25, i === lines.length - 1 ? GOLD : '#fff', 'center', 700)); if (solved) text('✓', 840, y + 60, 44, GREEN, 'center', 800); };
  root.Scene = { icon, house, hit, bars, powerGraph, row, label, costGraph, yearBars, facts, glow, frame, clock, COLOURS, C: { AMBER, RED, GREEN, BLUE, PALE, GOLD } };
})(window);
