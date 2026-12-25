// Solar System Scale Walk pictures: the street, the walker, the magnifying glass and the map. Planets come from gravity-lab/draw.js.
(function (root) {
  'use strict';
  const S = root.Stage, K = root.Kit, M = root.ScaleModel, G = root.GravityDraw;
  const { clamp, grad, put, path, oval, tube, rnd, GOLD } = K;
  const planet = (k, x, y, r) => G.disc(k, x, y, r);

  function basketball(x, y, r) {
    const c = S.ctx, g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#ffc05e'); g.addColorStop(0.6, '#ef8a26'); g.addColorStop(1, '#b7560f');
    S.dot(x, y, r, g); if (r < 6) return;
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.strokeStyle = '#5c2c0c'; c.lineWidth = Math.max(1, r * 0.06);
    [[x - r, y, x + r, y], [x, y - r, x, y + r]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });
    [-1, 1].forEach(s => { c.beginPath(); c.arc(x + s * r * 1.25, y, r * 0.95, 0, 7); c.stroke(); }); c.restore();
  }
  function sun(x, y, r) { K.glow(x, y, r * 1.8, 'rgba(255,190,70,.45)'); const c = S.ctx, g = c.createRadialGradient(x, y, r * 0.1, x, y, r); g.addColorStop(0, '#fff3b8'); g.addColorStop(0.7, '#ffc53d'); g.addColorStop(1, '#f08c1b'); S.dot(x, y, r, g); }

  // ---- places along the walk, in metres from the basketball ------------------------------------------------------------------
  const PLACES = [[0, 'School gate'], [135, 'Shops'], [310, 'Oval'], [455, 'Bushland'], [530, 'Creek'], [640, 'Houses'], [800, 'Beach']];
  const zone = m => (m < 42 ? 'school' : m < 118 ? 'homes' : m < 152 ? 'shops' : m < 250 ? 'homes' : m < 390 ? 'oval' : m < 520 ? 'bush' : m < 542 ? 'creek' : m < 715 ? 'homes' : 'beach');

  function gum(x, y, h, i) {
    const lean = (rnd(i) - 0.5) * 24; tube([[x, y], [x + lean * 0.4, y - h * 0.45], [x + lean, y - h * 0.78]], '#cdbfae', 9); tube([[x + lean * 0.4, y - h * 0.45], [x - 26, y - h * 0.72]], '#bdae9c', 6);
    [[lean, -0.86, 46, 27], [-30, -0.76, 38, 22], [32, -0.7, 36, 20], [4, -0.98, 32, 20]].forEach(([a, b, u, v], j) => oval(x + a, y + b * h, u, v, ['#5e7f4c', '#6b8d57', '#547446', '#7a9a62'][j]));
  }
  function house(x, y, i) {
    const w = 250, wall = ['#e8d9bf', '#c98f6b', '#d8dfe0', '#b9c7a8'][i % 4], roof = ['#8d3f2e', '#4c5a66', '#6b4a3a', '#9a4a38'][(i * 3) % 4];
    S.box(x, y - 104, w, 104, 2, wall); path([[x - 16, y - 102], [x + 44, y - 158], [x + w - 44, y - 158], [x + w + 16, y - 102]], roof);
    S.box(x + 104, y - 76, 40, 76, 2, '#5a3d2b'); S.dot(x + 136, y - 36, 3, GOLD); [26, 172].forEach(q => { S.box(x + q, y - 78, 54, 42, 2, '#fff'); S.box(x + q + 4, y - 74, 46, 34, 1, '#8fb9cf'); S.line([[x + q + 27, y - 74], [x + q + 27, y - 40]], '#fff', 3); });
    S.box(x + w + 26, y - 30, 14, 30, 2, '#7d8b98'); S.box(x + w + 22, y - 44, 22, 16, 3, ['#d9534f', '#3f7fe0', '#2b8a3e'][i % 3]);
  }
  function shop(x, y, i) {
    const names = ['BAKERY', 'FISH & CHIPS', 'NEWSAGENT'], cols = ['#d9534f', '#2f7fae', '#2b8a5a']; S.box(x, y - 150, 214, 150, 2, '#d9cdb8'); S.box(x, y - 150, 214, 34, 2, cols[i % 3]); S.text(names[i % 3], x + 107, y - 132, 18, '#fff', 'center', 800);
    for (let j = 0; j < 8; j++) S.box(x + j * 26.75, y - 104, 26.75, 20, 0, j % 2 ? '#fff' : cols[i % 3]); S.box(x + 12, y - 80, 122, 58, 2, '#8fb9cf'); S.box(x + 150, y - 80, 46, 80, 2, '#5a3d2b');
  }

  // Side view of the street. cam: the place in metres at the middle of the picture. ppm: pixels in a metre. G0: ground level.
  function street(cam, ppm, G0) {
    const c = S.ctx, X = m => 500 + (m - cam) * ppm, half = 500 / ppm;
    c.fillStyle = grad(0, 0, 0, G0, '#6fb2dc', '#cfe8f3', '#fbeccb'); c.fillRect(0, 0, 1000, G0);
    for (let i = 0; i < 5; i++) { const x = ((i * 290 - cam * 3) % 1450 + 1450) % 1450 - 200; oval(x, 120 + 36 * rnd(i), 70, 16, 'rgba(255,255,255,.65)'); oval(x + 34, 108 + 36 * rnd(i), 44, 18, 'rgba(255,255,255,.65)'); }
    const hills = []; for (let x = 0; x <= 1000; x += 25) hills.push([x, G0 - 130 - 34 * Math.sin((x + cam * 7) / 170) - 16 * Math.sin((x + cam * 7) / 61)]); path([...hills, [1000, G0], [0, G0]], '#9dbb9a');
    const sea = X(790); if (sea < 1000) { const x0 = Math.max(0, sea); c.fillStyle = grad(0, G0 - 150, 0, G0, '#2f86b3', '#5bb4cf'); c.fillRect(x0, G0 - 150, 1000 - x0, 150); for (let i = 0; i < 5; i++) S.line([[x0, G0 - 120 + i * 24], [1000, G0 - 120 + i * 24]], `rgba(255,255,255,${0.15 + 0.1 * i})`, 2 + i * 0.6); }
    // Ground first, then the things on it.
    for (let x = 0; x < 1000; x += 10) { const z = zone(cam + (x + 5 - 500) / ppm); c.fillStyle = z === 'beach' ? '#ead9a6' : z === 'creek' ? '#4b90ad' : z === 'bush' ? '#a99a6b' : z === 'shops' ? '#b9b3a8' : '#7fae62'; c.fillRect(x, G0 - 14, 11, 60); }
    const each = (gap, from, to, fn) => { for (let i = Math.floor((cam - half - 5) / gap); i <= (cam + half + 1) / gap; i++) { const m = i * gap; if (m >= from && m < to) fn(X(m), i); } };
    if (X(42) > 0) { const x = X(8); S.box(x, G0 - 176, 30 * ppm, 162, 2, '#c98f6b'); S.box(x - 10, G0 - 186, 30 * ppm + 20, 16, 2, '#4c5a66'); for (let j = 0; j < 14; j++) S.box(x + 34 + j * 2.1 * ppm, G0 - 134, 1.3 * ppm, 58, 2, '#a7cbdc'); const g = X(0); S.box(g - 262, G0 - 134, 118, 54, 5, '#22496b'); S.text('SCHOOL', g - 203, G0 - 106, 22, '#fff', 'center', 800); [-240, -166].forEach(q => S.box(g + q - 4, G0 - 80, 8, 66, 1, '#59697a')); }
    each(8, 44, 118, (x, i) => (i % 3 === 2 ? gum(x + 40, G0 - 14, 190, i) : house(x, G0 - 14, i))); each(3, 119, 150, (x, i) => shop(x, G0 - 14, i)); each(8, 156, 248, (x, i) => (i % 4 === 1 ? gum(x + 60, G0 - 14, 210, i) : house(x, G0 - 14, i)));
    each(2, 252, 390, x => { S.line([[x, G0 - 60], [x, G0 - 14]], '#f4f6f7', 5); S.line([[x, G0 - 52], [x + 2 * ppm, G0 - 52]], '#f4f6f7', 4); }); [[290, 1], [292, 1.35], [294, 1.35], [296, 1]].forEach(([m, h]) => { const x = X(m); if (x > -20 && x < 1020) S.line([[x, G0 - 14], [x, G0 - 210 * h]], '#fff', 6); });
    each(3, 392, 520, (x, i) => gum(x + rnd(i) * 80, G0 - 14, 170 + 90 * rnd(i + 5), i)); if (X(542) > 0 && X(520) < 1000) { S.box(X(519), G0 - 8, 24 * ppm, 16, 2, '#8a6a49'); each(2, 520, 543, x => S.line([[x, G0 - 58], [x, G0]], '#8a6a49', 6)); S.line([[X(520), G0 - 56], [X(542), G0 - 56]], '#a5815b', 6); }
    each(8, 548, 712, (x, i) => (i % 3 ? house(x, G0 - 14, i) : gum(x + 60, G0 - 14, 200, i))); each(9, 722, 772, (x, i) => { for (let j = 0; j < 7; j++) S.line([[x + j * 6, G0 - 12], [x + j * 9 - 10, G0 - 46 - 12 * rnd(i + j)]], '#8d9f5a', 3); });
    [783, 796].forEach(m => { const x = X(m); if (x < -60 || x > 1060) return; S.line([[x, G0 - 14], [x, G0 - 130]], '#e8edf2', 5); S.box(x, G0 - 130, 50, 18, 0, '#e5484d'); S.box(x, G0 - 112, 50, 18, 0, '#ffd23f'); });
    // Footpath and road.
    const sand = zone(cam) === 'beach'; c.fillStyle = sand ? '#f1e4ba' : '#d5d2cb'; c.fillRect(0, G0, 1000, 34); if (!sand) for (let i = Math.floor((cam - half) / 1.5); i < (cam + half) / 1.5 + 1; i++) S.line([[X(i * 1.5), G0], [X(i * 1.5) - 8, G0 + 34]], 'rgba(0,0,0,.14)', 2);
    c.fillStyle = sand ? '#e6d59d' : '#565c63'; c.fillRect(0, G0 + 34, 1000, 640 - G0); if (!sand) for (let i = Math.floor((cam - half) / 4); i < (cam + half) / 4 + 1; i++) S.box(X(i * 4), G0 + 74, 1.6 * ppm, 6, 2, '#e9e6dc');
    return X;
  }

  // A student walking or riding, with feet at (x, y). go: distance travelled, which moves the legs.
  function walker(x, y, go, bike, s) {
    put(x, y, 0, () => {
      S.ctx.scale(s || 1, s || 1); const skin = '#b97a4e', shirt = '#2f8f8b', a = go * (bike ? 1.3 : 4.2);
      if (bike) {
        [-42, 42].forEach(q => { S.ctx.beginPath(); S.ctx.arc(q, -24, 24, 0, 7); S.ctx.strokeStyle = '#20262c'; S.ctx.lineWidth = 4; S.ctx.stroke(); for (let j = 0; j < 4; j++) { const b = go * 3 + j * Math.PI / 4; S.line([[q - 22 * Math.cos(b), -24 - 22 * Math.sin(b)], [q + 22 * Math.cos(b), -24 + 22 * Math.sin(b)]], 'rgba(220,228,235,.8)', 1); } });
        S.line([[-42, -24], [-14, -62], [30, -64], [2, -24], [-42, -24]], '#d9534f', 5); S.line([[-14, -62], [2, -24]], '#d9534f', 5); S.line([[42, -24], [28, -74], [38, -80]], '#d9534f', 5); S.box(-26, -70, 24, 6, 3, '#20262c');
        [0, Math.PI].forEach(o => { const px = 2 + 11 * Math.cos(a + o), py = -24 + 11 * Math.sin(a + o); tube([[-12, -74], [14, -52 + 4 * Math.sin(a + o)], [px, py]], '#27406b', 10); S.box(px - 5, py - 2, 15, 6, 3, '#fff'); });
        tube([[-12, -78], [6, -110]], shirt, 22); tube([[6, -108], [22, -92], [36, -82]], skin, 7); S.dot(14, -132, 13, skin); S.ctx.beginPath(); S.ctx.arc(14, -135, 15, Math.PI, 0); S.ctx.fillStyle = '#ffd23f'; S.ctx.fill(); S.dot(22, -131, 1.8, '#26201c'); return;
      }
      const w = Math.sin(a) * 0.5;
      [[-w, '#1f3458'], [w, '#27406b']].forEach(([q, col]) => { const kx = 24 * Math.sin(q), fx = kx + 26 * Math.sin(q - 0.25); tube([[0, -56], [kx, -30], [fx, -5]], col, 11); S.box(fx - 6, -7, 18, 7, 3, '#fff'); });
      tube([[0, -96], [-20 * Math.sin(w), -76], [-24 * Math.sin(w) + 8, -60]], '#a56c43', 8); S.box(-24, -102, 18, 36, 7, '#c0563a'); S.box(-12, -108, 25, 56, 10, shirt); tube([[0, -96], [20 * Math.sin(w), -76], [24 * Math.sin(w) + 8, -60]], skin, 8);
      S.dot(3, -124, 13, skin); path([[-12, -124], [-11, -138], [2, -142], [15, -136], [16, -129], [2, -131], [-4, -118]], '#2c1d14'); S.dot(10, -124, 1.8, '#26201c');
    });
  }

  // A magnifying glass over (x, y), with the picture drawn at (lx, ly). w: the real width in mm. ppm: pixels in a metre in the scene behind it.
  function lens(k, x, y, lx, ly, w, ppm, name) {
    const R = 104, r = 62, times = r * 2 / (w / 1000 * ppm); S.ctx.beginPath(); S.ctx.arc(x, y, 11, 0, 7); S.ctx.strokeStyle = '#fff'; S.ctx.lineWidth = 3; S.ctx.stroke(); S.line([[x, y - 11], [lx, ly + R]], 'rgba(255,255,255,.85)', 3);
    S.dot(lx, ly, R + 8, '#e8edf2'); S.dot(lx, ly, R, '#0b1726'); for (let i = 0; i < 22; i++) { const a = rnd(i) * 7, q = Math.sqrt(rnd(i + 40)) * (R - 6); S.dot(lx + q * Math.cos(a), ly + q * Math.sin(a), 1, 'rgba(255,255,255,.6)'); }
    planet(k, lx, ly, k === 'saturn' ? r * 0.8 : r); if (S.on('labels')) { K.chip(name, lx, ly - R - 24, { size: 22 }); K.chip(`${M.round(w, 1)} mm wide, like ${M.like(w)}`, lx, ly + R + 28, { size: 16 }); K.chip(`magnified about ${root.ScaleRounds.num(Number(times.toPrecision(1)))} times`, lx, ly + R + 58, { size: 14 }); }
  }

  // A map of the whole walk, 0 to end metres, along the line at y. marks: [metres, colour, label, label height, dot size]
  function map(y, end, marks, o) {
    o = o || {}; const x0 = 50, w = 900, X = m => x0 + w * m / end; S.box(16, y - (o.up || 58), 968, (o.up || 58) + (o.down || 44), 12, 'rgba(8,16,30,.86)'); S.line([[x0, y], [x0 + w, y]], '#cfdae4', 5);
    if (o.places !== false) PLACES.filter(p => p[0] <= end).forEach(([m, t]) => { S.line([[X(m), y - 7], [X(m), y + 7]], '#cfdae4', 3); S.text(t, clamp(X(m), 58, 942), y + 26, 14, '#b8c8d6', 'center', 650); });
    basketball(X(0), y, 11); marks.forEach(([m, col, t, up, r]) => { S.dot(X(m), y, r || 8, col); if (t) S.text(t, clamp(X(m), 40, 960), y - (up || 24), 15, col, 'center', 800); }); return X;
  }
  root.ScaleDraw = { planet, basketball, sun, street, walker, lens, map, PLACES, zone };
})(window);
