// Dichotomous Key Lab: draws one key in seven layouts, and slides each choice from its old place to its new one,
// so students can see that it is the same key. Each pair of choices keeps its colour in every layout.
(function (root) {
  'use strict';
  const M = root.KeyModel, S = root.Stage, PX = root.KeyPics, N = 48, TAU = Math.PI * 2;
  const TINT = ['#cfeaf2', '#ffe3b8', '#d9ecc4', '#f6d3e2', '#dcd8f7', '#fdeea6', '#c9ece0', '#f8d2c2'], INK = '#14242e', GOLD = '#ffd166';
  const calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- text that fits ------------------------------------------------------------------------------------------
  const memo = {};
  function wrap(c, t, w) { const out = []; let cur = ''; t.split(' ').forEach(x => { const n = cur ? cur + ' ' + x : x; if (c.measureText(n).width > w && cur) { out.push(cur); cur = x; } else cur = n; }); out.push(cur); return out; }
  function fit(t, w, h, max, weight) {
    const k = [t, w | 0, h | 0, max, weight].join('|'); if (memo[k]) return memo[k];
    const c = S.ctx; let size = max, lines;
    for (; size >= 9; size -= 0.5) { c.font = `${weight} ${size}px system-ui, sans-serif`; lines = wrap(c, t, w); if (lines.length * size * 1.16 <= h && lines.every(l => c.measureText(l).width <= w + 1)) break; }
    return (memo[k] = { size: Math.max(9, size), lines });
  }

  // ---- where everything goes ----------------------------------------------------------------------------------------
  // Each spot: { box: [x, y, w, h], fan: [cx, cy, r1, r2, a1, a2] (circle only), at: [cx, cy, w, h, turn] for the words, row: words beside the picture }
  const isEnd = c => !!(c.item || c.open);
  function tidy(cards) {
    // Gives every end its own slot, and puts each other card over the middle of its ends.
    const kids = p => cards.filter(c => c.parent === p), pos = {}; let n = 0, deep = 0;
    const walk = c => { deep = Math.max(deep, c.depth); if (isEnd(c)) { pos[c.path] = [n, n]; n++; } else { const k = kids(c.path); k.forEach(walk); pos[c.path] = [pos[k[0].path][0], pos[k[1].path][1]]; } };
    kids('').forEach(walk); return { pos, n, deep, kids };
  }
  const LAY = {
    tree(cards, [X, Y, W, H]) {
      const { pos, n, deep } = tidy(cards), sw = W / n, lh = (H - 34) / deep, gap = lh > 110 ? 30 : 20, out = {};
      cards.forEach(c => { const [a, b] = pos[c.path], w = Math.min(sw * (b - a + 1) - 10, isEnd(c) ? 170 : 200), h = isEnd(c) ? Math.min(lh - gap, 150) : Math.min(lh - gap, 62); const x = X + sw * (a + b + 1) / 2 - w / 2, y = Y + 34 + gap + lh * (c.depth - 1); out[c.path] = { box: [x, y, w, h] }; });
      out.root = [X + sw * (pos.a[0] + pos.b[1] + 1) / 2, Y + 17]; return out;
    },
    side(cards, [X, Y, W, H]) {
      const { pos, n, deep } = tidy(cards), sh = H / n, gap = 26, cw = (W - 30) / deep, out = {};
      cards.forEach(c => { const [a, b] = pos[c.path], h = Math.min(sh - 8, 88), w = cw - gap; out[c.path] = { box: [X + 30 + gap + cw * (c.depth - 1), Y + sh * (a + b + 1) / 2 - h / 2, w, h], row: w > 170 }; });
      out.root = [X + 18, Y + sh * (pos.a[0] + pos.b[1] + 1) / 2]; return out;
    },
    nested(cards, [X, Y, W, H]) {
      const { deep, kids } = tidy(cards), order = [], out = {}, walk = p => kids(p).forEach(c => { order.push(c); walk(c.path); }); walk('');
      const rh = Math.min(H / order.length, 58), ind = Math.min(56, W * 0.3 / deep), w = Math.min(W - ind * (deep - 1), 640), x0 = X + (W - w - ind * (deep - 1)) / 2, y0 = Y + (H - rh * order.length) / 2;
      order.forEach((c, i) => { out[c.path] = { box: [x0 + ind * (c.depth - 1), y0 + rh * i, w, rh - 6], row: true, num: true }; }); return out;
    },
    table(cards, [X, Y, W, H]) {
      const rows = [...cards].sort((a, b) => a.step - b.step || (a.side > b.side ? 1 : -1)), steps = rows.length / 2, rh = Math.min((H - 34) / (rows.length + steps * 0.18), 54), w = Math.min(W, 800), x = X + (W - w) / 2, used = rh * (rows.length + steps * 0.18) + 30, y0 = Y + (H - used) / 2 + 30, out = {};
      rows.forEach((c, i) => { out[c.path] = { box: [x, y0 + rh * i + rh * 0.18 * (c.step - 1), w, rh - 2], cols: true, num: true }; }); out.head = [x, y0 - 17, w]; return out;
    },
    boxes(cards, [X, Y, W, H]) {
      const { kids, pos } = tidy(cards), out = {}, size = c => pos[c.path][1] - pos[c.path][0] + 1;
      const put = (p, x, y, w, h) => {
        const [a, b] = kids(p), across = w > h * 1.05, g = 8, f = Math.max(0.3, Math.min(0.7, size(a) / (size(a) + size(b))));
        [[a, 0, f], [b, f, 1 - f]].forEach(([c, s, k]) => {
          const r = across ? [x + w * s + (s ? g / 2 : 0), y, w * k - g / 2, h] : [x, y + h * s + (s ? g / 2 : 0), w, h * k - g / 2];
          if (isEnd(c)) out[c.path] = { box: r, row: r[2] > r[3] * 1.7 && r[3] < 92 };
          else { const hh = r[2] < 210 ? 36 : 26; out[c.path] = { box: r, at: [r[0] + r[2] / 2, r[1] + hh / 2 + 2, r[2] - 16, hh, 0] }; put(c.path, r[0] + 9, r[1] + hh + 4, r[2] - 18, r[3] - hh - 13); }
        });
      }; put('', X, Y, W, H); return out;
    },
    circle(cards, [X, Y, W, H]) {
      const { pos, n, deep } = tidy(cards), cx = X + W / 2, cy = Y + H / 2, R = Math.min(W, H) / 2, r0 = Math.min(38, R * 0.14), dr = (R - r0) / deep, out = {};
      cards.forEach(c => {
        const [a, b] = pos[c.path], t = -Math.PI / 2, a1 = t + TAU * a / n, a2 = t + TAU * (b + 1) / n, r1 = r0 + dr * (c.depth - 1), r2 = isEnd(c) ? R : r1 + dr, m = (a1 + a2) / 2, rm = (r1 + r2) / 2 + (isEnd(c) ? (r2 - r1) * 0.05 : 0), half = Math.min((a2 - a1) / 2, 0.8);
        let turn = m + Math.PI / 2; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); if (Math.abs(turn) > Math.PI / 2 + 0.01) turn += Math.PI;
        // Straight words in a curved slice: keep the far corners inside the outer edge.
        const reach = Math.min(r2 - 4, rm + (r2 - r1) * (isEnd(c) ? 0.36 : 0.24)), w = Math.max(40, Math.min(2 * rm * Math.sin(half) - 12, 2 * Math.sqrt(r2 * r2 - reach * reach), 250)); out[c.path] = { box: [cx + rm * Math.cos(m) - 40, cy + rm * Math.sin(m) - 20, 80, 40], fan: [cx, cy, r1 + 1.5, r2 - 1.5, a1 + 1.5 / rm, a2 - 1.5 / rm], at: [cx + rm * Math.cos(m), cy + rm * Math.sin(m), w, r2 - r1 - (r2 - r1 > 100 ? 36 : 10), turn] };
      }); out.root = [cx, cy]; return out;
    },
    one(cards, [X, Y, W, H], o) {
      const path = o.path || '', out = {}, end = cards.find(c => c.path === path && isEnd(c)); const n = path.length;
      cards.forEach(c => {
        const d = c.depth;
        if (end === c) out[c.path] = { box: [X + W / 2 - 190, Y + 130, 380, H - 170] };
        else if (path.startsWith(c.path)) { const w = Math.min(190, (W - 40) / Math.max(3, n)); out[c.path] = { box: [X + 10 + (w + 8) * (d - 1), Y + 10, w, 62] }; }
        else if (c.parent === path) out[c.path] = { box: [X + 30 + (c.side === 'b' ? (W - 40) / 2 : 0), Y + 150, (W - 80) / 2, H - 240] };
        else { const up = c.path.startsWith(path) ? 0 : 1; out[c.path] = { box: [X + W / 2 - 40, up ? Y - 90 : Y + H + 60, 80, 40], gone: true }; }
      }); out.ask = !end; return out;
    },
  };

  const edge = s => {
    const p = [];
    if (s.fan) { const [cx, cy, r1, r2, a1, a2] = s.fan, h = N / 2; for (let i = 0; i < h; i++) { const a = a1 + (a2 - a1) * i / (h - 1); p.push([cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)]); } for (let i = 0; i < h; i++) { const a = a2 + (a1 - a2) * i / (h - 1); p.push([cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]); } return p; }
    // Rounded box with the same number of points as a slice, 12 for each corner.
    const [x, y, w, h] = s.box, r = Math.min(9, h / 2, w / 2), q = N / 4;
    [[x + r, y + r, Math.PI], [x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2]].forEach(([cx, cy, a]) => { for (let i = 0; i < q; i++) { const b = a + Math.PI / 2 * i / (q - 1); p.push([cx + r * Math.cos(b), cy + r * Math.sin(b)]); } }); return p;
  };
  const trace = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };

  // ---- a viewer remembers where each choice was drawn last ----------------------------------------------------------------
  // o: { view, cards, path, next: show the live pair, pics, nums, mark: { path: 'good' | 'bad' }, sel, quiet: don't fade the rest }
  function viewer(area) {
    const live = {}; let cur = '', spots = {}, order = [], since = 0;
    function draw(dt, o) {
      const c = S.ctx, cards = o.cards; since += dt; if (cur !== o.view) { cur = o.view; since = 0; }
      spots = LAY[o.view](cards, area, o); order = [...cards].sort((a, b) => a.depth - b.depth);
      const k = calm || !S.started ? 1 : 1 - Math.exp(-6.5 * dt), mix = (a, b) => a + (b - a) * k;
      Object.keys(live).forEach(p => { if (!spots[p]) delete live[p]; });
      order.forEach(d => {
        const s = spots[d.path], pts = edge(s), at = s.at || [s.box[0] + s.box[2] / 2, s.box[1] + s.box[3] / 2, s.box[2] - 12, s.box[3] - 8, 0]; let l = live[d.path];
        if (!l) { const from = live[d.parent]; l = live[d.path] = { pts: pts.map((p, i) => (from ? [...from.pts[i]] : [...p])), at: from ? [...from.at] : [...at], a: 0, box: from ? [...from.box] : [...s.box] }; }
        l.pts.forEach((p, i) => { p[0] = mix(p[0], pts[i][0]); p[1] = mix(p[1], pts[i][1]); }); l.at = l.at.map((v, i) => mix(v, at[i])); l.box = l.box.map((v, i) => mix(v, s.box[i])); l.a = mix(l.a, s.gone ? 0 : 1);
      });
      const following = o.path !== undefined, on = p => following && o.path.startsWith(p), nextUp = d => following && o.next && d.parent === o.path;
      lines(c, o, on);
      order.forEach(d => {
        const l = live[d.path], s = spots[d.path]; if (l.a < 0.02) return;
        const lit = on(d.path), up = nextUp(d), out = following && !lit && !up && !d.path.startsWith(o.path) && !o.quiet, mark = o.mark && o.mark[d.path];
        c.save(); c.globalAlpha = l.a * (out ? 0.38 : 1); trace(c, l.pts); c.fillStyle = TINT[(d.step - 1) % TINT.length]; c.fill();
        if (d.open) { c.setLineDash([7, 5]); c.strokeStyle = o.sel === d.path ? '#d9480f' : '#8a5a00'; c.lineWidth = o.sel === d.path ? 5 : 2.5; c.stroke(); c.setLineDash([]); }
        else { c.strokeStyle = 'rgba(10,25,35,.35)'; c.lineWidth = 1.2; c.stroke(); }
        if (mark || lit || up) { c.lineJoin = 'round'; c.strokeStyle = mark === 'good' ? '#4cd07d' : mark === 'bad' ? '#ff8a5c' : lit ? GOLD : `rgba(255,255,255,${0.65 + 0.35 * Math.sin(S.clock * 4)})`; c.lineWidth = lit || mark ? 5 : 4; c.stroke(); }
        words(c, d, s, l, o); c.restore();
      });
      if (o.view === 'table' && since > 0.35) { const [x, y, w] = spots.head; S.text('Step', x + 12, y, 15, '#bcd3e0', 'left', 700); S.text('Statement', x + w * 0.12, y, 15, '#bcd3e0', 'left', 700); S.text('Go to', x + w * 0.62, y, 15, '#bcd3e0', 'left', 700); }
      if (o.view === 'one' && spots.ask) S.text('Which one fits?', area[0] + area[2] / 2, area[1] + 118, 24, '#fff', 'center', 750);
    }
    // Lines between the choices, drawn from wherever the cards are right now.
    function lines(c, o, on) {
      const v = o.view; if (!['tree', 'side', 'nested', 'circle'].includes(v)) return;
      c.save(); c.globalAlpha = Math.min(1, since * 1.6);
      if (v === 'circle') { const [x, y] = spots.root; S.dot(x, y, 24, 'rgba(255,255,255,.14)'); S.text('Start', x, y, 13, '#fff', 'center', 750); c.restore(); return; }
      if (v !== 'nested') { const [x, y] = spots.root; S.box(x - (v === 'tree' ? 34 : 17), y - 15, v === 'tree' ? 68 : 34, 30, 15, '#2f6f8f'); S.text(v === 'tree' ? 'Start' : 'Go', x, y, 15, '#fff', 'center', 750); }
      [false, true].forEach(pass => order.forEach(d => {
        const lit = on(d.path); if (lit !== pass) return; const b = live[d.path].box, p = d.parent ? live[d.parent].box : null; let q;
        if (v === 'tree') { const x1 = p ? p[0] + p[2] / 2 : spots.root[0], y1 = p ? p[1] + p[3] : spots.root[1] + 15, x2 = b[0] + b[2] / 2, y2 = b[1], m = y2 - 11; q = [[x1, y1], [x1, m], [x2, m], [x2, y2]]; }
        else if (v === 'side') { const x1 = p ? p[0] + p[2] : spots.root[0] + 17, y1 = p ? p[1] + p[3] / 2 : spots.root[1], x2 = b[0], y2 = b[1] + b[3] / 2, m = x2 - 12; q = [[x1, y1], [m, y1], [m, y2], [x2, y2]]; }
        else { if (!p) return; const x = p[0] + 16; q = [[x, p[1] + p[3]], [x, b[1] + b[3] / 2], [b[0], b[1] + b[3] / 2]]; }
        S.line(q, lit ? GOLD : 'rgba(190,215,230,.6)', lit ? 5 : 2.5);
      })); c.restore();
    }
    function words(c, d, s, l, o) {
      const [cx, cy, , , turn] = l.at, t = s.at || [0, 0, s.box[2] - 12, s.box[3] - 8], w = t[2], h = t[3], end = d.item ? M.nameOf(d.item) : null, num = d.step + d.side, txt = (t, x, y, sz, col, al, wt) => S.text(t, x, y, sz, col, al, wt);
      const pics = d.open || (d.item && o.pics ? [d.item] : []), left = d.open ? `${d.open.length} to sort` : null; c.translate(cx, cy); c.rotate(turn);
      if (s.cols) {
        const x = -s.box[2] / 2, sz = Math.min(18, h * 0.62), W = s.box[2]; txt(num, x + 12, 0, sz, INK, 'left', 800); const f = fit(d.s, W * 0.48, h, sz, 600); f.lines.forEach((r, i) => txt(r, x + W * 0.12, (i - (f.lines.length - 1) / 2) * f.size * 1.16, f.size, INK, 'left', 600));
        const gx = x + W * 0.62; if (d.go) txt(`Step ${d.go}`, gx, 0, sz, '#0a4a52', 'left', 750); else { pics.slice(0, 6).forEach((p, i) => PX.draw(c, p, gx + h * 0.55 + i * h * 0.95, 0, h * 1.02)); const off = pics.length ? h * 0.95 * Math.min(6, pics.length) + 14 : 0; if (end) txt(end, gx + off, 0, sz, INK, 'left', 800); }
        return;
      }
      if (s.row) {
        let x = -w / 2 + 2; if (s.num || o.nums) { txt(num, x, 0, Math.min(17, h * 0.7), 'rgba(20,36,46,.75)', 'left', 800); x += 34; }
        const ps = Math.min(h + 4, 56), pw = pics.length ? Math.min(ps * 0.92 * pics.length, w * 0.45) : 0, bits = end || left, tw = w - (x + w / 2);
        if (h < 48) { const share = bits || pw ? 0.56 : 1, f = fit(d.s, tw * share - 6, h, 18, 600); f.lines.forEach((r, i) => txt(r, x, (i - (f.lines.length - 1) / 2) * f.size * 1.16, f.size, INK, 'left', 600)); if (end) { const e = fit(end, tw * 0.44 - pw - 6, h, 18, 800); e.lines.forEach((r, i) => txt(r, w / 2 - pw - 4, (i - (e.lines.length - 1) / 2) * e.size * 1.1, e.size, INK, 'right', 800)); } }
        else { const room = tw - pw - 6, f = fit(d.s, room, bits && end ? h * 0.6 : h, 17, 600), e = end ? fit(end, room, h * 0.4, 17, 800) : null, tot = f.lines.length * f.size * 1.16 + (e ? e.lines.length * e.size * 1.2 : 0); let y = -tot / 2; f.lines.forEach(r => { txt(r, x, y + f.size * 0.58, f.size, INK, 'left', 600); y += f.size * 1.16; }); if (e) e.lines.forEach(r => { txt(r, x, y + e.size * 0.6, e.size, INK, 'left', 800); y += e.size * 1.2; }); }
        pics.forEach((p, i) => PX.draw(c, p, w / 2 - pw + (i + 0.5) * pw / pics.length, 0, Math.min(ps, h + 4))); return;
      }
      // Stacked: number, statement, picture, name.
      const label = o.nums ? `${num}  ${d.s}` : d.s, big = o.view === 'one' && h > 120, top = big ? 30 : 17, tight = end && !big && fit(end, w, 20, 17, 800).size < 13, nameH = end ? (big ? 40 : tight ? 34 : 20) : 0; let ph = pics.length ? h - nameH - (big ? 74 : 38) : 0; if (ph < 22) ph = 0;
      const e = end ? fit(end, w, nameH, big ? 28 : 17, 800) : null; if (ph && d.open) ph = Math.min(ph, 60);
      const f = fit(label, w, h - ph - nameH, top, 600), sh = f.lines.length * f.size * 1.16; ph = ph ? Math.min(h - sh - nameH, w, big ? 260 : 96) : 0; const tot = sh + ph + nameH; let y = -tot / 2;
      f.lines.forEach(r => { txt(r, 0, y + f.size * 0.58, f.size, INK, 'center', 600); y += f.size * 1.16; });
      if (ph) { const n = pics.length, g = Math.min(ph, w / n); pics.forEach((p, i) => PX.draw(c, p, (i - (n - 1) / 2) * g, y + ph / 2, Math.min(ph, g * 1.05))); y += ph; }
      if (e) e.lines.forEach((r, i) => txt(r, 0, y + nameH / 2 + (i - (e.lines.length - 1) / 2) * e.size * 1.1, e.size, INK, 'center', 800));
    }
    function hit(x, y) { const c = S.ctx; for (let i = order.length - 1; i >= 0; i--) { const l = live[order[i].path]; if (!l || l.a < 0.5) continue; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); trace(c, l.pts); const ok = c.isPointInPath(x, y); c.restore(); if (ok) return order[i].path; } return null; }
    return { draw, hit, spots: () => spots };
  }
  root.KeyView = { viewer, fit, GOLD, INK, LAY, TINT };
})(window);
