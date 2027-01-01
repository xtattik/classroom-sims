// Bog Monster Hunt: the pictures. Everything is drawn on a canvas, so the grid can be any size. The plants are emoji.
(function (root) {
  'use strict';
  const R = root.BogRules, TAU = Math.PI * 2;
  // One body colour for each monster, and a dark one for text on white.
  const BODY = ['#8fce4a', '#ffb13d', '#6fc8ff', '#ff8fa8', '#c79bff', '#ffe14d', '#4fd6b0', '#ff7b4a', '#d9dde6'];
  const noise = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  // A swamp creature, s wide, centred on x, y.
  function monster(c, x, y, s, k, wobble) {
    const body = BODY[k % 9], w = wobble || 0;
    c.save(); c.translate(x, y); c.scale(s / 100 * (1 + w), s / 100 * (1 - w)); c.lineJoin = c.lineCap = 'round';
    // arms
    c.strokeStyle = body; c.lineWidth = 11; c.beginPath(); c.moveTo(-28, 12); c.quadraticCurveTo(-46, 4, -40, -16); c.moveTo(28, 12); c.quadraticCurveTo(46, 4, 40, -16); c.stroke();
    // lumpy body
    c.fillStyle = body; c.beginPath(); c.moveTo(-33, 42); c.bezierCurveTo(-42, 8, -38, -22, -20, -32); c.bezierCurveTo(-8, -44, 10, -42, 20, -32); c.bezierCurveTo(38, -20, 42, 10, 33, 42); c.quadraticCurveTo(24, 34, 16, 42); c.quadraticCurveTo(8, 50, 0, 42); c.quadraticCurveTo(-8, 34, -16, 42); c.quadraticCurveTo(-25, 50, -33, 42); c.fill();
    c.fillStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.moveTo(-34, 40); c.quadraticCurveTo(-36, 20, -35, 12); c.bezierCurveTo(-18, 30, 18, 30, 35, 12); c.quadraticCurveTo(36, 24, 33, 42); c.quadraticCurveTo(24, 34, 16, 42); c.quadraticCurveTo(8, 50, 0, 42); c.quadraticCurveTo(-8, 34, -16, 42); c.quadraticCurveTo(-25, 50, -34, 40); c.fill();
    // wild weed for hair
    c.strokeStyle = '#2f5d1e'; c.lineWidth = 4; c.beginPath(); [[-14, -36, -30, -48], [-5, -39, -10, -50], [5, -39, 8, -50], [14, -36, 30, -47]].forEach(a => { c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[0], a[3] + 2, a[2], a[3]); }); c.stroke();
    // googly eyes, a bit crooked
    [[-13, -14, 13, 4, 3], [14, -17, 11, -3, 1]].forEach(e => { c.fillStyle = '#fff'; c.strokeStyle = '#1c2a16'; c.lineWidth = 2.5; c.beginPath(); c.arc(e[0], e[1], e[2], 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#1c2a16'; c.beginPath(); c.arc(e[0] + e[3], e[1] + e[4], 4.5, 0, TAU); c.fill(); });
    // surprised mouth and tongue
    c.fillStyle = '#3b1420'; c.beginPath(); c.ellipse(1, 13, 13, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#ff6f91'; c.beginPath(); c.ellipse(3, 18, 7, 5, 0, 0, TAU); c.fill();
    c.restore();
  }
  function arrow(c, x, y, s, angle, col) {
    c.save(); c.translate(x, y); c.rotate(angle * Math.PI / 180); c.scale(s, s); c.fillStyle = col;
    c.beginPath(); c.moveTo(0, -0.42); c.lineTo(0.3, -0.04); c.lineTo(0.11, -0.04); c.lineTo(0.11, 0.4); c.lineTo(-0.11, 0.4); c.lineTo(-0.11, -0.04); c.lineTo(-0.3, -0.04); c.closePath(); c.fill(); c.restore();
  }

  // Where the grid sits on a canvas that is w wide (css pixels).
  const layout = (w, n) => { const edge = Math.max(16, w * 0.032), cell = (w - edge - 4) / n; return { edge, cell, n }; };
  const cellAt = (L, x, y) => { const a = Math.floor((x - L.edge) / L.cell), b = Math.floor((y - L.edge) / L.cell); return a < 0 || b < 0 || a >= L.n || b >= L.n ? -1 : b * L.n + a; };

  // o: { follow, shade, cursor, pop: { at, t }, pick }
  function board(canvas, g, o) {
    const w = canvas.clientWidth, dpr = Math.min(3, root.devicePixelRatio || 1), c = canvas.getContext('2d'), n = g.n, L = layout(w, n), s = L.cell;
    if (!w) return L;
    if (canvas.width !== Math.round(w * dpr)) canvas.width = canvas.height = Math.round(w * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, w); c.fillStyle = '#1d3326'; c.fillRect(0, 0, w, w);
    const X = i => L.edge + (i % n) * s, Y = i => L.edge + Math.floor(i / n) * s, gap = s > 26 ? 1.5 : 0.7;
    const cx = o.cursor >= 0 ? o.cursor % n : -1, cy = o.cursor >= 0 ? Math.floor(o.cursor / n) : -1;
    // Numbers along the edges.
    const every = s >= 15 ? 1 : 5; c.font = `600 ${Math.min(13, Math.max(9, s * 0.42))}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < n; i++) if ((i + 1) % every === 0 || i === 0 || i === cx || i === cy) {
      c.fillStyle = i === cx ? '#ffd166' : '#a9c9b0'; c.fillText(i + 1, L.edge + (i + 0.5) * s, L.edge / 2);
      c.fillStyle = i === cy ? '#ffd166' : '#a9c9b0'; c.fillText(i + 1, L.edge / 2, L.edge + (i + 0.5) * s);
    }
    for (let i = 0; i < n * n; i++) {
      const x = X(i), y = Y(i), v = g.cells[i], covered = v === R.COVERED || v === R.MONSTER;
      if (covered) {
        const t = noise(i + n); c.fillStyle = (i % n + Math.floor(i / n)) % 2 ? '#5f9a45' : '#68a54c'; c.fillRect(x + gap / 2, y + gap / 2, s - gap, s - gap);
        if (s > 9) { c.strokeStyle = 'rgba(28,66,24,.5)'; c.lineWidth = Math.max(1, s * 0.04); c.beginPath(); for (let j = 0; j < 3; j++) { const a = x + s * (0.2 + 0.28 * noise(i * 3 + j) + 0.18 * j), b = y + s * (0.45 + 0.4 * noise(i * 5 + j)); c.moveTo(a, b); c.lineTo(a - s * 0.05, b - s * 0.17); c.moveTo(a, b); c.lineTo(a + s * 0.06, b - s * 0.15); } c.stroke(); }
        if (s > 15 && t < 0.13) { c.font = `${s * 0.44}px system-ui, sans-serif`; c.fillStyle = '#000'; c.fillText(['🌿', '🍄', '🌾', '🪨'][Math.floor(t / 0.0326) % 4], x + s * (0.38 + 0.25 * noise(i + 9)), y + s * 0.55); }
        if (o.shade && !g.found[o.follow] && g.could[o.follow]) {
          if (g.could[o.follow][i]) { c.fillStyle = 'rgba(255,224,92,.5)'; c.fillRect(x + gap / 2, y + gap / 2, s - gap, s - gap); } else { c.fillStyle = 'rgba(8,24,14,.42)'; c.fillRect(x + gap / 2, y + gap / 2, s - gap, s - gap); }
        }
      } else {
        c.fillStyle = '#123f4a'; c.fillRect(x + gap / 2, y + gap / 2, s - gap, s - gap); c.fillStyle = '#1c5f6d'; c.beginPath(); c.ellipse(x + s / 2, y + s * 0.54, s * 0.43, s * 0.38, 0, 0, TAU); c.fill();
      }
    }
    // Row and column of the square being aimed at: clues are about being in line with it or not.
    if (cx >= 0) { c.fillStyle = 'rgba(255,255,255,.17)'; c.fillRect(L.edge + cx * s, L.edge, s, n * s); c.fillRect(L.edge, L.edge + cy * s, n * s, s); }
    // The clue each opened square gave for the monster being followed.
    const last = g.log.length - 1;
    g.log.forEach((t, j) => {
      const x = X(t.at) + s / 2, y = Y(t.at) + s / 2, d = t.clues[o.follow];
      if (t.hit < 0 && d && d !== 'X' && !g.found[o.follow]) { c.globalAlpha = g.move === 'locked' ? 1 : Math.max(0.28, 1 - (last - j) * 0.16); arrow(c, x, y, s * 0.82, R.ANGLE[d], BODY[o.follow]); c.globalAlpha = 1; }
      if (t.hit >= 0) { const p = o.pop && o.pop.at === t.at ? o.pop.t : 1, big = p < 1 ? Math.sin(p * Math.PI) : 0; if (p >= 1) monster(c, x, y, s * 0.92, t.hit, 0); else o.late = () => monster(c, x, y - s * big * 0.25, Math.max(s, 34) * (0.5 + 0.5 * p + big * 0.7), t.hit, Math.sin(p * 22) * 0.12 * (1 - p)); }
      if (j === last) { c.strokeStyle = '#ffd166'; c.lineWidth = Math.max(1.5, s * 0.07); c.strokeRect(x - s / 2 + 1, y - s / 2 + 1, s - 2, s - 2); }
      if (o.pop && o.pop.at === t.at && o.pop.t < 1) { c.strokeStyle = `rgba(190,240,250,${1 - o.pop.t})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, s * (0.2 + o.pop.t), s * (0.15 + o.pop.t * 0.8), 0, 0, TAU); c.stroke(); }
    });
    if (o.pick >= 0) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(X(o.pick) + 2, Y(o.pick) + 2, s - 4, s - 4); }
    if (o.cursor >= 0) { c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, s * 0.06); c.strokeRect(X(o.cursor) + 1, Y(o.cursor) + 1, s - 2, s - 2); }
    if (o.late) { o.late(); delete o.late; }
    return L;
  }

  // Small pictures for the clue list.
  const face = (canvas, k) => { const c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); monster(c, canvas.width / 2, canvas.height / 2 + 2, canvas.width * 0.94, k, 0); };
  const arrowSvg = d => `<svg viewBox="-0.5 -0.5 1 1" aria-hidden="true"><path transform="rotate(${R.ANGLE[d]})" d="M0-.42 .3-.04H.11V.4H-.11V-.04H-.3Z" fill="currentColor"/></svg>`;
  const KEY = `<svg class="key" viewBox="0 0 220 170" role="img" aria-label="Direction key. North, South, East and West mean exactly in line. North East, South East, South West and North West mean anywhere in that quarter.">
    <g font-family="system-ui, sans-serif" font-weight="700" text-anchor="middle" font-size="13"><path d="M30 5H100V75H30ZM120 5H190V75H120ZM30 95H100V165H30ZM120 95H190V165H120Z" fill="#dcebd2"/><path d="M102 5H118V165H102ZM30 77H190V93H30Z" fill="#f6c453"/><rect x="102" y="77" width="16" height="16" fill="#1c5f6d"/>
    <g fill="#23401a"><text x="65" y="44">NW</text><text x="155" y="44">NE</text><text x="65" y="134">SW</text><text x="155" y="134">SE</text></g><g fill="#3a2a00"><text x="110" y="20">N</text><text x="110" y="161">S</text><text x="181" y="90">E</text><text x="40" y="90">W</text></g></g></svg>`;
  root.BogDraw = { BODY, board, cellAt, face, arrowSvg, KEY };
})(window);
