// Pictures shared by the Data Lab and the Statistics Lab: number lines, dot plots, notebook tables, histograms.
(function (root) {
  'use strict';
  const G = root.Stage, M = root.DataModel;
  const C = { GOLD: '#ffd166', BLUE: '#7cc4ff', RED: '#ff8b75', GREEN: '#7ee0a1', PALE: '#a9c6d8', CARD: '#1b3145', VIOLET: '#c9a7ff', WHITE: '#eef6fb' };
  const ease = p => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;
  // Rounds the way the pages do, and always shows the same number of decimal places.
  const fix = (v, dp) => M.round(v, dp).toFixed(dp || 0).replace('-', '−');

  // A number line. Returns the function that turns a value into an x position.
  function axis(o) {
    const X = v => o.x + (v - o.min) / (o.max - o.min) * o.w, dp = o.dp === undefined ? (String(o.step).split('.')[1] || '').length : o.dp;
    G.line([[o.x, o.y], [o.x + o.w, o.y]], '#7f9fb5', 2);
    for (let v = o.min; v <= o.max + o.step / 1e3; v += o.step) { G.line([[X(v), o.y], [X(v), o.y + 7]], '#7f9fb5', 2); if (o.values !== false) G.text(fix(v, dp) + (o.suffix || ''), X(v), o.y + 22, 17, C.PALE, 'center', 600); }
    if (o.label) G.text(o.label, o.x + o.w / 2, o.y + 48, 18, C.PALE, 'center', 600);
    return X;
  }
  // Works out a tidy number line for some results.
  function scale(values, step, pad) { const lo = Math.min(...values), hi = Math.max(...values), p = pad === undefined ? 0.5 : pad; return { min: Math.max(0, Math.floor((lo - step * p) / step) * step), max: Math.ceil((hi + step * p) / step) * step, step }; }
  // Dots piled up above the line where they are close together. Returns the place of each dot.
  function stack(values, X, y, r) {
    const spots = new Array(values.length), row = [];
    values.map((v, i) => [X(v), i]).sort((a, b) => a[0] - b[0]).forEach(([x, i]) => { let k = 0; while (row[k] !== undefined && x - row[k] < 2 * r + 1) k++; row[k] = x; spots[i] = { x, y: y - r - 3 - k * (2 * r + 2) }; });
    return spots;
  }
  function dots(values, X, y, o) {
    o = o || {}; const r = o.r || 11, spots = stack(values, X, y, r);
    spots.forEach((s, i) => {
      const p = o.t === undefined ? 1 : ease((o.t - i * (o.gap || 0.12)) / 0.5); if (p <= 0) return;
      const yy = s.y - (1 - p) * (o.drop || 160), c = o.colour && o.colour.call ? o.colour(i) : o.colour || C.BLUE, off = o.off && o.off(i);
      G.ctx.globalAlpha = p; if (off) { G.ctx.beginPath(); G.ctx.arc(s.x, yy, r - 1, 0, 7); G.ctx.strokeStyle = C.RED; G.ctx.lineWidth = 3; G.ctx.stroke(); } else G.dot(s.x, yy, r, c);
      if (o.ring && o.ring(i)) { G.ctx.beginPath(); G.ctx.arc(s.x, yy, r + 6, 0, 7); G.ctx.strokeStyle = C.GOLD; G.ctx.lineWidth = 3; G.ctx.stroke(); }
      G.ctx.globalAlpha = 1;
    });
    return spots;
  }
  function pill(t, x, y, size, colour, align) {
    G.ctx.font = `700 ${size}px system-ui, sans-serif`; const w = G.ctx.measureText(t).width + 20, h = size + 14, l = align === 'left' ? x : align === 'right' ? x - w : Math.max(6, Math.min(994 - w, x - w / 2));
    G.box(l, y - h / 2, w, h, h / 2, 'rgba(6,14,24,.86)'); G.text(t, l + w / 2, y + 1, size, colour, 'center', 700);
  }
  // A labelled line through a number line, such as the mean.
  function pin(t, x, y0, y1, colour, dash, below) { G.line([[x, y0], [x, y1]], colour, 3, dash); if (t) pill(t, x, below ? y1 + 16 : y0 - 16, 18, colour); }
  function bracket(x0, x1, y, t, colour) { G.line([[x0, y - 8], [x0, y + 8]], colour, 3); G.line([[x1, y - 8], [x1, y + 8]], colour, 3); G.line([[x0, y], [x1, y]], colour, 3); if (t) pill(t, (x0 + x1) / 2, y, 17, colour); }
  // The balance: a plank with the dots on it and the mean as the point where it balances.
  function balance(x, y, colour) { const c = G.ctx; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 17, y + 30); c.lineTo(x + 17, y + 30); c.closePath(); c.fillStyle = colour; c.fill(); }

  // A page of a lab notebook. rows: [{ cells: [..], strike: column, mark: colour }]. A struck-out value can still be read.
  function notebook(o) {
    const rh = o.rh || 40, h = 50 + rh * (o.rows.length + 1), fs = o.size || 20, c = G.ctx;
    G.box(o.x, o.y, o.w, h, 10, '#fbf6e6'); G.box(o.x, o.y, 12, h, 10, '#c9584c'); G.text(o.title, o.x + 28, o.y + 25, fs, '#7a2f27', 'left', 800);
    const put = (cells, y, head, row) => cells.forEach((t, i) => { if (t === undefined || t === '') return; const x = o.x + 28 + o.cols[i]; G.text(t, x, y, head ? fs - 2 : fs, head ? '#5b4d33' : '#24303a', 'left', head ? 800 : 600); if (row && row.strike === i) { c.font = `600 ${fs}px system-ui, sans-serif`; const w = c.measureText(t).width; G.line([[x - 4, y], [x + w + 4, y]], '#b3261e', 3); } });
    put(o.head, o.y + 50 + rh / 2, true);
    o.rows.forEach((r, i) => { const y = o.y + 50 + rh * (i + 1); G.line([[o.x + 20, y], [o.x + o.w - 10, y]], '#cfc5a5', 1); if (r.mark) G.box(o.x + 16, y + 3, o.w - 26, rh - 5, 6, r.mark); put(r.cells, y + rh / 2, false, r); });
    return { h, rowAt: (px, py) => (px < o.x || px > o.x + o.w ? -1 : (k => (k >= 0 && k < o.rows.length ? k : -1))(Math.floor((py - o.y - 50 - rh) / rh))) };
  }
  // Counts of values in equal boxes. bins: { min, width, n }.
  function hist(values, b, o) {
    const counts = new Array(b.n).fill(0); values.forEach(v => { const k = Math.floor((v - b.min) / b.width + 1e-9); if (k >= 0 && k < b.n) counts[k]++; });
    const top = Math.max(o.top || 1, ...counts), bw = o.w / b.n;
    counts.forEach((c, i) => { if (!c) return; const h = c / top * o.h, mid = b.min + (i + 0.5) * b.width; G.ctx.fillStyle = o.colour.call ? o.colour(mid) : o.colour; G.ctx.fillRect(o.x + i * bw + 1, o.y - h, bw - 2, h); });
    return counts;
  }
  function wrap(t, x, y, size, colour, max, lh) { G.ctx.font = `600 ${size}px system-ui, sans-serif`; const out = []; let row = ''; t.split(' ').forEach(w => { if (G.ctx.measureText(row + ' ' + w).width > max && row) { out.push(row); row = w; } else row = row ? row + ' ' + w : w; }); out.push(row); out.forEach((r, i) => G.text(r, x, y + i * (lh || size * 1.35), size, colour, 'left', 600)); return out.length; }

  // A mode with smaller parts, such as "Move the dots" and "Calculate". ?part=calc opens one directly.
  function parts(mode, list) {
    const q = new URLSearchParams(location.search), want = q.get('mode') === mode && q.get('part'), keys = list.map(p => p[0]); let k = keys.includes(want) ? want : keys[0];
    const cur = () => list.find(p => p[0] === k)[2];
    const go = p => { k = p; const u = new URL(location); u.searchParams.set('part', p); history.replaceState(null, '', u); };
    return {
      draw: dt => cur().draw(dt), move: (x, y) => cur().move && cur().move(x, y), press: (x, y) => cur().press && cur().press(x, y), input: el => cur().input && cur().input(el), drag: (...a) => cur().drag && cur().drag(...a), part: () => k,
      side() { const i = keys.indexOf(k); return `<div class="chips partbar" role="group" aria-label="Parts of this activity">${list.map((p, n) => `<button type="button" class="chip" data-part="${p[0]}" aria-pressed="${p[0] === k}">${n + 1}. ${p[1]}</button>`).join('')}</div>${cur().side(list[i + 1])}`; },
      click(d) { if (d.part && d.part !== k) go(d.part); else if (cur().click) cur().click(d); },
    };
  }
  // A graph with two axes. o: { x, y, w, h, x0, x1, xs, y0, y1, ys, xl, yl } where xs and ys are the steps between numbers. Returns [X, Y].
  function graph(o) {
    const X = v => o.x + (v - o.x0) / (o.x1 - o.x0) * o.w, Y = v => o.y + o.h - (v - o.y0) / (o.y1 - o.y0) * o.h, dp = s => (String(s).split('.')[1] || '').length, c = G.ctx;
    for (let v = o.y0; v <= o.y1 + o.ys / 1e3; v += o.ys) { G.line([[o.x, Y(v)], [o.x + o.w, Y(v)]], 'rgba(127,159,181,.22)', 1); if (o.values !== false) G.text(fix(v, dp(o.ys)), o.x - 10, Y(v), 17, C.PALE, 'right', 600); }
    if (o.xs) for (let v = o.x0; v <= o.x1 + o.xs / 1e3; v += o.xs) { G.line([[X(v), o.y + o.h], [X(v), o.y + o.h + 7]], '#7f9fb5', 2); if (o.values !== false) G.text(fix(v, dp(o.xs)), X(v), o.y + o.h + 22, 17, C.PALE); }
    G.line([[o.x, o.y], [o.x, o.y + o.h], [o.x + o.w, o.y + o.h]], '#7f9fb5', 2);
    if (o.xl) G.text(o.xl, o.x + o.w / 2, o.y + o.h + 50, 18, C.PALE);
    if (o.yl) { c.save(); c.translate(o.x - (o.gap || 66), o.y + o.h / 2); c.rotate(-Math.PI / 2); G.text(o.yl, 0, 0, 18, C.PALE); c.restore(); }
    return [X, Y];
  }
  // Tidy numbers for one axis: { lo, hi, step }.
  function ticks(values, n, zero) { const lo = zero ? 0 : Math.min(...values), hi = Math.max(...values), raw = (hi - lo) / (n || 6), e = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map(k => k * e).find(k => k >= raw), s = M.round(step, 6); return { lo: M.round(Math.floor(lo / s) * s, 6), hi: M.round(Math.ceil(hi / s) * s, 6), step: s }; }
  const band = (x0, x1, y0, y1, c) => { G.ctx.fillStyle = c; G.ctx.fillRect(x0, y0, x1 - x0, y1 - y0); };
  // An error bar on a graph, from y0 to y1.
  const whisker = (x, y0, y1, c, w) => { G.line([[x, y0], [x, y1]], c, 4); [y0, y1].forEach(y => G.line([[x - (w || 16), y], [x + (w || 16), y]], c, 4)); };
  // A number box for a step-by-step task, marked right to the last decimal place shown.
  const fld = (id, label, answer, dp, unit, tol) => ({ id, label, answer, tol: tol || 0.5 * 10 ** -dp, unit, show: M.round(answer, dp).toFixed(dp) });
  const sheet = f => `<code>${f}</code>`;
  // An everyday comparison for a hard idea.
  const like = t => `<div class="like"><b>Think of it like this.</b> ${t}</div>`;
  const style = document.createElement('style');
  style.textContent = '.like { background: #fff8e1; border-left: 4px solid #e0a800; border-radius: 8px; padding: 9px 12px; margin: 10px 0; font-size: .93rem; line-height: 1.45; } @media (min-width: 1041px) { .grid > div:first-child { position: sticky; top: 10px; } } .partbar { border-bottom: 1px solid var(--line); padding-bottom: 10px; margin-top: 0; } .partbar .chip { font-size: .84rem; padding: 5px 9px; }';
  document.head.appendChild(style);
  root.Plot = { C, ease, fix, axis, scale, stack, dots, pill, pin, bracket, balance, notebook, hist, wrap, parts, like, graph, ticks, band, whisker, fld, sheet };
})(window);
