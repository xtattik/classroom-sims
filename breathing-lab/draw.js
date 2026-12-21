// Breathing Lab pictures: the airways (left) and a close-up window (right), drawn on one canvas.
// Logical size 1000 x 640; the app scales it for the screen.
(function (root) {
  'use strict';
  const W = 1000, H = 640;

  // ── geometry of the airways ─────────────────────────────────────────────────
  // The route air takes, from the nostril to one alveolus at the tip of the tree.
  const NOSE = [[452, 120], [420, 112], [380, 104], [340, 104], [312, 118]];
  const THROAT = [[312, 118], [302, 140], [300, 170], [300, 200], [300, 226]];
  const TRACHEA = [[300, 226], [300, 280], [300, 330]];
  const MOUTH = [[440, 168], [400, 166], [350, 164], [316, 162], [302, 170]];
  const OESO = [[288, 200], [282, 228], [280, 300]]; // food pipe, behind the trachea

  // Bronchial tree: built once. Each branch: from, to, depth, children.
  function branch(x, y, ang, len, depth, out) {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    const b = { x1: x, y1: y, x2, y2, depth, kids: [] };
    out.push(b);
    if (depth < 4) {
      const spread = [0.55, 0.5, 0.45, 0.42][depth];
      [-1, 1].forEach(sd => b.kids.push(branch(x2, y2, ang + sd * spread, len * 0.7, depth + 1, out)));
    }
    return b;
  }
  const TREE = [];
  const LEFT = branch(300, 334, Math.PI * 0.72, 74, 0, TREE);   // goes down-left
  const RIGHT = branch(300, 334, Math.PI * 0.28, 74, 0, TREE);  // goes down-right
  const TIPS = TREE.filter(b => b.depth === 4);

  // The hero's way down: right bronchus, then always the first child that keeps it inside the lung.
  function pathDown(start, pick) {
    const pts = [[start.x1, start.y1], [start.x2, start.y2]];
    let b = start; const chosen = [start];
    while (b.kids.length) { b = b.kids[pick(b)]; chosen.push(b); pts.push([b.x2, b.y2]); }
    return { pts, chosen, tip: b };
  }
  const HERO_DOWN = pathDown(RIGHT, b => (b.depth % 2 ? 0 : 1));
  const ALV = { x: HERO_DOWN.tip.x2, y: HERO_DOWN.tip.y2 };

  // Full route (nostril -> alveolus) with named parts.
  function makeRoute(parts) {
    const pts = [], cum = [], named = [];
    let len = 0;
    parts.forEach(([name, list]) => {
      const start = len;
      list.forEach((p, i) => {
        if (pts.length && i === 0) return;
        if (pts.length) len += Math.hypot(p[0] - pts[pts.length - 1][0], p[1] - pts[pts.length - 1][1]);
        pts.push(p); cum.push(len);
      });
      named.push({ name, start, end: len });
    });
    return { pts, cum, len, parts: named };
  }
  const bronchusPts = HERO_DOWN.pts.slice(0, 2), bronchiolePts = HERO_DOWN.pts.slice(1);
  const ROUTE = makeRoute([['nose', NOSE], ['throat', THROAT], ['trachea', TRACHEA], ['bronchus', bronchusPts], ['bronchioles', bronchiolePts]]);
  const MOUTH_ROUTE = makeRoute([['mouth', MOUTH], ['throat', [[302, 170], [300, 200], [300, 226]]], ['trachea', TRACHEA], ['bronchus', bronchusPts], ['bronchioles', bronchiolePts]]);
  // Routes for the crowd of molecules: nostril or mouth to each tip.
  const CROWD = TIPS.map((tip, i) => {
    let b = tip; const chain = [tip];
    while (true) { const parent = TREE.find(x => x.kids.includes(b)); if (!parent) break; chain.unshift(parent); b = parent; }
    const down = [[chain[0].x1, chain[0].y1]].concat(chain.map(c => [c.x2, c.y2]));
    return makeRoute([['nose', i % 3 === 2 ? MOUTH : NOSE], ['throat', i % 3 === 2 ? [[302, 170], [300, 200], [300, 226]] : THROAT], ['trachea', TRACHEA], ['tree', down]]);
  });

  function at(route, d) {
    d = Math.max(0, Math.min(route.len, d));
    let lo = 0, hi = route.cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (route.cum[m] <= d) lo = m; else hi = m; }
    const a = route.pts[lo], b = route.pts[hi], L = route.cum[hi] - route.cum[lo] || 1, f = (d - route.cum[lo]) / L;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  function partOf(route, name) { return route.parts.find(p => p.name === name); }

  // ── helpers ─────────────────────────────────────────────────────────────────
  function line(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function dot(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  const COL = { o2: '#7fe9ff', co2: '#ffd36b', dust: '#a07850', mucus: 'rgba(190,220,140,.75)', mucusThick: 'rgba(150,190,90,.9)', tissue: '#e6a1ad', wall: '#f4c6cf', air: '#0f1830' };

  // breath: 0..1 how full the lungs are
  function render(ctx, v) {
    const p = v.parts, t = v.t || 0, full = v.full || 0;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(300, 330, 40, 300, 330, 560);
    bg.addColorStop(0, '#1b2238'); bg.addColorStop(1, '#0a0e1a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    drawBody(ctx, v, full);
    if (v.inset !== false) drawInset(ctx, v);
    ctx.restore();
  }

  function drawBody(ctx, v, full) {
    const p = v.parts;
    // ribs (faint)
    ctx.save(); ctx.strokeStyle = 'rgba(230,220,200,.12)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const y = 360 + i * 38 - full * 6;
      ctx.beginPath(); ctx.moveTo(300, y - 18); ctx.quadraticCurveTo(140, y - 30, 92, y + 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(300, y - 18); ctx.quadraticCurveTo(460, y - 30, 508, y + 30); ctx.stroke();
    }
    ctx.restore();

    // lungs (they fill as the diaphragm moves down)
    const grow = 1 + 0.05 * full;
    [1, -1].forEach(s => {
      const X = x => s === 1 ? x : 600 - x, cx = X(190);
      ctx.save(); ctx.translate(cx, 470); ctx.scale(grow, 1 + 0.07 * full); ctx.translate(-cx, -470);
      ctx.beginPath();
      ctx.moveTo(X(214), 292);
      ctx.bezierCurveTo(X(160), 292, X(100), 350, X(92), 430);
      ctx.bezierCurveTo(X(84), 500, X(80), 565, X(98), 588);
      ctx.bezierCurveTo(X(160), 606, X(240), 594, X(284), 574);
      ctx.bezierCurveTo(X(292), 470, X(282), 330, X(214), 292);
      const g = ctx.createRadialGradient(cx, 450, 20, cx, 470, 170);
      g.addColorStop(0, '#f0a8b8'); g.addColorStop(1, '#a55c74');
      ctx.fillStyle = g; ctx.globalAlpha = 0.45; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(240,170,190,.5)'; ctx.lineWidth = 2; ctx.stroke();
      if (p.fluid > 0 && s === -1) { ctx.fillStyle = `rgba(220,210,120,${0.35 + p.fluid * 0.5})`; ctx.save(); ctx.clip(); ctx.fillRect(cx - 130, 500, 260, 120); ctx.restore(); }
      if (p.surface < 0.9) { ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(30,20,40,.35)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx - 60 + (i * 37) % 120, 380 + (i * 53) % 170, 10 + (i % 3) * 5, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
      ctx.restore();
    });

    // diaphragm (moves down when breathing in)
    const dy = full * 20;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(70, 612 + dy * 0.3); ctx.quadraticCurveTo(190, 560 + dy, 300, 585 + dy * 0.8); ctx.quadraticCurveTo(410, 560 + dy, 530, 612 + dy * 0.3);
    ctx.lineWidth = 12; ctx.strokeStyle = '#c45a6e'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();

    // head (profile, facing right)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(300, 236); ctx.lineTo(300, 205);
    ctx.bezierCurveTo(250, 205, 235, 150, 245, 100);
    ctx.bezierCurveTo(255, 40, 330, 18, 380, 28);
    ctx.bezierCurveTo(430, 40, 440, 80, 440, 96);
    ctx.lineTo(462, 122); ctx.lineTo(446, 128);
    ctx.lineTo(448, 150); ctx.lineTo(444, 172); ctx.lineTo(440, 186);
    ctx.bezierCurveTo(430, 205, 380, 210, 352, 210); ctx.lineTo(336, 236);
    ctx.closePath();
    ctx.fillStyle = 'rgba(240,200,180,.16)'; ctx.fill();
    ctx.strokeStyle = 'rgba(240,210,190,.45)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();

    // tubes: nasal passage, mouth, throat, food pipe, trachea
    tube(ctx, OESO, 14, '#8d6a7a', '#3a2430');
    tube(ctx, NOSE, 16, '#d996a6', COL.air);
    tube(ctx, MOUTH, 14, '#d996a6', COL.air);
    tube(ctx, THROAT, 20, '#d996a6', COL.air);
    // trachea with cartilage rings
    const tw = 26;
    ctx.fillStyle = '#d996a6'; ctx.fillRect(300 - tw / 2 - 4, 222, tw + 8, 112);
    ctx.fillStyle = COL.air; ctx.fillRect(300 - tw / 2, 222, tw, 112);
    ctx.strokeStyle = '#f2e6d0'; ctx.lineWidth = 4;
    for (let y = 236; y < 330; y += 12) { ctx.beginPath(); ctx.moveTo(300 - tw / 2 - 5, y); ctx.lineTo(300 + tw / 2 + 5, y); ctx.globalAlpha = 0.65; ctx.stroke(); ctx.globalAlpha = 1; }
    // mucus lining in the trachea (more when lots builds up)
    const mz = Math.min(8, 1.5 + p.buildup * 1.2);
    ctx.fillStyle = p.sticky > 1.5 ? COL.mucusThick : COL.mucus;
    ctx.fillRect(300 - tw / 2, 222, mz, 112); ctx.fillRect(300 + tw / 2 - mz, 222, mz, 112);
    // epiglottis: a flap at the top of the trachea; closes when swallowing
    const sw = v.swallow || 0;
    ctx.save(); ctx.translate(314, 214); ctx.rotate(-0.9 + sw * 1.25);
    ctx.fillStyle = '#ffb3c1'; rr(ctx, -2, -4, 24, 8, 4); ctx.fill(); ctx.restore();

    // bronchial tree: width shrinks in narrowed airways
    const narrow = p.width;
    TREE.forEach(b => {
      const base = [16, 11, 8, 6, 4.5][b.depth];
      const w = b.depth >= 2 ? base * narrow : base * (0.4 + 0.6 * narrow);
      ctx.lineCap = 'round';
      line(ctx, [[b.x1, b.y1], [b.x2, b.y2]]); ctx.strokeStyle = p.swelling > 0.3 && b.depth >= 1 ? '#e06a80' : '#d996a6'; ctx.lineWidth = w + 5; ctx.stroke();
      line(ctx, [[b.x1, b.y1], [b.x2, b.y2]]); ctx.strokeStyle = COL.air; ctx.lineWidth = Math.max(1.2, w); ctx.stroke();
      if (p.squeeze > 0.2 && b.depth >= 2) { // tight muscle bands
        const mx = (b.x1 + b.x2) / 2, my = (b.y1 + b.y2) / 2;
        dot(ctx, mx, my, w * 0.5 + 3, 'rgba(255,120,90,.55)');
      }
    });
    // alveoli clusters at every tip
    TIPS.forEach((b, i) => {
      const n = p.surface < 0.6 ? 2 : 5, rad = p.surface < 0.6 ? 7.5 : 4.4;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + i;
        const x = b.x2 + Math.cos(a) * (p.surface < 0.6 ? 5 : 5.5), y = b.y2 + Math.sin(a) * (p.surface < 0.6 ? 5 : 5.5);
        ctx.beginPath(); ctx.arc(x, y, rad * (1 + 0.08 * full), 0, Math.PI * 2);
        ctx.fillStyle = p.fluid > 0 && b.x2 > 300 && i % 2 === 0 ? 'rgba(220,210,120,.85)' : 'rgba(255,214,224,.85)';
        ctx.fill(); ctx.strokeStyle = 'rgba(200,60,90,.7)'; ctx.lineWidth = 1; ctx.stroke();
      }
    });
    // highlight
    (v.highlight || []).forEach(h => { ctx.save(); ctx.strokeStyle = `rgba(120,220,255,${0.5 + 0.3 * Math.sin((v.t || 0) * 4)})`; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); });
  }
  function tube(ctx, pts, w, wall, inside) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    line(ctx, pts); ctx.strokeStyle = wall; ctx.lineWidth = w + 6; ctx.stroke();
    line(ctx, pts); ctx.strokeStyle = inside; ctx.lineWidth = w; ctx.stroke();
  }

  function labels(ctx) {
    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tag = (txt, x, y) => { const w = ctx.measureText(txt).width + 12; ctx.fillStyle = 'rgba(8,12,24,.8)'; rr(ctx, x - w / 2, y - 10, w, 20, 6); ctx.fill(); ctx.fillStyle = '#e8eefc'; ctx.fillText(txt, x, y); };
    tag('Nasal cavity', 384, 86); tag('Mouth', 470, 176); tag('Epiglottis', 372, 222); tag('Oesophagus', 232, 262);
    tag('Trachea', 352, 290); tag('Bronchus', 196, 352); tag('Bronchioles', 108, 430); tag('Alveoli', 498, 512);
    tag('Diaphragm', 300, 625); tag('Lungs', 470, 566);
    ctx.restore();
  }

  // ── the close-up window ─────────────────────────────────────────────────────
  const IX = 620, IY = 16, IW = 366, IH = 608, CX = IX + IW / 2, CY = 300, CR = 168;
  function drawInset(ctx, v) {
    ctx.save();
    rr(ctx, IX, IY, IW, IH, 16); ctx.fillStyle = 'rgba(12,18,34,.92)'; ctx.fill();
    ctx.strokeStyle = 'rgba(140,170,230,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = '700 15px system-ui, sans-serif'; ctx.fillStyle = '#dfe6f5'; ctx.textAlign = 'center';
    ctx.fillText(v.insetTitle || 'Close-up', CX, IY + 28);
    ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#9fb0cc';
    ctx.fillText(v.insetSub || 'Magnified view', CX, IY + 46);
    // circle window
    ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, CR, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#15102a'; ctx.fillRect(CX - CR, CY - CR, CR * 2, CR * 2);
    const scene = SCENES[v.scene] || SCENES.alveolus;
    if (v.hideInset) { ctx.fillStyle = '#9fb0cc'; ctx.font = '600 15px system-ui'; ctx.fillText('Hidden until you diagnose', CX, CY); }
    else scene(ctx, v);
    ctx.restore();
    ctx.beginPath(); ctx.arc(CX, CY, CR, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(200,220,255,.5)'; ctx.lineWidth = 3; ctx.stroke();
    // key
    ctx.textAlign = 'left'; ctx.font = '12px system-ui, sans-serif';
    const key = v.key || [];
    key.forEach((k, i) => { const y = CY + CR + 30 + i * 20; dot(ctx, IX + 24, y - 4, 5, k.c); ctx.fillStyle = '#dfe6f5'; ctx.fillText(k.t, IX + 36, y); });
    ctx.restore();
  }

  const SCENES = {
    // Nose: hairs and mucus trap dust, air is warmed and moistened
    nose(ctx, v) {
      const t = v.t;
      ctx.fillStyle = '#d98aa0'; ctx.fillRect(CX - CR, CY + 70, CR * 2, CR);
      ctx.fillRect(CX - CR, CY - CR, CR * 2, 100);
      ctx.fillStyle = COL.mucus; ctx.fillRect(CX - CR, CY + 58, CR * 2, 14); ctx.fillRect(CX - CR, CY - 68, CR * 2, 12);
      ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 16; i++) { const x = CX - CR + 14 + i * 22; ctx.beginPath(); ctx.moveTo(x, CY + 60); ctx.quadraticCurveTo(x + 6, CY + 30, x + 2 + Math.sin(t * 2 + i) * 3, CY + 12); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 8, CY - 58); ctx.quadraticCurveTo(x + 12, CY - 30, x + 8 + Math.sin(t * 2 + i) * 3, CY - 14); ctx.stroke(); }
      for (let i = 0; i < 14; i++) { const x = CX - CR + ((t * 60 + i * 47) % (CR * 2)), y = CY - 40 + (i * 29) % 80; dot(ctx, x, y, 3, i % 4 ? COL.o2 : COL.dust); }
      for (let i = 0; i < 7; i++) dot(ctx, CX - CR + 30 + i * 45, CY + 30 + (i % 3) * 8, 4, COL.dust);
    },
    // Throat: epiglottis open for breathing, closes over the trachea when swallowing
    epiglottis(ctx, v) {
      const sw = v.swallow || 0;
      ctx.fillStyle = '#d98aa0'; ctx.fillRect(CX - CR, CY - CR, CR * 2, CR * 2);
      // trachea (front, right) and oesophagus (back, left)
      ctx.fillStyle = COL.air; ctx.fillRect(CX + 10, CY + 10, 70, CR); ctx.fillStyle = '#3a2430'; ctx.fillRect(CX - 90, CY + 10, 60, CR);
      ctx.fillStyle = COL.air; ctx.fillRect(CX - 90, CY - CR, 170, CR + 10);
      ctx.save(); ctx.translate(CX + 82, CY + 8); ctx.rotate(-Math.PI / 2.4 + sw * (Math.PI / 2.4 + 0.05));
      ctx.fillStyle = '#ffb3c1'; rr(ctx, -82, -8, 82, 16, 8); ctx.fill(); ctx.restore();
      ctx.font = '600 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      [['Trachea (air)', CX + 45, CY + 125], ['Oesophagus (food)', CX - 60, CY + 100], ['Epiglottis', CX + 112, CY - 40]].forEach(([s, x, y]) => { const w = ctx.measureText(s).width + 10; ctx.fillStyle = 'rgba(8,12,24,.8)'; rr(ctx, x - w / 2, y - 9, w, 18, 5); ctx.fill(); ctx.fillStyle = '#e8eefc'; ctx.fillText(s, x, y); });
      ctx.textBaseline = 'alphabetic';
      if (sw > 0.05) { const y = CY - 120 + sw * 160; dot(ctx, CX - 45 + sw * 0, Math.min(y, CY + 90), 16, '#c98a3a'); }
      else for (let i = 0; i < 6; i++) dot(ctx, CX + 30 + (i % 3) * 14, CY - 100 + ((v.t * 50 + i * 40) % 220), 3.5, COL.o2);
    },
    // Trachea lining: ciliated cells, goblet cells, mucus escalator
    trachea(ctx, v) {
      const p = v.parts, t = v.t, beat = p.cilia;
      ctx.fillStyle = '#f2e6d0'; ctx.fillRect(CX - CR, CY + 90, CR * 2, CR); // cartilage
      ctx.fillStyle = '#e8a6b4'; ctx.fillRect(CX - CR, CY + 10, CR * 2, 80);
      for (let i = 0; i < 10; i++) { ctx.strokeStyle = 'rgba(120,40,60,.5)'; ctx.lineWidth = 1.5; ctx.strokeRect(CX - CR + i * 34, CY + 10, 34, 80); if (i % 3 === 1) { dot(ctx, CX - CR + i * 34 + 17, CY + 30, 11, 'rgba(255,255,255,.55)'); } }
      // cilia
      ctx.strokeStyle = p.cilia < 0.5 ? '#8a7a70' : '#fff3c4'; ctx.lineWidth = 2;
      for (let i = 0; i < 46; i++) {
        const x = CX - CR + 4 + i * 7.5, sway = beat > 0.05 ? Math.sin(t * 9 * beat - i * 0.6) * 7 * beat : (i % 3) * 3 - 3;
        const h = p.cilia < 0.5 && i % 2 ? 8 : 18;
        ctx.beginPath(); ctx.moveTo(x, CY + 10); ctx.quadraticCurveTo(x + sway * 0.4, CY - h / 2, x + sway, CY + 10 - h); ctx.stroke();
      }
      // mucus layer, moving up (to the left here = towards the throat) at the cilia's speed
      const thick = Math.min(70, 16 + p.buildup * 9);
      ctx.fillStyle = p.sticky > 1.5 ? COL.mucusThick : COL.mucus; ctx.fillRect(CX - CR, CY - 10 - thick, CR * 2, thick);
      const speed = 40 * p.clearance;
      for (let i = 0; i < 12; i++) { const x = CX + CR - ((t * speed + i * 31) % (CR * 2)); dot(ctx, x, CY - 16 - (i % 4) * (thick / 5), 3.5, i % 5 === 0 ? '#3d2a20' : COL.dust); }
      if (v.smoke) for (let i = 0; i < 10; i++) dot(ctx, CX - CR + (i * 37) % (CR * 2), CY - 30 - (i % 3) * 6, 4, '#2a2018');
      ctx.fillStyle = '#e8eefc'; ctx.font = '600 13px system-ui'; ctx.textAlign = 'left';
      ctx.fillText('Mucus moves this way ←', CX - CR + 26, CY - thick - 30); ctx.fillStyle = '#5a4a3a'; ctx.fillText('Cartilage ring', CX - 40, CY + 130);
    },
    // Bronchiole cross-section: smooth muscle ring, lining, mucus
    bronchiole(ctx, v) {
      const p = v.parts, t = v.t;
      ctx.fillStyle = '#e2a0b0'; ctx.fillRect(CX - CR, CY - CR, CR * 2, CR * 2);
      const outer = 120, muscleR = 108 - p.squeeze * 28, lining = muscleR - 14 - p.swelling * 24;
      const air = Math.max(10, lining - 6 - Math.min(26, p.buildup * 4));
      dot(ctx, CX, CY, outer, '#c46a80');
      ctx.strokeStyle = p.squeeze > 0.2 ? '#ff6b4a' : '#b84a5e'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(CX, CY, muscleR, 0, Math.PI * 2); ctx.stroke();
      dot(ctx, CX, CY, lining, p.swelling > 0.3 ? '#f07a92' : '#f2b4c2');
      dot(ctx, CX, CY, air + Math.min(26, p.buildup * 4), p.sticky > 1.5 ? COL.mucusThick : COL.mucus);
      dot(ctx, CX, CY, air, COL.air);
      for (let i = 0; i < 8; i++) { const a = t * 1.5 + i; dot(ctx, CX + Math.cos(a) * air * 0.55, CY + Math.sin(a * 1.3) * air * 0.55, 3, i % 2 ? COL.o2 : '#9aa7c2'); }
      ctx.fillStyle = '#e8eefc'; ctx.font = '600 12px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('Smooth muscle', CX, CY - muscleR - 14); ctx.fillText('Air', CX, CY + 4);
    },
    // Alveolus with its capillary: O2 in, CO2 out
    alveolus(ctx, v) {
      const p = v.parts, t = v.t;
      ctx.fillStyle = '#d98aa0'; ctx.fillRect(CX - CR, CY - CR, CR * 2, CR * 2);
      // capillary along the bottom
      ctx.fillStyle = '#7a1a2c'; ctx.fillRect(CX - CR, CY + 70, CR * 2, 46);
      for (let i = 0; i < 6; i++) { const x = CX - CR + ((t * 40 + i * 64) % (CR * 2 + 40)) - 20; ctx.fillStyle = i % 2 ? '#ff4a3a' : '#b0203a'; ctx.beginPath(); ctx.ellipse(x, CY + 93, 16, 11, 0, 0, Math.PI * 2); ctx.fill(); }
      const sacs = p.surface < 0.6 ? [[CX, CY - 30, 105]] : [[CX - 70, CY - 30, 56], [CX + 40, CY - 50, 62], [CX - 10, CY + 20, 46], [CX + 95, CY + 20, 40]];
      sacs.forEach(([x, y, r], i) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = p.fluid > 0 && i % 2 === 0 ? 'rgba(220,200,110,.95)' : COL.air; ctx.fill();
        ctx.strokeStyle = '#ffd6e0'; ctx.lineWidth = p.thick > 1.3 ? 6 : 2.5; ctx.stroke();
      });
      if (p.surface < 0.6) { ctx.strokeStyle = 'rgba(255,214,224,.5)'; ctx.setLineDash([4, 6]); [[CX - 40, CY - 80, CX - 30, CY + 30], [CX + 40, CY - 110, CX + 50, CY]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }); ctx.setLineDash([]); }
      // gases crossing the wall
      const rate = Math.max(0.15, p.surface * (1 - p.fluid) / p.thick);
      for (let i = 0; i < 10; i++) {
        const ph = (t * 0.6 * rate + i / 10) % 1;
        dot(ctx, CX - 110 + i * 24, CY + 10 + ph * 80, 4, COL.o2);
        dot(ctx, CX - 98 + i * 24, CY + 92 - ph * 80, 4, COL.co2);
      }
      ctx.fillStyle = '#e8eefc'; ctx.font = '600 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Capillary', CX, CY + 132);
    },
    // Diaphragm and ribs: in and out
    diaphragm(ctx, v) {
      const full = v.full || 0, dome = 60 * (1 - full) + 18;
      ctx.fillStyle = '#20183a'; ctx.fillRect(CX - CR, CY - CR, CR * 2, CR * 2);
      // ribs move up and out
      ctx.strokeStyle = 'rgba(240,230,210,.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const y = CY - 90 + i * 34 - full * 8 * (1 + i * 0.3), sp = 112 + full * 10; ctx.beginPath(); ctx.moveTo(CX - sp, y + 26); ctx.quadraticCurveTo(CX, y - 14, CX + sp, y + 26); ctx.stroke(); }
      // two lungs fill the space above the diaphragm
      [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(CX + s * 52, CY - 4 + full * 8, 44 + full * 6, 82 + full * 14, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(240,168,184,.7)'; ctx.fill(); });
      ctx.fillStyle = '#d996a6'; ctx.fillRect(CX - 5, CY - 150, 10, 80);
      // diaphragm dome
      const base = CY + 112;
      ctx.strokeStyle = '#e0607a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(CX - CR, base + 8); ctx.quadraticCurveTo(CX, base - dome * 2, CX + CR, base + 8); ctx.stroke();
      // arrow
      const up = !v.breathingIn; ctx.strokeStyle = '#ffd36b'; ctx.fillStyle = '#ffd36b'; ctx.lineWidth = 4;
      const ax = CX + 100, y0 = base - 40, y1 = up ? y0 - 34 : y0 + 34;
      ctx.beginPath(); ctx.moveTo(ax, y0); ctx.lineTo(ax, y1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax - 8, y1 + (up ? 8 : -8)); ctx.lineTo(ax + 8, y1 + (up ? 8 : -8)); ctx.lineTo(ax, y1); ctx.fill();
    }
  };

  // Gas molecules and the hero
  function molecule(ctx, x, y, kind, hero) {
    ctx.save();
    if (hero) { ctx.shadowColor = '#fff'; ctx.shadowBlur = 14; }
    const c = kind === 'o2' ? COL.o2 : kind === 'co2' ? COL.co2 : COL.dust;
    if (kind === 'o2') { dot(ctx, x - 3.5 * (hero ? 1.6 : 1), y, hero ? 6 : 3.4, c); dot(ctx, x + 3.5 * (hero ? 1.6 : 1), y, hero ? 6 : 3.4, c); }
    else if (kind === 'co2') { dot(ctx, x, y, hero ? 6.5 : 3.6, '#555'); dot(ctx, x - 7 * (hero ? 1.5 : 1), y, hero ? 5 : 3, c); dot(ctx, x + 7 * (hero ? 1.5 : 1), y, hero ? 5 : 3, c); }
    else dot(ctx, x, y, hero ? 6 : 2.6, c);
    if (hero) { ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }

  const HOTSPOTS = {
    nose: { x: 400, y: 108, r: 28, name: 'Nasal cavity' }, mouth: { x: 420, y: 166, r: 22, name: 'Mouth' },
    oeso: { x: 282, y: 262, r: 22, name: 'Oesophagus (food pipe)' }, trachea: { x: 300, y: 285, r: 28, name: 'Trachea' },
    bronchi: { x: 345, y: 360, r: 26, name: 'Bronchus' }, bronchioles: { x: 450, y: 450, r: 40, name: 'Bronchioles' },
    alveoli: { x: ALV.x, y: ALV.y, r: 22, name: 'Alveoli' }, diaphragm: { x: 300, y: 590, r: 34, name: 'Diaphragm' }
  };
  function hotRing(ctx, h, t, state) {
    ctx.save();
    const col = state === 'right' ? '120,240,170' : state === 'wrong' ? '255,120,110' : '120,220,255';
    ctx.strokeStyle = `rgba(${col},${0.55 + 0.3 * Math.sin(t * 4)})`; ctx.lineWidth = 3; ctx.setLineDash(state ? [] : [6, 5]);
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }

  root.BreathDraw = { W, H, ROUTE, MOUTH_ROUTE, CROWD, TREE, TIPS, ALV, HOTSPOTS, COL, at, partOf, render, labels, molecule, hotRing, dot };
})(typeof self !== 'undefined' ? self : this);
