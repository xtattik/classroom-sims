// Circulation Lab pictures: the body map (heart, lungs, organs, vessels) on a canvas, and the routes cells follow.
// Logical size 1000 x 640; the app scales the canvas for the screen.
//
// The picture is drawn as if you are facing the person, so the RIGHT side of their heart is on the LEFT of the picture.
(function (root) {
  'use strict';
  const W = 1000, H = 640;

  // ── geometry ────────────────────────────────────────────────────────────────
  // Each segment: points, kind (artery, vein, cap = capillaries, chamber), and a name for labels and questions.
  function wave(x0, y0, x1, y1, amp, n) { // a wiggly capillary path between two points
    const pts = [], dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    for (let i = 0; i <= n * 8; i++) {
      const f = i / (n * 8), w = Math.sin(f * n * Math.PI * 2) * amp * Math.sin(f * Math.PI);
      pts.push([x0 + dx * f + nx * w, y0 + dy * f + ny * w]);
    }
    return pts;
  }
  const BEDS = { gut: 300, kidneys: 500, muscle: 700 };
  const SEG = {
    ra:        { kind: 'chamber', name: 'Right atrium', pts: [[405, 312], [440, 312], [452, 335]] },
    tricuspid: { kind: 'chamber', name: 'Right ventricle', pts: [[452, 335], [452, 360], [452, 398], [470, 380], [485, 352]] },
    pa:        { kind: 'artery', name: 'Pulmonary artery', o2: 'low', pts: [[485, 352], [485, 262], [370, 262], [370, 195]] },
    lungcap:   { kind: 'cap', name: 'Lung capillaries', where: 'lungs', pts: wave(370, 195, 630, 195, 30, 6) },
    pv:        { kind: 'vein', name: 'Pulmonary vein', o2: 'high', pts: [[630, 195], [630, 305], [596, 305]] },
    la:        { kind: 'chamber', name: 'Left atrium', pts: [[596, 305], [560, 312], [548, 335]] },
    mitral:    { kind: 'chamber', name: 'Left ventricle', pts: [[548, 335], [548, 360], [548, 405], [575, 405], [596, 400]] },
    aorta:     { kind: 'artery', name: 'Aorta', o2: 'high', pts: [[596, 400], [640, 400], [820, 400]] },
    // brain loop (top)
    brainart:  { kind: 'artery', name: 'Carotid artery', o2: 'high', pts: [[820, 400], [820, 68], [585, 68]] },
    braincap:  { kind: 'cap', name: 'Brain capillaries', where: 'brain', pts: wave(585, 68, 415, 68, 18, 5) },
    brainvein: { kind: 'vein', name: 'Vena cava (top)', o2: 'low', pts: [[415, 68], [180, 68], [180, 298], [405, 298], [405, 312]] },
    // heart muscle's own supply
    corart:    { kind: 'artery', name: 'Coronary artery', o2: 'high', pts: [[610, 400], [610, 440], [585, 458]] },
    corcap:    { kind: 'cap', name: 'Heart muscle capillaries', where: 'heart', pts: wave(585, 458, 425, 458, 8, 5) },
    corvein:   { kind: 'vein', name: 'Coronary vein', o2: 'low', pts: [[425, 458], [392, 440], [392, 330], [405, 318]] },
    // body loop (bottom)
    descaorta: { kind: 'artery', name: 'Aorta', o2: 'high', pts: [[820, 400], [820, 470]] }
  };
  Object.keys(BEDS).forEach(id => {
    const x = BEDS[id], name = { gut: 'Gut', kidneys: 'Kidney', muscle: 'Leg' }[id];
    SEG[id + 'art'] = { kind: 'artery', name: id === 'muscle' ? 'Leg artery' : id === 'kidneys' ? 'Renal artery' : 'Artery to the gut', o2: 'high', pts: [[820, 470], [x, 470], [x, 488]] };
    SEG[id + 'cap'] = { kind: 'cap', name: name + ' capillaries', where: id, pts: wave(x, 488, x, 572, 26, 4) };
    SEG[id + 'vein'] = { kind: 'vein', name: 'Vena cava (bottom)', o2: 'low', pts: [[x, 572], [x, 598], [205, 598], [205, 325], [405, 325], [405, 312]] };
  });
  // The descending aorta reaches each bed: trim the header so artery lines don't double up when drawn.
  const ROUTE_SEGS = {
    brain:   ['ra', 'tricuspid', 'pa', 'lungcap', 'pv', 'la', 'mitral', 'aorta', 'brainart', 'braincap', 'brainvein'],
    heart:   ['ra', 'tricuspid', 'pa', 'lungcap', 'pv', 'la', 'mitral', 'corart', 'corcap', 'corvein'],
    gut:     ['ra', 'tricuspid', 'pa', 'lungcap', 'pv', 'la', 'mitral', 'aorta', 'descaorta', 'gutart', 'gutcap', 'gutvein'],
    kidneys: ['ra', 'tricuspid', 'pa', 'lungcap', 'pv', 'la', 'mitral', 'aorta', 'descaorta', 'kidneysart', 'kidneyscap', 'kidneysvein'],
    muscle:  ['ra', 'tricuspid', 'pa', 'lungcap', 'pv', 'la', 'mitral', 'aorta', 'descaorta', 'muscleart', 'musclecap', 'musclevein']
  };
  // coronary artery starts at the aortic root: route goes LV -> aorta start -> coronary
  SEG.corart.pts = [[596, 400], [610, 400], [610, 440], [585, 458]];

  // Where a plaque sits on each site's artery (a point along that segment, 0..1).
  const PLAQUE_AT = { heart: { seg: 'corart', f: 0.55 }, brain: { seg: 'brainart', f: 0.42 }, muscle: { seg: 'muscleart', f: 0.97 } };

  function buildRoute(organ) {
    const pts = [], cum = [], parts = [];
    let len = 0;
    ROUTE_SEGS[organ].forEach(name => {
      const seg = SEG[name], start = len;
      seg.pts.forEach((p, i) => {
        if (pts.length && i === 0) return; // shared joint
        if (pts.length) len += Math.hypot(p[0] - pts[pts.length - 1][0], p[1] - pts[pts.length - 1][1]);
        pts.push(p); cum.push(len);
      });
      parts.push({ name, seg, start, end: len });
    });
    return { organ, pts, cum, len, parts };
  }
  function at(route, d) { // position along a route at distance d
    d = Math.max(0, Math.min(route.len, d));
    let lo = 0, hi = route.cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (route.cum[m] <= d) lo = m; else hi = m; }
    const a = route.pts[lo], b = route.pts[hi], seglen = route.cum[hi] - route.cum[lo] || 1, f = (d - route.cum[lo]) / seglen;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  function partAt(route, d) { return route.parts.find(p => d <= p.end) || route.parts[route.parts.length - 1]; }
  function segPoint(name, f) { // a point a fraction f along one segment
    const pts = SEG[name].pts; let L = 0; const ls = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); ls.push(l); L += l; }
    let d = f * L;
    for (let i = 1; i < pts.length; i++) { if (d <= ls[i - 1]) { const t = d / ls[i - 1]; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; } d -= ls[i - 1]; }
    return pts[pts.length - 1];
  }

  // ── colours ─────────────────────────────────────────────────────────────────
  // Blood is always red: bright red when full of oxygen, darker red when it has given oxygen away.
  function bloodColour(sat, pale, dark) {
    const f = Math.max(0, Math.min(1, (sat - 0.55) / 0.43));
    let r = 100 + 155 * Math.pow(f, 1.2), g = 10 + 50 * f, b = 52 - 10 * f;
    if (pale) { r = r * 0.75 + 255 * 0.25; g = g * 0.75 + 200 * 0.25; b = b * 0.75 + 200 * 0.25; }
    if (dark) { r *= 0.5; g *= 0.45; b *= 0.55; }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }
  const ORGAN_STYLE = {
    brain:   { c: '#f2a7b8', box: [415, 34, 170, 68], label: 'Brain', lx: 500, ly: 26 },
    heart:   { c: '#c94a5a', label: 'Heart muscle', lx: 505, ly: 486 },
    gut:     { c: '#e9b48a', box: [262, 484, 76, 92], label: 'Stomach and intestines', lx: 300, ly: 622 },
    kidneys: { c: '#b5546a', box: [462, 484, 76, 92], label: 'Kidneys', lx: 500, ly: 622 },
    muscle:  { c: '#d0677a', box: [662, 484, 76, 92], label: 'Leg muscles', lx: 700, ly: 622 }
  };
  const STATUS_TINT = { ok: null, short: 'rgba(255,190,60,.45)', starved: 'rgba(90,110,160,.6)', none: 'rgba(30,34,48,.85)' };

  // ── drawing ─────────────────────────────────────────────────────────────────
  function line(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); }

  // v = view: { t (s), beat (0..1 phase), sim (model result), cond (state), labels, sats: {name: sat}, dim: {organ: band}, plaqueVisible, highlight: [segment names], hot: [hotspot ids] }
  function render(ctx, v) {
    const t = v.t || 0, r = v.sim, c = v.cond;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    // background: dark stage with a soft body glow
    const bg = ctx.createRadialGradient(500, 330, 60, 500, 330, 620);
    bg.addColorStop(0, '#1b2238'); bg.addColorStop(1, '#0a0e1a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // squeeze of the heart (0 relaxed .. 1 squeezed); weak heart squeezes less
    const sq = Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, (v.beat || 0) / 0.38))), 1.5) * (c.weak ? 0.35 : 1);
    const surge = Math.max(0, Math.sin(Math.PI * Math.min(1, ((v.beat || 0) - 0.05) / 0.45))); // pressure surge in arteries

    // organs
    drawLungs(ctx, r, t);
    ['brain', 'gut', 'kidneys', 'muscle'].forEach(id => drawOrgan(ctx, id, v));

    // vessels
    const sats = v.sats || {};
    const vessels = ['brainvein', 'gutvein', 'kidneysvein', 'musclevein', 'corvein', 'pv', 'pa', 'aorta', 'brainart', 'descaorta', 'gutart', 'kidneysart', 'muscleart'];
    vessels.forEach(name => {
      const seg = SEG[name];
      const artery = seg.kind === 'artery';
      let w = artery ? 13 : 12;
      if (artery && !c.hardened) w += surge * 2.2; // a healthy artery stretches with each beat
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // wall
      line(ctx, seg.pts);
      ctx.strokeStyle = artery ? (c.hardened ? '#efe3c2' : '#e8a0a8') : '#a77f95';
      ctx.lineWidth = w + (artery && c.hardened ? 6 : 4);
      ctx.stroke();
      if (artery && c.highBP) { ctx.strokeStyle = `rgba(255,140,40,${0.35 + 0.35 * surge})`; ctx.lineWidth = w + 10; ctx.globalCompositeOperation = 'lighter'; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      // blood
      line(ctx, seg.pts);
      ctx.strokeStyle = bloodColour(sats[name] != null ? sats[name] : (seg.o2 === 'high' ? 0.98 : 0.7), c.anaemia, true);
      ctx.lineWidth = w;
      ctx.stroke();
    });
    // capillary beds
    ['lungcap', 'braincap', 'gutcap', 'kidneyscap', 'musclecap'].forEach(name => {
      const seg = SEG[name];
      line(ctx, seg.pts); ctx.strokeStyle = 'rgba(255,220,230,.55)'; ctx.lineWidth = 7; ctx.stroke();
      const grad = ctx.createLinearGradient(seg.pts[0][0], seg.pts[0][1], seg.pts[seg.pts.length - 1][0], seg.pts[seg.pts.length - 1][1]);
      const s0 = sats[name + '0'] != null ? sats[name + '0'] : 0.7, s1 = sats[name + '1'] != null ? sats[name + '1'] : 0.98;
      grad.addColorStop(0, bloodColour(s0, c.anaemia, true)); grad.addColorStop(1, bloodColour(s1, c.anaemia, true));
      line(ctx, seg.pts); ctx.strokeStyle = grad; ctx.lineWidth = 4; ctx.stroke();
    });

    // heart
    drawHeart(ctx, v, sq);

    // plaque
    if (c.plaque && v.plaqueVisible !== false) drawPlaque(ctx, c.plaque, c.narrow);

    // highlights for questions (pulsing outline on segments/chambers)
    (v.highlight || []).forEach(name => {
      const seg = SEG[name]; if (!seg) return;
      line(ctx, seg.pts); ctx.strokeStyle = `rgba(120,220,255,${0.45 + 0.35 * Math.sin(t * 4)})`; ctx.lineWidth = 22; ctx.globalCompositeOperation = 'lighter'; ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    });

    ctx.restore();
  }

  function drawLungs(ctx, r, t) {
    ctx.save();
    const breathe = 1 + 0.025 * Math.sin(t * 2 * Math.PI / 4.5);
    [[440, 180, -1], [560, 180, 1]].forEach(([x, y, s]) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(breathe, breathe);
      ctx.beginPath();
      ctx.moveTo(s * 18, -70);
      ctx.bezierCurveTo(s * 70, -80, s * 115, -10, s * 108, 45);
      ctx.bezierCurveTo(s * 100, 70, s * 40, 70, s * 12, 52);
      ctx.bezierCurveTo(s * 2, 20, s * 0, -40, s * 18, -70);
      const g = ctx.createRadialGradient(s * 50, 0, 10, s * 50, 0, 120);
      g.addColorStop(0, '#f6b8c6'); g.addColorStop(1, '#c87c92');
      ctx.fillStyle = g; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
      if (r && r.congestion > 0) { ctx.fillStyle = `rgba(120,170,230,${Math.min(0.6, r.congestion * 1.5)})`; ctx.fill(); }
      ctx.restore();
    });
    // windpipe
    ctx.strokeStyle = '#d9c2cc'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    line(ctx, [[500, 100], [500, 128]]); ctx.stroke();
    line(ctx, [[500, 128], [470, 145]]); ctx.stroke(); line(ctx, [[500, 128], [530, 145]]); ctx.stroke();
    ctx.restore();
  }

  // Simple organ shapes (a path each), filled with the organ colour and tinted when short of oxygen.
  function organPath(ctx, id) {
    ctx.beginPath();
    if (id === 'brain') {
      ctx.ellipse(500, 66, 96, 40, 0, 0, Math.PI * 2);
    } else if (id === 'kidneys') {
      [[472, 1], [528, -1]].forEach(([x, s]) => {
        ctx.moveTo(x, 486);
        ctx.bezierCurveTo(x - s * 34, 486, x - s * 38, 572, x, 574);
        ctx.bezierCurveTo(x + s * 18, 574, x + s * 20, 548, x + s * 8, 530);
        ctx.bezierCurveTo(x + s * 20, 512, x + s * 18, 486, x, 486);
      });
    } else if (id === 'gut') {
      ctx.moveTo(266, 492); ctx.bezierCurveTo(300, 478, 342, 490, 336, 520);
      ctx.bezierCurveTo(352, 540, 340, 580, 300, 578); ctx.bezierCurveTo(258, 580, 250, 540, 266, 520);
      ctx.bezierCurveTo(252, 508, 254, 496, 266, 492);
    } else if (id === 'muscle') {
      [[680, 0], [720, 1]].forEach(([x]) => {
        ctx.moveTo(x, 484); ctx.bezierCurveTo(x + 26, 506, x + 22, 556, x, 578); ctx.bezierCurveTo(x - 22, 556, x - 26, 506, x, 484);
      });
    }
  }
  function drawOrgan(ctx, id, v) {
    const st = ORGAN_STYLE[id], band = (v.dim && v.dim[id]) || 'ok';
    ctx.save();
    organPath(ctx, id);
    const g = ctx.createLinearGradient(0, id === 'brain' ? 26 : 484, 0, id === 'brain' ? 106 : 578);
    g.addColorStop(0, st.c); g.addColorStop(1, shade(st.c, -0.3));
    ctx.fillStyle = g; ctx.globalAlpha = 0.72; ctx.fill(); ctx.globalAlpha = 1;
    if (STATUS_TINT[band]) { ctx.fillStyle = STATUS_TINT[band]; ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5; ctx.stroke();
    // details
    ctx.strokeStyle = 'rgba(80,20,40,.35)'; ctx.lineWidth = 2;
    if (id === 'brain') {
      [[430, 50, 470, 40, 455, 70], [470, 90, 520, 82, 505, 58], [540, 40, 580, 52, 560, 78], [520, 30, 500, 50, 470, 62]].forEach(([a, b, c2, d, e, f]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(c2, d, e, f); ctx.stroke(); });
    } else if (id === 'gut') {
      [[300, 545, 14], [285, 560, 9], [318, 560, 9]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); });
    } else if (id === 'muscle') {
      [[680, 0], [720, 1]].forEach(([x]) => { ctx.beginPath(); ctx.moveTo(x, 494); ctx.lineTo(x, 568); ctx.stroke(); });
    }
    ctx.restore();
  }

  function drawHeart(ctx, v, sq) {
    const c = v.cond, big = c.weak ? 1.1 : 1;
    ctx.save();
    ctx.translate(500, 362); ctx.scale(big * (1 - 0.035 * sq), big * (1 - 0.05 * sq)); ctx.translate(-500, -362);
    // outer muscle
    ctx.beginPath();
    ctx.moveTo(398, 285); ctx.lineTo(602, 285); ctx.quadraticCurveTo(610, 285, 608, 300);
    ctx.bezierCurveTo(612, 380, 580, 440, 500, 470); ctx.bezierCurveTo(420, 440, 388, 380, 392, 300);
    ctx.quadraticCurveTo(390, 285, 398, 285); ctx.closePath();
    const hb = v.dim && v.dim.heart;
    const mg = ctx.createLinearGradient(400, 285, 600, 470); mg.addColorStop(0, '#b23a4c'); mg.addColorStop(1, '#7c1f30');
    ctx.fillStyle = mg; ctx.fill();
    if (hb && STATUS_TINT[hb]) { ctx.fillStyle = STATUS_TINT[hb]; ctx.fill(); }
    ctx.strokeStyle = '#3b0d18'; ctx.lineWidth = 2; ctx.stroke();
    // chambers (blood inside)
    const sats = v.sats || {};
    const venous = bloodColour(sats.ra != null ? sats.ra : 0.72, c.anaemia), arterial = bloodColour(sats.la != null ? sats.la : 0.98, c.anaemia);
    const ventSq = sq * 8;
    chamber(ctx, 408, 291, 66, 46, venous);
    chamber(ctx, 526, 291, 66, 46, arterial);
    chamber(ctx, 410 + ventSq * 0.6, 346, 84 - ventSq, 86 - ventSq * 1.4, venous, true);
    chamber(ctx, 506, 346, 84 - ventSq * (c.weak ? 1 : 1.3), 86 - ventSq * 1.4, arterial, true);
    // septum
    ctx.fillStyle = '#5a1422'; ctx.fillRect(496, 290, 8, 160);
    // valves (open when blood moves atrium -> ventricle, i.e. while relaxed)
    const open = 1 - Math.min(1, sq * 3);
    [[441, 341], [559, 341]].forEach(([x, y]) => {
      ctx.strokeStyle = '#f3dfe4'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      line(ctx, [[x - 16, y], [x - 4 - open * 4, y + 6 + open * 6]]); ctx.stroke();
      line(ctx, [[x + 16, y], [x + 4 + open * 4, y + 6 + open * 6]]); ctx.stroke();
    });
    ctx.restore();
    // coronary vessels on the heart surface (drawn after so they sit on top)
    const sat = v.sats || {};
    [['corart', '#e8a0a8', sat.corart != null ? sat.corart : 0.98], ['corvein', '#a77f95', sat.corvein != null ? sat.corvein : 0.4]].forEach(([n, wall, s]) => {
      line(ctx, SEG[n].pts); ctx.strokeStyle = wall; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      line(ctx, SEG[n].pts); ctx.strokeStyle = bloodColour(s, c.anaemia, true); ctx.lineWidth = 6; ctx.stroke();
    });
    line(ctx, SEG.corcap.pts); ctx.strokeStyle = 'rgba(255,220,230,.5)'; ctx.lineWidth = 5; ctx.stroke();
    line(ctx, SEG.corcap.pts); ctx.strokeStyle = bloodColour(0.7, c.anaemia, true); ctx.lineWidth = 2.5; ctx.stroke();
  }
  function chamber(ctx, x, y, w, h, col, vent) {
    ctx.fillStyle = col; rr(ctx, x, y, w, h, vent ? 18 : 12); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  function drawPlaque(ctx, site, narrow) {
    const p = PLAQUE_AT[site], [x, y] = segPoint(p.seg, p.f);
    const pts = SEG[p.seg].pts;
    // direction of the vessel at that point
    const a = segPoint(p.seg, Math.max(0, p.f - 0.02)), b = segPoint(p.seg, Math.min(1, p.f + 0.02));
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const width = p.seg === 'corart' ? 6 : 13;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    if (narrow >= 0.999) {
      ctx.fillStyle = '#4a0d14'; rr(ctx, -9, -width / 2, 18, width, 3); ctx.fill(); // clot fills the gap
    }
    const h = Math.max(1.5, width * Math.min(0.95, narrow));
    ctx.fillStyle = '#f2d36b'; ctx.strokeStyle = '#a98a2a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, width / 2 - h / 2, 11, h / 2 + 1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    void pts;
  }

  function drawLabels(ctx, v) {
    ctx.save();
    ctx.font = '600 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tag = (txt, x, y, col) => {
      const w = ctx.measureText(txt).width + 12;
      ctx.fillStyle = 'rgba(8,12,24,.78)'; rr(ctx, x - w / 2, y - 10, w, 20, 6); ctx.fill();
      ctx.fillStyle = col || '#e8eefc'; ctx.fillText(txt, x, y);
    };
    tag('Lungs', 392, 118, '#ffd2dc');
    tag('Brain', 500, 22);
    tag('Stomach and intestines', 300, 622); tag('Kidneys', 500, 622); tag('Leg muscles', 700, 622);
    ctx.font = '600 11px system-ui, sans-serif';
    tag('Right atrium', 441, 314); tag('Left atrium', 559, 314);
    tag('Right ventricle', 452, 395); tag('Left ventricle', 548, 395);
    tag('Pulmonary artery', 420, 276, '#ffd2dc'); tag('Pulmonary vein', 682, 262, '#ffd2dc');
    tag('Aorta', 715, 388, '#ffd2dc'); tag('Carotid artery', 868, 230, '#ffd2dc');
    tag('Vena cava', 132, 200, '#e0c8d6'); tag('Vena cava', 150, 470, '#e0c8d6');
    tag('Coronary artery', 655, 452, '#ffd2dc');
    tag('Capillaries', 640, 150, '#ffe6ec');
    ctx.restore();
  }

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    r = Math.round(r * (1 + f)); g = Math.round(g * (1 + f)); b = Math.round(b * (1 + f));
    return `rgb(${Math.max(0, Math.min(255, r))},${Math.max(0, Math.min(255, g))},${Math.max(0, Math.min(255, b))})`;
  }

  // A red blood cell (a dimpled disc). load = 0..1 oxygen, hero = the cell the student follows.
  function cell(ctx, x, y, col, size, hero, load) {
    ctx.save(); ctx.translate(x, y);
    if (hero) {
      ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 16;
    }
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, size, size * 0.82, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,225,225,.55)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 0, size * 0.45, size * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    if (hero) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, size + 3, size * 0.82 + 3, 0, 0, Math.PI * 2); ctx.stroke();
      // oxygen "seats" on haemoglobin: 4 dots
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 2;
        ctx.fillStyle = i < Math.round((load || 0) * 4) ? '#8ff3ff' : 'rgba(255,255,255,.18)';
        ctx.beginPath(); ctx.arc(Math.cos(a) * (size + 9), Math.sin(a) * (size * 0.82 + 9), 3.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // little gas particles drifting across a capillary wall: kind 'o2' or 'co2'
  function gas(ctx, x, y, kind, alpha) {
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = kind === 'o2' ? '#8ff3ff' : '#d8d0a8';
    ctx.beginPath(); ctx.arc(x, y, kind === 'o2' ? 3 : 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Hot spots students click when steering the cell (centre + radius in logical units).
  const HOTSPOTS = {
    ra: { x: 441, y: 314, r: 30, name: 'Right atrium' }, rv: { x: 452, y: 395, r: 36, name: 'Right ventricle' },
    la: { x: 559, y: 314, r: 30, name: 'Left atrium' }, lv: { x: 548, y: 395, r: 36, name: 'Left ventricle' },
    pa: { x: 420, y: 262, r: 24, name: 'Pulmonary artery' }, pv: { x: 630, y: 255, r: 24, name: 'Pulmonary vein' },
    aorta: { x: 720, y: 400, r: 26, name: 'Aorta' }, lungs: { x: 500, y: 180, r: 70, name: 'Lungs' },
    brain: { x: 500, y: 66, r: 50, name: 'Brain' }, gut: { x: 300, y: 530, r: 44, name: 'Stomach and intestines' },
    kidneys: { x: 500, y: 530, r: 44, name: 'Kidneys' }, muscle: { x: 700, y: 530, r: 44, name: 'Leg muscles' },
    heartm: { x: 505, y: 458, r: 26, name: 'Heart muscle' }, vc: { x: 205, y: 450, r: 30, name: 'Vena cava' }
  };
  function hotRing(ctx, h, t, state) {
    ctx.save();
    const col = state === 'right' ? '120,240,170' : state === 'wrong' ? '255,120,110' : '120,220,255';
    ctx.strokeStyle = `rgba(${col},${0.55 + 0.3 * Math.sin(t * 4)})`; ctx.lineWidth = 3; ctx.setLineDash(state ? [] : [6, 5]);
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  root.CircDraw = { W, H, SEG, BEDS, ROUTE_SEGS, PLAQUE_AT, HOTSPOTS, buildRoute, at, partAt, segPoint, bloodColour, render, drawLabels, cell, gas, hotRing, rr };
})(typeof self !== 'undefined' ? self : this);
