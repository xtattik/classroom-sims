// Pictures for the Gene Cut and Paste Lab: DNA strips, plasmid rings, bacteria, plates and tanks.
(function (root) {
  'use strict';
  const M = root.GeneModel;
  const BASE = { A: '#f08c3a', T: '#3b8eea', C: '#45b36b', G: '#e7c33b' }, INK = { A: '#3d1d02', T: '#06223f', C: '#06301a', G: '#3b2f02' };
  const GENE = '#ff7fb0', RES = '#ffb347', RING = '#7fc4ea', HUMAN = '#c9b6f2';
  const turn = t => t * Math.PI * 2 - Math.PI / 2;

  // One base tile. up: true for the top strand.
  function base(g, b, x, y, w, h, up, tint) {
    const c = g.ctx;
    c.fillStyle = tint || '#8aa0b8'; c.fillRect(x, up ? y - 7 : y + h + 1, w, 6);
    c.fillStyle = BASE[b]; c.beginPath(); c.roundRect(x + 1, y, w - 2, h, up ? [5, 5, 0, 0] : [0, 0, 5, 5]); c.fill();
    g.text(b, x + w / 2, y + h / 2 + 1, Math.min(20, w * 0.9), INK[b], 'center', 800);
  }
  // Part of the double strand of seq. piece: { a, b, c, d }. Gene bases have a pink backbone. lit: Set of bright positions.
  function strip(g, seq, piece, x, y, w, opts) {
    opts = opts || {};
    const h = opts.h || 34, other = M.complement(seq), inGene = i => opts.gene && i >= opts.gene[0] && i < opts.gene[1];
    const from = Math.min(piece.a, piece.c), to = Math.max(piece.b, piece.d);
    for (let i = from; i < to; i++) {
      const px = x + (i - from) * w, tint = inGene(i) ? GENE : opts.back;
      if (opts.lit && opts.lit.has(i)) { g.ctx.fillStyle = 'rgba(255,209,102,.35)'; g.ctx.fillRect(px, y - 12, w, h * 2 + 26); }
      if (i >= piece.a && i < piece.b) base(g, seq[i], px, y, w, h, true, tint);
      if (i >= piece.c && i < piece.d) base(g, other[i], px, y + h + 2, w, h, false, tint);
    }
    return x + (to - from) * w;
  }
  // The stepped cut line through a site starting at x.
  function cutLine(g, key, x, y, w, h, colour) {
    const e = M.ENZYMES[key], a = x + e.top * w, b = x + e.bottom * w, m = y + h + 1;
    g.line([[a, y - 16], [a, m], [b, m], [b, y + h * 2 + 18]], colour || '#ff5a4f', 4);
  }

  function arc(g, x, y, r, a, b, colour, width) { const c = g.ctx; c.beginPath(); c.arc(x, y, r, turn(a), turn(b)); c.strokeStyle = colour; c.lineWidth = width; c.stroke(); }
  // Plasmid ring. opts: { kind: 'whole'|'open'|'gene'|'empty'|'part', at: opening (turns), sites: [keys], names }
  function ring(g, x, y, r, opts) {
    opts = opts || {};
    const kind = opts.kind || 'whole', at = opts.at || 0, w = Math.max(4, r * 0.13), gap = kind === 'open' ? 0.055 : 0, [ra, rb] = M.RING.resistance;
    arc(g, x, y, r, at + gap, at + 1 - gap, RING, w);
    // resistance gene, with the opening cut out of it if the cut falls inside
    const broken = gap && at > ra && at < rb;
    if (broken) { arc(g, x, y, r, ra, at - gap, RES, w); arc(g, x, y, r, at + gap, rb, RES, w); } else arc(g, x, y, r, ra, rb, RES, w);
    if (kind === 'gene' || kind === 'part') { const half = kind === 'gene' ? 0.1 : 0.05; arc(g, x, y, r, -half, half, GENE, w * 1.25); }
    if (r > 60) [0.5, -0.5].forEach(k => arc(g, x, y, r + k * w, at + gap, at + 1 - gap, 'rgba(255,255,255,.35)', 1.5));
    (opts.sites || []).forEach(k => {
      const t = turn(M.RING.sites[k]), cx = Math.cos(t), cy = Math.sin(t);
      g.line([[x + cx * (r - w), y + cy * (r - w)], [x + cx * (r + w), y + cy * (r + w)]], '#ff5a4f', 4);
      g.text(M.ENZYMES[k].name, x + cx * (r + w + 34), y + cy * (r + w + 16), 17, '#fff', 'center', 700);
    });
    if (opts.names) {
      g.text('plasmid', x, y - 12, 22, RING, 'center', 800); g.text('(ring of bacterial DNA)', x, y + 14, 15, '#cfe3ef');
      g.text('antibiotic resistance gene', x + r * 0.06, y + r * 0.46, Math.min(17, r * 0.09), RES, 'center', 700);
    }
  }

  // A rod-shaped bacterium. opts: { plasmid: 'gene'|'empty'|null, dead, insulin, angle }
  function bacterium(g, x, y, s, opts) {
    opts = opts || {};
    const c = g.ctx; c.save(); c.translate(x, y); c.rotate(opts.angle || 0);
    c.beginPath(); c.roundRect(-s, -s * 0.5, s * 2, s, s * 0.5);
    c.fillStyle = opts.dead ? '#59636d' : '#2f7d6b'; c.fill(); c.strokeStyle = opts.dead ? '#89939c' : '#8fe0c8'; c.lineWidth = Math.max(1.5, s * 0.07); c.stroke();
    if (s > 14) { // its own tangled DNA
      c.beginPath(); for (let i = 0; i <= 72; i++) { const t = i / 72 * 6.283, w = 1 + 0.28 * Math.cos(t * 7), px = -s * 0.32 + Math.cos(t) * s * 0.3 * w, py = Math.sin(t) * s * 0.2 * w; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.lineJoin = 'round'; c.strokeStyle = opts.dead ? '#89939c' : '#d5f5ea'; c.lineWidth = Math.max(1, s * 0.05); c.stroke();
    }
    if (opts.plasmid) {
      c.beginPath(); c.arc(s * 0.5, 0, s * 0.24, 0, 7); c.strokeStyle = RING; c.lineWidth = s * 0.11; c.stroke();
      c.beginPath(); c.arc(s * 0.5, 0, s * 0.24, 1.6, 3); c.strokeStyle = RES; c.stroke();
      if (opts.plasmid === 'gene') { c.beginPath(); c.arc(s * 0.5, 0, s * 0.24, -2.3, -0.8); c.strokeStyle = GENE; c.lineWidth = s * 0.15; c.stroke(); }
    }
    c.restore();
    for (let i = 0; i < (opts.insulin || 0); i++) insulin(g, x + Math.cos(i * 2.4) * s * 1.25, y + Math.sin(i * 2.4) * s * 0.85, Math.max(3, s * 0.11));
  }
  function insulin(g, x, y, r) { g.dot(x - r * 0.8, y, r, GENE); g.dot(x + r * 0.8, y, r, '#ffd1e2'); }

  // Fixed places for colonies, so that the picture is the same each time it is drawn.
  const SPOTS = [[-0.5, -0.42], [0.1, -0.62], [0.55, -0.28], [-0.12, -0.08], [-0.62, 0.18], [0.38, 0.22], [-0.2, 0.52], [0.3, 0.64]];
  // An agar plate. opts: { kind: 'none'|'lawn'|'colonies', antibiotic, tested: { index: hasGene }, size: 0..1 }
  function plate(g, x, y, r, opts) {
    const c = g.ctx;
    g.dot(x, y, r + 8, '#cfdde6'); g.dot(x, y, r, opts.antibiotic === false ? '#ead9a8' : '#e9c98d');
    if (opts.kind === 'lawn') {
      c.save(); c.beginPath(); c.arc(x, y, r * 0.96, 0, 7); c.clip(); c.globalAlpha = opts.size === undefined ? 1 : opts.size;
      g.dot(x, y, r * 0.96, '#f6f1dc');
      for (let i = 0; i < 160; i++) { const a = i * 2.4, d = Math.sqrt(i / 160) * r * 0.95; g.dot(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.06, i % 3 ? '#fffbe9' : '#e2dabb'); }
      c.restore();
    } else if (opts.kind === 'colonies') SPOTS.forEach(([sx, sy], i) => {
      const t = opts.tested && opts.tested[i], px = x + sx * r, py = y + sy * r, cr = r * 0.1 * (opts.size === undefined ? 1 : opts.size);
      if (cr <= 0) return;
      g.dot(px, py, cr + 2, '#b9a56c'); g.dot(px, py, cr, t === undefined ? '#fffbe9' : t ? GENE : '#b8c0c7');
      if (t !== undefined) g.text(t ? '✓' : '✗', px, py + 1, cr * 1.3, '#10202e', 'center', 800);
    });
    c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.62, r * 0.3, r * 0.08, -0.6, 0, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
  }

  // A steel tank with a window. opts: { full: 0..1 cloudiness, kind: 'lots'|'trace'|'dead'|'empty'|'none', clock }
  function tank(g, x, y, w, h, opts) {
    const c = g.ctx, t = opts.clock || 0;
    g.box(x + w * 0.42, y - h * 0.1, w * 0.16, h * 0.12, 4, '#8fa3b3'); g.box(x, y, w, h, w * 0.16, '#a9bac7'); g.box(x + w * 0.03, y + h * 0.02, w * 0.16, h * 0.94, w * 0.08, 'rgba(255,255,255,.35)');
    const ix = x + w * 0.14, iy = y + h * 0.12, iw = w * 0.72, ih = h * 0.74;
    g.box(ix, iy, iw, ih, w * 0.08, '#17324a');
    c.save(); c.beginPath(); c.roundRect(ix, iy, iw, ih, w * 0.08); c.clip();
    c.fillStyle = `rgba(214,190,120,${0.12 + 0.55 * opts.full})`; c.fillRect(ix, iy + ih * 0.1, iw, ih);
    const n = Math.round(4 + 30 * opts.full);
    for (let i = 0; i < n; i++) {
      const px = ix + iw * ((i * 0.7549 + 0.3) % 1), py = iy + ih * (0.16 + 0.8 * ((i * 0.5698 + 0.1) % 1)) + Math.sin(t + i) * 4;
      if (opts.kind === 'dead') bacterium(g, px, iy + ih - 12 - (i % 5) * 9, w * 0.045, { dead: true, angle: i });
      else bacterium(g, px, py, w * 0.05, { angle: i + Math.sin(t * 0.7 + i) * 0.3 });
      if (opts.kind === 'lots' || (opts.kind === 'trace' && i % 11 === 0)) insulin(g, px + w * 0.07, py + 6, w * 0.014 + 1.5);
    }
    if (opts.kind !== 'dead') for (let i = 0; i < 9; i++) { const u = (t * 0.25 + i * 0.27) % 1; g.dot(ix + iw * ((i * 0.37 + 0.1) % 1), iy + ih * (1 - u * 0.9), 3, 'rgba(255,255,255,.45)'); }
    c.restore();
  }
  function flask(g, x, y, s, fill) {
    const c = g.ctx; c.beginPath(); c.roundRect(x - s * 0.34, y - s * 0.55, s * 0.68, s * 1.2, s * 0.1); c.fillStyle = '#e8f3f8'; c.fill();
    c.fillStyle = fill || '#ffd1e2'; c.fillRect(x - s * 0.28, y - s * 0.05, s * 0.56, s * 0.62); g.box(x - s * 0.22, y - s * 0.75, s * 0.44, s * 0.22, 4, '#7d8e9b');
    g.box(x - s * 0.28, y + s * 0.1, s * 0.56, s * 0.24, 2, '#fff'); g.text('insulin', x, y + s * 0.23, s * 0.15, '#b03060', 'center', 800);
  }
  function scissors(g, x, y, s, colour) {
    const c = g.ctx; c.save(); c.translate(x, y); c.strokeStyle = colour || '#ff5a4f'; c.lineWidth = s * 0.12; c.lineCap = 'round';
    [1, -1].forEach(k => { c.beginPath(); c.moveTo(s * 0.8, -s * 0.36 * k); c.lineTo(-s * 0.4, s * 0.3 * k); c.stroke(); c.beginPath(); c.arc(-s * 0.62, s * 0.42 * k, s * 0.22, 0, 7); c.stroke(); });
    c.restore();
  }
  // Small stand-in bar for a gene in a long piece of DNA.
  function bar(g, x, y, w, h, gene, colour) {
    g.box(x, y, w, h, h / 2, colour || HUMAN); g.box(x + w * gene[0], y, w * (gene[1] - gene[0]), h, 3, GENE);
  }

  // A picture for each step, centred on x, y in a space about 200 wide and 130 high.
  const STEP = {
    gene(g, x, y) { bar(g, x - 90, y - 30, 58, 16, [0, 0]); bar(g, x - 24, y - 30, 48, 16, [0, 1]); bar(g, x + 32, y - 30, 58, 16, [0, 0]); scissors(g, x - 28, y + 24, 26); scissors(g, x + 36, y + 24, 26); },
    ring(g, x, y) { ring(g, x - 24, y + 4, 46, { kind: 'open' }); scissors(g, x + 58, y - 26, 28); },
    join(g, x, y) { ring(g, x, y + 4, 50, { kind: 'gene' }); g.text('ligase', x, y + 5, 17, '#ffd166', 'center', 800); },
    enter(g, x, y) { bacterium(g, x + 30, y + 6, 58, { plasmid: 'gene' }); ring(g, x - 74, y - 26, 16, { kind: 'gene' }); g.text('→', x - 44, y - 14, 26, '#ffd166', 'center', 800); },
    select(g, x, y) { plate(g, x, y, 58, { kind: 'colonies' }); },
    grow(g, x, y) { tank(g, x - 46, y - 54, 92, 116, { full: 0.7, kind: 'lots', clock: 0 }); },
    collect(g, x, y) { flask(g, x, y + 4, 78); },
  };

  // Simple hosts for the other jobs.
  const HOST = {
    microbe(g, x, y) { tank(g, x - 60, y - 70, 120, 150, { full: 0.7, kind: 'none', clock: g.clock }); },
    cotton(g, x, y) { stem(g, x, y); [[-40, -30], [36, -52], [2, -84]].forEach(([a, b]) => { [[-10, 0], [10, 0], [0, -10], [0, 8]].forEach(([p, q]) => g.dot(x + a + p, y + b + q, 13, '#fff')); }); },
    canola(g, x, y) { stem(g, x, y); [[-34, -44], [34, -52], [0, -84], [-14, -68], [18, -72]].forEach(([a, b]) => { for (let i = 0; i < 4; i++) g.dot(x + a + Math.cos(i * 1.57) * 8, y + b + Math.sin(i * 1.57) * 8, 7, '#ffe14d'); g.dot(x + a, y + b, 4, '#b98a00'); }); },
    chestnut(g, x, y) { g.box(x - 11, y - 20, 22, 100, 4, '#8a5a3c'); [[0, -60, 46], [-36, -34, 34], [36, -34, 34]].forEach(([a, b, r]) => g.dot(x + a, y + b, r, '#4f9d58')); [[-20, -50], [22, -62], [34, -26], [-40, -24]].forEach(([a, b]) => g.dot(x + a, y + b, 7, '#9a5b2b')); },
  };
  function stem(g, x, y) { g.line([[x, y + 80], [x, y - 70]], '#5fae5f', 7); [[-1, 30], [1, 6], [-1, -14]].forEach(([k, d]) => { const c = g.ctx; c.beginPath(); c.ellipse(x + k * 30, y + d, 28, 11, k * -0.5, 0, 7); c.fillStyle = '#4f9d58'; c.fill(); }); }

  // Wrapped text. Returns the y after the last line.
  function wrap(g, t, x, y, width, size, fill, align, weight) {
    const c = g.ctx; c.font = `${weight || 600} ${size}px system-ui, sans-serif`;
    let row = ''; const rows = [];
    t.split(' ').forEach(word => { const next = row ? row + ' ' + word : word; if (c.measureText(next).width > width && row) { rows.push(row); row = word; } else row = next; });
    rows.push(row); rows.forEach((r, i) => g.text(r, x, y + i * size * 1.3, size, fill, align || 'center', weight));
    return y + rows.length * size * 1.3;
  }
  root.GeneDraw = { GENE, RES, RING, HUMAN, BASE, SPOTS, strip, cutLine, ring, bacterium, insulin, plate, tank, flask, scissors, bar, STEP, HOST, wrap };
})(window);
