// Cell Explorer: "See it working", one short looping scene for each part. Sizes and speeds are not to scale.
(function (root) {
  'use strict';
  const S = root.Stage, D = root.CellDraw, { on, PAINT, GOLD, PALE, TAU } = D, { text, line, dot, box } = S;
  const big = (p, x, y, k, rot) => on(c => { c.imageSmoothingQuality = 'high'; c.translate(x, y); c.rotate(rot || 0); c.scale(k, k); const s = PAINT[p](); c.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); });
  const along = (pts, u) => { const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), sum = len.reduce((a, b) => a + b, 0); let d = u * sum; for (let i = 0; i < len.length; i++) { if (d <= len[i]) { const k = d / len[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } d -= len[i]; } return pts[pts.length - 1]; };
  // n dots moving along a path, fading in and out at the ends.
  const stream = (t, pts, n, colour, r, speed) => { for (let i = 0; i < n; i++) { const u = ((t * (speed || 0.16) + i / n) % 1 + 1) % 1, [x, y] = along(pts, u); on(c => { c.globalAlpha = Math.min(1, u * 8, (1 - u) * 8); c.shadowColor = colour; c.shadowBlur = 10; dot(x, y, r || 9, colour); }); } };
  const tag = (t, x, y, colour, align) => text(t, x, y, 21, colour || '#fff', align || 'center', 750);
  const say = t => text(t, 500, 606, 21, PALE, 'center', 600);
  const chain = (x, y, n) => { for (let i = 0; i < n; i++) dot(x + i * 17, y + 7 * Math.sin(i * 1.1), 8.5, ['#ff9b8a', '#ffd166', '#9be28f', '#8ab8f2'][i % 4]); };
  const FOOD = '#ffe08a', OXY = '#8fd0ff', CO2 = '#b9c3cc', WATER = '#4fb3f0', ENERGY = '#ff8c3b';
  const jelly = (y0, y1, colour) => box(0, y0, 1000, y1 - y0, 0, colour || 'rgba(240,167,143,.28)');

  const SCENES = {
    membrane(t) {
      jelly(330, 580); for (let i = 0; i < 42; i++) { const x = 12 + i * 24, gate = i === 12 || i === 13 || i === 27 || i === 28; if (gate) continue; dot(x, 306, 10, '#ffb8a0'); dot(x, 354, 10, '#ffb8a0'); line([[x - 3, 316], [x - 3, 344]], '#ffe2d6', 2); line([[x + 3, 316], [x + 3, 344]], '#ffe2d6', 2); }
      [312, 672].forEach(x => { box(x - 26, 292, 15, 76, 7, '#8a55c9'); box(x + 11, 292, 15, 76, 7, '#8a55c9'); });
      stream(t, [[250, 100], [312, 250], [312, 400], [260, 540]], 5, FOOD); stream(t, [[720, 540], [672, 410], [672, 250], [740, 100]], 5, CO2);
      const b = Math.abs(Math.sin(t * 0.9)); on(() => { box(470, 100 + b * 120, 74, 74, 14, '#e0436f'); }); tag('too big', 507, 88 + b * 120, '#ff9bb5');
      tag('food in', 200, 180, FOOD); tag('wastes out', 830, 180, '#dbe3ea'); tag('outside the cell', 110, 60, PALE); tag('inside the cell', 110, 550, PALE); tag('gate', 366, 392, '#d9b8ff'); say('The membrane lets some things through and blocks others.');
    },
    wall(t) {
      const p = 0.5 + 0.5 * Math.sin(t * 0.9), w = 24 * p;
      [[270, true], [730, false]].forEach(([x, wall]) => {
        const r = wall ? 128 : 112 + w * 1.6; if (wall) on(c => { c.beginPath(); c.roundRect(x - 160, 150, 320, 320, 20); c.lineWidth = 26; c.strokeStyle = '#5c8f2f'; c.stroke(); c.lineWidth = 16; c.strokeStyle = '#b9e07a'; c.stroke(); });
        on(c => { c.beginPath(); if (wall) c.roundRect(x - 122 - w, 188 - w, 244 + 2 * w, 244 + 2 * w, 60 - w); else c.arc(x, 310, r, 0, TAU); c.fillStyle = 'rgba(120,195,240,.75)'; c.fill(); c.lineWidth = 8; c.strokeStyle = p > 0.85 && !wall ? '#ff9b8a' : '#ffe2d6'; c.stroke(); });
        stream(t, [[x, 40], [x, 300]], 3, WATER, 8, 0.2);
      });
      tag('with a wall', 270, 520); tag('no wall', 730, 520); tag('water moves in', 500, 90, WATER); if (p > 0.8) { tag('the wall holds', 270, 310); tag('about to burst!', 730, 310, '#fff'); } say('The cell swells with water. A stiff wall stops it from bursting.');
    },
    cytoplasm(t) {
      jelly(70, 570, 'rgba(240,167,143,.34)'); for (let i = 0; i < 60; i++) dot(500 + 480 * Math.sin(i * 12.9 + t * 0.03 * (1 + i % 3)), 320 + 235 * Math.cos(i * 7.7 + t * 0.04), 2 + i % 3, 'rgba(255,255,255,.55)');
      for (let i = 0; i < 6; i++) { const u = (t * 0.2 + i / 6) % 1, x = 170 + (i % 3) * 320, y = 220 + Math.floor(i / 3) * 210, g = Math.min(1, u * 2), d = 60 * (1 - g); dot(x - 13 - d, y, 14, '#ff9bd2'); dot(x + 13 + d, y, 14, '#9be28f'); if (u > 0.5) on(c => { c.globalAlpha = 1 - (u - 0.5) * 2; c.beginPath(); c.arc(x, y, 24 + (u - 0.5) * 60, 0, TAU); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); }); }
      tag('Tiny pieces drift, meet and react.', 500, 40, GOLD); say('Cytoplasm is mostly water. Things move through it and react in it.');
    },
    nucleus(t) {
      jelly(70, 575); big('nucleus', 330, 320, 2.5); stream(t, [[420, 300], [560, 290], [720, 240], [820, 250]], 4, '#ff9bd2', 10, 0.12); stream(t, [[400, 380], [560, 400], [720, 420], [820, 410]], 4, '#ff9bd2', 10, 0.12);
      big('ribosome', 860, 250, 2.4); big('ribosome', 860, 410, 2.4); tag('DNA (all of the instructions)', 330, 92, '#ecd9ff'); tag('copies of', 640, 320, '#ffb8df'); tag('instructions', 640, 346, '#ffb8df'); tag('ribosomes', 860, 330, '#c9fbff'); say('The DNA stays safe inside. Copies of its instructions go out to the cell.');
    },
    mitochondria(t) {
      jelly(70, 575); big('mitochondria', 500, 320, 5); stream(t, [[60, 210], [330, 290]], 4, FOOD, 11); stream(t, [[60, 430], [330, 350]], 4, OXY, 11); stream(t, [[670, 260], [930, 130]], 3, CO2, 9); stream(t, [[670, 380], [930, 510]], 3, WATER, 9);
      for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; on(c => { c.globalAlpha = 1 - u; c.shadowColor = ENERGY; c.shadowBlur = 24; text('⚡', 700 + u * 220, 322, 44, '#ffd166'); }); }
      tag('food (glucose)', 120, 170, FOOD); tag('oxygen', 100, 470, OXY); tag('carbon dioxide', 880, 100, '#dbe3ea'); tag('water', 940, 545, WATER); tag('energy', 850, 370, '#ffc08a'); say('Food + oxygen makes carbon dioxide + water, and releases energy.');
    },
    chloroplast(t) {
      jelly(170, 575, 'rgba(181,217,138,.26)'); on(c => { c.globalAlpha = 0.5 + 0.15 * Math.sin(t * 2); const g = c.createLinearGradient(330, 0, 480, 260); g.addColorStop(0, '#fff3a8'); g.addColorStop(1, 'rgba(255,243,168,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(290, 0); c.lineTo(470, 0); c.lineTo(660, 300); c.lineTo(380, 300); c.fill(); });
      big('chloroplast', 500, 340, 4.6); stream(t, [[60, 260], [320, 320]], 4, CO2, 10); stream(t, [[60, 470], [320, 380]], 4, WATER, 10); stream(t, [[690, 320], [940, 240]], 4, FOOD, 12); stream(t, [[690, 380], [940, 470]], 4, OXY, 10);
      tag('sunlight', 540, 50, '#fff3a8'); tag('carbon dioxide', 130, 222, '#dbe3ea'); tag('water', 90, 512, WATER); tag('food (glucose)', 860, 205, FOOD); tag('oxygen', 920, 512, OXY); say('Light energy turns carbon dioxide + water into food + oxygen.');
    },
    vacuole(t) {
      const p = 0.5 + 0.5 * Math.sin(t * 0.7), w = 170 + 90 * p, h = 130 + 90 * p, sag = (1 - p) * 34;
      on(c => { c.beginPath(); c.moveTo(210, 90); c.quadraticCurveTo(500, 90 + sag, 790, 90); c.quadraticCurveTo(790 - sag, 320, 790, 550); c.quadraticCurveTo(500, 550 - sag, 210, 550); c.quadraticCurveTo(210 + sag, 320, 210, 90); c.closePath(); c.fillStyle = 'rgba(181,217,138,.4)'; c.fill(); c.lineWidth = 20; c.strokeStyle = '#8fbf4f'; c.stroke(); c.beginPath(); c.ellipse(500, 320, w, h, 0, 0, TAU); const g = c.createRadialGradient(440, 250, 10, 500, 320, 260); g.addColorStop(0, '#f0fbff'); g.addColorStop(1, '#4d98cb'); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = '#dcf5ff'; c.stroke(); });
      if (Math.cos(t * 0.7) > 0) stream(t, [[60, 320], [420, 320]], 5, WATER); else stream(t, [[600, 320], [940, 320]], 5, WATER);
      text(p > 0.6 ? 'full and firm' : p < 0.4 ? 'low on water: floppy' : 'water', 500, 320, 24, '#123a57', 'center', 800); say('A full vacuole pushes outwards, so the plant stands up. An empty one lets it droop.');
    },
    ribosome(t) {
      jelly(70, 575); const u = (t * 0.12) % 1, n = 2 + Math.floor(u * 22);
      line([[80, 390], [920, 390]], '#ff9bd2', 9); for (let i = 0; i < 34; i++) line([[90 + i * 25, 390], [90 + i * 25, 408]], ['#ff9b8a', '#ffd166', '#9be28f', '#8ab8f2'][i * 7 % 4], 6);
      const x = 160 + u * 560; on(c => { c.shadowColor = '#7fe3e8'; c.shadowBlur = 18; c.beginPath(); c.ellipse(x, 422, 70, 32, 0, 0, TAU); c.fillStyle = '#48b8c0'; c.fill(); c.beginPath(); c.ellipse(x, 346, 86, 54, 0, 0, TAU); c.fillStyle = '#7fe3e8'; c.fill(); });
      chain(Math.max(40, x - n * 17), 262, n); tag('protein chain', Math.max(150, x - n * 9), 220, GOLD); tag('ribosome', x, 346, '#10404a'); tag('copy of the instructions', 500, 480, '#ffb8df'); say('The ribosome reads the instructions and joins small pieces into a protein.');
    },
    er(t) {
      jelly(70, 575); on(c => { c.lineCap = 'round'; for (let k = 0; k < 4; k++) { const y = 150 + k * 100; c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(150 + i * 11, y + 14 * Math.sin(i * 0.35 + k)); c.lineWidth = 44; c.strokeStyle = '#2c5fa8'; c.stroke(); c.lineWidth = 32; c.strokeStyle = '#6fa3e6'; c.stroke(); for (let i = 1; i < 16; i++) { dot(140 + i * 42, y + 14 * Math.sin((i * 42 - 10) / 11 * 0.35 + k) - 28, 7, '#7fe3e8'); } } });
      for (let k = 0; k < 4; k++) stream(t + k, [[160, 150 + k * 100], [480, 150 + k * 100], [800, 150 + k * 100], [930, 150 + k * 100]], 4, GOLD, 10, 0.12);
      tag('new proteins', 880, 100, GOLD); tag('ribosomes sit on the surface', 460, 92, '#c9fbff'); tag('to the Golgi', 900, 520, PALE); say('Proteins are folded into shape in here, then sent on their way.');
    },
    golgi(t) {
      jelly(70, 575); big('golgi', 480, 320, 3.6); stream(t, [[50, 150], [250, 200], [430, 230]], 4, GOLD, 9, 0.13);
      for (let i = 0; i < 4; i++) { const u = (t * 0.12 + i / 4) % 1, x = 600 + u * 340, y = 360 + u * 90; on(c => { c.globalAlpha = Math.min(1, u * 8, (1 - u) * 8); c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fillStyle = 'rgba(255,211,92,.35)'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#ffd35c'; c.stroke(); dot(x - 7, y, 7, GOLD); dot(x + 8, y + 4, 7, GOLD); }); }
      tag('proteins from the ER', 180, 112, GOLD); tag('packed into bubbles', 820, 510, '#ffe08a'); say('The Golgi sorts proteins, packs them into bubbles and sends them out.');
    },
    lysosome(t) {
      jelly(70, 575); const u = (t * 0.14) % 1, a = Math.min(1, u * 2.2), x = 150 + 330 * a, b = Math.max(0, (u - 0.45) / 0.55);
      big('lysosome', 540, 320, 5); if (b === 0) big('mitochondria', x, 320, 1.5, 0.5);
      else for (let i = 0; i < 16; i++) { const an = i / 16 * TAU, r = b * (120 + 140 * (i % 3)); on(c => { c.globalAlpha = 1 - b * 0.7; dot(540 + r * Math.cos(an), 320 + r * 0.7 * Math.sin(an), 7, i % 2 ? '#ffc38a' : FOOD); }); }
      tag(b === 0 ? 'a worn-out part goes in' : 'useful pieces come out', 500, 110, GOLD); say('Enzymes inside break down waste. The cell uses the pieces again.');
    },
    dna(t) {
      jelly(70, 575, 'rgba(143,185,232,.3)'); big('dna', 380, 320, 2.2, 0.04 * Math.sin(t * 0.5)); stream(t, [[560, 280], [700, 230], [800, 230]], 4, '#ff9bd2', 10, 0.14); big('ribosome', 860, 230, 2.4);
      tag('no nucleus: the DNA is loose', 380, 110, '#f0ccff'); tag('copies of', 700, 300, '#ffb8df'); tag('instructions', 700, 326, '#ffb8df'); tag('ribosomes', 860, 310, '#c9fbff'); say('The ribosomes can read the instructions straight away. Nothing is in between.');
    },
    flagellum(t) {
      const x = 1160 - (t * 90 + 330) % 1400; for (let i = 0; i < 26; i++) dot((i * 97 + 20) % 1000, 110 + (i * 61) % 440, 3, 'rgba(160,205,240,.5)');
      on(c => { c.translate(x, 320); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 50; i++) c.lineTo(95 + i * 5, Math.min(1, i / 8) * 28 * Math.sin(i * 0.42 - t * 11)); c.lineWidth = 12; c.strokeStyle = '#5b86bd'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#d2e6ff'; c.stroke(); c.beginPath(); c.roundRect(-110, -62, 210, 124, 60); c.fillStyle = '#8fb9e8'; c.fill(); c.lineWidth = 10; c.strokeStyle = '#a8ccff'; c.stroke(); c.scale(0.55, 0.55); const s = PAINT.dna(); c.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); });
      stream(t, [[60, 320], [170, 320]], 3, FOOD, 9, 0.1); tag('food', 100, 280, FOOD); say('The tail spins like a propeller and pushes the cell towards food.');
    },
    pili(t) {
      const sway = 10 * Math.sin(t * 1.6); box(0, 470, 1000, 110, 0, '#e9e2cf'); tag('surface of a tooth', 500, 530, '#4a4433'); stream(t, [[0, 130], [1000, 130]], 9, WATER, 7, 0.2); stream(t + 1, [[0, 190], [1000, 190]], 8, WATER, 7, 0.24);
      [260, 660].forEach(x => { on(c => { c.lineCap = 'round'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(x - 88 + i * 22 + sway, 380); c.quadraticCurveTo(x - 96 + i * 24 + sway / 2, 430, x - 100 + i * 25, 470); c.lineWidth = 5; c.strokeStyle = '#bcd8ff'; c.stroke(); dot(x - 100 + i * 25, 470, 6, '#bcd8ff'); } c.beginPath(); c.roundRect(x - 120 + sway, 270, 240, 120, 58); c.fillStyle = '#8fb9e8'; c.fill(); c.lineWidth = 10; c.strokeStyle = '#a8ccff'; c.stroke(); }); });
      tag('saliva flows past', 500, 80, WATER); say('Sticky hairs hold the bacteria in place, even when liquid flows past.');
    },
  };
  root.CellScenes = SCENES;
})(window);
