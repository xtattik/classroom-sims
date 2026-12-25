// Gravity Lab pictures: worlds, scales, things to weigh and a person who can jump.
(function (root) {
  'use strict';
  const S = root.Stage, K = root.Kit, M = root.GravityModel, { clamp, grad, put, path, oval, tube, rnd, GOLD, STEEL } = K, PI = Math.PI;

  // Seen from space.
  function disc(k, x, y, r) {
    const w = M.WORLDS[k], c = S.ctx, g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, w.disc[0]); g.addColorStop(1, w.disc[1]);
    if (k === 'saturn') { c.save(); c.beginPath(); c.ellipse(x, y, r * 1.75, r * 0.45, -0.3, PI, 2 * PI); c.strokeStyle = 'rgba(226,205,150,.7)'; c.lineWidth = r * 0.24; c.stroke(); c.restore(); }
    S.dot(x, y, r, g); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
    if (k === 'earth') { [[-0.3, -0.35, 0.42, 0.3], [0.35, 0.2, 0.34, 0.42], [-0.45, 0.5, 0.25, 0.2]].forEach(([a, b, u, v]) => oval(x + a * r, y + b * r, u * r, v * r, 'rgba(84,150,80,.9)')); oval(x, y - r, r * 0.5, r * 0.16, 'rgba(255,255,255,.8)'); }
    if (k === 'moon' || k === 'mercury' || k === 'pluto') [[-0.3, 0.1, 0.2], [0.35, -0.3, 0.15], [0.25, 0.45, 0.22], [-0.5, -0.4, 0.12]].forEach(([a, b, q]) => S.dot(x + a * r, y + b * r, q * r, 'rgba(50,45,45,.22)'));
    if (k === 'mars') oval(x, y - r * 0.95, r * 0.4, r * 0.14, 'rgba(255,255,255,.75)');
    if (k === 'jupiter' || k === 'saturn') [-0.55, -0.15, 0.3, 0.65].forEach((q, i) => S.box(x - r, y + q * r, r * 2, r * 0.17, 0, i % 2 ? 'rgba(255,245,225,.25)' : 'rgba(120,65,30,.3)')); if (k === 'jupiter') oval(x + r * 0.35, y + r * 0.42, r * 0.2, r * 0.12, '#c0563a');
    c.restore(); if (k === 'saturn') { c.save(); c.beginPath(); c.ellipse(x, y, r * 1.75, r * 0.45, -0.3, 0, PI); c.strokeStyle = 'rgba(240,222,170,.9)'; c.lineWidth = r * 0.24; c.stroke(); c.restore(); }
  }

  // Standing on the world, filling a box of the stage. The ground is at y = floor.
  function place(k, x, y, w, h, floor) {
    const q = M.WORLDS[k], c = S.ctx; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (q.sky) { c.fillStyle = grad(0, y, 0, floor, q.sky[0], q.sky[1]); c.fillRect(x, y, w, h); } else { c.fillStyle = '#05080f'; c.fillRect(x, y, w, h); for (let i = 0; i < w / 9; i++) S.dot(x + rnd(i) * w, y + rnd(i + 99) * (floor - y), 0.8 + rnd(i + 5), 'rgba(255,255,255,.7)'); if (k === 'moon') disc('earth', x + w * (w < 600 ? 0.68 : 0.85), y + (w < 600 ? 105 : 78), w < 600 ? 20 : 28); }
    if (q.gas) { for (let j = 0; j < 4; j++) for (let i = -1; i < w / 110 + 1; i++) oval(x + i * 125 + ((j * 57 + S.clock * (5 + j * 3)) % 125), floor + 34 + j * 28, 95, 26, `rgba(255,250,235,${0.12 + j * 0.07})`); S.box(x - 10, floor, w + 20, 15, 3, '#7d8b98'); for (let i = 0; i < w; i += 46) S.line([[x + i, floor + 15], [x + i + 23, floor + 32], [x + i + 46, floor + 15]], '#59697a', 4); S.line([[x, floor + 32], [x + w, floor + 32]], '#59697a', 4); }
    else { path([[x, floor], [x + w, floor], [x + w, y + h], [x, y + h]], grad(0, floor, 0, y + h, q.ground[0], q.ground[1])); for (let i = 0; i < w / 60; i++) { const a = x + rnd(i + 3) * w, b = floor + 22 + rnd(i + 8) * Math.max(10, y + h - floor - 40); if (k === 'earth') S.line([[a, b], [a + 4, b - 10]], 'rgba(20,60,20,.5)', 3); else { oval(a, b, 16 + rnd(i) * 20, 5 + rnd(i) * 5, 'rgba(0,0,0,.2)'); } } }
    c.restore();
  }

  // Things to weigh, sitting with their base at (x, y).
  function thing(k, x, y, s) {
    put(x, y, 0, () => { S.ctx.scale(s || 1, s || 1);
      if (k === 'rice') { path([[-38, 0], [-44, -50], [-34, -92], [34, -92], [44, -50], [38, 0]], grad(-44, 0, 44, 0, '#d9d2bf', '#fbf8ee', '#cfc7b0')); S.box(-30, -70, 60, 42, 4, '#2b8a5a'); S.text('RICE', 0, -55, 18, '#fff', 'center', 800); S.text('5 kg', 0, -38, 13, '#fff', 'center', 700); }
      if (k === 'bananas') { [-0.5, -0.1, 0.3].forEach((a, i) => put(0, -58, a, () => { S.ctx.beginPath(); S.ctx.arc(-30, 14, 46, -0.75, 1.15); S.ctx.strokeStyle = ['#e9b92d', '#f6cf45', '#ffdf66'][i]; S.ctx.lineWidth = 16; S.ctx.lineCap = 'round'; S.ctx.stroke(); })); S.dot(4, -74, 8, '#6d4d1e'); }
      if (k === 'dog') { tube([[-46, -52], [-64, -80]], '#a86a35', 9); [-34, -22, 22, 34].forEach(d => tube([[d, -36], [d, -5]], '#8f5828', 11)); S.box(-48, -68, 96, 40, 19, '#b9783f'); tube([[38, -58], [50, -84]], '#b9783f', 24); oval(56, -94, 23, 19, '#c98a50'); oval(74, -88, 13, 10, '#dba673'); S.dot(84, -91, 5, '#26201c'); S.dot(60, -99, 3.5, '#26201c'); oval(42, -92, 8, 17, '#8f5828'); }
      if (k === 'astronaut') { tube([[-14, -50], [-16, -10]], '#dfe5ea', 24); tube([[14, -50], [16, -10]], '#eef2f5', 24); S.box(-30, -8, 28, 9, 4, '#8d99a4'); S.box(3, -8, 28, 9, 4, '#8d99a4'); S.box(-38, -122, 76, 64, 10, '#aab5bf'); S.box(-29, -118, 58, 76, 18, '#eef2f5'); tube([[-26, -106], [-44, -68]], '#dfe5ea', 18); tube([[26, -106], [44, -68]], '#eef2f5', 18); S.dot(0, -138, 28, '#f7fafc'); oval(3, -138, 19, 16, grad(-16, -154, 22, -122, '#ffe39a', '#b07a22')); S.box(-14, -96, 28, 15, 3, '#3f7fe0'); }
    });
  }

  // A hanging scale that stretches a spring and reads newtons. Returns where its hook is.
  function spring(x, y, newtons, max) {
    const pull = 26 + 74 * Math.sqrt(clamp(newtons / max)); S.box(x - 74, y, 148, 74, 14, grad(x - 74, 0, x + 74, 0, '#cfd8e0', '#f7fafc', '#b9c4ce')); S.box(x - 60, y + 13, 120, 48, 6, '#10202c'); S.text(`${newtons.toLocaleString('en-AU', { maximumFractionDigits: 1 })} N`, x, y + 38, 25, '#8ff0b8', 'center', 800);
    const pts = [[x, y + 74]]; for (let i = 0; i <= 10; i++) pts.push([x + (i % 2 ? 11 : -11), y + 82 + pull * i / 10]); pts.push([x, y + 90 + pull]); S.line(pts, STEEL, 3); const hy = y + 90 + pull; S.line([[x, hy], [x, hy + 14]], STEEL, 4); return hy + 14;
  }
  // A two-pan balance. Both sides are pulled by the same gravity, so it stays level when the masses match.
  function balance(x, y, k, mass) {
    S.box(x - 7, y - 196, 14, 190, 3, '#8d99a4'); path([[x - 62, y], [x + 62, y], [x + 34, y - 15], [x - 34, y - 15]], '#6e7a86'); S.box(x - 128, y - 200, 256, 10, 5, '#c9a24a'); S.dot(x, y - 195, 10, '#e8c56a');
    [-1, 1].forEach(s => { const px = x + s * 118; S.line([[px, y - 195], [px - 48, y - 62]], '#cfdae4', 2); S.line([[px, y - 195], [px + 48, y - 62]], '#cfdae4', 2); oval(px, y - 60, 56, 9, '#c9a24a'); });
    thing(k, x - 118, y - 62, k === 'astronaut' ? 0.72 : 0.78); path([[x + 92, y - 62], [x + 98, y - 112], [x + 138, y - 112], [x + 144, y - 62]], grad(x + 92, 0, x + 144, 0, '#8a93a0', '#e2e8ee', '#77818d')); S.box(x + 109, y - 122, 18, 11, 4, '#aab4bf'); S.text(`${mass} kg`, x + 118, y - 85, mass > 99 ? 15 : 18, '#1b2733', 'center', 800);
  }
  // A person standing with their feet at (x, y). up: how much they are in the air (arms go up).
  function person(x, y, up, s) {
    put(x, y, 0, () => { S.ctx.scale(s || 1, s || 1); const a = up ? 1 : 0; [-1, 1].forEach(d => { tube([[d * 6, -56], [d * (9 + 5 * a), -30], [d * (9 - 2 * a), -5 + 3 * a]], '#2b3f63', 11); S.box(d * 9 - 7, -6 + 3 * a, 17, 7, 3, '#e8edf2'); tube([[d * 12, -96], [d * (23 + 3 * a), -78 - 28 * a], [d * (19 + 9 * a), -58 - 74 * a]], '#d99f74', 8); }); S.box(-15, -106, 30, 54, 10, '#e0792f'); oval(0, -122, 13, 15, '#d99f74'); path([[-14, -124], [-11, -137], [0, -141], [12, -136], [14, -124], [6, -130], [-6, -130]], '#4a2f1b'); [-5, 5].forEach(d => S.dot(d, -121, 1.7, '#26201c')); });
  }
  const magnet = (x, y) => { S.box(x - 75, y - 23, 76, 46, 7, K.BLUE); S.box(x, y - 23, 75, 46, 7, K.RED); S.text('S', x - 48, y + 1, 27, '#fff', 'center', 800); S.text('N', x + 48, y + 1, 27, '#fff', 'center', 800); };
  root.GravityDraw = { disc, place, thing, spring, balance, person, magnet };
})(window);
