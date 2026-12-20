// DNA Face Builder: draws a face from its traits.
//
// FaceDraw.render(traits, mutations, skinFill, opts) -> SVG string (viewBox 0 0 400 480).
//   traits: { chin, eyeColour, eyeShape, eyebrows, noseWidth, noseLength, earlobes, hairColour, hairType, cheeks }
//   A missing trait is drawn as a dashed "gap" in the template, so students see what is still to build.
//   mutations: { featureId: effectId } from DnaModel.decode.
// Every part is placed from a few numbers (jaw width, nose length...), so all the lines meet
// whatever combination is chosen.
(function (root) {
  'use strict';
  const CX = 200;
  const DASH = 'stroke="#9aa5b1" stroke-width="2" stroke-dasharray="6 6" fill="none"';
  const CHIN = { narrow: { jw: 76, jy: 352, cw: 14, cy: 410 }, wide: { jw: 102, jy: 362, cw: 50, cy: 404 }, round: { jw: 92, jy: 354, cw: 32, cy: 410 } };
  const IRIS = { brown: '#6b3e1e', blue: '#3f7fcc', green: '#4f8f4a', hazel: '#8a6a2e' };
  const HAIR = { black: '#231c18', brown: '#5b3a22', blonde: '#dcb766', red: '#b3472a' };
  const PALE_HAIR = '#efe6cf', PALE_IRIS = '#a9c8dc';

  function lighten(hex, f) { // mix toward a pale pink-cream
    const a = hex.match(/\w\w/g).map(h => parseInt(h, 16)), b = [246, 224, 214];
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * f).toString(16).padStart(2, '0')).join('');
  }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  }

  // Face outline from the chin numbers.
  function facePath(c) {
    const side = s => {
      const x = v => CX + s * v;
      return { temple: [x(108), 200], cheek: [x(110), 285], jaw: [x(c.jw), c.jy], chin: [x(c.cw), c.cy] };
    };
    const R = side(1), L = side(-1);
    const chinMid = c === CHIN.round ? `Q${CX},${c.cy + 14} ${L.chin[0]},${L.chin[1]}` : `Q${CX},${c.cy + 6} ${L.chin[0]},${L.chin[1]}`;
    return `M${CX},108 C${CX + 70},106 ${R.temple[0]},140 ${R.temple[0]},${R.temple[1]} ` +
      `C${R.temple[0] + 2},240 ${R.cheek[0]},260 ${R.cheek[0]},${R.cheek[1]} ` +
      `C${R.cheek[0] - 2},320 ${R.jaw[0] + 4},${R.jaw[1] - 14} ${R.jaw[0]},${R.jaw[1]} ` +
      `C${R.jaw[0] - 14},${R.jaw[1] + 30} ${R.chin[0] + 22},${R.chin[1]} ${R.chin[0]},${R.chin[1]} ` + chinMid + ' ' +
      `C${L.chin[0] - 22},${L.chin[1]} ${L.jaw[0] + 14},${L.jaw[1] + 30} ${L.jaw[0]},${L.jaw[1]} ` +
      `C${L.jaw[0] - 4},${L.jaw[1] - 14} ${L.cheek[0] + 2},320 ${L.cheek[0]},${L.cheek[1]} ` +
      `C${L.cheek[0]},260 ${L.temple[0] - 2},240 ${L.temple[0]},${L.temple[1]} ` +
      `C${L.temple[0]},140 ${CX - 70},106 ${CX},108 Z`;
  }

  function ear(s, lobe, skin, pending, pit) {
    const x = v => CX + s * v;
    const top = `M${x(105)},226 C${x(140)},206 ${x(152)},262 ${x(136)},288`;
    const lobePath = lobe === 'free'
      ? ` C${x(134)},312 ${x(116)},322 ${x(106)},304`
      : ` C${x(128)},298 ${x(116)},300 ${x(106)},300`;
    if (pending) return `<path d="${top} L${x(106)},292" ${DASH}/>`;
    let out = `<path d="${top}${lobePath} Z" fill="${skin}" stroke="${shade(skin, 0.72)}" stroke-width="2.5"/>` +
      `<path d="M${x(116)},238 C${x(134)},232 ${x(138)},262 ${x(124)},280" fill="none" stroke="${shade(skin, 0.72)}" stroke-width="2"/>`;
    if (pit) out += `<circle cx="${x(101)}" cy="244" r="2.6" fill="${shade(skin, 0.5)}"/>`;
    return out;
  }

  function hairBack(type, col, pending, brittle) {
    if (pending) return `<path d="M${CX - 126},300 C${CX - 140},150 ${CX - 70},80 ${CX},80 C${CX + 70},80 ${CX + 140},150 ${CX + 126},300" ${DASH}/>`;
    if (brittle) return `<path d="M${CX - 116},230 C${CX - 124},130 ${CX - 60},88 ${CX},88 C${CX + 60},88 ${CX + 124},130 ${CX + 116},230 Z" fill="${col}"/>`;
    if (type === 'curly') {
      let c = '';
      for (let a = -100; a <= 100; a += 14) {
        const r = a * Math.PI / 180, x = CX + Math.sin(r) * 128, y = 210 - Math.cos(r) * 122;
        c += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="30" fill="${col}"/>`;
      }
      for (let y = 230; y <= 330; y += 26) c += `<circle cx="${CX - 124}" cy="${y}" r="26" fill="${col}"/><circle cx="${CX + 124}" cy="${y}" r="26" fill="${col}"/>`;
      return c;
    }
    if (type === 'wavy') {
      return `<path d="M${CX - 120},350 C${CX - 148},320 ${CX - 118},290 ${CX - 140},260 C${CX - 158},230 ${CX - 128},200 ${CX - 140},170 C${CX - 140},110 ${CX - 70},76 ${CX},76 ` +
        `C${CX + 70},76 ${CX + 140},110 ${CX + 140},170 C${CX + 128},200 ${CX + 158},230 ${CX + 140},260 C${CX + 118},290 ${CX + 148},320 ${CX + 120},350 Z" fill="${col}"/>`;
    }
    return `<path d="M${CX - 124},356 L${CX - 130},170 C${CX - 130},110 ${CX - 70},78 ${CX},78 C${CX + 70},78 ${CX + 130},110 ${CX + 130},170 L${CX + 124},356 Z" fill="${col}"/>`;
  }
  function hairFront(type, col, pending, brittle, forelock) {
    if (pending) return `<path d="M${CX - 108},190 C${CX - 80},150 ${CX + 80},150 ${CX + 108},190" ${DASH}/>`;
    let out;
    if (brittle) {
      let spikes = `M${CX - 110},196 `;
      for (let i = 0; i <= 12; i++) { const x = CX - 110 + i * 18.3; spikes += `L${x + 9},${168 + (i % 2) * 10} L${x + 18},${186 + (i % 3) * 4} `; }
      out = `<path d="M${CX - 112},200 C${CX - 112},120 ${CX - 60},92 ${CX},92 C${CX + 60},92 ${CX + 112},120 ${CX + 112},200 Z" fill="${col}"/><path d="${spikes}L${CX + 112},200 Z" fill="${col}"/>`;
    } else if (type === 'curly') {
      out = '';
      for (let i = 0; i < 9; i++) { const x = CX - 100 + i * 25, y = 150 - Math.sin(i / 8 * Math.PI) * 34; out += `<circle cx="${x}" cy="${y}" r="24" fill="${col}"/>`; }
      out += `<circle cx="${CX - 102}" cy="185" r="20" fill="${col}"/><circle cx="${CX + 102}" cy="185" r="20" fill="${col}"/>`;
    } else if (type === 'wavy') {
      out = `<path d="M${CX - 112},214 C${CX - 116},130 ${CX - 60},94 ${CX},94 C${CX + 60},94 ${CX + 116},130 ${CX + 112},214 C${CX + 96},190 ${CX + 92},170 ${CX + 70},168 ` +
        `C${CX + 50},166 ${CX + 40},186 ${CX + 14},178 C${CX - 10},170 ${CX - 20},150 ${CX - 46},160 C${CX - 72},170 ${CX - 84},176 ${CX - 112},214 Z" fill="${col}"/>`;
    } else {
      out = `<path d="M${CX - 112},212 C${CX - 114},128 ${CX - 60},94 ${CX},94 C${CX + 60},94 ${CX + 114},128 ${CX + 112},212 L${CX + 100},176 L${CX - 100},176 Z" fill="${col}"/>` +
        `<path d="M${CX - 100},176 L${CX + 100},176" stroke="${shade(col, 0.75)}" stroke-width="2"/>`;
    }
    if (forelock) out += `<path d="M${CX - 50},104 L${CX - 30},100 L${CX - 22},${type === 'curly' ? 168 : 180} L${CX - 44},${type === 'curly' ? 170 : 184} Z" fill="#f4f1ea"/>`;
    return out;
  }

  function eyes(shape, colour, pending, m, skin) {
    let out = '';
    [-1, 1].forEach(s => {
      const x = CX + s * 48, y = 252;
      if (pending.shape) {
        out += `<ellipse cx="${x}" cy="${y}" rx="22" ry="14" ${DASH}/>`;
        return;
      }
      const white = shape === 'almond'
        ? `M${x - 26},${y} Q${x},${y - 20} ${x + 26},${y} Q${x},${y + 14} ${x - 26},${y} Z`
        : `M${x - 22},${y} C${x - 22},${y - 20} ${x + 22},${y - 20} ${x + 22},${y} C${x + 22},${y + 18} ${x - 22},${y + 18} ${x - 22},${y} Z`;
      out += `<path d="${white}" fill="#fbfbf8" stroke="${shade(skin, 0.55)}" stroke-width="2"/>`;
      let iris = pending.colour ? null : IRIS[colour];
      if (iris && m.albinism) iris = PALE_IRIS;
      if (iris && m.hetero && s === 1) iris = colour === 'blue' ? IRIS.brown : IRIS.blue;
      const r = shape === 'almond' ? 9 : 10;
      if (iris) {
        out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${iris}"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="#111"/><circle cx="${x + 3}" cy="${y - 3}" r="2.4" fill="#fff"/>`;
        if (m.cataract) out += `<circle cx="${x}" cy="${y}" r="${r * 0.75}" fill="#ffffff" fill-opacity=".72"/>`;
      } else out += `<circle cx="${x}" cy="${y}" r="${r}" ${DASH}/>`;
      // upper lid line
      out += shape === 'almond'
        ? `<path d="M${x - 27},${y} Q${x},${y - 22} ${x + 27},${y}" fill="none" stroke="#2b2420" stroke-width="2.4"/>`
        : `<path d="M${x - 23},${y - 2} C${x - 20},${y - 21} ${x + 20},${y - 21} ${x + 23},${y - 2}" fill="none" stroke="#2b2420" stroke-width="2.4"/>`;
    });
    return out;
  }

  function brows(kind, col, pending, unibrow) {
    let out = '';
    [-1, 1].forEach(s => {
      const x0 = CX + s * 22, x1 = CX + s * 74;
      const d = `M${x0},226 Q${(x0 + x1) / 2},${212} ${x1},224`;
      out += pending ? `<path d="${d}" ${DASH}/>` : `<path d="${d}" fill="none" stroke="${col}" stroke-width="${kind === 'thick' ? 9 : 3.5}" stroke-linecap="round"/>`;
    });
    if (unibrow && !pending) out += `<path d="M${CX - 24},226 Q${CX},220 ${CX + 24},226" fill="none" stroke="${col}" stroke-width="${kind === 'thick' ? 7 : 3}" stroke-linecap="round"/>`;
    return out;
  }

  function nose(width, length, pending, m, skin) {
    const nw = width === 'wide' ? 22 : 13, tip = length === 'long' ? 322 : 304, line = shade(skin, 0.62);
    if (pending.width && pending.length) return `<path d="M${CX - 16},298 Q${CX},312 ${CX + 16},298" ${DASH}/>`;
    const tipY = m.upturned ? tip - 6 : tip;
    let out = `<path d="M${CX - 8},262 C${CX - 10},285 ${CX - nw + 4},${tipY - 18} ${CX - nw},${tipY - 6}" fill="none" stroke="${line}" stroke-width="2" ${pending.width || pending.length ? 'stroke-dasharray="6 6"' : ''}/>`;
    out += `<path d="M${CX - nw},${tipY - 6} C${CX - nw - 6},${tipY + 6} ${CX - 8},${tipY + 10} ${CX},${tipY + 4} C${CX + 8},${tipY + 10} ${CX + nw + 6},${tipY + 6} ${CX + nw},${tipY - 6}" fill="none" stroke="${line}" stroke-width="2.4"/>`;
    if (m.upturned) out += `<ellipse cx="${CX - 7}" cy="${tipY + 1}" rx="4" ry="2.6" fill="${shade(skin, 0.45)}"/><ellipse cx="${CX + 7}" cy="${tipY + 1}" rx="4" ry="2.6" fill="${shade(skin, 0.45)}"/>`;
    if (m.bump) out += `<path d="M${CX + 4},266 C${CX + 12},274 ${CX + 10},284 ${CX + 4},290" fill="none" stroke="${line}" stroke-width="2.2"/>`;
    return out;
  }

  function mouth(y, skin) {
    const lip = '#c25b66';
    return `<path d="M${CX - 30},${y} C${CX - 16},${y - 10} ${CX - 6},${y - 8} ${CX},${y - 4} C${CX + 6},${y - 8} ${CX + 16},${y - 10} ${CX + 30},${y} C${CX + 14},${y + 4} ${CX - 14},${y + 4} ${CX - 30},${y} Z" fill="${lip}"/>` +
      `<path d="M${CX - 30},${y} C${CX - 14},${y + 18} ${CX + 14},${y + 18} ${CX + 30},${y} C${CX + 14},${y + 5} ${CX - 14},${y + 5} ${CX - 30},${y} Z" fill="${shade(lip, 1.12)}"/>` +
      `<path d="M${CX - 30},${y} C${CX - 14},${y + 4} ${CX + 14},${y + 4} ${CX + 30},${y}" fill="none" stroke="${shade(lip, 0.6)}" stroke-width="1.6"/>`;
  }

  function cheeks(kind, mouthY, skin, pending, birthmark) {
    let out = '';
    if (!pending) {
      if (kind === 'dimples') [-1, 1].forEach(s => { out += `<path d="M${CX + s * 40},${mouthY - 8} q${s * 5},8 0,16" fill="none" stroke="${shade(skin, 0.6)}" stroke-width="2.2" stroke-linecap="round"/>`; });
      if (kind === 'freckles') {
        const pts = [[-62, 286], [-50, 296], [-72, 298], [-40, 284], [-58, 306], [62, 286], [50, 296], [72, 298], [40, 284], [58, 306], [-24, 276], [24, 276], [-6, 272], [8, 280]];
        pts.forEach(([dx, y]) => { out += `<circle cx="${CX + dx}" cy="${y}" r="2.6" fill="${shade(skin, 0.62)}" fill-opacity=".85"/>`; });
      }
    }
    if (birthmark) out += `<path d="M${CX - 82},300 C${CX - 96},292 ${CX - 92},318 ${CX - 78},322 C${CX - 62},328 ${CX - 60},304 ${CX - 70},300 Z" fill="${shade(skin, 0.7)}" fill-opacity=".75"/>`;
    return out;
  }

  function render(traits, mutations, skin, opts) {
    traits = traits || {}; mutations = mutations || {}; opts = opts || {};
    skin = skin || '#e6bd9c';
    const m = {}; Object.keys(mutations).forEach(k => { m[mutations[k]] = true; });
    const has = id => traits[id] !== undefined && traits[id] !== null;
    const chin = CHIN[has('chin') ? traits.chin : 'round'];
    let hairCol = has('hairColour') ? HAIR[traits.hairColour] : '#7d6a5c';
    if (m.albinism) { hairCol = PALE_HAIR; skin = lighten(skin, 0.55); }
    const browCol = m.albinism ? '#d9cdb2' : shade(hairCol, 0.85);
    const tip = has('noseLength') && traits.noseLength === 'long' ? 322 : 304;
    const mouthY = tip + 44;
    const hairPending = !has('hairType') && !has('hairColour');
    const hairType = has('hairType') ? traits.hairType : 'straight';

    let s = `<svg viewBox="0 0 400 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${opts.label || 'The face built from the DNA'}">`;
    if (!opts.noBg) s += `<defs><radialGradient id="fbg" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#22344f"/><stop offset="1" stop-color="#0b1322"/></radialGradient></defs><rect width="400" height="480" fill="url(#fbg)"/>`;
    // shoulders and neck
    s += `<path d="M60,480 C70,430 120,410 160,404 L240,404 C280,410 330,430 340,480 Z" fill="#3b5b7a"/>`;
    s += `<rect x="162" y="360" width="76" height="60" rx="10" fill="${shade(skin, 0.88)}"/>`;
    s += hairBack(hairType, hairCol, hairPending, m.brittle);
    s += ear(-1, traits.earlobes, skin, !has('earlobes'), m.earpit) + ear(1, traits.earlobes, skin, !has('earlobes'), m.earpit);
    s += has('chin') ? `<path d="${facePath(chin)}" fill="${skin}" stroke="${shade(skin, 0.75)}" stroke-width="2"/>`
                     : `<path d="${facePath(chin)}" fill="${skin}"/><path d="${facePath(chin)}" ${DASH}/>`;
    if (m.cleft) s += `<path d="M${CX},${chin.cy - 18} Q${CX + 3},${chin.cy - 10} ${CX},${chin.cy - 3}" fill="none" stroke="${shade(skin, 0.6)}" stroke-width="2.2"/>`;
    s += cheeks(traits.cheeks, mouthY, skin, !has('cheeks'), m.birthmark);
    s += brows(traits.eyebrows, browCol, !has('eyebrows'), m.unibrow);
    s += eyes(traits.eyeShape || 'round', traits.eyeColour, { shape: !has('eyeShape') && !has('eyeColour'), colour: !has('eyeColour') }, m, skin);
    s += nose(traits.noseWidth, traits.noseLength, { width: !has('noseWidth'), length: !has('noseLength') }, m, skin);
    s += mouth(mouthY, skin);
    s += hairFront(hairType, hairCol, hairPending, m.brittle, m.forelock);
    if (opts.highlight) s += highlight(opts.highlight, chin, mouthY);
    s += '</svg>';
    return s;
  }

  // A soft ring around the part of the face that a feature changes (while building).
  const SPOT = { chin: [200, 395, 70, 30], eyeColour: [200, 252, 90, 30], eyeShape: [200, 252, 90, 30], eyebrows: [200, 222, 90, 22],
    noseWidth: [200, 292, 40, 40], noseLength: [200, 292, 40, 44], earlobes: [200, 290, 170, 30], hairColour: [200, 140, 150, 70],
    hairType: [200, 140, 150, 70], cheeks: [200, 300, 100, 40] };
  function highlight(id) {
    const p = SPOT[id]; if (!p) return '';
    return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${p[2]}" ry="${p[3]}" fill="none" stroke="#ffd166" stroke-width="3" stroke-opacity=".8" stroke-dasharray="2 8" stroke-linecap="round"/>`;
  }

  const api = { render, IRIS, HAIR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FaceDraw = api;
})(typeof window !== 'undefined' ? window : globalThis);
