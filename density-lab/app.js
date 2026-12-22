// Density Lab: measure and calculate density (blocks, odd shapes), then shape boats and load them.
(function () {
  'use strict';
  const M = window.DensityModel;
  const $ = id => document.getElementById(id);
  const cv = $('stage'), ctx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = 1000 * dpr; cv.height = 640 * dpr;
  const params = new URLSearchParams(location.search);
  const labels = () => window.Layers && Layers.isOn('labels');

  let mode = ['blocks', 'odd', 'boats'].includes(params.get('mode')) ? params.get('mode') : 'blocks';
  let started = false, time = 0;

  const blocks = { i: 0, onScale: false, ans: {}, mark: null, done: 0 };
  const odd = { i: Math.floor(Math.random() * M.ODD.length), ext: params.get('liquids') === '1', liquid: params.get('liquids') === '1' ? 'ethanol' : 'water',
    onScale: false, method: null, start: 47, dip: 0, dipping: false, ans: {}, mark: null, note: '', done: 0 };
  const boats = { hull: 'aluminium', water: 'fresh', l: 8, w: 6, h: 2, lump: false, loads: [], sunk: false, sink: 0, records: [], view: 'tank',
    predict: '', volume: '', msg: '', line: false, quiz: {} };

  // ---- drawing helpers ------------------------------------------------------------------
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  function text(t, x, y, size, colour, align, weight) {
    ctx.font = `${weight || 600} ${size || 18}px system-ui, sans-serif`; ctx.fillStyle = colour || '#eef6fb';
    ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y);
  }
  // Clock-style seven segment digits for the balance.
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
  function digits(str, right, y, h) {
    const w = h * 0.52, t = h * 0.13; let x = right;
    ctx.fillStyle = '#7df2a2';
    for (const c of str.split('').reverse()) {
      if (c === '.') { x -= t * 2; ctx.fillRect(x + t * .4, y + h - t, t, t); continue; }
      x -= w + t * 1.3;
      const s = SEG[c] || '';
      const bar = (k, bx, by, bw, bh) => { if (s.includes(k)) ctx.fillRect(bx, by, bw, bh); };
      bar('a', x + t * .6, y, w - t * 1.2, t); bar('g', x + t * .6, y + h / 2 - t / 2, w - t * 1.2, t); bar('d', x + t * .6, y + h - t, w - t * 1.2, t);
      bar('f', x, y + t * .6, t, h / 2 - t); bar('b', x + w - t, y + t * .6, t, h / 2 - t);
      bar('e', x, y + h / 2 + t * .4, t, h / 2 - t); bar('c', x + w - t, y + h / 2 + t * .4, t, h / 2 - t);
    }
  }
  // A balance whose pan top is at (cx, y).
  function balance(cx, y, grams) {
    ctx.fillStyle = '#9fb0bd'; rr(cx - 105, y, 210, 12, 5); ctx.fill();
    ctx.fillStyle = '#6c7d8a'; ctx.fillRect(cx - 24, y + 12, 48, 14);
    ctx.fillStyle = '#d5dee5'; rr(cx - 130, y + 26, 260, 74, 14); ctx.fill();
    ctx.fillStyle = '#0c1f18'; rr(cx - 100, y + 38, 200, 50, 8); ctx.fill();
    digits(grams.toFixed(1), cx + 70, y + 47, 32);
    text('g', cx + 84, y + 70, 22, '#7df2a2');
  }
  function bench() {
    const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#0b1726'); g.addColorStop(1, '#142739');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 640);
    ctx.fillStyle = '#2b4054'; ctx.fillRect(0, 588, 1000, 52);
  }

  // ---- 1. blocks ------------------------------------------------------------------------
  const CM = 46;
  function ruler(x, y, cm, vertical) {
    ctx.save(); ctx.translate(x, y); if (vertical) ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#f0dc9a'; ctx.fillRect(-10, 0, cm * CM + 20, 34);
    ctx.fillStyle = '#3b3320';
    for (let i = 0; i <= cm * 10; i++) ctx.fillRect(i * CM / 10 - .6, 0, 1.2, i % 10 === 0 ? 15 : i % 5 === 0 ? 11 : 7);
    for (let i = 0; i <= cm; i++) text(String(i), i * CM, 24, 13, '#3b3320');
    ctx.restore();
  }
  function face(x, y, w, h, colour, title) {
    ctx.fillStyle = colour; ctx.fillRect(x, y, w, h);
    const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
    if (title && labels()) text(title, x + w / 2, y - 16, 16, '#cfe3ef');
  }
  function drawBlocks() {
    const b = M.BLOCKS[blocks.i];
    text('Block ' + String.fromCharCode(65 + blocks.i), 30, 34, 26, '#fff', 'left', 700);
    // front view (length and height), then top view (length and width)
    const x = 100;
    face(x, 250 - b.h * CM, b.l * CM, b.h * CM, b.colour, 'Front view');
    ruler(x, 252, 9, false);
    ruler(x - 40, 250, 4, true);
    face(x, 368, b.l * CM, b.w * CM, b.colour, 'Top view');
    ruler(x - 40, 368 + b.w * CM, Math.ceil(b.w), true);
    ruler(x, 370 + b.w * CM, 9, false);
    balance(790, 430, blocks.onScale ? M.blockMass(b) : 0);
    if (blocks.onScale) { const s = 30; face(790 - b.l * s / 2, 430 - b.h * s, b.l * s, b.h * s, b.colour); }
    else if (labels()) text('Balance (zeroed)', 790, 556, 16, '#cfe3ef');
  }

  // ---- 2. odd shapes ---------------------------------------------------------------------
  function shape(o, x, y, size) {       // centred on x, sitting with its bottom at y
    ctx.save(); ctx.translate(x, y - size / 2); const s = size / 2; ctx.fillStyle = o.colour; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2;
    const poly = pts => { ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0] * s, p[1] * s)); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    if (o.shape === 'rock') poly([[-1, .25], [-.7, -.6], [.05, -1], [.75, -.55], [1, .35], [.5, 1], [-.55, 1]]);
    else if (o.shape === 'key') { ctx.beginPath(); ctx.arc(0, -s * .55, s * .45, 0, 7); ctx.arc(0, -s * .55, s * .2, 0, 7, true); ctx.fill('evenodd'); ctx.stroke(); poly([[-.13, -.15], [.13, -.15], [.13, .5], [.45, .5], [.45, .68], [.13, .68], [.13, .76], [.38, .76], [.38, 1], [-.13, 1]]); }
    else if (o.shape === 'bolt') { poly([[-.6, -1], [.6, -1], [.6, -.55], [-.6, -.55]]); poly([[-.3, -.55], [.3, -.55], [.3, 1], [-.3, 1]]); ctx.beginPath(); for (let i = -.3; i < .9; i += .22) { ctx.moveTo(-s * .3, i * s); ctx.lineTo(s * .3, (i + .1) * s); } ctx.stroke(); }
    else if (o.shape === 'sinker') poly([[-.12, -1], [.12, -1], [.55, .35], [.35, 1], [-.35, 1], [-.55, .35]]);
    else if (o.shape === 'twist') poly([[-.9, -.7], [-.3, -1], [.1, -.35], [.85, -.6], [.95, .1], [.3, .3], [.7, 1], [-.2, .85], [-.45, .2], [-1, .35]]);
    else { ctx.beginPath(); ctx.arc(0, -s * .62, s * .36, 0, 7); ctx.fill(); ctx.stroke(); poly([[-.25, -.35], [.25, -.35], [.42, .65], [.7, .75], [.7, 1], [-.7, 1], [-.7, .75], [-.42, .65]]); }
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(-s * .25, -s * .25, s * .2, s * .1, -.6, 0, 7); ctx.fill();
    ctx.restore();
  }
  const sizeOf = o => 30 + Math.cbrt(o.v) * 13;
  function cylinder(x, top, bottom, level, colour, capacity, name) {
    const yOf = v => bottom - v / capacity * (bottom - top);
    ctx.fillStyle = colour; ctx.fillRect(x - 46, yOf(level), 92, bottom - yOf(level));
    ctx.strokeStyle = 'rgba(210,235,255,.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 46, top - 20); ctx.lineTo(x - 46, bottom); ctx.lineTo(x + 46, bottom); ctx.lineTo(x + 46, top - 20); ctx.stroke();
    if (name && labels()) text(name, x, bottom + 22, 15, '#cfe3ef');
  }
  // A magnified view of the scale either side of the liquid surface.
  function zoom(x, y, level, colour, title) {
    const W = 170, H = 240, px = 22;
    ctx.save(); rr(x, y, W, H, 14); ctx.fillStyle = '#10202f'; ctx.fill(); ctx.strokeStyle = '#7fb6d6'; ctx.lineWidth = 2; ctx.stroke(); ctx.clip();
    const mid = y + H / 2 + 8, yOf = v => mid - (v - level) * px;
    ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(x, yOf(level) - 9); ctx.quadraticCurveTo(x + W / 2, yOf(level) + 9, x + W, yOf(level) - 9); ctx.lineTo(x + W, y + H); ctx.lineTo(x, y + H); ctx.fill();
    for (let v = Math.max(0, Math.floor(level) - 6); v <= level + 6; v++) {
      const big = v % 5 === 0;
      ctx.fillStyle = '#eef6fb'; ctx.fillRect(x + 14, yOf(v) - 1, big ? 56 : 30, 2);
      if (big) text(String(v), x + 102, yOf(v), 19);
    }
    ctx.restore();
    if (title) text(title + ' (mL)', x + W / 2, y - 14, 15, '#cfe3ef');
  }
  function drawOdd(dt) {
    const o = M.ODD[odd.i], L = M.LIQUIDS[odd.liquid], size = sizeOf(o);
    if (odd.dipping && odd.dip < 1) odd.dip = Math.min(1, odd.dip + dt / 2.2);
    const d = odd.dip;
    text(o.name, 30, 34, 26, '#fff', 'left', 700);
    balance(830, 420, odd.onScale && !odd.dipping ? M.oddMass(o) : 0);
    if (odd.onScale && !odd.dipping) shape(o, 830, 420, size);
    if (odd.method === 'cylinder') {
      const top = 150, bottom = 550, x = 210;
      const level = odd.start + o.v * Math.max(0, (d - .45) / .55);
      cylinder(x, top, bottom, level, L.colour, 100, 'Measuring cylinder');
      for (let v = 0; v <= 100; v += 10) { const y = bottom - v / 100 * (bottom - top); ctx.fillStyle = 'rgba(230,245,255,.8)'; ctx.fillRect(x - 46, y, 16, 2); text(String(v), x - 62, y, 13); }
      const small = Math.min(size, 70);
      if (odd.dipping) { const y = 120 + (bottom - 120) * Math.min(1, d / .9); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, y - small); ctx.stroke(); shape(o, x, y, small); }
      if (!odd.dipping || d === 0) zoom(330, 200, odd.start, L.colour, 'Before');
      else { zoom(330, 200, odd.start, L.colour, 'Before'); if (d === 1) zoom(515, 200, odd.start + o.v, L.colour, 'After'); }
    } else if (odd.method === 'can') {
      const x = 180, top = 190, bottom = 450, spout = 250;
      const inside = d > 0 ? spout : spout;
      ctx.fillStyle = L.colour; ctx.fillRect(x - 90, inside, 180, bottom - inside);
      ctx.strokeStyle = '#aebdc9'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 90, top); ctx.lineTo(x - 90, bottom); ctx.lineTo(x + 90, bottom); ctx.lineTo(x + 90, top); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 90, spout); ctx.lineTo(x + 150, spout + 28); ctx.stroke();
      ctx.fillStyle = '#2b4054'; ctx.fillRect(x - 100, bottom + 4, 200, 588 - bottom - 4);
      if (labels()) text('Displacement can', x, bottom + 28, 15, '#cfe3ef');
      const frac = Math.max(0, (d - .4) / .6), out = o.v * frac;
      if (frac > 0 && frac < 1) { ctx.strokeStyle = L.colour; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 150, spout + 28); ctx.quadraticCurveTo(x + 170, spout + 40, x + 172, 400); ctx.stroke(); }
      if (odd.dipping) { const y = 200 + 240 * Math.min(1, d / .9); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 80); ctx.lineTo(x, y - size); ctx.stroke(); shape(o, x, y, size); }
      if (!odd.ext) {
        cylinder(360, 360, 570, out, L.colour, 200, 'Collecting cylinder');
        if (d === 1) zoom(455, 150, o.v, L.colour, 'Collected');
      } else {
        const bx = 440;
        balance(bx, 420, M.round1(out * L.rho));
        ctx.strokeStyle = 'rgba(210,235,255,.7)'; ctx.lineWidth = 3;
        const lv = 420 - out / 200 * 130;
        ctx.fillStyle = L.colour; ctx.fillRect(bx - 55, lv, 110, 420 - lv);
        ctx.beginPath(); ctx.moveTo(bx - 55, 280); ctx.lineTo(bx - 55, 420); ctx.lineTo(bx + 55, 420); ctx.lineTo(bx + 55, 280); ctx.stroke();
        ctx.strokeStyle = L.colour; ctx.lineWidth = 6; if (frac > 0 && frac < 1) { ctx.beginPath(); ctx.moveTo(x + 172, 400); ctx.quadraticCurveTo(bx - 120, 250, bx - 10, lv); ctx.stroke(); }
        if (labels()) text('Beaker on a zeroed balance', bx, 556, 15, '#cfe3ef');
      }
      if (labels()) text(L.name, x, top - 18, 16, '#cfe3ef');
    } else {
      if (!odd.onScale) shape(o, 300, 588, size);
      text('Choose how to measure its volume', 300, 130, 20, '#cfe3ef');
    }
    if (labels() && !odd.ext) text('Balance', 830, 546, 15, '#cfe3ef');
  }

  // ---- 3. boats --------------------------------------------------------------------------
  const PX = 26, WATERLINE = 320;
  function theBoat() { return boats.lump ? M.boat(boats.hull, Math.cbrt(M.HULLS[boats.hull].v), Math.cbrt(M.HULLS[boats.hull].v), Math.cbrt(M.HULLS[boats.hull].v)) : M.boat(boats.hull, boats.l, boats.w, boats.h); }
  const cargo = () => boats.loads.reduce((a, b) => a + b, 0);
  function drawTank(dt) {
    const b = theBoat(), hull = M.HULLS[boats.hull], W = M.WATERS[boats.water], total = M.hullMass(boats.hull) + cargo();
    const H = b.h * PX, L = b.l * PX, FLOOR = 570;
    const draught = Math.min(1, total / (W.rho * b.outer));
    boats.sink = boats.sunk ? Math.min(1, boats.sink + dt / 2.5) : 0;
    const floating = WATERLINE + draught * H;                 // bottom of the boat when floating
    const bottom = boats.sunk ? floating + (FLOOR - floating) * boats.sink : floating;
    const x = 500 - L / 2;
    ctx.fillStyle = boats.water === 'sea' ? 'rgba(70,190,190,.34)' : 'rgba(90,170,255,.34)'; ctx.fillRect(60, WATERLINE, 880, FLOOR - WATERLINE);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(60, WATERLINE, 880, 2);
    if (b.solid) { ctx.fillStyle = hull.colour; rr(x, bottom - H, L, H, H * .35); ctx.fill(); }
    else {
      const t = Math.max(3, b.t * PX), y = bottom - H;
      ctx.fillStyle = boats.sunk && boats.sink > .05 ? 'rgba(90,170,255,.3)' : '#13283a'; ctx.fillRect(x + t, y, L - 2 * t, H - t);
      // cargo stacked inside
      let cx = x + t + 3, cy = bottom - t, row = 0;
      boats.loads.forEach(m => {
        const s = m === 1 ? 7 : m === 10 ? 13 : m === 50 ? 22 : m === 100 ? 28 : 44;
        if (cx + s > x + L - t - 2) { cx = x + t + 3; cy -= row + 1; row = 0; }
        ctx.fillStyle = '#d6b35a'; ctx.fillRect(cx, cy - s, s, s); ctx.strokeStyle = '#5d4a16'; ctx.lineWidth = 1; ctx.strokeRect(cx, cy - s, s, s);
        if (s >= 22) text(String(m), cx + s / 2, cy - s / 2, 11, '#2d2408');
        cx += s + 2; row = Math.max(row, s);
      });
      ctx.fillStyle = hull.colour; ctx.fillRect(x, y, t, H); ctx.fillRect(x + L - t, y, t, H); ctx.fillRect(x, bottom - t, L, t);
    }
    ctx.strokeStyle = 'rgba(200,230,255,.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(60, 130); ctx.lineTo(60, FLOOR); ctx.lineTo(940, FLOOR); ctx.lineTo(940, 130); ctx.stroke();
    text(W.name, 80, WATERLINE + 22, 16, '#cfe3ef', 'left');
    text(`${hull.name} ${b.solid ? 'lump' : 'boat'}: ${M.hullMass(boats.hull)} g`, 30, 34, 24, '#fff', 'left', 700);
    text('Cargo on board: ' + cargo() + ' g', 30, 68, 20, '#f3d58a', 'left');
    if (boats.sunk && boats.sink > .6) text('It sank!', 500, 110, 38, '#ffb4a8', 'center', 800);
    if (labels() && !b.solid) {
      const y = bottom - H;
      ctx.strokeStyle = '#eef6fb'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + L, y - 14); ctx.moveTo(x + L + 14, y); ctx.lineTo(x + L + 14, bottom); ctx.stroke();
      text(boats.l + ' cm long  ×  ' + boats.w + ' cm wide', 500, y - 30, 16);
      text(boats.h + ' cm high', x + L + 22, y + H / 2, 16, '#eef6fb', 'left');
    }
  }
  function axes() {
    const rec = boats.records;
    const xmax = Math.max(500, Math.ceil(Math.max(0, ...rec.map(r => r.vol)) * 1.1 / 250) * 250);
    const ymax = Math.max(500, Math.ceil(Math.max(0, ...rec.map(r => r.cargo)) * 1.1 / 250) * 250);
    return { x0: 120, y0: 550, w: 820, h: 470, xmax, ymax };
  }
  function drawGraph() {
    const a = axes(), X = v => a.x0 + v / a.xmax * a.w, Y = v => a.y0 - v / a.ymax * a.h;
    ctx.fillStyle = '#f7fafc'; rr(20, 20, 960, 600, 14); ctx.fill();
    for (let i = 0; i <= 10; i++) {
      ctx.fillStyle = '#d5e3ea'; ctx.fillRect(X(a.xmax * i / 10), a.y0 - a.h, 1, a.h); ctx.fillRect(a.x0, Y(a.ymax * i / 10), a.w, 1);
      text(String(Math.round(a.xmax * i / 10)), X(a.xmax * i / 10), a.y0 + 18, 14, '#345');
      text(String(Math.round(a.ymax * i / 10)), a.x0 - 10, Y(a.ymax * i / 10), 14, '#345', 'right');
    }
    ctx.fillStyle = '#123'; ctx.fillRect(a.x0, a.y0 - a.h, 2, a.h); ctx.fillRect(a.x0, a.y0, a.w, 2);
    text('Maximum volume of water displaced (cm³)', a.x0 + a.w / 2, a.y0 + 48, 18, '#123');
    ctx.save(); ctx.translate(48, a.y0 - a.h / 2); ctx.rotate(-Math.PI / 2); text('Maximum cargo carried (g)', 0, 0, 18, '#123'); ctx.restore();
    text('Cargo against boat volume', 500, 46, 20, '#123', 'center', 700);
    const colour = { aluminium: '#2563a8', steel: '#c2410c', clay: '#2e7d46' };
    if (boats.line) Object.keys(M.HULLS).forEach(k => Object.keys(M.WATERS).forEach(w => {
      const rs = boats.records.filter(r => r.hull === k && r.water === w && r.plotted); if (rs.length < 2) return;
      const n = rs.length, sx = rs.reduce((s, r) => s + r.vol, 0), sy = rs.reduce((s, r) => s + r.cargo, 0);
      const sxx = rs.reduce((s, r) => s + r.vol * r.vol, 0), sxy = rs.reduce((s, r) => s + r.vol * r.cargo, 0);
      if (n * sxx - sx * sx === 0) return;
      const m = (n * sxy - sx * sy) / (n * sxx - sx * sx), c = (sy - m * sx) / n;
      const from = Math.max(0, -c / m), to = Math.min(a.xmax, (a.ymax - c) / m);
      ctx.strokeStyle = colour[k]; ctx.lineWidth = 2; ctx.setLineDash(w === 'sea' ? [8, 5] : []); ctx.beginPath(); ctx.moveTo(X(from), Y(m * from + c)); ctx.lineTo(X(to), Y(m * to + c)); ctx.stroke(); ctx.setLineDash([]);
    }));
    boats.records.filter(r => r.plotted).forEach(r => {
      ctx.strokeStyle = colour[r.hull]; ctx.lineWidth = 3; ctx.beginPath(); const x = X(r.vol), y = Y(r.cargo);
      ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x - 6, y + 6); ctx.stroke();
    });
    Object.keys(M.HULLS).forEach((k, i) => { ctx.fillStyle = colour[k]; ctx.fillRect(140, 90 + i * 22, 14, 14); text(M.HULLS[k].name, 162, 98 + i * 22, 14, '#123', 'left'); });
    const next = boats.records.findIndex(r => !r.plotted);
    if (next >= 0) text(`Click the graph to plot result ${next + 1}: ${boats.records[next].vol} cm³, ${boats.records[next].cargo} g`, 560, 96, 17, '#8a4b00');
  }

  // ---- side panels --------------------------------------------------------------------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const field = (st, key, label, unit) => `<label class="field">${label} <input inputmode="decimal" data-key="${key}" value="${esc(st.ans[key] || '')}" class="${st.mark && key in st.mark ? (st.mark[key] ? 'ok' : 'no') : ''}"> ${unit}</label>`;
  const pickMaterial = st => `<label class="field">What is it made of? <select data-key="mat" class="${st.mark && 'mat' in st.mark ? (st.mark.mat ? 'ok' : 'no') : ''}"><option value="">choose…</option>${M.MATERIALS.map(m => `<option ${st.ans.mat === m[0] ? 'selected' : ''}>${m[0]}</option>`).join('')}</select></label>`;
  const num = v => parseFloat(String(v || '').replace(',', '.'));
  const verdict = (mark, hint) => !mark ? '' : Object.values(mark).every(Boolean)
    ? '<div class="fb good"><b>All correct.</b> Density = mass ÷ volume, and it matches the data sheet.</div>'
    : `<div class="fb bad">Fix the boxes outlined in red. ${hint}</div>`;

  function renderBlocks() {
    const solved = blocks.mark && Object.values(blocks.mark).every(Boolean);
    $('side').innerHTML = `<h2>Blocks: measure and calculate</h2>
      <div class="chips">${M.BLOCKS.map((_, i) => `<button type="button" class="chip" data-block="${i}" aria-pressed="${i === blocks.i}">Block ${String.fromCharCode(65 + i)}</button>`).join('')}</div>
      <h3>1. Mass</h3><div class="row"><button type="button" class="btn ${blocks.onScale ? 'ghost' : ''}" id="weigh">${blocks.onScale ? 'On the balance' : 'Put it on the balance'}</button></div>
      ${field(blocks, 'mass', 'Mass', 'g')}
      <h3>2. Volume</h3><p class="small muted">Read each side from the rulers, to the nearest 0.1 cm.</p>
      ${field(blocks, 'l', 'Length', 'cm')}${field(blocks, 'w', 'Width', 'cm')}${field(blocks, 'h', 'Height', 'cm')}
      ${field(blocks, 'v', 'Volume = length × width × height =', 'cm³')}
      <h3>3. Density</h3>${field(blocks, 'd', 'Density = mass ÷ volume =', 'g/cm³')}${pickMaterial(blocks)}
      <div class="row"><button type="button" class="btn" id="checkBlock">Check my working</button>${solved ? '<button type="button" class="btn ghost" id="nextBlock">Next block</button>' : ''}</div>
      ${verdict(blocks.mark, 'Check them from the top: a wrong measurement upsets everything after it.')}`;
  }
  function checkBlock() {
    const b = M.BLOCKS[blocks.i], a = blocks.ans, v = M.blockVolume(b);
    const l = num(a.l), w = num(a.w), h = num(a.h);
    // length and width can be swapped
    const lw = (M.close(l, b.l, 0, .051) && M.close(w, b.w, 0, .051)) || (M.close(l, b.w, 0, .051) && M.close(w, b.l, 0, .051));
    const mk = { mass: M.close(num(a.mass), M.blockMass(b), 0, .05), l: lw || M.close(l, b.l, 0, .051), w: lw || M.close(w, b.w, 0, .051), h: M.close(h, b.h, 0, .051) };
    mk.v = M.close(num(a.v), v, .01, .06);
    mk.d = M.close(num(a.d), M.blockMass(b) / v, .015, .051);
    mk.mat = a.mat === b.m;
    blocks.mark = mk;
  }

  function renderOdd() {
    const o = M.ODD[odd.i], done = odd.dip === 1, solved = odd.mark && Object.values(odd.mark).every(Boolean);
    let h = `<h2>Odd shapes: displacement</h2><p class="small">A ruler will not work on this. An object pushed under a liquid moves aside its own volume of liquid.</p>
      <label class="field"><input type="checkbox" id="ext" ${odd.ext ? 'checked' : ''} style="width:auto"> <b>Extension:</b> use a liquid that is not water</label>`;
    if (odd.ext) h += `<div class="chips">${Object.keys(M.LIQUIDS).filter(k => k !== 'water').map(k => `<button type="button" class="chip" data-oil="${k}" aria-pressed="${odd.liquid === k}">${M.LIQUIDS[k].name}</button>`).join('')}</div><div class="fb info">Density of ${M.LIQUIDS[odd.liquid].name.toLowerCase()}: <b>${M.LIQUIDS[odd.liquid].rho.toFixed(2)} g/cm³</b>. Instead of reading a volume, weigh the liquid that overflows.</div>`;
    h += `<h3>1. Mass of the object</h3><div class="row"><button type="button" class="btn ${odd.onScale ? 'ghost' : ''}" id="weigh">${odd.onScale ? 'Weighed' : 'Put it on the balance'}</button></div>${field(odd, 'mass', 'Mass', 'g')}`;
    h += `<h3>2. Volume</h3><div class="seg">${odd.ext ? '' : `<button type="button" data-method="cylinder" aria-pressed="${odd.method === 'cylinder'}">Measuring cylinder</button>`}<button type="button" data-method="can" aria-pressed="${odd.method === 'can'}">Displacement can</button></div>`;
    if (odd.note) h += `<div class="fb bad">${odd.note}</div>`;
    if (odd.method) h += `<div class="row"><button type="button" class="btn" id="dip" ${odd.dipping ? 'disabled' : ''}>Lower it in</button></div>`;
    if (odd.method === 'cylinder') h += field(odd, 'before', 'Reading before', 'mL') + field(odd, 'after', 'Reading after', 'mL') + field(odd, 'v', 'Volume of object =', 'cm³');
    if (odd.method === 'can' && !odd.ext) h += field(odd, 'v', 'Volume collected =', 'cm³');
    if (odd.method === 'can' && odd.ext) h += field(odd, 'ml', 'Mass of liquid collected', 'g') + field(odd, 'v', 'Volume = mass of liquid ÷ density of liquid =', 'cm³');
    h += `<h3>3. Density of the object</h3>${field(odd, 'd', 'Density = mass ÷ volume =', 'g/cm³')}${pickMaterial(odd)}
      <div class="row"><button type="button" class="btn" id="checkOdd" ${done ? '' : 'disabled'}>Check my working</button><button type="button" class="btn ghost" id="nextOdd">Another object</button></div>`;
    h += verdict(odd.mark, 'Read the bottom of the curve on the liquid, and subtract “before” from “after”.');
    if (solved && /figurine/.test(o.name)) h += '<div class="fb info">It looks like gold, but gold is more than twice as dense as this. Archimedes would be pleased with you.</div>';
    if (solved && /Golden nugget/i.test(o.name) && o.m !== 'Gold') h += '<div class="fb info">Fool’s gold! Colour can trick you; density is much harder to fake.</div>';
    $('side').innerHTML = h;
  }
  function checkOdd() {
    const o = M.ODD[odd.i], a = odd.ans, m = M.oddMass(o), rho = M.LIQUIDS[odd.liquid].rho;
    const mk = { mass: M.close(num(a.mass), m, 0, .05) };
    if (odd.method === 'cylinder') { mk.before = M.close(num(a.before), odd.start, 0, .5); mk.after = M.close(num(a.after), odd.start + o.v, 0, .5); }
    if (odd.ext) { mk.ml = M.close(num(a.ml), M.round1(o.v * rho), 0, .05); mk.v = M.close(num(a.v), M.round1(o.v * rho) / rho, .012, .2); }
    else mk.v = M.close(num(a.v), o.v, 0, .5);
    mk.d = M.close(num(a.d), m / o.v, .02, .06);
    mk.mat = a.mat === o.m;
    odd.mark = mk;
  }
  function newOdd(sameObject) {
    if (!sameObject) { let i; do i = Math.floor(Math.random() * M.ODD.length); while (i === odd.i); odd.i = i; }
    Object.assign(odd, { onScale: false, method: null, start: 35 + Math.floor(Math.random() * 22), dip: 0, dipping: false, ans: {}, mark: null, note: '' });
  }

  function resetBoat() { boats.loads = []; boats.sunk = false; boats.sink = 0; boats.msg = ''; }
  const lastDrop = () => boats.loads[boats.loads.length - 1];
  function renderBoats() {
    const b = theBoat(), hull = M.HULLS[boats.hull];
    const seg = `<div class="seg"><button type="button" data-view="tank" aria-pressed="${boats.view === 'tank'}">Tank</button><button type="button" data-view="graph" aria-pressed="${boats.view === 'graph'}">Graph (${boats.records.length})</button></div>`;
    let h = `<h2>Boats and cargo</h2>${seg}`;
    if (boats.view === 'tank') {
      h += `<h3>1. Choose your material</h3><p class="small muted">You get a fixed amount. Changing the shape does not change its mass.</p><div class="chips">${Object.keys(M.HULLS).map(k => `<button type="button" class="chip" data-hull="${k}" aria-pressed="${k === boats.hull}"><span class="dot" style="background:${M.HULLS[k].colour}"></span>${M.HULLS[k].name} (${M.hullMass(k)} g, ${M.HULLS[k].v} cm³)</button>`).join('')}</div>
      <div class="chips">${Object.keys(M.WATERS).map(k => `<button type="button" class="chip" data-water="${k}" aria-pressed="${k === boats.water}">${M.WATERS[k].name}</button>`).join('')}</div>
      <h3>2. Shape it</h3><div class="row"><div class="seg"><button type="button" data-lump="1" aria-pressed="${boats.lump}">Solid lump</button><button type="button" data-lump="0" aria-pressed="${!boats.lump}">Boat shape</button></div></div>`;
      if (!boats.lump) h += [['l', 'Length', 4, 20, 1], ['w', 'Width', 3, 12, 1], ['h', 'Height of sides', 1, 8, .5]].map(([k, n, lo, hi, s]) => `<label class="field">${n} <input type="range" data-size="${k}" min="${lo}" max="${hi}" step="${s}" value="${boats[k]}"> <b id="v_${k}">${boats[k]} cm</b></label>`).join('');
      h += `<label class="field"><b>Extension:</b> predict the most cargo it will carry <input inputmode="decimal" id="predict" value="${esc(boats.predict)}"> g</label>`;
      h += `<h3>3. Load it until it sinks</h3><div class="row">${[1, 10, 50, 100, 500].map(m => `<button type="button" class="btn" data-load="${m}" ${boats.sunk ? 'disabled' : ''}>+${m} g</button>`).join('')}</div>
      <div class="row"><button type="button" class="btn ghost" id="unload" ${boats.loads.length ? '' : 'disabled'}>Take the last one off</button><button type="button" class="btn ghost" id="empty">Empty the boat</button></div>`;
      if (boats.sunk) {
        const best = cargo() - (lastDrop() || 0);
        if (!boats.loads.length) h += '<div class="fb bad">It sinks with no cargo at all. It pushes aside too little water to hold up its own mass. Try another shape.</div>';
        else if (lastDrop() > 10) h += `<div class="fb bad">It sank when you added ${lastDrop()} g. Take that off and creep up with smaller masses to find the real limit.</div>`;
        else h += `<div class="fb info">It held <b>${best} g</b> and sank with ${cargo()} g.</div>
          <h3>4. Record it</h3><p class="small">How much water can this ${b.solid ? 'lump' : 'boat'} displace before it goes under? ${b.solid ? '' : 'Use its outside measurements.'}</p>
          <label class="field">Volume <input inputmode="decimal" id="volume" value="${esc(boats.volume)}"> cm³</label><div class="row"><button type="button" class="btn" id="record" ${b.solid ? 'disabled' : ''}>Record result</button></div>`;
      }
      if (boats.msg) h += boats.msg;
    } else {
      h += `<p class="small">Record at least four boats of different sizes, then plot each one by clicking on the graph.</p>`;
      const all = boats.records.length >= 4 && boats.records.every(r => r.plotted);
      h += `<div class="row"><button type="button" class="btn" id="line" ${all ? '' : 'disabled'}>Draw lines of best fit</button></div>`;
      if (boats.msg) h += boats.msg;
      if (boats.line) h += quiz('q1', 'What happens to the maximum cargo as the boat’s volume gets bigger?', ['It goes up steadily', 'It stays the same', 'It goes down'], 0, 'Every extra cm³ of boat can push aside about 1 more gram of water, so it can carry about 1 more gram.')
        + quiz('q2', 'The line would hit zero cargo at a volume above zero. Why?', ['The balance is not zeroed', 'The boat needs some volume just to hold up its own mass', 'Small boats have no sides'], 1, 'The first grams of water pushed aside hold up the boat itself. Only what is left over can hold cargo.')
        + quiz('q3', 'So when does something float?', ['When it is made of a light material', 'When its mass is less than the mass of water it can push aside', 'When it is small'], 1, 'That is the same as saying its overall density (boat, air and cargo together) is less than the water’s.');
    }
    h += `<h3>Results</h3>${boats.records.length ? `<table class="t"><tr><th>#</th><th>Boat</th><th>Volume (cm³)</th><th>Max cargo (g)</th></tr>${boats.records.map((r, i) => `<tr><td>${i + 1}</td><td>${M.HULLS[r.hull].name}${r.water === 'sea' ? ', sea' : ''}</td><td>${r.vol}</td><td>${r.cargo}</td></tr>`).join('')}</table><div class="row"><button type="button" class="btn ghost" id="clearRec">Clear results</button></div>` : '<p class="small muted">Nothing recorded yet.</p>'}`;
    $('side').innerHTML = h;
  }
  function quiz(key, q, opts, right, why) {
    const p = boats.quiz[key];
    return `<p><b>${q}</b></p><div class="chips">${opts.map((o, i) => `<button type="button" class="chip" data-quiz="${key}" data-i="${i}" aria-pressed="${p === i}">${o}</button>`).join('')}</div>${p === undefined ? '' : `<div class="fb ${p === right ? 'good' : 'bad'}">${p === right ? why : 'Not quite. Look at the graph and try again.'}</div>`}`;
  }
  function record() {
    const b = theBoat(), v = num(boats.volume), best = cargo() - lastDrop();
    if (!M.close(v, b.outer, 0, .5)) { boats.msg = '<div class="fb bad">Check that volume: length × width × height, using the outside measurements.</div>'; return; }
    if (boats.records.some(r => r.hull === boats.hull && r.water === boats.water && r.vol === b.outer)) { boats.msg = '<div class="fb bad">You already have a boat of that volume. Try a different size.</div>'; return; }
    let extra = '';
    const p = num(boats.predict);
    if (!isNaN(p)) extra = Math.abs(p - M.maxCargo(boats.hull, b, boats.water)) <= 10 ? ' <b>Your prediction was spot on.</b>' : ` Your prediction was ${p} g. Hint: it can push aside ${b.outer} cm³ of water, and part of that holds up the boat.`;
    boats.records.push({ hull: boats.hull, water: boats.water, vol: b.outer, cargo: best, plotted: false });
    boats.line = false; boats.volume = ''; boats.predict = ''; boats.loads = []; boats.sunk = false;
    boats.msg = `<div class="fb good">Recorded.${extra} Now change the shape and test another.</div>`;
  }
  cv.addEventListener('click', e => {
    if (mode !== 'boats' || boats.view !== 'graph') return;
    const r = boats.records.find(x => !x.plotted); if (!r) return;
    const box = cv.getBoundingClientRect(), a = axes();
    const x = (e.clientX - box.left) / box.width * 1000, y = (e.clientY - box.top) / box.height * 640;
    const vx = (x - a.x0) / a.w * a.xmax, vy = (a.y0 - y) / a.h * a.ymax;
    if (Math.abs(vx - r.vol) <= a.xmax * .025 && Math.abs(vy - r.cargo) <= a.ymax * .03) { r.plotted = true; boats.msg = '<div class="fb good">Plotted.</div>'; }
    else boats.msg = `<div class="fb bad">Not quite there: you clicked about ${Math.round(vx)} cm³, ${Math.round(vy)} g.</div>`;
    render();
  });

  function renderSheet() {
    $('sheet').innerHTML = `<h2>Data sheet</h2><table class="t"><tr><th>Material</th><th>Density (g/cm³)</th></tr>${M.MATERIALS.map(m => `<tr><td>${m[0]}</td><td>${m[1]}</td></tr>`).join('')}<tr><td><i>Water</i></td><td><i>1.00</i></td></tr></table>`;
    $('sheet').style.display = mode === 'boats' ? 'none' : '';
  }
  function render() { (mode === 'blocks' ? renderBlocks : mode === 'odd' ? renderOdd : renderBoats)(); renderSheet(); }

  document.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.key) { const st = mode === 'blocks' ? blocks : odd; st.ans[t.dataset.key] = t.value; t.className = ''; if (st.mark) delete st.mark[t.dataset.key]; }
    else if (t.dataset.size) { boats[t.dataset.size] = +t.value; $('v_' + t.dataset.size).textContent = t.value + ' cm'; resetBoat(); floatCheck(); }
    else if (t.id === 'predict') boats.predict = t.value;
    else if (t.id === 'volume') boats.volume = t.value;
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'ext') { odd.ext = t.checked; odd.liquid = t.checked ? 'ethanol' : 'water'; newOdd(true); render(); }
    else if (t.dataset.size) render();
  });
  function floatCheck() { boats.sunk = M.sinks(boats.hull, theBoat(), cargo(), boats.water); }
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset, id = b.id;
    if (d.mode) return setMode(d.mode);
    if (id === 'startBtn') { started = true; $('startOverlay').hidden = true; return; }
    started = true; $('startOverlay').hidden = true;
    if (d.block !== undefined || id === 'nextBlock') { const i = id === 'nextBlock' ? (blocks.i + 1) % M.BLOCKS.length : +d.block; Object.assign(blocks, { i, onScale: false, ans: {}, mark: null }); }
    else if (id === 'weigh') { if (mode === 'blocks') blocks.onScale = true; else if (!odd.dipping) odd.onScale = true; }
    else if (id === 'checkBlock') checkBlock();
    else if (d.method) {
      const o = M.ODD[odd.i];
      if (d.method === 'cylinder' && o.v > M.FITS_CYLINDER) { odd.method = null; odd.note = 'It is too wide to fit down the measuring cylinder. Use the other method.'; }
      else { odd.method = d.method; odd.note = ''; }
      odd.dip = 0; odd.dipping = false; odd.mark = null;
    }
    else if (id === 'dip') { odd.dipping = true; odd.dip = 0; }
    else if (d.oil) { odd.liquid = d.oil; newOdd(true); }
    else if (id === 'checkOdd') checkOdd();
    else if (id === 'nextOdd') newOdd(false);
    else if (d.view) { boats.view = d.view; boats.msg = ''; }
    else if (d.hull) { boats.hull = d.hull; resetBoat(); floatCheck(); }
    else if (d.water) { boats.water = d.water; resetBoat(); floatCheck(); }
    else if (d.lump !== undefined) { boats.lump = d.lump === '1'; resetBoat(); floatCheck(); }
    else if (d.load) { boats.loads.push(+d.load); boats.msg = ''; floatCheck(); }
    else if (id === 'unload') { boats.loads.pop(); boats.msg = ''; floatCheck(); }
    else if (id === 'empty') { resetBoat(); floatCheck(); }
    else if (id === 'record') record();
    else if (id === 'line') boats.line = true;
    else if (id === 'clearRec') { boats.records = []; boats.line = false; boats.quiz = {}; boats.msg = ''; }
    else if (d.quiz) boats.quiz[d.quiz] = +d.i;
    else return;
    render();
  });

  function setMode(m) {
    mode = m;
    document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === m ? 'page' : 'false'));
    const u = new URL(location); u.searchParams.set('mode', m); history.replaceState(null, '', u);
    if (m === 'boats') floatCheck();
    render();
  }
  let last = 0, wasDone = false;
  function frame(t) {
    const dt = started ? Math.min(0.04, Math.max(0, (t - last) / 1000)) : 0; last = t; time += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); bench();
    if (mode === 'blocks') drawBlocks();
    else if (mode === 'odd') { drawOdd(dt); const done = odd.dip === 1; if (done !== wasDone) { wasDone = done; if (done) render(); } }
    else if (boats.view === 'graph') drawGraph();
    else drawTank(dt);
    requestAnimationFrame(frame);
  }
  setMode(mode);
  requestAnimationFrame(frame);
})();
