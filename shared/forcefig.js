// Small drawing helpers shared by the Year 11 force sims (tension, connected blocks).
(function (root) {
  'use strict';
  const S = root.Stage, { text, line, box, dot } = S;
  const C = { ROPE: '#e8c48a', T: '#c9a4ff', W: '#5cc0ff', P: '#ffa552', F: '#ff7f8c', N: '#7fdc9a', NET: '#ffd84d', PALE: '#cfe3ee', PANEL: '#1a2f43' };
  // arrow from (x, y) along (dx, dy) in pixels, screen directions
  function arrow(x, y, dx, dy, col, w) {
    const len = Math.hypot(dx, dy); if (len < 4) return;
    const c = S.ctx, ux = dx / len, uy = dy / len, h = Math.min(16, len * 0.5), k = w || 6;
    line([[x, y], [x + dx - ux * h, y + dy - uy * h]], col, k);
    c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + dx - ux * h - uy * h * 0.65, y + dy - uy * h + ux * h * 0.65); c.lineTo(x + dx - ux * h + uy * h * 0.65, y + dy - uy * h - ux * h * 0.65); c.closePath(); c.fillStyle = col; c.fill();
  }
  function chip(t, x, y, o) {
    o = o || {}; const c = S.ctx, s = o.size || 17; c.font = `700 ${s}px system-ui, sans-serif`;
    const w = c.measureText(t).width + 16, a = o.align || 'center', x0 = a === 'left' ? x : a === 'right' ? x - w : x - w / 2, cx = Math.max(6, Math.min(994 - w, x0));
    box(cx, y - s * 0.75, w, s * 1.5, 7, 'rgba(8,16,26,.86)'); text(t, cx + w / 2, y + 1, s, o.col || '#fff', 'center', 700);
  }
  function rope(pts) { line(pts, C.ROPE, 5); }
  function pulley(x, y, r) { dot(x, y, r || 24, '#e9dda2'); dot(x, y, (r || 24) - 6, '#c9b96a'); dot(x, y, 5, '#3b3524'); }
  // a mass block hanging with its top at (x, y)
  function mass(x, y, label, kg) {
    const s = 34 + Math.sqrt(kg || 1) * 9; box(x - 4, y - 6, 8, 10, 2, '#9fb4c6'); box(x - s / 2, y, s, s, 7, '#7d8fa3'); box(x - s / 2, y, s, 8, 4, '#a9bacb');
    if (label) text(label, x, y + s / 2 + 3, 15, '#fff', 'center', 800);
    return s;
  }
  // a spring balance lying along the rope, centred at (x, y), reading in newtons (null shows a question mark)
  function meter(x, y, n, o) {
    o = o || {}; const c = S.ctx, stretch = n === null ? 0 : Math.min(1, n / (o.max || 100));
    c.save(); c.translate(x, y); c.rotate((o.angle || 0) * Math.PI / 180);
    box(-62, -19, 124, 38, 10, '#dfe7ee'); box(-52, -9, 104, 18, 4, '#22344a');
    for (let i = 0; i <= 10; i++) line([[-46 + i * 9.2, -8], [-46 + i * 9.2, i % 5 ? -3 : 1]], '#8fa6bd', 1.5);
    box(-48 + 92 * stretch, -10, 5, 20, 2, '#ff5d73'); dot(-66, 0, 6, '#9fb4c6'); dot(66, 0, 6, '#9fb4c6');
    c.restore();
    chip(n === null ? '? N' : `${Math.round(n * 10) / 10} N`, x, y + (o.below ? 38 : -38), { size: 20, col: C.NET });
  }
  function wall(x, y, h, side) { const d = side === 'right' ? 1 : -1; box(d > 0 ? x : x - 24, y, 24, h, 4, '#41576d'); for (let i = 8; i < h; i += 18) line([[d > 0 ? x : x - 24, y + i + 10], [d > 0 ? x + 24 : x, y + i - 6]], '#62798f', 2); }
  root.ForceFig = { C, arrow, chip, rope, pulley, mass, meter, wall };
})(window);
