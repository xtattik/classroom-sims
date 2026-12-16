// The apparatus, drawn as inline SVG. Each function takes plain numbers and returns an element, so Learn and
// Perform draw the same bench. Nothing here knows about right or wrong.
(function () {
  const { svg } = LabKit;
  const INK = '#1a1a1a';
  const GLASS = '#e8f1f8';
  const WATER = '#cfe6f5';

  const ZOOM = '#0072b2';   // the dashed "zoomed in" marker (site blue)

  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));

  // The conical flask outline and its liquid, in the flask's own coordinates (x 16–124, y 10–158).
  const FLASK = 'M56 10 L84 10 L84 60 L118 140 Q124 158 106 158 L34 158 Q16 158 22 140 L56 60 Z';
  const LIQUID = 'M40 108 L100 108 L118 140 Q124 158 106 158 L34 158 Q16 158 22 140 Z';

  // A small magnifying glass, centred on (cx, cy).
  function magnifier(cx, cy) {
    return svg('g', { 'aria-hidden': 'true' },
      svg('circle', { cx, cy, r: 6, fill: '#ffffff', stroke: ZOOM, 'stroke-width': 2 }),
      svg('line', { x1: cx + 4.2, y1: cy + 4.2, x2: cx + 10, y2: cy + 10, stroke: ZOOM, 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
  }

  // A 50 mL burette. readingMl is the reading at the bottom of the meniscus; liquid fills below it.
  // With flaskColourCss, a small conical flask on a white tile sits under the tip, circled as the flask
  // that flaskView shows zoomed in.
  function buretteView(readingMl, flaskColourCss) {
    const top = 20, bottom = 300, height = bottom - top;
    const y = ml => top + (clamp(ml, 0, 50) / 50) * height;
    const level = y(readingMl);
    const marks = [];
    for (let ml = 0; ml <= 50; ml += 1) {
      const long = ml % 10 === 0, mid = ml % 5 === 0;
      marks.push(svg('line', { x1: 52, x2: long ? 36 : mid ? 42 : 46, y1: y(ml), y2: y(ml), stroke: INK, 'stroke-width': long ? 1.6 : 1 }));
      if (long) marks.push(svg('text', { x: 32, y: y(ml) + 4, 'text-anchor': 'end', 'font-size': 12, fill: INK }, String(ml)));
    }
    // The small flask under the tip: the flask outline scaled down, its neck around the burette tip.
    const s = 0.36, fx = 60 - 70 * s, fy = 324 - 10 * s;            // flask centre x 70 -> tip x 60; neck top y 324
    const flaskBottom = fy + 158 * s, zoomY = fy + 95 * s, zoomR = 34;
    const small = flaskColourCss ? [
      svg('rect', { x: 28, y: flaskBottom + 1, width: 64, height: 5, fill: '#ffffff', stroke: '#999' }),
      svg('g', { transform: `translate(${fx} ${fy}) scale(${s})` },
        svg('path', { d: FLASK, fill: GLASS, stroke: 'none' }),
        svg('path', { d: LIQUID, fill: flaskColourCss, stroke: 'none' }),
        svg('path', { d: FLASK, fill: 'none', stroke: INK, 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke' })),
      svg('circle', { cx: 60, cy: zoomY, r: zoomR, fill: 'none', stroke: ZOOM, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }),
      svg('line', { x1: 60 + zoomR, y1: zoomY, x2: 138, y2: zoomY, stroke: ZOOM, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }),
      magnifier(60 + zoomR * 0.72, zoomY - zoomR * 0.72),
    ] : [];
    const height2 = flaskColourCss ? 400 : 350;
    return svg('svg', { viewBox: `0 0 140 ${height2}`, class: 'apparatus burette' + (flaskColourCss ? ' with-flask' : ''), role: 'img',
      'aria-label': flaskColourCss ? 'Burette, with its tip in the neck of a conical flask on a white tile. The flask is circled: the picture beside it is a zoomed-in view of it.' : 'Burette' },
      svg('rect', { x: 52, y: top, width: 16, height, fill: GLASS, stroke: INK, 'stroke-width': 1.5 }),
      svg('rect', { x: 53, y: level, width: 14, height: bottom - level, fill: WATER }),
      svg('line', { x1: 53, x2: 67, y1: level, y2: level, stroke: INK, 'stroke-width': 1.5 }),
      ...marks,
      svg('rect', { x: 46, y: bottom, width: 28, height: 10, rx: 3, fill: '#888', stroke: INK }),
      ...small,
      svg('path', { d: 'M56 310 L64 310 L61 330 L59 330 Z', fill: GLASS, stroke: INK, 'stroke-width': 1.2 }));
  }

  // A conical flask on a white tile; the liquid colour comes from the indicator. With zoomed set, it is framed
  // and labelled as the zoomed-in view of the small flask under the burette.
  function flaskView(colourCss, zoomed) {
    const frame = zoomed ? [
      svg('rect', { x: 3, y: 3, width: 134, height: 206, rx: 10, fill: 'none', stroke: ZOOM, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }),
      magnifier(18, 20),
      svg('text', { x: 34, y: 24, 'font-size': 12, 'font-weight': 'bold', fill: ZOOM }, 'Zoomed in'),
    ] : [];
    const dy = zoomed ? 26 : 0;
    return svg('svg', { viewBox: `0 0 140 ${zoomed ? 212 : 190}`, class: 'apparatus flask' + (zoomed ? ' zoomed' : ''), role: 'img',
      'aria-label': zoomed ? 'Zoomed-in view of the conical flask under the burette, on a white tile, so you can see the colour' : 'Conical flask on a white tile' },
      ...frame,
      svg('g', { transform: `translate(0 ${dy})` },
        svg('rect', { x: 10, y: 160, width: 120, height: 14, fill: '#ffffff', stroke: '#999' }),
        svg('path', { d: FLASK, fill: GLASS, stroke: INK, 'stroke-width': 1.5 }),
        svg('path', { d: LIQUID, fill: colourCss, stroke: 'none' }),
        svg('path', { d: FLASK, fill: 'none', stroke: INK, 'stroke-width': 1.5 })));
  }

  // A concave meniscus across a tube from x1 to x2: the liquid climbs the glass at the edges, so the BOTTOM of the
  // curve (at y) is where the volume is read. depth is how far the edges rise above the bottom.
  const meniscus = (x1, x2, y, depth) => `M${x1} ${y - depth} Q${x1 + 1} ${y} ${(x1 + x2) / 2} ${y} Q${x2 - 1} ${y} ${x2} ${y - depth}`;

  // The 250 mL volumetric flask. levelMl is the volume in it (the mark is at 250 mL), drawn at ten pixels per
  // millilitre in the neck. Beside it, a zoomed-in view of the neck around the etched mark shows the curved
  // meniscus at twenty-five pixels per millilitre, so a student can bring its bottom onto the mark drop by drop.
  // With stoppered set, a stopper sits in the neck.
  function volumetricView(levelMl, stoppered) {
    const markY = 60, perMl = 10;
    const level = isFinite(levelMl) ? levelMl : 0;
    const surface = clamp(markY - (level - 250) * perMl, 24, 150);
    const inNeck = surface > 24 && surface < 150;

    // The zoom window: the neck from 1.6 mL under the mark to 1.6 mL over it.
    const zx = 178, zw = 100, zTop = 34, zBottom = 194, zMid = (zTop + zBottom) / 2, zPerMl = 25;
    const zSurface = zMid - (level - 250) * zPerMl;
    const nx1 = zx + 22, nx2 = zx + zw - 22;                                  // the neck's walls in the zoom
    const zClipped = clamp(zSurface, zTop - 10, zBottom + 10);
    const zoomCx = 80, zoomR = 20;

    const stopper = stoppered ? [
      svg('path', { d: 'M67 30 L93 30 L91 6 L69 6 Z', fill: '#d9d9d9', stroke: INK, 'stroke-width': 1.3 }),
      svg('rect', { x: 63, y: 0.8, width: 34, height: 6, rx: 2, fill: '#bfbfbf', stroke: INK, 'stroke-width': 1.3 }),
    ] : [];

    return svg('svg', { viewBox: '0 0 290 262', class: 'apparatus volumetric', role: 'img',
      'aria-label': `Volumetric flask, 250 mL, with its mark on the neck${stoppered ? ', stoppered' : ''}. Beside it, a zoomed-in view of the neck shows the curved meniscus and the mark.` },
      defs(),
      // the whole flask
      svg('path', { d: 'M65 20 L65 150 Q20 170 20 215 Q20 250 80 250 Q140 250 140 215 Q140 170 95 150 L95 20 Z', fill: GLASS, stroke: INK, 'stroke-width': 1.5 }),
      svg('path', { d: `M65.7 ${surface} L94.3 ${surface} L94.3 150 Q139 170 139 215 Q139 249 80 249 Q21 249 21 215 Q21 170 65.7 150 Z`, fill: WATER, stroke: 'none' }),
      inNeck ? svg('path', { d: meniscus(65.7, 94.3, surface, 2.5), fill: WATER, stroke: INK, 'stroke-width': 1.2 }) : null,
      svg('line', { x1: 60, x2: 100, y1: markY, y2: markY, stroke: MARK, 'stroke-width': 1.6 }),
      svg('text', { x: 26, y: markY + 4, 'font-size': 11, fill: INK, 'text-anchor': 'end' }, '250'),
      svg('text', { x: 26, y: markY + 16, 'font-size': 11, fill: INK, 'text-anchor': 'end' }, 'mL'),
      ...stopper,
      // where the zoom looks, and the line out to it
      svg('circle', { cx: zoomCx, cy: markY, r: zoomR, fill: 'none', stroke: ZOOM, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }),
      svg('line', { x1: zoomCx + zoomR, y1: markY, x2: zx, y2: markY, stroke: ZOOM, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }),
      // the zoomed-in neck
      svg('g', { 'clip-path': 'url(#neck-zoom)' },
        svg('rect', { x: zx, y: zTop, width: zw, height: zBottom - zTop, fill: '#ffffff' }),
        svg('rect', { x: nx1, y: zTop - 20, width: nx2 - nx1, height: zBottom - zTop + 40, fill: GLASS }),
        zClipped < zBottom + 10 ? svg('path', {
          d: `${meniscus(nx1, nx2, zClipped, 12)} L${nx2} ${zBottom + 20} L${nx1} ${zBottom + 20} Z`, fill: WATER, stroke: 'none' }) : null,
        // the etched ring: at eye level its front and back line up, so it looks like one straight line
        svg('line', { x1: nx1, x2: nx2, y1: zMid, y2: zMid, stroke: MARK, 'stroke-width': 2 }),
        zSurface > zTop - 10 && zSurface < zBottom + 10 ? svg('path', { d: meniscus(nx1, nx2, zSurface, 12), fill: 'none', stroke: INK, 'stroke-width': 1.6 }) : null,
        svg('line', { x1: nx1, x2: nx1, y1: zTop - 20, y2: zBottom + 20, stroke: INK, 'stroke-width': 1.6 }),
        svg('line', { x1: nx2, x2: nx2, y1: zTop - 20, y2: zBottom + 20, stroke: INK, 'stroke-width': 1.6 })),
      svg('rect', { x: zx, y: zTop, width: zw, height: zBottom - zTop, rx: 10, fill: 'none', stroke: ZOOM, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }),
      magnifier(zx + 12, zTop - 14),
      svg('text', { x: zx + 26, y: zTop - 10, 'font-size': 12, 'font-weight': 'bold', fill: ZOOM }, 'Zoomed in'),
      svg('text', { x: zx + zw / 2, y: zBottom + 18, 'font-size': 11, fill: INK, 'text-anchor': 'middle' }, 'The neck, with your'),
      svg('text', { x: zx + zw / 2, y: zBottom + 32, 'font-size': 11, fill: INK, 'text-anchor': 'middle' }, 'eye level with the mark'));
  }

  const MARK = '#b3002d';
  // The zoom window's clip (a screen shows only one volumetric flask at a time).
  function defs() {
    return svg('defs', {}, svg('clipPath', { id: 'neck-zoom' }, svg('rect', { x: 178, y: 34, width: 100, height: 160, rx: 10 })));
  }

  globalThis.Bench = { buretteView, flaskView, volumetricView };
})();
