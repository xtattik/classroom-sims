// Chromatography Lab: pictures. The paper is drawn from the particles in model.js, so spots, streaks and overlaps are never drawn by hand.
(function (root) {
  'use strict';
  const M = root.ChromaModel, S = root.Stage;
  const LINE = 496, TRAVEL = 416, TOP = LINE - TRAVEL, FOOT = 556, CX = 316, W = 640, H = 640;   // paper: start line, distance to the top, bottom edge
  const HAND = '"Segoe Print","Bradley Hand","Comic Sans MS",cursive', LETTER = 'ABCDE';
  const yAt = v => LINE - v * TRAVEL;
  const c = () => S.ctx;
  const mixCol = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), p = h(a), q = h(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`; };

  // A soft blob of dye, made once for each colour and size.
  const blobs = {};
  function blob(col, r) {
    const key = col + r; if (blobs[key]) return blobs[key];
    const b = document.createElement('canvas'), d = r * 4; b.width = b.height = d; const g = b.getContext('2d'), gr = g.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, d / 2), rgb = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)).join(',');
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.45, `rgba(${rgb},.75)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, d, d); return (blobs[key] = b);
  }
  const widthOf = n => Math.max(190, n * 92 + 44);
  const laneX = (run, i) => CX + (i - (run.lanes.length - 1) / 2) * 92;

  const sheet = document.createElement('canvas'); sheet.width = W * 2; sheet.height = H * 2; const layer = document.createElement('canvas'); layer.width = W * 2; layer.height = H * 2; let shown = null;
  // The paper on its own. f is how far the liquid has climbed (0 to 1).
  function paper(run, f, o) {
    const key = [f.toFixed(4), !!o.dry, !!o.plain, o.finish]; if (shown && shown.run === run && shown.key === key.join()) return sheet;
    shown = { run, key: key.join() };
    const g = sheet.getContext('2d'), w = widthOf(run.lanes.length), x0 = CX - w / 2; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H);
    g.save(); g.beginPath(); g.rect(x0, TOP - 26, w, FOOT - TOP + 26); g.clip();
    g.fillStyle = '#fbf8ef'; g.fillRect(x0, 0, w, H);
    const r = M.rng(4); g.fillStyle = 'rgba(150,140,110,.07)'; for (let i = 0; i < 420; i++) g.fillRect(x0 + r() * w, TOP - 26 + r() * 510, 2 + r() * 12, 1);
    if (!o.dry) { const y = f > 0 ? yAt(f) : LINE + 18; g.fillStyle = 'rgba(120,150,175,.20)'; g.fillRect(x0, y, w, H - y); g.fillStyle = 'rgba(90,125,155,.28)'; g.fillRect(x0, y, w, 2.5); }
    if (!run.pen) { g.strokeStyle = 'rgba(70,70,75,.75)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0 + 6, LINE); g.lineTo(x0 + w - 6, LINE); g.stroke(); }
    const deep = run.spec.depth === 'above', gone = deep ? Math.min(1, f * 3.2) : 0, sx = run.big ? 15 : 6.5, rad = run.big ? 11 : 8, lg = layer.getContext('2d');
    // Each dye goes on its own layer, so that more dye makes it stronger but never a different colour. Then the layers mix like inks.
    const soak = (k, groups) => {
      lg.setTransform(2, 0, 0, 2, 0, 0); lg.clearRect(0, 0, W, H); const b = blob(M.DYES[k].col, rad);
      groups.forEach(([d, lx, half]) => { lg.globalAlpha = half ? 0.12 : 0.17; d.parts.forEach(q => { const y = yAt(M.where(q, deep ? f * 0.25 : f)) + q.dy * (half ? 1 : sx * 0.8), grow = 1 + 0.6 * M.where(q, f); lg.drawImage(b, lx + (half ? q.dx * half : q.dx * sx * grow) - rad * 2, y - rad * 2, rad * 4, rad * 4); }); });
      g.globalAlpha = 1 - gone * 0.93; g.globalCompositeOperation = 'multiply'; g.drawImage(layer, x0 * 2, 0, w * 2, H * 2, x0, 0, w, H);
    };
    const byDye = {}; (run.pen || []).forEach(d => { (byDye[d.k] = byDye[d.k] || []).push([d, CX, w / 2 - 8]); }); run.lanes.forEach((l, i) => l.dyes.forEach(d => { (byDye[d.k] = byDye[d.k] || []).push([d, laneX(run, i), 0]); }));
    Object.keys(byDye).forEach(k => soak(k, byDye[k]));
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#5b5b60'; g.font = `700 17px ${HAND}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    run.lanes.forEach((l, i) => g.fillText(LETTER[i], laneX(run, i), LINE + 24));
    if (o.finish && f < 0.999 && f > 0) { g.strokeStyle = 'rgba(70,70,75,.8)'; g.setLineDash([7, 5]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0 + 6, yAt(f)); g.lineTo(x0 + w - 6, yAt(f)); g.stroke(); g.setLineDash([]); }
    g.restore(); return sheet;
  }

  function penPic(ink, x, y) {
    const g = c();
    if (ink.group === 'lolly') { g.beginPath(); g.ellipse(x, y, 20, 13, 0, 0, 7); g.fillStyle = ink.cap; g.fill(); g.beginPath(); g.ellipse(x - 6, y - 5, 6, 2.6, -0.4, 0, 7); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); return; }
    if (ink.group === 'dye') { S.dot(x, y, 12, ink.cap); return; }
    if (ink.group === 'letter') { S.box(x - 18, y - 13, 36, 26, 3, '#fbf8ef'); g.strokeStyle = '#444'; g.lineWidth = 1.6; [-6, 0, 6].forEach(d => { g.beginPath(); g.moveTo(x - 12, y + d); g.quadraticCurveTo(x, y + d - 4, x + 12, y + d); g.stroke(); }); return; }
    S.box(x - 22, y - 7, 30, 14, 4, '#dfe6ec'); S.box(x + 4, y - 8, 18, 16, 4, ink.cap); S.box(x - 27, y - 3, 6, 6, 2, ink.cap); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.strokeRect(x + 5, y - 7, 16, 14);
  }
  function wrap(t, x, y, max, size, col, lh, font, align) {
    const g = c(); g.font = font || `600 ${size}px system-ui, sans-serif`; g.fillStyle = col; g.textAlign = align || 'left'; g.textBaseline = 'middle'; let row = '';
    t.split(' ').forEach(w => { const n = row ? row + ' ' + w : w; if (g.measureText(n).width > max && row) { g.fillText(row, x, y); y += lh || size * 1.35; row = w; } else row = n; }); g.fillText(row, x, y); return y;
  }

  // The beaker, the paper and, on the right, either the key or the particle view.
  // o: { lane, dry, finish, ruler, guide, key, clock, title, tracks }
  function scene(run, f, o) {
    o = o || {}; const g = c(), liq = M.LIQUIDS[run.spec.liquid], deep = run.spec.depth === 'above', surf = deep ? LINE - 26 : LINE + 40, w = widthOf(run.lanes.length), bw = Math.max(w + 70, 330), bx = CX - bw / 2;
    if (!o.dry) {
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(CX, 606, bw * 0.54, 14, 0, 0, 7); g.fill();
      g.globalAlpha = 0.5; S.box(bx, surf, bw, 604 - surf, 12, liq.col); g.globalAlpha = 1;
    } else { S.box(24, 48, 590, 560, 12, '#1d3145'); }
    g.drawImage(paper(run, f, o), 0, 0, W, H);
    if (!o.dry) {
      const wash = deep ? Math.min(1, f * 3.2) : 0; g.globalAlpha = 0.42; S.box(bx, surf, bw, 604 - surf, 12, wash ? mixCol(liq.col, '#4a3a78', wash * 0.7) : liq.col); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(220,238,250,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - 8, 116); g.lineTo(bx, 124); g.lineTo(bx, 592); g.quadraticCurveTo(bx, 605, bx + 13, 605); g.lineTo(bx + bw - 13, 605); g.quadraticCurveTo(bx + bw, 605, bx + bw, 592); g.lineTo(bx + bw, 124); g.lineTo(bx + bw + 8, 116); g.stroke();
      S.line([[bx + 8, surf], [bx + bw - 8, surf]], 'rgba(255,255,255,.55)', 2); S.box(bx - 26, 48, bw + 52, 9, 4, '#a9825a'); [-1, 1].forEach(s => S.box(CX + s * (w / 2 - 22) - 7, 44, 14, 24, 3, '#d9b36a'));
    }
    const x0 = CX - w / 2;
    if (S.on('labels') && !o.ruler) {
      const edge = o.dry ? x0 : bx, got = o.finish ? 'liquid got here' : 'liquid is here', tag = (t, y, col) => { S.line([[x0 - 3, y], [edge - 12, y]], col, 1.5); S.text(t, edge - 16, y, 15, col, 'right', 700); };
      if (edge > 124) { tag('start line', LINE, '#dfeaf3'); if (f > 0 && f < 0.999) tag(got, yAt(f), '#9fd8ff'); }
      else { S.text('start line', x0 + 8, LINE + 46, 13, '#5b5b60', 'left', 700); if (o.finish && f > 0 && f < 0.999) S.text(got, x0 + 8, yAt(f) - 12, 13, '#5b5b60', 'left', 700); }
    }
    if (o.ruler) ruler(x0, o.guide);
    if (o.lane !== undefined) S.line([[laneX(run, o.lane) - 40, FOOT + 6], [laneX(run, o.lane) + 40, FOOT + 6]], '#ffd166', 4);
    if (o.tracks || (S.on('particles') && !o.noTracks)) tracks(run, f, o.lane || 0, o.dry); else if (o.key !== false) key(run, o);
    if (o.clock !== false && !deep) S.text(`${f > 0 ? Math.max(1, Math.round(M.minutes(f))) : 0} min`, 976, 30, 21, '#cfe0ee', 'right', 800);
    if (o.title) S.text(o.title, 24, 26, 22, '#ffd166', 'left', 800);
  }
  function ruler(x0, guide) {
    const g = c(), x = x0 - 58; S.box(x, TOP - 10, 50, LINE - TOP + 22, 5, '#f2d9a0'); g.strokeStyle = '#4b3a17'; g.fillStyle = '#4b3a17'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '700 14px system-ui, sans-serif';
    for (let mm = 0; mm <= 100; mm++) { const y = yAt(mm / 100), l = mm % 10 === 0 ? 17 : mm % 5 === 0 ? 11 : 6; g.lineWidth = mm % 10 === 0 ? 2 : 1; g.beginPath(); g.moveTo(x + 50, y); g.lineTo(x + 50 - l, y); g.stroke(); if (mm % 10 === 0) g.fillText(mm, x + 30, y); }
    S.text('mm', x + 25, LINE + 24, 14, '#f2d9a0');
    if (guide && guide > TOP - 5 && guide < LINE + 5) S.line([[x, guide], [CX + 190, guide]], '#ff3d8b', 1.6);
  }
  function key(run, o) {
    const g = c(); S.box(652, 58, 324, 74 + run.lanes.length * 62, 14, 'rgba(255,255,255,.06)'); S.text(o.keyTitle || 'On the paper', 672, 84, 18, '#cfe0ee', 'left', 700);
    run.lanes.forEach((l, i) => { const y = 128 + i * 62; S.text(LETTER[i], 680, y, 21, '#ffd166', 'center', 800); penPic(l.ink, 728, y); const max = 200; let size = 18; g.font = `650 ${size}px system-ui, sans-serif`; while (g.measureText(l.ink.name).width > max && size > 13) { size--; g.font = `650 ${size}px system-ui, sans-serif`; } S.text(l.ink.name, 764, y, size, '#fff', 'left', 650); });
    const y = 160 + run.lanes.length * 62; S.dot(680, y, 9, M.LIQUIDS[run.spec.liquid].col); S.text(M.LIQUIDS[run.spec.liquid].name, 700, y, 16, '#cfe0ee', 'left', 600);
  }
  // Particle view: real particles from this spot, at the same height as they are on the paper.
  function tracks(run, f, lane, still) {
    const g = c(), l = run.lanes[lane]; if (!l) return; const n = l.dyes.length, each = Math.min(4, Math.floor(12 / n)), gap = 24, block = each * gap + 14, x0 = 814 - (n * block - 14) / 2;
    S.box(652, 58, 324, 576, 14, '#0d1c2b'); S.text(`Dye particles from spot ${LETTER[lane]}`, 660, 38, 17, '#ffd166', 'left', 800);
    g.fillStyle = 'rgba(110,170,215,.20)'; if (f > 0) g.fillRect(660, yAt(f), 308, LINE + 16 - yAt(f)); S.line([[660, LINE], [968, LINE]], 'rgba(255,255,255,.4)', 1.5);
    l.dyes.forEach((d, i) => {
      const bx = x0 + i * block, step = Math.floor(d.parts.length / each);
      for (let j = 0; j < each; j++) {
        const q = d.parts[j * step], x = bx + j * gap + gap / 2, y = yAt(M.where(q, f)), go = f > 0 && !still && M.moving(q, f); S.line([[x, TOP], [x, LINE]], 'rgba(255,255,255,.13)', 5);
        if (go) S.line([[x, y], [x, Math.min(LINE, y + 24)]], M.DYES[d.k].col, 4); else if (!still && f > 0) { g.strokeStyle = '#f3ead2'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 11, 0, 7); g.stroke(); }
        S.dot(x, y, 7.5, M.DYES[d.k].col);
      }
      const pc = Math.round(d.rf * 100), mid = bx + each * gap / 2; S.text(`${pc}%`, mid, LINE + 28, 18, '#fff', 'center', 800); S.text('moving', mid, LINE + 47, 13, '#cfe0ee');
    });
    const y = LINE + 78; g.strokeStyle = '#f3ead2'; g.lineWidth = 3; g.beginPath(); g.arc(676, y, 9, 0, 7); g.stroke(); S.dot(676, y, 5, '#9fb4c6'); S.text('stuck to the paper', 692, y, 14, '#eef6fb', 'left'); S.line([[676, y + 38], [676, y + 22]], '#9fb4c6', 4); S.dot(676, y + 22, 5, '#9fb4c6'); S.text('moving with the liquid', 692, y + 28, 14, '#eef6fb', 'left');
  }

  // A handwritten note with blurry ink where a drop of water landed.
  function note(t, o) {
    o = o || {}; const g = c(), x = o.x || 190, y = o.y || 110, w = o.w || 620, h = o.h || 400; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-0.02); g.translate(-w / 2, -h / 2);
    S.box(6, 8, w, h, 4, 'rgba(0,0,0,.35)'); S.box(0, 0, w, h, 4, '#fdfaf0'); for (let i = 1; i * 46 < h - 10; i++) S.line([[0, i * 46 + 8], [w, i * 46 + 8]], 'rgba(80,130,190,.22)', 1.2);
    wrap(t, 40, o.big ? h / 2 : 84, w - 80, 30, '#262a33', 46, `${o.big ? 800 : 600} ${o.size || 30}px ${HAND}`);
    if (o.drop !== undefined) {
      const q = Math.min(1, o.drop), dx = w * 0.52, dy = h * 0.62; g.globalCompositeOperation = 'multiply'; [['#22b4e6', 1], ['#ffd60a', 0.76], ['#e02f3a', 0.46], ['#3b3450', 0.2]].forEach(([col, r]) => { const R = 12 + 120 * q * r, gr = g.createRadialGradient(dx, dy, R * 0.45, dx, dy, R); gr.addColorStop(0, col + '00'); gr.addColorStop(0.7, col + 'aa'); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.beginPath(); g.arc(dx, dy, R, 0, 7); g.fill(); });
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }
  root.ChromaDraw = { scene, note, wrap, penPic, yAt, LINE, TRAVEL, LETTER, snap: () => { const w = widthOf(5) + 20, k = document.createElement('canvas'); k.width = w * 2; k.height = 1020; k.getContext('2d').drawImage(sheet, (CX - w / 2) * 2, 100, w * 2, 1020, 0, 0, w * 2, 1020); return k.toDataURL('image/png'); } };
})(window);
