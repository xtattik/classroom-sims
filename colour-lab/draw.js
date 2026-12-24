// Colour Lab: pictures on the Stage canvas (1000 x 640).
// Scenes are painted as they look in white light, then multiplied by the colour of the lamp and the filter.
// That is what really happens to the light, so the shading always agrees with the model.
(function (root) {
  'use strict';
  const M = root.ColourModel, S = root.Stage, { text, line, box, dot } = S;
  const PALE = '#cfe3ef', GOLD = '#ffd166';
  const PURE = ['#000000', '#ff0000', '#00ff00', '#ffff00', '#0000ff', '#ff00ff', '#00ffff', '#ffffff']; // for multiplying
  const SHOW = ['#05070a', '#ff4d4d', '#43e06b', '#ffe14a', '#4f86ff', '#ff62e6', '#4fe9f2', '#ffffff']; // for beams and labels
  const on = f => { const c = S.ctx; c.save(); f(c); c.restore(); };
  const mixRgb = (m, p) => `rgb(${[M.R, M.G, M.B].map(b => (m & b ? 255 : Math.round(255 * (1 - p)))).join(',')})`; // white fading to colour m

  // Paint a scene inside a rectangle, then light it. tints: colour strings to multiply by, one after the other.
  function lit(x, y, w, h, paint, tints) {
    on(c => {
      c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip(); paint(c);
      c.globalCompositeOperation = 'multiply'; tints.forEach(t => { c.fillStyle = t; c.fillRect(x, y, w, h); });
    });
  }
  function wall(x, y, w, h, floor) { // a white wall and a white shelf
    on(c => { const g = c.createRadialGradient(x + w / 2, y + h * 0.35, 40, x + w / 2, y + h * 0.4, w * 0.62); g.addColorStop(0, '#d2d2d2'); g.addColorStop(1, '#8c8c8c'); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = '#adadad'; c.fillRect(x, floor, w, y + h - floor); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x, floor, w, 4); });
  }

  // ---- Things to look at. Each is drawn about 150 tall at scale 1, standing on y = 0. ----
  const shade = (c, light, dark, x, y, r) => { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.15); g.addColorStop(0, light); g.addColorStop(1, dark); return g; };
  const THINGS = {
    apple(c) {
      c.fillStyle = shade(c, '#ff2a2a', '#a80808', 0, -58, 66); c.beginPath(); c.moveTo(0, -104); c.bezierCurveTo(30, -126, 72, -108, 66, -58); c.bezierCurveTo(62, -16, 30, 6, 0, -4); c.bezierCurveTo(-30, 6, -62, -16, -66, -58); c.bezierCurveTo(-72, -108, -30, -126, 0, -104); c.fill();
      c.strokeStyle = '#1d0d05'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -102); c.quadraticCurveTo(2, -122, 12, -134); c.stroke();
    },
    banana(c) {
      c.fillStyle = shade(c, '#ffee22', '#dcae08', 0, -50, 80); c.beginPath(); c.moveTo(-74, -92); c.quadraticCurveTo(-62, -8, 14, -4); c.quadraticCurveTo(62, -4, 82, -46); c.quadraticCurveTo(38, -34, 6, -50); c.quadraticCurveTo(-34, -66, -56, -102); c.closePath(); c.fill();
      c.fillStyle = '#241a02'; c.beginPath(); c.roundRect(-79, -112, 24, 21, 5); c.fill(); c.beginPath(); c.arc(81, -46, 6, 0, 7); c.fill();
      c.strokeStyle = 'rgba(120,90,0,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-64, -88); c.quadraticCurveTo(-42, -28, 22, -22); c.quadraticCurveTo(50, -22, 72, -42); c.stroke();
    },
    leaf(c) {
      c.fillStyle = shade(c, '#22d83c', '#087a1c', 0, -76, 80); c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(74, -112, 62, -34, 0, -16); c.bezierCurveTo(-62, -34, -74, -112, 0, -150); c.fill();
      c.strokeStyle = '#05500f'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -138); c.lineTo(0, 0); [-104, -78, -52].forEach(y => { c.moveTo(0, y + 14); c.lineTo(34, y - 8); c.moveTo(0, y + 14); c.lineTo(-34, y - 8); }); c.stroke();
    },
    ball(c) {
      c.fillStyle = shade(c, '#2b2bff', '#0808a8', 0, -62, 62); c.beginPath(); c.arc(0, -62, 62, 0, 7); c.fill();
      c.strokeStyle = 'rgba(0,0,70,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-60, -76); c.quadraticCurveTo(0, -44, 60, -76); c.moveTo(-14, -122); c.quadraticCurveTo(-46, -62, -14, -2); c.stroke();
    },
    shirt(c, fill) {
      c.fillStyle = fill || '#ffffff'; c.beginPath(); c.moveTo(-26, -148); c.quadraticCurveTo(0, -126, 26, -148); c.lineTo(76, -122); c.lineTo(60, -82); c.lineTo(42, -92); c.lineTo(42, -4); c.lineTo(-42, -4); c.lineTo(-42, -92); c.lineTo(-60, -82); c.lineTo(-76, -122); c.closePath(); c.fill();
      c.strokeStyle = fill ? 'rgba(0,0,0,.55)' : '#8b8b8b'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
    },
    boot(c) {
      c.fillStyle = '#121212'; c.beginPath(); c.moveTo(-42, -132); c.lineTo(16, -132); c.lineTo(18, -62); c.quadraticCurveTo(70, -56, 72, -16); c.lineTo(-44, -16); c.closePath(); c.fill(); c.fillStyle = '#000'; c.fillRect(-48, -16, 122, 14);
      c.strokeStyle = '#2c2c2c'; c.lineWidth = 4; c.beginPath(); [-112, -94, -76].forEach(y => { c.moveTo(-6, y); c.lineTo(16, y); }); c.stroke();
    },
    car(c, fill) {
      c.fillStyle = fill || '#1414e6'; c.beginPath(); c.moveTo(-150, -28); c.quadraticCurveTo(-154, -66, -98, -72); c.quadraticCurveTo(-66, -116, -20, -116); c.lineTo(28, -116); c.quadraticCurveTo(70, -112, 92, -72); c.quadraticCurveTo(154, -66, 150, -28); c.closePath(); c.fill();
      c.fillStyle = '#2a2a2a'; c.beginPath(); c.moveTo(-76, -74); c.quadraticCurveTo(-54, -104, -20, -104); c.lineTo(-4, -104); c.lineTo(-4, -74); c.closePath(); c.moveTo(8, -74); c.lineTo(8, -104); c.lineTo(28, -104); c.quadraticCurveTo(56, -102, 74, -74); c.closePath(); c.fill();
      [-86, 88].forEach(x => { c.fillStyle = '#0c0c0c'; c.beginPath(); c.arc(x, -26, 27, 0, 7); c.fill(); c.fillStyle = '#9a9a9a'; c.beginPath(); c.arc(x, -26, 12, 0, 7); c.fill(); });
    },
    fish(c, fill) {
      c.fillStyle = fill; c.beginPath(); c.moveTo(-70, -60); c.quadraticCurveTo(-10, -122, 66, -60); c.quadraticCurveTo(-10, 2, -70, -60); c.fill(); c.beginPath(); c.moveTo(-58, -60); c.lineTo(-104, -92); c.lineTo(-94, -60); c.lineTo(-104, -28); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(36, -68, 8, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(38, -68, 4, 0, 7); c.fill();
    },
    dress(c) { c.fillStyle = shade(c, '#ff2424', '#a00606', 0, -90, 110); c.beginPath(); c.moveTo(-28, -170); c.lineTo(28, -170); c.lineTo(22, -112); c.quadraticCurveTo(70, -50, 86, 0); c.lineTo(-86, 0); c.quadraticCurveTo(-70, -50, -22, -112); c.closePath(); c.fill(); },
  };
  function put(id, x, y, k, fill) { on(c => { c.translate(x, y); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.2)'; if (id !== 'fish') { c.beginPath(); c.ellipse(0, 0, id === 'car' ? 150 : 74, 9, 0, 0, 7); c.fill(); } THINGS[id](c, fill); }); }

  // ---- Follow the light: red, green and blue lanes from a lamp, through each thing in the way ----
  // o: { y, gap, x0, x1, light, stops: [{ x, mask, kind: 'filter' or 'object', name }], shown: how many stops are revealed, end: 'eye' or 'screen', hideEnd }
  function trace(o) {
    const gap = o.gap || 34, x0 = o.x0 || 120, x1 = o.x1 || 880, stops = o.stops || [], shown = o.shown === undefined ? stops.length : o.shown, w = Math.min(15, gap * 0.36), h = gap * 3 + 14;
    let m = o.light, from = x0 + 30, open = true;
    const lane = (i, a, b) => {
      const y = o.y + (i - 1) * gap, col = SHOW[M.PRIMARIES[i]];
      on(c => { c.lineCap = 'butt'; c.globalAlpha = 0.32; line([[a, y], [b, y]], col, w); c.globalAlpha = 1; line([[a, y], [b, y]], col, 3); });
      for (let x = a + ((S.clock * 90) % 46); x < b - 4; x += 46) dot(x, y, 5, col);
    };
    const run = (a, b) => M.PRIMARIES.forEach((p, i) => { if (m & p) lane(i, a, b); });
    if (S.on('labels')) M.PRIMARIES.forEach((p, i) => text(M.name(p), x0 - 34, o.y + (i - 1) * gap, 16, m & p ? SHOW[p] : '#5b6f80', 'right', 700));
    stops.forEach((s, k) => {
      if (!open) return;
      run(from, s.x - 13); const known = k < shown;
      if (known) { M.PRIMARIES.forEach((p, i) => { if (m & p & ~s.mask) { const y = o.y + (i - 1) * gap, r = 13; line([[s.x - 26 - r / 2, y - r / 2], [s.x - 26 + r / 2, y + r / 2]], '#fff', 3); line([[s.x - 26 - r / 2, y + r / 2], [s.x - 26 + r / 2, y - r / 2]], '#fff', 3); } }); m &= s.mask; }
      slab(s, o.y, h); from = s.x + 13; if (!known) { open = false; text('?', (s.x + (stops[k + 1] ? stops[k + 1].x : x1)) / 2, o.y, 40, GOLD, 'center', 800); }
    });
    if (open) run(from, x1 - 34);
    lamp(x0, o.y, o.light, h);
    const seen = open && !o.hideEnd;
    if (o.end === 'screen') { box(x1 - 34, o.y - h / 2 - 34, 16, h + 68, 4, '#8a97a3'); on(c => { c.beginPath(); c.ellipse(x1 + 34, o.y, 46, 62, 0, 0, 7); c.fillStyle = '#10161d'; c.fill(); if (m && seen) { c.shadowColor = SHOW[m]; c.shadowBlur = 26; c.fillStyle = SHOW[m]; c.fill(); } c.strokeStyle = '#8a97a3'; c.lineWidth = 2; c.stroke(); }); }
    else eye(x1 + 4, o.y, seen ? m : null);
    if (seen && S.on('labels')) text(o.end === 'screen' ? `${M.name(m)} spot` : `looks ${M.name(m)}`.replace('spot', ''), o.end === 'screen' ? x1 + 20 : x1 + 14, o.y + h / 2 + (o.end === 'screen' ? 56 : 20), 18, m ? SHOW[m] : '#fff', 'center', 800);
    return m;
  }
  function slab(s, y, h) {
    on(c => {
      c.beginPath(); c.roundRect(s.x - 13, y - h / 2, 26, h, s.kind === 'filter' ? 5 : 13);
      if (s.kind === 'filter') { c.globalAlpha = 0.72; c.fillStyle = SHOW[s.mask]; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#e8f2f8'; c.lineWidth = 2; c.stroke(); }
      else { c.fillStyle = s.mask ? SHOW[s.mask] : '#1b1f24'; c.fill(); c.strokeStyle = '#93a6b5'; c.lineWidth = 2; c.stroke(); }
    });
    if (S.on('labels')) text(s.name || `${M.name(s.mask)} filter`, s.x, y + h / 2 + 18, 16, PALE, 'center', 700);
  }
  function lamp(x, y, m) {
    on(c => { c.fillStyle = '#4b5c6b'; c.beginPath(); c.roundRect(x - 26, y - 24, 30, 48, 8); c.fill(); c.beginPath(); c.moveTo(x + 4, y - 22); c.lineTo(x + 30, y - 44); c.lineTo(x + 30, y + 44); c.lineTo(x + 4, y + 22); c.closePath(); c.fill(); if (m) { c.shadowColor = SHOW[m]; c.shadowBlur = 22; } c.fillStyle = SHOW[m]; c.beginPath(); c.ellipse(x + 30, y, 7, 42, 0, 0, 7); c.fill(); });
  }
  function eye(x, y, m) {
    on(c => { c.beginPath(); c.moveTo(x - 30, y); c.quadraticCurveTo(x + 6, y - 40, x + 48, y); c.quadraticCurveTo(x + 6, y + 40, x - 30, y); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#7a5230'; c.beginPath(); c.arc(x - 2, y, 17, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(x - 5, y, 8, 0, 7); c.fill(); });
    if (m !== null && m !== undefined) { box(x - 4, y - 74, 36, 30, 7, m ? SHOW[m] : '#000'); on(c => { c.strokeStyle = '#dfeef5'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 4, y - 74, 36, 30, 7); c.stroke(); }); }
  }

  // ---- Three torches on a dark wall ----
  const SPOT = [[500, 205], [410, 350], [590, 350]], TORCH = [[110, 130], [110, 540], [890, 540]], RAD = 150;
  function torches(lv, labels) {
    box(190, 40, 620, 480, 18, '#0a0d11');
    on(c => {
      c.globalCompositeOperation = 'lighter';
      lv.forEach((v, i) => { if (!v) return; const col = [0, 0, 0]; col[i] = v === 2 ? 255 : 128; c.fillStyle = `rgb(${col})`; c.beginPath(); c.arc(SPOT[i][0], SPOT[i][1], RAD, 0, 7); c.fill(); });
    });
    TORCH.forEach(([x, y], i) => { const [sx, sy] = SPOT[i], a = Math.atan2(sy - y, sx - x), v = lv[i];
      on(c => { c.translate(x, y); c.rotate(a); c.fillStyle = '#5b6d7c'; c.beginPath(); c.roundRect(-44, -13, 60, 26, 7); c.fill(); c.beginPath(); c.moveTo(14, -13); c.lineTo(34, -23); c.lineTo(34, 23); c.lineTo(14, 13); c.closePath(); c.fill(); c.fillStyle = v ? SHOW[M.PRIMARIES[i]] : '#26323d'; c.globalAlpha = v === 1 ? 0.6 : 1; if (v) { c.shadowColor = c.fillStyle; c.shadowBlur = 20; } c.beginPath(); c.ellipse(34, 0, 6, 21, 0, 0, 7); c.fill(); }); });
    if (!labels) return;
    const say = (l, x, y) => { const n = M.mixName(l); if (l.some(Boolean)) text(n, x, y, 19, l[1] === 2 || (l[0] && l[1]) ? '#0b1420' : '#fff', 'center', 800); };
    const just = (...k) => lv.map((v, i) => (k.includes(i) ? v : 0));
    say(just(0), 500, 108); say(just(1), 330, 404); say(just(2), 670, 404); // each torch alone
    if (lv[0] && lv[1]) say(just(0, 1), 408, 254); if (lv[0] && lv[2]) say(just(0, 2), 592, 254); if (lv[1] && lv[2]) say(just(1, 2), 500, 424);
    if (lv.every(Boolean)) say(lv, 500, 306);
  }

  // ---- Secret message paper ----
  const INK = { 1: '#ff4a4a', 2: '#38ff4e', 3: '#ffff2e', 4: '#4a4aff', 5: '#ff48ff', 6: '#5effff' };
  const GLASS = ['', '#dc0000', '#00c800', '', '#0000ea']; // filters for reading with, a little darker than pure so the page doesn't glare
  const inkFor = m => INK[m]; // each ink has full strength in the colours it reflects, so it vanishes through a matching filter
  function paper(o) { // { x, y, w, h, words: [{ t, ink, dx, dy }], scribble: ink or null, seed, filter }
    const { x, y, w, h } = o;
    lit(x, y, w, h, c => {
      c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'multiply'; // inks on top of each other each absorb their share
      o.words.forEach(d => { c.font = `900 ${d.size || 120}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = d.colour || inkFor(d.ink); c.fillText(d.t, x + w / 2 + (d.dx || 0), y + h / 2 + (d.dy || 0), w - 60); });
      if (o.scribble) {
        c.strokeStyle = inkFor(o.scribble); c.lineWidth = o.dense ? 10 : 13; c.lineJoin = 'round'; let a = o.seed || 7; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
        c.beginPath(); for (let i = 0; i < (o.dense ? 420 : 150); i++) { const px = x + 20 + r() * (w - 40), py = y + h / 2 + (r() + r() - 1) * h * 0.42, an = r() * 6.3, L = 40 + r() * 46; c.moveTo(px, py); c.quadraticCurveTo(px + L * Math.cos(an + 0.9), py + L * Math.sin(an + 0.9), px + L * 1.4 * Math.cos(an), py + L * 1.4 * Math.sin(an)); } c.stroke();
      }
    }, o.filter ? [GLASS[o.filter]] : []);
  }
  root.ColourDraw = { PALE, GOLD, PURE, SHOW, mixRgb, lit, wall, put, trace, torches, paper, lamp, eye, inkFor, on };
})(window);
