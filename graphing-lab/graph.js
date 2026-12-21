// Graphing Lab: draws graphs as SVG on "graph paper", and turns clicks into data values.
//
// GraphDraw.render(svg, spec) where spec is:
//   { type: 'column'|'line'|'scatter'|'pie', title, xLabel, yLabel,
//     cats: [...]                      categories (column graphs, pie slices, or names on a line graph)
//     xScale: {min,max,step}, yScale: {min,max,step}
//     series: [{ name, pts: [[x, y], ...] }]   column: x = category index
//     fit: 'none'|'line'|'curve'|'join', key: bool, xTick: fn(value) -> text,
//     anatomy: bool (numbered callouts), extend: {to: x} (dashed best-fit extension), mark: {x, y} (crosshair),
//     note: text shown over the plot, ghost: bool (lighter colours), emptyHint: text }
// The last mapping is kept on svg._map so the app can turn a click into data values (GraphDraw.toData).
(function (root) {
  'use strict';
  const M = root.GraphModel;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 640, H = 440, L = 78, R = 20, T = 48, B = 70;
  const COLORS = ['#2f6fd6', '#d9480f', '#2b8a3e', '#7c3aed', '#c2255c', '#0b7285'];
  const fmt = v => { const r = Math.round(v * 1000) / 1000; return Math.abs(r) >= 1000 ? r.toLocaleString('en-AU') : String(r); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function el(tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  function render(svg, spec) {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('role', 'img');
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const add = (tag, attrs, text, parent) => (parent || svg).appendChild(el(tag, attrs, text));
    add('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' });
    const px0 = L, px1 = W - R, py0 = H - B, py1 = T;
    // title
    add('text', { x: W / 2, y: 26, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: spec.title ? '#1d2b2a' : '#a0aab4' }, spec.title || (spec.noTitleHint || ''));
    svg._map = null;
    if (spec.type === 'pie') { drawPie(svg, add, spec); return; }

    const cat = spec.type === 'column' || !!spec.cats;
    const ys = spec.yScale || { min: 0, max: 10, step: 1 };
    const xs = spec.xScale || { min: 0, max: 10, step: 1 };
    const ncat = cat ? (spec.cats || []).length : 0;
    const X = cat ? (i => px0 + (i + 0.5) * (px1 - px0) / Math.max(1, ncat)) : (v => px0 + (v - xs.min) / (xs.max - xs.min) * (px1 - px0));
    const Y = v => py0 - (v - ys.min) / (ys.max - ys.min) * (py0 - py1);
    svg._map = { cat, ncat, xs, ys, px0, px1, py0, py1, X, Y };

    // graph paper
    add('rect', { x: px0, y: py1, width: px1 - px0, height: py0 - py1, fill: '#fbfdff' });
    const minorY = ys.step / 5, minorX = xs.step / 5;
    const lines = (from, to, step, fn) => { const n = Math.round((to - from) / step); for (let i = 0; i <= n && n < 400; i++) fn(from + i * step, i); };
    lines(ys.min, ys.max, minorY, (v, i) => add('line', { x1: px0, x2: px1, y1: Y(v), y2: Y(v), stroke: i % 5 ? '#e4edf6' : '#b9cde0', 'stroke-width': i % 5 ? 0.8 : 1.1 }));
    if (!cat) lines(xs.min, xs.max, minorX, (v, i) => add('line', { y1: py0, y2: py1, x1: X(v), x2: X(v), stroke: i % 5 ? '#e4edf6' : '#b9cde0', 'stroke-width': i % 5 ? 0.8 : 1.1 }));
    // axes
    add('line', { x1: px0, x2: px1, y1: py0, y2: py0, stroke: '#1d2b2a', 'stroke-width': 2 });
    add('line', { x1: px0, x2: px0, y1: py0, y2: py1, stroke: '#1d2b2a', 'stroke-width': 2 });
    // tick labels
    lines(ys.min, ys.max, ys.step, v => { add('text', { x: px0 - 7, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#33404d' }, fmt(v)); add('line', { x1: px0 - 4, x2: px0, y1: Y(v), y2: Y(v), stroke: '#1d2b2a' }); });
    if (cat) (spec.cats || []).forEach((c, i) => wrapText(add, String(c), X(i), py0 + 17, Math.max(60, (px1 - px0) / Math.max(1, ncat) - 6), 12));
    else lines(xs.min, xs.max, xs.step, v => { add('text', { x: X(v), y: py0 + 17, 'text-anchor': 'middle', 'font-size': 12, fill: '#33404d' }, spec.xTick ? spec.xTick(v) : fmt(v)); add('line', { y1: py0, y2: py0 + 4, x1: X(v), x2: X(v), stroke: '#1d2b2a' }); });
    // axis labels
    add('text', { x: (px0 + px1) / 2, y: H - 14, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 650, fill: spec.xLabel ? '#1d2b2a' : '#a0aab4' }, spec.xLabel || spec.noLabelHint || '');
    add('text', { x: 18, y: (py0 + py1) / 2, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 650, fill: spec.yLabel ? '#1d2b2a' : '#a0aab4', transform: `rotate(-90 18 ${(py0 + py1) / 2})` }, spec.yLabel || spec.noLabelHint || '');

    // data
    const clip = 'clip' + Math.random().toString(36).slice(2, 8);
    const defs = add('defs', {}); const cp = el('clipPath', { id: clip }); cp.appendChild(el('rect', { x: px0, y: py1 - 6, width: px1 - px0 + 6, height: py0 - py1 + 6 })); defs.appendChild(cp);
    const g = add('g', { 'clip-path': `url(#${clip})` });
    const series = spec.series || [];
    const op = spec.ghost ? 0.45 : 1;
    if (spec.type === 'column') {
      const slot = (px1 - px0) / Math.max(1, ncat), bw = slot * 0.62 / Math.max(1, series.length);
      series.forEach((s, si) => s.pts.forEach(([i, v]) => {
        const x = X(i) - slot * 0.31 + si * bw, top = Y(Math.max(ys.min, v)), base = Y(Math.max(ys.min, 0));
        g.appendChild(el('rect', { x, y: Math.min(top, base), width: bw - 2, height: Math.abs(base - top), fill: s.color || COLORS[si], opacity: 0.85 * op, stroke: '#1d2b2a', 'stroke-width': 1 }));
      }));
    } else {
      series.forEach((s, si) => {
        const c = s.color || COLORS[si];
        const pts = s.pts.filter(p => p && isFinite(p[1]));
        if (spec.fit === 'join' && pts.length > 1) g.appendChild(el('polyline', { points: pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' '), fill: 'none', stroke: c, 'stroke-width': 2, opacity: op }));
        if ((spec.fit === 'line' || spec.fit === 'curve') && pts.length > 1 && !cat) {
          const f = spec.fitFn || (spec.fit === 'line' ? M.linFit(pts) : M.quadFit(pts));
          const xsorted = pts.map(p => p[0]).sort((a, b) => a - b);
          const a = xsorted[0], b = xsorted[xsorted.length - 1];
          g.appendChild(el('path', { d: sample(f, a, b, X, Y), fill: 'none', stroke: c, 'stroke-width': 2.4, opacity: 0.9 * op }));
          if (spec.extend && spec.extend.to > b) g.appendChild(el('path', { d: sample(f, b, spec.extend.to, X, Y), fill: 'none', stroke: c, 'stroke-width': 2.4, 'stroke-dasharray': '7 6', opacity: 0.9 * op }));
        }
        pts.forEach(([x, y], k) => {
          const cx = X(x), cy = Y(y), r = 5;
          const hl = spec.highlight && spec.highlight(si, k);
          if (hl) g.appendChild(el('circle', { cx, cy, r: 12, fill: 'none', stroke: '#e8590c', 'stroke-width': 2.5 }));
          g.appendChild(el('path', { d: `M${cx - r},${cy - r}L${cx + r},${cy + r}M${cx - r},${cy + r}L${cx + r},${cy - r}`, stroke: c, 'stroke-width': 2.4, opacity: op }));
        });
      });
    }
    if (spec.mark) {
      const mx = X(spec.mark.x), my = Y(spec.mark.y);
      add('line', { x1: mx, x2: mx, y1: py0, y2: my, stroke: '#e8590c', 'stroke-width': 1.8, 'stroke-dasharray': '5 4' });
      add('line', { x1: px0, x2: mx, y1: my, y2: my, stroke: '#e8590c', 'stroke-width': 1.8, 'stroke-dasharray': '5 4' });
      add('circle', { cx: mx, cy: my, r: 5, fill: '#e8590c' });
    }
    // key
    if (spec.key && series.length) {
      const kw = 18 + Math.max(...series.map(s => s.name.length)) * 7.2 + 30, kh = 10 + series.length * 20;
      const kx = spec.keyLeft ? px0 + 10 : px1 - kw - 10, ky = py1 + 10;
      add('rect', { x: kx, y: ky, width: kw, height: kh, fill: '#fff', stroke: '#8796a5', rx: 4 });
      series.forEach((s, si) => {
        const c = s.color || COLORS[si], yy = ky + 16 + si * 20;
        if (spec.type === 'column') add('rect', { x: kx + 8, y: yy - 8, width: 14, height: 12, fill: c, opacity: 0.85, stroke: '#1d2b2a' });
        else { add('line', { x1: kx + 6, x2: kx + 26, y1: yy - 2, y2: yy - 2, stroke: c, 'stroke-width': 2.4 }); add('path', { d: `M${kx + 12},${yy - 8}L${kx + 20},${yy + 4}M${kx + 12},${yy + 4}L${kx + 20},${yy - 8}`, stroke: c, 'stroke-width': 2 }); }
        add('text', { x: kx + 32, y: yy + 3, 'font-size': 12.5, fill: '#1d2b2a' }, s.name);
      });
    }
    if (spec.note) {
      const w = Math.min(px1 - px0 - 40, spec.note.length * 7 + 30);
      add('rect', { x: (px0 + px1) / 2 - w / 2, y: (py0 + py1) / 2 - 20, width: w, height: 34, rx: 8, fill: '#fff4e6', stroke: '#e8590c' });
      add('text', { x: (px0 + px1) / 2, y: (py0 + py1) / 2 + 2, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 650, fill: '#8a3b0a' }, spec.note);
    }
    if (spec.anatomy) anatomy(add, spec, svg._map, series);
  }

  function sample(f, a, b, X, Y) {
    let d = '';
    for (let i = 0; i <= 60; i++) { const x = a + (b - a) * i / 60; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ',' + Y(f(x)).toFixed(1); }
    return d;
  }
  function wrapText(add, text, x, y, width, size) {
    const words = text.split(' '), lines = []; let cur = '';
    words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (t.length * size * 0.55 > width && cur) { lines.push(cur); cur = w; } else cur = t; });
    lines.push(cur);
    lines.slice(0, 3).forEach((ln, i) => add('text', { x, y: y + i * (size + 2), 'text-anchor': 'middle', 'font-size': size, fill: '#33404d' }, ln));
  }

  function drawPie(svg, add, spec) {
    const cx = spec.key ? 250 : W / 2, cy = 245, r = 150;
    const s = (spec.series && spec.series[0]) || { pts: [] };
    const angles = spec.angles || (function () { const tot = s.pts.reduce((a, p) => a + Math.max(0, p[1]), 0) || 1; return s.pts.map(p => Math.max(0, p[1]) / tot * 360); })();
    let a0 = -90;
    const total = angles.reduce((a, b) => a + (+b || 0), 0);
    add('circle', { cx, cy, r, fill: '#f5f7fa', stroke: '#c5d0db', 'stroke-dasharray': '4 4' });
    angles.forEach((ang, i) => {
      ang = +ang || 0; if (ang <= 0) return;
      const a1 = a0 + Math.min(ang, 359.99);
      const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      add('path', { d: `M${cx},${cy}L${x0},${y0}A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}Z`, fill: COLORS[i % COLORS.length], opacity: 0.85, stroke: '#fff', 'stroke-width': 2 });
      const mid = (a0 + a1) / 2;
      if (ang >= 16) add('text', { x: cx + r * 0.62 * Math.cos(mid * Math.PI / 180), y: cy + r * 0.62 * Math.sin(mid * Math.PI / 180) + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#fff' }, spec.sliceText ? spec.sliceText(i) : Math.round(ang / 3.6) + '%');
      a0 = a1;
    });
    if (spec.angles && Math.abs(total - 360) > 2) add('text', { x: cx, y: cy + r + 26, 'text-anchor': 'middle', 'font-size': 13, fill: '#b3261e', 'font-weight': 650 }, `The angles add up to ${Math.round(total)}°, not 360°`);
    if (spec.key) {
      const kx = 440, ky = 110;
      (spec.cats || []).forEach((c, i) => {
        add('rect', { x: kx, y: ky + i * 28, width: 16, height: 16, fill: COLORS[i % COLORS.length], opacity: 0.85 });
        add('text', { x: kx + 24, y: ky + i * 28 + 13, 'font-size': 13, fill: '#1d2b2a' }, c);
      });
    }
  }

  // Numbered callouts for the parts of a graph (the Stage 4 graph checklist).
  function anatomy(add, spec, m, series) {
    const dots = [];
    const tl = (spec.title || '').length * 4.6, xl = (spec.xLabel || '').length * 4.3, yl = (spec.yLabel || '').length * 4.3;
    dots.push([Math.max(16, W / 2 - tl - 18), 21, 1]);                    // 1 title
    dots.push([(m.px0 + m.px1) / 2 - xl - 18, H - 19, 2]);               // 2 x label
    dots.push([18, Math.max(m.py1 + 10, (m.py0 + m.py1) / 2 - yl - 18), 3]); // 3 y label
    dots.push([m.px0 - 50, m.Y(m.ys.min + m.ys.step) - 1, 4]);           // 4 even scale
    const s0 = series[0] && series[0].pts[Math.min(2, series[0].pts.length - 1)];
    if (s0) dots.push([m.X(s0[0]) + 14, m.Y(s0[1]) + 16, 5]);           // 5 plotted point
    if (spec.fit === 'line' || spec.fit === 'curve') { const s1 = series[0].pts[Math.max(0, series[0].pts.length - 2)]; dots.push([m.X(s1[0]) - 20, m.Y(s1[1]) - 22, 6]); } // 6 best fit
    if (spec.key) dots.push([m.px1 - 18, m.py1 + 4, 7]);                // 7 key
    dots.forEach(([x, y, num]) => {
      add('circle', { cx: x, cy: y, r: 11, fill: '#e8590c', stroke: '#fff', 'stroke-width': 2 });
      add('text', { x, y: y + 4.5, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#fff' }, String(num));
    });
  }

  // Turn a click on the svg into data values (before snapping). Returns null outside the plot.
  function toData(svg, evt) {
    const m = svg._map; if (!m) return null;
    const pt = svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    if (p.x < m.px0 - 8 || p.x > m.px1 + 8 || p.y < m.py1 - 8 || p.y > m.py0 + 8) return null;
    const y = m.ys.min + (m.py0 - p.y) / (m.py0 - m.py1) * (m.ys.max - m.ys.min);
    if (m.cat) { const i = Math.floor((p.x - m.px0) / ((m.px1 - m.px0) / Math.max(1, m.ncat))); return { cat: Math.max(0, Math.min(m.ncat - 1, i)), y }; }
    const x = m.xs.min + (p.x - m.px0) / (m.px1 - m.px0) * (m.xs.max - m.xs.min);
    return { x, y };
  }

  root.GraphDraw = { render, toData, COLORS, esc };
})(typeof self !== 'undefined' ? self : this);
