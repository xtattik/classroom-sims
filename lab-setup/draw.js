// Lab Setup Builder: the flat scientific diagram, as SVG text. Lines only, no shading, open tops left open.
(function (root) {
  const K = root.LabKit, M = root.LabModel;
  const f = n => (Math.round(n * 100) / 100).toString();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const INK = '#111';
  // Fill colours used only when "Colour" is on. Otherwise solid things are white and containers are see-through.
  const TINT = { iron: '#8b9299', metal: '#d3d9de', metalDark: '#7b858e', brass: '#e9c767', wood: '#e3bf8c', woodLight: '#f0d9b1', rubber: '#c9714f', fibre: '#d9d5cc', gauze: '#c8ccd0', clay: '#efe3cc', porcelain: '#fbfbf8',
    plasticBlue: '#8fb7e3', plasticGrey: '#d5dae0', plasticYellow: '#f7d774', red: '#e0554a', black: '#3a3f45', white: '#fff', screen: '#dbe9d5', foam: '#fafafa', poly: '#eef4f7', frost: '#e8f1f5', paper: '#fdfbf3', gel: '#f4e7c3', string: '#c9a86b',
    carbon: '#4a4a4a', copper: '#d98e5b', zinc: '#b9c4cc', silver: '#dfe3e6', magnesium: '#cfd4d8', platinum: '#d9d9d2', flameY: '#ffc94d', flameB: '#8fc3f7', flameCore: '#d5ecff', glow: '#fff2a8', glass: 'none', water: '#e4f2fb' };
  const COLOURS = { clear: ['Clear or colourless', '#cfe8f7'], blue: ['Blue', '#6aaef0'], green: ['Green', '#7fce8f'], yellow: ['Yellow', '#f5dd62'], orange: ['Orange', '#f6ab56'], red: ['Red', '#ea6a63'], pink: ['Pink', '#f3a0c9'], purple: ['Purple', '#a987d9'], brown: ['Brown', '#b0835a'], white: ['White or cloudy', '#eef0f1'], black: ['Black', '#55585c'], grey: ['Grey', '#a9b0b6'], copper: ['Copper colour', '#cf8455'] };
  const hex = (c, d) => (COLOURS[c] || COLOURS[d || 'clear'])[1];

  function item(s, it, o) {
    const g = K.geom(it), sw = o.sw, out = [], hit = [];
    const P = (x, y) => { const w = M.toWorld(it, x, y); return [w[0], -w[1]]; };
    const path = (pts, close) => pts.map((p, i) => (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1])).join('') + (close ? 'Z' : '');
    const put = (d, fill, x) => { x = x || {}; out.push(`<path d="${d}" fill="${fill}" stroke="${x.stroke || INK}" stroke-width="${f(sw * (x.w || 1))}" stroke-linejoin="round" stroke-linecap="round"${x.dash ? ` stroke-dasharray="${f(sw * 3)} ${f(sw * 2.4)}"` : ''}/>`); if (!x.nohit) hit.push(d); };
    const fillOf = q => q.m === 'glass' || q.open ? (o.colour && ['porcelain', 'foam', 'white'].includes(q.m) ? TINT[q.m] : 'none') : q.m === 'liquid' ? (o.colour ? hex(it.p.lc) : '#fff') : q.m === 'solid' ? (o.colour ? hex(it.p.sc, 'white') : '#fff') : o.colour ? TINT[q.m] || '#fff' : '#fff';

    const contents = () => {
      const lq = M.liquid(it);
      if (lq) {
        const poly = lq.poly.map(p => [p[0], -p[1]]);
        if (o.colour) out.push(`<path d="${path(poly, 1)}" fill="${hex(it.p.lc)}" fill-opacity=".75" stroke="none"/>`);
        surface(lq.level, lq.poly);
        if (!o.colour) dashes(lq);
        // A second layer, for a separating funnel with two liquids that don't mix.
        if (it.t === 'sepfunnel' && it.p.vol2) { const y = M.liquidLevel(it, Math.min(M.volume(it), it.p.vol2)); const low = M.clipBelow(M.insidePolygon(it), y); if (o.colour) out.push(`<path d="${path(low.map(p => [p[0], -p[1]]), 1)}" fill="${hex(it.p.lc2, 'blue')}" stroke="none"/>`); surface(y, low); }
      }
      if (it.p.sol && it.p.sol !== 'none' && g.inner && (K.KIT[it.t].ctl || []).includes('sol')) solid();
    };
    const span = (level, poly) => { const xs = poly.filter(p => Math.abs(p[1] - level) < 0.01).map(p => p[0]); return xs.length > 1 ? [Math.min(...xs), Math.max(...xs)] : null; };
    const surface = (level, poly) => { const x = span(level, poly); if (x) out.push(`<path d="M${f(x[0])} ${f(-level)}L${f(x[1])} ${f(-level)}" stroke="${INK}" stroke-width="${f(sw * 0.8)}" fill="none"/>`); };
    // Short broken lines are the usual way to show a liquid in a line drawing.
    const dashes = lq => { const low = Math.min(...lq.poly.map(p => p[1])), step = Math.max(9, sw * 7); let d = '', k = 0;
      for (let y = lq.level - step * 0.8; y > low + 2 && k < 60; y -= step, k++) { const x = span(y, M.clipBelow(M.insidePolygon(it), y)); if (!x || x[1] - x[0] < 5) continue; const w = Math.max(5, sw * 6), gap = w * 1.6; for (let a = x[0] + 3 + (k % 2) * (w + gap) / 2; a + w < x[1] - 2; a += w + gap) d += `M${f(a)} ${f(-y)}h${f(w)}`; }
      out.push(`<path d="${d}" stroke="${INK}" stroke-width="${f(sw * 0.45)}" fill="none"/>`); };
    const solid = () => { const pr = solidShape(it); const fill = o.colour ? hex(it.p.sc, 'white') : '#fff';
      if (it.p.sol === 'lumps') { lumps(it).forEach(c => { const n = 6, pts = []; for (let i = 0; i < n; i++) { const a = (i + c.s) / n * 2 * Math.PI, r = c.r * (0.82 + 0.3 * ((c.s * 7 + i * 3) % 1)); pts.push(P(c.x + r * Math.cos(a), c.y + r * Math.sin(a))); } put(path(pts, 1), fill, { w: 0.8, nohit: 1 }); }); return; }
      const pts = pr.map(q => P(q[0], q[1])).concat(pr.slice().reverse().map(q => P(-q[0], q[1]))); put(path(pts, 1), fill, { w: 0.8, nohit: 1 }); stipple(pr); };
    const stipple = pr => { const h = Math.max(...pr.map(q => q[1])), y0 = pr[0][1], R = Math.max(...pr.map(q => q[0])); let d = '', n = 0; const step = Math.max(3.4, sw * 3);
      for (let y = y0 + step * 0.7; y < h; y += step) for (let x = -R + (n++ % 2) * step / 2; x < R; x += step) { let lim = 0; for (let i = 1; i < pr.length; i++) { const a = pr[i - 1], b = pr[i]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) lim = Math.max(lim, a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } if (Math.abs(x) < lim - 1) { const p = P(x, y); d += `M${f(p[0])} ${f(p[1])}h.01`; } }
      out.push(`<path d="${d}" stroke="${INK}" stroke-width="${f(sw * 0.75)}" stroke-linecap="round" fill="none"/>`); };

    let filled = false;
    g.parts.forEach(q => {
      if (q.only === 3) return;
      const isWall = q.k === 'lathe' && q.open && g.inner;
      if (isWall && !filled) { filled = true; if (Math.abs(it.rot || 0) > 95) out.push(`<path d="${path(M.insidePolygon(it).map(p => [p[0], -p[1]]), 1)}" fill="#fff" stroke="none"/>`); contents(); }
      if (q.k === 'lathe') {
        const X = q.x || 0, L = q.p.map(p => P(X - p[0], p[1])), R = q.p.map(p => P(X + p[0], p[1])), joined = q.p[0][0] === 0, x = { dash: q.dash, w: q.thin ? 0.8 : 1 };
        if (q.open && !joined) { put(path(L), 'none', x); put(path(R), 'none', x); }
        else if (q.open) put(path(L.slice().reverse().concat(R)), fillOf(q), x);
        else put(path(L.slice().reverse().concat(R), 1), q.shell ? (o.colour ? TINT[q.m] || hex(it.p.lc) : 'none') : fillOf(q), x);
        if (q.stipple) stipple(q.p);
      } else if (q.k === 'box') put(path([P(q.x - q.w / 2, q.y), P(q.x + q.w / 2, q.y), P(q.x + q.w / 2, q.y + q.h), P(q.x - q.w / 2, q.y + q.h)], 1), fillOf(q));
      else if (q.k === 'poly') put(path(q.p.map(p => P(p[0], p[1])), 1), fillOf(q));
      else if (q.k === 'disc') put(path(K.arc(q.x, q.y, q.r, 0, 352, 44).map(p => P(p[0], p[1])), 1), fillOf(q));
      else if (q.k === 'line') put(path(q.p.map(p => P(p[0], p[1]))), 'none', { w: q.fine ? 0.5 : 0.8, nohit: 1 });
      else if (q.k === 'rod') { const dx = q.b[0] - q.a[0], dy = q.b[1] - q.a[1], n = Math.hypot(dx, dy), ux = -dy / n * q.r, uy = dx / n * q.r, pts = [P(q.a[0] + ux, q.a[1] + uy), P(q.b[0] + ux, q.b[1] + uy), P(q.b[0] - ux, q.b[1] - uy), P(q.a[0] - ux, q.a[1] - uy)]; if (q.r < sw) put(path([P(q.a[0], q.a[1]), P(q.b[0], q.b[1])]), 'none', { w: Math.max(0.7, q.r * 2 / sw), stroke: o.colour && q.m === 'red' ? '#c62828' : INK }); else put(path(pts, 1), fillOf(q)); }
      else if (q.k === 'pipe') {
        const c = path(q.p.map(p => P(p[0], p[1]))), rr = q.r * 2;
        if (q.fillOnly) { if (o.colour) out.push(`<path d="${c}" fill="none" stroke="${hex(it.p.lc)}" stroke-width="${f(rr)}"/>`); [q.p[0], q.p[q.p.length - 1]].forEach(e => { const a = P(e[0] - q.r, e[1]), b = P(e[0] + q.r, e[1]); out.push(`<path d="${path([a, b])}" stroke="${INK}" stroke-width="${f(sw * 0.8)}"/>`); }); }
        else if (rr < sw * 1.6) put(c, 'none', { w: 1 });
        else { out.push(tubePath(c, rr, sw, o.colour && !q.open && TINT[q.m] !== 'none' ? TINT[q.m] : '#fff')); hit.push(c); }
      } else if (q.k === 'text') {
        const p = P(q.x, q.y); let rot = -(it.rot || 0); if (Math.abs(rot) > 95) rot += 180; const size = q.note ? 14 / (o.scale || 1) : q.size;
        out.push(`<text x="${f(p[0])}" y="${f(p[1])}" font-size="${f(size)}" ${q.note ? 'font-weight="600"' : 'font-weight="600"'} text-anchor="middle" dominant-baseline="central" fill="${o.colour && q.light ? '#fff' : INK}"${rot ? ` transform="rotate(${f(rot)} ${f(p[0])} ${f(p[1])})"` : ''}>${esc(q.s)}</text>`);
        if (q.note) hit.push(path([P(-String(q.s).length * size * 0.28, 0), P(String(q.s).length * size * 0.28, 0)]));
      }
    });
    if (!filled && g.inner) contents();
    if (g.marks2) { let d = ''; g.marks3.forEach(m => { const x = it.t === 'thermometer' ? -m.r : -m.r + 1.4, l = (m.big ? 0.95 : 0.55) * m.r; const a = P(x, m.y), b = P(x + l, m.y); d += path([a, b]); }); out.push(`<path d="${d}" stroke="${INK}" stroke-width="${f(sw * 0.5)}" fill="none"/>`); }
    if (g.angleArc) { const [x, y, a] = g.angleArc, pts = K.arc(x, y, 60, 0, a, 10).map(p => P(p[0], p[1])), t = P(x + 84 * Math.cos(a * Math.PI / 360), y + 84 * Math.sin(a * Math.PI / 360)); out.push(`<path d="${path([P(x, 0), P(x + 90, 0)])}${path(pts)}" fill="none" stroke="${INK}" stroke-width="${f(sw * 0.6)}"/><text x="${f(t[0])}" y="${f(t[1])}" font-size="${f(Math.max(12, 12 / (o.scale || 1)))}" text-anchor="middle" dominant-baseline="central">${a}°</text>`); }
    const pad = Math.max(10, sw * 8);
    return `<g data-id="${it.id}">${out.join('')}${o.live ? hit.map(d => `<path d="${d}" fill="${/Z$/.test(d) || g.inner ? 'transparent' : 'none'}" stroke="transparent" stroke-width="${f(pad)}" pointer-events="${/Z$/.test(d) || g.inner ? 'all' : 'stroke'}"/>`).join('') : ''}</g>`;
  }
  const tubePath = (d, w, sw, fill) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(w + sw)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${f(Math.max(0.2, w - sw))}" stroke-linejoin="round"/>`;

  // The heap of powder in a container, as a profile. Shared with the 3D view.
  function solidShape(it) {
    const pr = K.geom(it).inner, cap = K.geom(it).cap, amt = { small: 0.035, medium: 0.1, large: 0.25 }[it.p.amt || 'small'], vol = Math.max(0.25, Math.min(cap * amt, it.p.amt === 'large' ? 60 : 25)), h = K.heightFor(pr, vol), R = K.radiusAt(pr, h);
    const out = pr.filter(q => q[1] < h).map(q => q.slice()); out.push([R, h]); const bump = Math.min(R * 0.35, 12); for (let i = 1; i <= 6; i++) { const t = 1 - i / 6; out.push([R * t, h + bump * (1 - t * t)]); } return out;
  }
  function lumps(it) {
    const pr = K.geom(it).inner, n = { small: 4, medium: 8, large: 14 }[it.p.amt || 'small'], y0 = pr[0][1], R0 = K.radiusAt(pr, y0 + 5), r = Math.min(6, Math.max(2.2, R0 / 4.5)), out = []; let row = 0, i = 0;
    while (out.length < n && row < 12) { const y = y0 + r * (1 + row * 1.7), R = K.radiusAt(pr, y) - r, fit = Math.max(1, Math.floor(2 * R / (2.1 * r)) + (row ? -row : 1)); const k = Math.min(fit, n - out.length); if (R < 0 || fit < 1) { row++; continue; } for (let j = 0; j < k; j++) { const s = ((i++ * 0.618) % 1); out.push({ x: k === 1 ? 0 : -((k - 1) * 2.1 * r) / 2 + j * 2.1 * r, y, r, s, z: (s - 0.5) * R }); } row++; }
    return out;
  }

  // --- Tubing, wires, string ---------------------------------------------------
  function link(s, l, o) {
    const p = M.linkPath(s, l).map(q => [q[0], -q[1]]), d = p.map((q, i) => (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1])).join(''), r = K.LINKS[l.t].r;
    const col = l.t === 'wire' ? (o.colour ? { red: '#d32f2f', black: '#222', blue: '#1565c0', green: '#2e7d32' }[l.c] || '#222' : INK) : INK;
    const body = l.t === 'tube' ? tubePath(d, r * 2, o.sw, o.colour ? '#e9a27f' : '#fff') : `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(o.sw * (l.t === 'wire' ? 1.5 : 0.8))}" stroke-linecap="round"/>`;
    return `<g data-link="${l.id}">${body}${o.live ? `<path d="${d}" fill="none" stroke="transparent" stroke-width="${f(Math.max(12, o.sw * 9))}" pointer-events="stroke"/>` : ''}</g>`;
  }

  // --- Labels --------------------------------------------------------------------
  // What each label says and where its line points (world coordinates).
  function tags(s) {
    const out = [], push = (key, text, pts, own) => { if (text) out.push(Object.assign({ key, text, pts }, own)); };
    s.items.forEach(it => {
      const g = K.geom(it), p = it.p || {}, both = (x, y) => [M.toWorld(it, x, y), M.toWorld(it, -x, y)];
      const sym = !!g.outer || ['beaker', 'conical', 'thermometer', 'burette', 'stand', 'bung', 'gauze', 'heatmat', 'tripod', 'condenser', 'carrier'].includes(it.t);
      if (it.lab) push(it.id + '', it.name || K.defaultName(it), sym ? both(g.tag[0], g.tag[1]) : [M.toWorld(it, g.tag[0], g.tag[1])], { pos: it.lp, it });
      const lq = M.liquid(it);
      if (p.ln && it.t === 'utube') push(it.id + 'l', p.ln, both(32, 20), { pos: it.lpl, it });
      if (p.ln && (lq || it.t === 'spirit')) {
        if (!lq) push(it.id + 'l', p.ln, both(24, 14), { pos: it.lpl, it });
        else { const lo = Math.min(...lq.poly.map(q => q[1])), y = lo + (lq.level - lo) * (it.t === 'sepfunnel' && p.vol2 ? 0.88 : 0.45), row = M.clipBelow(M.insidePolygon(it), y).filter(q => Math.abs(q[1] - y) < 0.01).map(q => q[0]), a = Math.min(...row), b = Math.max(...row), c = (a + b) / 2, w = (b - a) / 2; push(it.id + 'l', p.ln, [[c + w * 0.55, y], [c - w * 0.55, y]], { pos: it.lpl, it }); }
      }
      if (p.ln2 && p.vol2 && it.t === 'sepfunnel') { const y = M.liquidLevel(it, p.vol2) - 14; push(it.id + 'm', p.ln2, [[it.x + 10, y], [it.x - 10, y]], { pos: it.lpm, it }); }
      if (p.sn && p.sol && p.sol !== 'none' && g.inner) { const y = p.sol === 'lumps' ? lumps(it)[0].y : solidShape(it).slice(-1)[0][1] - 2; const x = p.sol === 'lumps' ? Math.abs(lumps(it)[0].x) : 2; push(it.id + 's', p.sn, both(x, y), { pos: it.lps, it }); }
      if (it.t === 'funnel' && p.paper !== false && it.lab) push(it.id + 'p', 'Filter paper', both(28, 93.5), { pos: it.lpp, it });
    });
    s.links.forEach(l => { if (l.lab) { const p = M.linkPath(s, l), i = l.t === 'string' ? 0.5 : null, m = i ? [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2] : p[Math.floor(p.length * 0.42)]; push('k' + l.id, l.name || K.defaultName(l), [m], { pos: l.lp, it: l }); } });
    return out;
  }
  // Arrange labels in a tidy column on each side, in order of height, so the lines don't cross.
  // Works in any flat coordinates: pts are [x, y] with y down. box = [x0, y0, x1, y1] of the drawing.
  function layout(list, box, size, measure, blocks) {
    const mid = (box[0] + box[2]) / 2, gap = size * 0.5 + 14 / 15 * size, lh = size * 1.55, sides = { l: [], r: [] };
    list.forEach(t => { t.w = measure(t.text); if (t.fixed) return;
      const a = t.pts.length > 1 ? (t.pts[0][0] + t.pts[1][0]) / 2 : t.pts[0][0], y = t.pts[0][1], wide = box[2] - box[0] || 1;
      // Go to the side with fewer things in the way, or the nearer side.
      const way = blocks ? blocks.filter(b => b.id !== t.it.id && y > b.box[1] && y < b.box[3]) : [], L = way.filter(b => b.box[2] < a).length + 1.6 * (a - box[0]) / wide, R = way.filter(b => b.box[0] > a).length + 1.6 * (box[2] - a) / wide; t.side = L < R - 0.02 ? 'l' : 'r'; sides[t.side].push(t); });
    // Even the columns up a little, moving the labels nearest the middle.
    const big = sides.l.length > sides.r.length ? 'l' : 'r', small = big === 'l' ? 'r' : 'l';
    while (sides[big].length > sides[small].length + 3) { const t = sides[big].slice().sort((a, b) => Math.abs(a.pts[0][0] - mid) - Math.abs(b.pts[0][0] - mid))[0]; sides[big] = sides[big].filter(q => q !== t); t.side = small; sides[small].push(t); }
    ['l', 'r'].forEach(k => { const L = sides[k]; L.forEach(t => { t.a = t.pts.slice().sort((a, b) => k === 'r' ? b[0] - a[0] : a[0] - b[0])[0]; });
      L.sort((a, b) => a.a[1] - b.a[1]);
      L.forEach((t, i) => { t.y = Math.max(t.a[1], i ? L[i - 1].y + lh : -1e9); });
      const last = L[L.length - 1], over = last ? last.y - Math.max(last.a[1], box[3]) : 0;
      if (over > 0) { last.y -= over; for (let i = L.length - 2; i >= 0; i--) L[i].y = Math.min(L[i].y, L[i + 1].y - lh); }
      const x = k === 'r' ? box[2] + gap * 1.6 : box[0] - gap * 1.6; L.forEach(t => { t.x = x; });
      // Swap neighbours whose lines cross.
      for (let n = 0; n < 40; n++) { let hit = false; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (cross(L[i], L[j])) { const y = L[i].y; L[i].y = L[j].y; L[j].y = y; const q = L[i]; L[i] = L[j]; L[j] = q; hit = true; } if (!hit) break; }
    });
    list.filter(t => t.fixed).forEach(t => { t.x = t.fixed[0]; t.y = t.fixed[1]; t.a = t.pts.slice().sort((a, b) => Math.hypot(a[0] - t.x, a[1] - t.y) - Math.hypot(b[0] - t.x, b[1] - t.y))[0]; t.side = t.x >= t.a[0] ? 'r' : 'l'; });
    return list;
  }
  function cross(p, q) { const o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), A = p.a, B = [p.x, p.y], C = q.a, D = [q.x, q.y]; return o(A, B, C) * o(A, B, D) < 0 && o(C, D, A) * o(C, D, B) < 0; }

  let ctx = null;
  const textWidth = (t, size) => { ctx = ctx || document.createElement('canvas').getContext('2d'); ctx.font = `500 ${size * 10}px Arial, Helvetica, sans-serif`; return ctx.measureText(t).width / 10; };

  // The whole diagram. scale = screen pixels per mm at the size it will be seen, so lines and labels stay readable.
  // mode: names, blank (a line to write on), numbers, off.
  function diagram(s, o) {
    const sw = 1.7 / o.scale, size = 15 / o.scale, opt = Object.assign({}, o, { sw });
    const order = s.items.slice().sort((a, b) => (a.z - b.z) || (K.KIT[a.t].order - K.KIT[b.t].order) || (a.id - b.id));
    // Bent delivery tubes and links go behind the glassware they join, so ends look pushed on.
    let svg = '';
    const back = order.filter(i => K.KIT[i.t].order < 28), front = order.filter(i => K.KIT[i.t].order >= 28);
    svg += back.map(i => item(s, i, opt)).join('') + (s.links.some(l => l.t !== 'wire') ? s.links.filter(l => l.t !== 'wire').map(l => link(s, l, opt)).join('') : '') + front.map(i => item(s, i, opt)).join('') + s.links.filter(l => l.t === 'wire').map(l => link(s, l, opt)).join('');
    const box = M.allBounds(s) || [-200, 0, 200, 250], B = [box[0], -box[3], box[2], -box[1]], all = B.slice();
    let labels = '', list = [];
    if (o.mode !== 'off') {
      list = layout(tags(s).map(t => Object.assign(t, { pts: t.pts.map(p => [p[0], -p[1]]), fixed: t.pos ? [t.it.x === undefined ? t.pos[0] : t.it.x + t.pos[0], -(t.it.y === undefined ? t.pos[1] : t.it.y + t.pos[1])] : null })), B, size, t => textWidth(t, size), s.items.map(i => { const b = M.bounds(i), rod = K.geom(i).pole; return { id: i.id, box: rod ? [i.x - 5, -b[3], i.x + 5, -b[1]] : [b[0], -b[3], b[2], -b[1]] }; }));
      list.slice().sort((a, b) => a.y - b.y).forEach((t, i) => { t.n = i + 1; });
      list.forEach(t => { const r = t.side === 'r', w = o.mode === 'blank' ? size * 9 : o.mode === 'numbers' ? size * 1.2 : t.w, g = size * 0.3;
        labels += `<g data-tag="${t.key}"><path d="M${f(t.a[0])} ${f(t.a[1])}L${f(t.x)} ${f(t.y)}" stroke="${INK}" stroke-width="${f(sw * 0.6)}"/>` + (o.mode === 'blank' ? `<path d="M${f(t.x)} ${f(t.y)}h${f(r ? w : -w)}" stroke="${INK}" stroke-width="${f(sw * 0.6)}"/>` : `<text x="${f(t.x + (r ? g : -g))}" y="${f(t.y)}" font-size="${f(size)}" font-weight="500" text-anchor="${r ? 'start' : 'end'}" dominant-baseline="central" fill="${INK}">${esc(o.mode === 'numbers' ? t.n : t.text)}</text>`) + (o.live ? `<rect x="${f(r ? t.x : t.x - w - g)}" y="${f(t.y - size * 0.8)}" width="${f(w + g)}" height="${f(size * 1.6)}" fill="transparent" pointer-events="all" style="cursor:move"/>` : '') + '</g>';
        all[0] = Math.min(all[0], r ? t.a[0] : t.x - w - g); all[2] = Math.max(all[2], r ? t.x + w + g : t.a[0]); all[1] = Math.min(all[1], t.y - size); all[3] = Math.max(all[3], t.y + size); });
    }
    return { svg: `<g font-family="Arial, Helvetica, sans-serif">${svg}${labels}</g>`, box: all, core: B, labels: list };
  }
  const bench = (x0, x1, sw) => `<path d="M${f(x0)} 0H${f(x1)}" stroke="${INK}" stroke-width="${f(sw)}"/>`;

  root.LabDraw = { diagram, item, layout, tags, bench, esc, COLOURS, hex, TINT, solidShape, lumps, textWidth };
})(window);
