// DNA Face Builder: pictures of the DNA "zipper".
//
// DnaDraw.ladder(pairs, opts) -> SVG of the double strand, 15 base pairs per row.
//   pairs: [{ top: 'G', bottom: 'C', state?: 'mismatch' }] built so far (up to 30).
//   opts.current: index of the feature being built (its slots glow); opts.labels: show feature names.
// DnaDraw.piece(top, bottom) -> a small SVG of one base pair, used on the tray buttons.
// DnaDraw.replication(code, filled) -> the unzipped first gene with its two new strands.
//
// Bases are jigsaw pieces: A and T share a triangle, C and G share a round bump, so a
// mismatch (like A with C) visibly doesn't fit.
(function (root) {
  'use strict';
  const M = root.DnaModel || (typeof require !== 'undefined' ? require('./model.js') : null);
  const COL = { A: '#f08c3a', T: '#3b8eea', C: '#45b36b', G: '#e7c33b' };
  const TEXT = { A: '#3d1d02', T: '#06223f', C: '#06301a', G: '#3b2f02' };
  const TAB = { A: 'tri', T: 'tri', C: 'arc', G: 'arc' };
  const OUT = { A: true, C: true, T: false, G: false };   // A and C stick out, T and G are cut in

  // One half of a base pair. side 'top': the piece hangs down from the top backbone and its
  // joining edge is at yb; 'bottom': it stands up from the bottom backbone, joining edge at yb.
  function half(base, x, w, yFar, yb, side) {
    const dir = side === 'top' ? 1 : -1;               // +1 = joining edge is below the piece
    const d = 9 * (OUT[base] ? 1 : -1) * dir;           // bump goes into the partner
    const x1 = x + w * 0.28, x2 = x + w * 0.72, xm = x + w / 2;
    const edge = TAB[base] === 'tri'
      ? `L${x2},${yb} L${xm},${yb + d} L${x1},${yb}`
      : `L${x2},${yb} Q${xm},${yb + d * 1.9} ${x1},${yb}`;
    return `<path d="M${x},${yFar} L${x + w},${yFar} L${x + w},${yb} ${edge} L${x},${yb} Z" fill="${COL[base]}" stroke="#0b1322" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<text x="${xm}" y="${side === 'top' ? yFar + 19 : yFar - 8}" text-anchor="middle" font-size="16" font-weight="800" fill="${TEXT[base]}">${base}</text>`;
  }

  function pairSvg(p, x, w, yTop, yMid, yBot) {
    let s = half(p.top, x, w, yTop, yMid, 'top') + half(p.bottom, x, w, yBot, yMid, 'bottom');
    if (p.state === 'mismatch') s += `<rect x="${x - 2}" y="${yTop - 2}" width="${w + 4}" height="${yBot - yTop + 4}" rx="5" fill="none" stroke="#ff6b6b" stroke-width="3"/>`;
    return s;
  }

  function ladder(pairs, opts) {
    opts = opts || {};
    const per = 15, w = 30, gap = 8, x0 = 30, rowH = 132, W = 640;
    const rows = 2, H = rows * rowH + 10;
    let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${opts.label || 'The DNA strand built so far'}" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif">`;
    s += `<rect width="${W}" height="${H}" fill="#0b1322"/>`;
    for (let r = 0; r < rows; r++) {
      const y = 14 + r * rowH, yTop = y + 8, yMid = y + 46, yBot = y + 84;
      const xEnd = x0 + per * (w + gap) - gap;
      // sugar-phosphate backbones
      s += `<rect x="${x0 - 8}" y="${y}" width="${xEnd - x0 + 16}" height="8" rx="4" fill="#8aa0b8"/>`;
      s += `<rect x="${x0 - 8}" y="${yBot}" width="${xEnd - x0 + 16}" height="8" rx="4" fill="#8aa0b8"/>`;
      for (let k = 0; k < per; k++) {
        const i = r * per + k, x = x0 + k * (w + gap);
        const f = Math.floor(i / 3);
        if (opts.current === f) s += `<rect x="${x - 4}" y="${yTop - 4}" width="${w + 8}" height="${yBot - yTop + 8}" rx="6" fill="#ffd166" fill-opacity=".14"/>`;
        if (pairs[i]) s += pairSvg(pairs[i], x, w, yTop, yMid, yBot);
        else s += `<rect x="${x}" y="${yTop}" width="${w}" height="${yBot - yTop}" rx="4" fill="none" stroke="#3a4b63" stroke-width="1.5" stroke-dasharray="4 4"/>`;
        if (k % 3 === 0) {
          const fx = x + (3 * (w + gap) - gap) / 2, feat = M.FEATURES[f];
          if (k > 0) s += `<line x1="${x - gap / 2}" x2="${x - gap / 2}" y1="${yTop - 6}" y2="${yBot + 14}" stroke="#ffffff" stroke-opacity=".12"/>`;
          if (feat && opts.labels !== false) s += `<text x="${fx}" y="${yBot + 30}" text-anchor="middle" font-size="12" fill="${opts.current === f ? '#ffd166' : '#9fb4cc'}" font-weight="${opts.current === f ? 700 : 400}">${feat.name}</text>`;
        }
      }
    }
    return s + '</svg>';
  }

  function piece(top, bottom) {
    return `<svg viewBox="0 0 44 92" width="38" height="80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" font-family="system-ui, sans-serif">` +
      `<rect x="2" y="0" width="40" height="6" rx="3" fill="#8aa0b8"/><rect x="2" y="86" width="40" height="6" rx="3" fill="#8aa0b8"/>` +
      half(top, 7, 30, 6, 46, 'top') + half(bottom, 7, 30, 86, 46 + (M.PAIR[top] === bottom ? 0 : 6), 'bottom') + `</svg>`;
  }

  // The first gene unzipped: the old top strand gets a new partner below it, and the old
  // bottom strand gets a new partner above it. filled = [6 bases or null]: new bases added so far
  // (0-2 under the old top strand, 3-5 over the old bottom strand).
  function replication(code, filled, opts) {
    opts = opts || {};
    const comp = M.complement(code), W = 640, H = 300, w = 44, gap = 14, x0 = 90;
    let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The DNA unzipped into two strands, each getting a new partner" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"><rect width="${W}" height="${H}" fill="#0b1322"/>`;
    const xEnd = x0 + 3 * (w + gap) - gap;
    // copy 1: old top strand (dark backbone) + new bottom strand (green backbone)
    const block = (y, oldSeq, oldSide, newIdx, title) => {
      const yTop = y + 8, yMid = y + 50, yBot = y + 92;
      let b = `<text x="${x0 - 74}" y="${y + 54}" font-size="13" fill="#c9d6e6" font-weight="700">${title}</text>`;
      const oldY = oldSide === 'top' ? y : yBot, newY = oldSide === 'top' ? yBot : y;
      b += `<rect x="${x0 - 8}" y="${oldY}" width="${xEnd - x0 + 16}" height="8" rx="4" fill="#8aa0b8"/>`;
      b += `<rect x="${x0 - 8}" y="${newY}" width="${xEnd - x0 + 16}" height="8" rx="4" fill="#8ff0c0" fill-opacity="${filled.slice(newIdx, newIdx + 3).every(Boolean) ? 1 : 0.25}"/>`;
      b += `<text x="${xEnd + 18}" y="${oldY + 8}" font-size="12" fill="#9fb4cc">old strand</text><text x="${xEnd + 18}" y="${newY + 8}" font-size="12" fill="#8ff0c0">new strand</text>`;
      for (let k = 0; k < 3; k++) {
        const x = x0 + k * (w + gap), oldB = oldSeq[k], nb = filled[newIdx + k];
        if (oldSide === 'top') b += half(oldB, x, w, yTop, yMid, 'top'); else b += half(oldB, x, w, yBot, yMid, 'bottom');
        if (nb) b += oldSide === 'top' ? half(nb, x, w, yBot, yMid, 'bottom') : half(nb, x, w, yTop, yMid, 'top');
        else {
          const ny = oldSide === 'top' ? yMid + 4 : yTop;
          const isNext = opts.next === newIdx + k;
          b += `<rect x="${x}" y="${ny}" width="${w}" height="${yMid - yTop - 4}" rx="4" fill="${isNext ? '#ffd166' : 'none'}" fill-opacity=".15" stroke="${isNext ? '#ffd166' : '#3a4b63'}" stroke-width="2" stroke-dasharray="4 4"/>`;
          if (isNext) b += `<text x="${x + w / 2}" y="${ny + 27}" text-anchor="middle" font-size="18" font-weight="800" fill="#ffd166">?</text>`;
        }
      }
      return b;
    };
    s += block(18, code, 'top', 0, 'Copy 1');
    s += block(170, comp, 'bottom', 3, 'Copy 2');
    s += `<text x="${W - 16}" y="${H - 12}" text-anchor="end" font-size="12" fill="#9fb4cc">First gene (${M.FEATURES[0].name.toLowerCase()}) shown. The other 27 base pairs copy the same way.</text>`;
    return s + '</svg>';
  }

  const api = { ladder, piece, replication, COL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DnaDraw = api;
})(typeof window !== 'undefined' ? window : globalThis);
