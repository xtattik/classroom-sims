// Pictures for the Natural Selection Lab: ground, beetles, birds and small charts.
(function (root) {
  'use strict';
  const M = root.SelectionModel;
  const RAMP = [[228, 205, 160], [150, 98, 60], [30, 29, 32]]; // pale sand, brown soil, dark rock
  function rgb(shade) {
    const x = Math.max(0, Math.min(1, shade)) * 2, i = Math.min(1, Math.floor(x)), f = x - i;
    return RAMP[i].map((v, k) => Math.round(v + (RAMP[i + 1][k] - v) * f));
  }
  const colour = (shade, alpha) => `rgba(${rgb(shade).join(',')},${alpha === undefined ? 1 : alpha})`;

  // Speckled ground, drawn once for each habitat and size.
  const cache = {};
  function ground(g, habitat, x, y, w, h) {
    const key = [habitat, w, h].join();
    if (!cache[key]) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const c = cv.getContext('2d'), base = M.HABITATS[habitat].shade, rng = M.seeded(7);
      c.fillStyle = colour(base); c.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 260; i++) {
        c.fillStyle = colour(base + (rng() - 0.5) * 0.3, 0.75);
        c.beginPath(); c.ellipse(rng() * w, rng() * h, 2 + rng() * 9, 2 + rng() * 6, rng() * 3, 0, 7); c.fill();
      }
      cache[key] = cv;
    }
    g.ctx.drawImage(cache[key], x, y, w, h);
  }

  // A beetle seen from above. opts: { angle, alpha, outline }
  function beetle(g, x, y, size, shade, opts) {
    opts = opts || {};
    const c = g.ctx; c.save(); c.translate(x, y); c.rotate(opts.angle || 0); c.scale(size, size);
    if (opts.alpha !== undefined) c.globalAlpha = opts.alpha;
    const dark = colour(shade + (shade > 0.75 ? -0.22 : 0.16));
    c.strokeStyle = dark; c.lineWidth = 0.09;
    [-0.45, 0, 0.45].forEach(dy => { c.beginPath(); c.moveTo(-0.95, dy + 0.18); c.lineTo(-0.5, dy); c.lineTo(0.5, dy); c.lineTo(0.95, dy + 0.18); c.stroke(); });
    c.fillStyle = dark; c.beginPath(); c.arc(0, -0.86, 0.3, 0, 7); c.fill();
    c.fillStyle = colour(shade); c.beginPath(); c.ellipse(0, 0, 0.62, 0.86, 0, 0, 7); c.fill();
    c.lineWidth = 0.05; c.beginPath(); c.moveTo(0, -0.8); c.lineTo(0, 0.84); c.stroke();
    if (opts.outline) { c.strokeStyle = opts.outline; c.lineWidth = 0.1; c.beginPath(); c.ellipse(0, -0.08, 0.98, 1.2, 0, 0, 7); c.stroke(); }
    c.restore();
  }
  // A gliding bird, seen from above.
  function bird(g, x, y, size, flap) {
    const c = g.ctx; c.save(); c.translate(x, y); c.scale(size, size);
    c.fillStyle = '#5b6b78'; c.strokeStyle = '#f4f7fa'; c.lineWidth = 0.06; c.lineJoin = 'round';
    // fanned tail
    c.beginPath(); c.moveTo(-0.3, 0); c.lineTo(-1.05, -0.3); c.quadraticCurveTo(-1.18, 0, -1.05, 0.3); c.closePath(); c.fill(); c.stroke();
    // broad curved wings with feathered back edges
    [-1, 1].forEach(k => {
      const y = v => v * k * flap;
      c.beginPath(); c.moveTo(0.3, 0); c.quadraticCurveTo(0.55, y(0.75), -0.05, y(1.5));
      c.quadraticCurveTo(-0.12, y(1.3), -0.3, y(1.3)); c.quadraticCurveTo(-0.22, y(1.05), -0.45, y(0.98)); c.quadraticCurveTo(-0.3, y(0.7), -0.5, y(0.55)); c.quadraticCurveTo(-0.35, y(0.3), -0.35, 0);
      c.closePath(); c.fill(); c.stroke();
    });
    c.fillStyle = '#7d8e9b'; c.beginPath(); c.ellipse(0, 0, 0.5, 0.2, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(0.52, 0, 0.18, 0, 7); c.fill();
    c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(0.67, -0.08); c.lineTo(0.92, 0); c.lineTo(0.67, 0.08); c.fill();
    c.restore();
  }

  // Columns: how many beetles there are of each shade, each drawn in its own colour.
  function columns(g, counts, x, y, w, h, title, top) {
    const max = top || Math.max(...counts, 1), n = counts.length, bw = w / n;
    g.box(x - 10, y - 34, w + 20, h + 64, 10, '#3c5468');
    g.text(title, x + w / 2, y - 18, 15, '#fff', 'center', 700);
    counts.forEach((v, i) => {
      const bh = v / max * h; if (!v) return;
      g.ctx.fillStyle = colour(i / (n - 1)); g.ctx.fillRect(x + i * bw + 2, y + h - bh, bw - 4, bh);
      g.ctx.strokeStyle = 'rgba(255,255,255,.55)'; g.ctx.lineWidth = 1; g.ctx.strokeRect(x + i * bw + 2, y + h - bh, bw - 4, bh);
    });
    g.line([[x, y + h], [x + w, y + h]], '#dfeef5', 2);
    g.text('pale', x + 2, y + h + 15, 13, '#dfeef5', 'left'); g.text('dark', x + w - 2, y + h + 15, 13, '#dfeef5', 'right');
  }
  // Lines: average shade (0 pale to 1 dark) against time.
  // series: [{ points: [0..1], colour, dash, name }], marks: [{ v, name }]
  function track(g, series, steps, x, y, w, h, title, unit, marks) {
    g.box(x - 58, y - 34, w + 76, h + 64, 10, '#0f1f30');
    g.text(title, x + w / 2, y - 18, 15, '#fff', 'center', 700);
    g.line([[x, y], [x, y + h], [x + w, y + h]], '#9fb4c6', 2);
    g.text('dark', x - 8, y + 8, 13, '#dfeef5', 'right'); g.text('pale', x - 8, y + h - 8, 13, '#dfeef5', 'right');
    g.text(unit, x + w / 2, y + h + 16, 13, '#9fb4c6'); g.text('0', x, y + h + 16, 13, '#9fb4c6'); g.text(String(steps), x + w, y + h + 16, 13, '#9fb4c6');
    const Y = v => y + h - v * h;
    (marks || []).forEach(m => { g.line([[x, Y(m.v)], [x + w, Y(m.v)]], 'rgba(255,209,102,.7)', 2, [7, 6]); g.text(m.name, x + 8, Y(m.v) + (m.v > 0.5 ? 13 : -12), 13, '#ffd166', 'left'); });
    series.filter(s => s.name).forEach((s, i) => { g.dot(x + 10 + i * 90, y - 18, 6, s.colour); g.text(s.name, x + 22 + i * 90, y - 18, 14, '#eef6fb', 'left', 700); });
    series.forEach(s => {
      if (s.points.length > 1) g.line(s.points.map((v, i) => [x + i / steps * w, Y(v)]), s.colour, 4, s.dash);
      const last = s.points.length - 1; g.dot(x + last / steps * w, Y(s.points[last]), 5, s.colour);
    });
  }
  // Wrapped text. Returns the y after the last line.
  function wrap(g, t, x, y, width, size, fill, weight) {
    const c = g.ctx; c.font = `${weight || 600} ${size}px system-ui, sans-serif`;
    let row = ''; const rows = [];
    t.split(' ').forEach(word => { const next = row ? row + ' ' + word : word; if (c.measureText(next).width > width && row) { rows.push(row); row = word; } else row = next; });
    rows.push(row);
    rows.forEach((r, i) => g.text(r, x, y + i * size * 1.3, size, fill, 'left', weight));
    return y + rows.length * size * 1.3;
  }
  root.SelectionDraw = { colour, ground, beetle, bird, columns, track, wrap };
})(window);
