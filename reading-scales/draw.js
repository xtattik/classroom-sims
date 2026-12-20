// Reading Scales Lab: pictures of the instruments.
//
// ScalesDraw.render(drawSpec) returns an SVG string (viewBox 640 × 400) for one question.
// Needles are drawn inside <g data-needle data-cx data-cy data-from data-to> so app.js can
// swing them gently into place. Everything is vector, so it stays sharp when zoomed on a phone.
(function (root) {
  'use strict';
  const W = 640, H = 400;
  const M = root.ScalesModel || (typeof require !== 'undefined' ? require('./model.js') : null);
  const fmt = M.fmt, decimals = M.decimals;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function minus(s) { return String(s).replace(/^-/, '−'); }
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  const isMult = (v, step) => near(v / step, Math.round(v / step));

  // Shared look: a dark stage with a soft spotlight, so the instrument glows a little.
  function frame(inner, extraDefs) {
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif">
<defs>
  <radialGradient id="spot" cx="50%" cy="45%" r="65%"><stop offset="0" stop-color="#22344f"/><stop offset="1" stop-color="#0b1322"/></radialGradient>
  <linearGradient id="glass" x1="0" x2="1"><stop offset="0" stop-color="#cfe3ff" stop-opacity=".22"/><stop offset=".18" stop-color="#ffffff" stop-opacity=".30"/><stop offset=".3" stop-color="#cfe3ff" stop-opacity=".08"/><stop offset=".85" stop-color="#cfe3ff" stop-opacity=".06"/><stop offset="1" stop-color="#cfe3ff" stop-opacity=".22"/></linearGradient>
  <linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#8d98a8"/><stop offset=".35" stop-color="#e9eef5"/><stop offset=".6" stop-color="#b9c3d0"/><stop offset="1" stop-color="#6f7a8a"/></linearGradient>
  <linearGradient id="metalV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9eef5"/><stop offset="1" stop-color="#7f8a9a"/></linearGradient>
  <linearGradient id="fadeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
  <mask id="fadeMask"><rect x="0" y="0" width="${W}" height="${H}" fill="url(#fadeV)"/></mask>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
  ${extraDefs || ''}
</defs>
<rect width="${W}" height="${H}" fill="url(#spot)"/>
${inner}
</svg>`;
  }
  function badge(text, x, y) {
    const w = 10 + text.length * 7.4;
    return `<g transform="translate(${x},${y})"><rect x="${-w}" y="0" width="${w}" height="24" rx="12" fill="#ffffff" fill-opacity=".12" stroke="#ffffff" stroke-opacity=".25"/>
<text x="${-w / 2}" y="16.5" text-anchor="middle" font-size="13" font-weight="600" fill="#dbe7f7">${esc(text)}</text></g>`;
  }
  // Whole numbers print without a decimal point (0, 1), others to the step's places (0.2, 0.25).
  function label(v, step) { return minus(near(v, Math.round(v)) ? String(Math.round(v)) : fmt(v, decimals(step))); }
  // Tick length on a linear scale: long at numbers, middle at halfway, short otherwise.
  function tickKind(v, minor, labelEvery) {
    if (isMult(v, labelEvery)) return 2;
    const half = labelEvery / 2;
    if (isMult(half, minor) && isMult(v, half)) return 1;
    return 0;
  }
  function marks(lo, hi, minor) {
    const out = [];
    for (let k = Math.ceil(lo / minor - 1e-9); k <= Math.floor(hi / minor + 1e-9); k++) out.push(M.round(k * minor, 6));
    return out;
  }

  // ── Measuring cylinder (zoomed window + small whole-cylinder thumbnail) ─────────
  function cylinder(d) {
    const { capacity, minor, labelEvery, value, lo, hi } = d;
    const top = 24, bot = 376, y = v => bot - (v - lo) / (hi - lo) * (bot - top);
    const xl = 262, xr = 478, mid = (xl + xr) / 2;
    const yv = y(value), dip = 13;
    let ticks = '';
    marks(lo, hi, minor).forEach(v => {
      if (v < -1e-9 || v > capacity + 1e-9) return;
      const k = tickKind(v, minor, labelEvery), len = [30, 48, 72][k], yy = y(v);
      ticks += `<line x1="${xl + 10}" x2="${xl + 10 + len}" y1="${yy}" y2="${yy}" stroke="#f1f6ff" stroke-width="${k === 2 ? 2.6 : 2}" stroke-linecap="round"/>`;
      if (k === 2) ticks += `<text x="${xl + 92}" y="${yy + 7}" font-size="21" font-weight="600" fill="#f1f6ff">${label(v, labelEvery)}</text>`;
    });
    const liquid = `<path d="M${xl},${H + 10} L${xl},${yv - dip} C${xl},${yv - 3} ${mid - 60},${yv} ${mid},${yv} C${mid + 60},${yv} ${xr},${yv - 3} ${xr},${yv - dip} L${xr},${H + 10} Z" fill="#3f8cff" fill-opacity=".42"/>
<path d="M${xl},${yv - dip} C${xl},${yv - 3} ${mid - 60},${yv} ${mid},${yv} C${mid + 60},${yv} ${xr},${yv - 3} ${xr},${yv - dip}" fill="none" stroke="#9cc6ff" stroke-width="3"/>`;
    const main = `<g mask="url(#fadeMask)">
<rect x="${xl}" y="-10" width="${xr - xl}" height="${H + 20}" fill="#9cc0ff" fill-opacity=".06"/>
${liquid}
<rect x="${xl}" y="-10" width="${xr - xl}" height="${H + 20}" fill="url(#glass)"/>
<line x1="${xl}" x2="${xl}" y1="-10" y2="${H + 10}" stroke="#d8e7ff" stroke-opacity=".75" stroke-width="4"/>
<line x1="${xr}" x2="${xr}" y1="-10" y2="${H + 10}" stroke="#d8e7ff" stroke-opacity=".75" stroke-width="4"/>
${ticks}
</g>`;
    // Thumbnail of the whole cylinder, with a box showing the zoomed part.
    const tx = 70, tTop = 70, t0 = 330, tCap = 96, ty = v => t0 - v / capacity * (t0 - tCap);
    const thumb = `<g opacity=".95">
<path d="M${tx - 15},${tTop} L${tx - 15},${t0 + 18} M${tx + 15},${tTop} L${tx + 15},${t0 + 18}" stroke="#d8e7ff" stroke-opacity=".7" stroke-width="2"/>
<rect x="${tx - 14}" y="${ty(value)}" width="28" height="${t0 + 18 - ty(value)}" fill="#3f8cff" fill-opacity=".5"/>
<path d="M${tx - 34},${t0 + 26} L${tx + 34},${t0 + 26} L${tx + 26},${t0 + 18} L${tx - 26},${t0 + 18} Z" fill="#d8e7ff" fill-opacity=".55"/>
<path d="M${tx - 15},${tTop} q-5,-8 4,-10" stroke="#d8e7ff" stroke-opacity=".7" stroke-width="2" fill="none"/>
<rect x="${tx - 22}" y="${ty(Math.min(hi, capacity + minor * 2))}" width="44" height="${ty(Math.max(lo, 0)) - ty(Math.min(hi, capacity + minor * 2))}" fill="none" stroke="#ffd166" stroke-width="2" rx="3"/>
<text x="${tx}" y="${t0 + 50}" text-anchor="middle" font-size="12" fill="#9fb4cc">whole cylinder</text>
<line x1="${tx + 22}" y1="${ty(Math.min(hi, capacity))}" x2="${xl - 6}" y2="${top}" stroke="#ffd166" stroke-opacity=".35" stroke-dasharray="4 4"/>
<line x1="${tx + 22}" y1="${ty(Math.max(lo, 0))}" x2="${xl - 6}" y2="${bot}" stroke="#ffd166" stroke-opacity=".35" stroke-dasharray="4 4"/>
</g>`;
    return frame(thumb + main + badge('Zoomed in · mL', 628, 12));
  }

  // ── Liquid-in-glass thermometer ─────────────────────────────────
  function thermometer(d) {
    const { min, max, minor, labelEvery, value, lo, hi } = d;
    const top = 24, bot = 376, y = v => bot - (v - lo) / (hi - lo) * (bot - top);
    const cx = 380, yv = y(value);
    let ticks = '';
    marks(lo, hi, minor).forEach(v => {
      if (v < min - 1e-9 || v > max + 1e-9) return;
      const k = tickKind(v, minor, labelEvery), len = [22, 34, 50][k], yy = y(v);
      ticks += `<line x1="${cx - 16 - len}" x2="${cx - 16}" y1="${yy}" y2="${yy}" stroke="#1d2433" stroke-width="${k === 2 ? 2.4 : 1.8}"/>`;
      if (k === 2) ticks += `<text x="${cx - 76}" y="${yy + 7}" text-anchor="end" font-size="21" font-weight="600" fill="#1d2433">${label(v, labelEvery)}</text>`;
    });
    const main = `<g mask="url(#fadeMask)">
<rect x="${cx - 160}" y="-10" width="210" height="${H + 20}" rx="8" fill="#f3f6fb"/>
<rect x="${cx - 160}" y="-10" width="210" height="${H + 20}" rx="8" fill="url(#glass)"/>
<rect x="${cx - 10}" y="-10" width="20" height="${H + 20}" rx="10" fill="#dfe8f5" stroke="#b7c3d6"/>
<rect x="${cx - 5}" y="${yv}" width="10" height="${H + 20 - yv}" fill="#e03131"/>
<rect x="${cx - 5}" y="${yv - 1}" width="10" height="3" rx="1.5" fill="#ff8787"/>
${ticks}
<text x="${cx + 28}" y="${(top + bot) / 2}" font-size="18" fill="#5b6b80" transform="rotate(90 ${cx + 28} ${(top + bot) / 2})" text-anchor="middle">°C</text>
</g>`;
    const tx = 70, tTop = 60, tBot = 320, ty = v => tBot - (v - min) / (max - min) * (tBot - tTop);
    const thumb = `<g>
<rect x="${tx - 7}" y="${tTop - 12}" width="14" height="${tBot - tTop + 24}" rx="7" fill="#f3f6fb" fill-opacity=".85"/>
<circle cx="${tx}" cy="${tBot + 22}" r="13" fill="#e03131"/>
<rect x="${tx - 3}" y="${ty(value)}" width="6" height="${tBot + 14 - ty(value)}" fill="#e03131"/>
<rect x="${tx - 16}" y="${ty(Math.min(hi, max))}" width="32" height="${ty(Math.max(lo, min)) - ty(Math.min(hi, max))}" fill="none" stroke="#ffd166" stroke-width="2" rx="3"/>
<text x="${tx}" y="${tBot + 56}" text-anchor="middle" font-size="12" fill="#9fb4cc">whole thermometer</text>
<line x1="${tx + 16}" y1="${ty(Math.min(hi, max))}" x2="${cx - 168}" y2="${top}" stroke="#ffd166" stroke-opacity=".35" stroke-dasharray="4 4"/>
<line x1="${tx + 16}" y1="${ty(Math.max(lo, min))}" x2="${cx - 168}" y2="${bot}" stroke="#ffd166" stroke-opacity=".35" stroke-dasharray="4 4"/>
</g>`;
    return frame(thumb + main + badge('Zoomed in · °C', 628, 12));
  }

  // ── Ruler with an object on it ─────────────────────────────────
  function ruler(d) {
    const { start, end, object } = d;
    const a = start > 0 ? start - 0.7 : -0.5, b = end + 0.9;
    const x0 = 24, x1 = 616, x = v => x0 + (v - a) / (b - a) * (x1 - x0);
    const rTop = 214, rBot = 318;
    let ticks = '';
    for (let mm = Math.ceil(Math.max(a, 0) * 10); mm <= Math.floor(b * 10); mm++) {
      const k = mm % 10 === 0 ? 2 : (mm % 5 === 0 ? 1 : 0), len = [16, 26, 38][k], xx = x(mm / 10);
      ticks += `<line x1="${xx}" x2="${xx}" y1="${rTop}" y2="${rTop + len}" stroke="#2a2a2a" stroke-width="${k === 2 ? 2 : 1.4}"/>`;
      if (k === 2) ticks += `<text x="${xx}" y="${rTop + 62}" text-anchor="middle" font-size="22" font-weight="600" fill="#2a2a2a">${mm / 10}</text>`;
    }
    const rulerG = `<rect x="${x(-0.45)}" y="${rTop}" width="${x1 + 40 - x(-0.45)}" height="${rBot - rTop}" rx="6" fill="#f4ecd2"/>
<rect x="${x(-0.45)}" y="${rTop}" width="${x1 + 40 - x(-0.45)}" height="8" fill="#fff" fill-opacity=".5"/>
${ticks}<text x="${x(b) - 10}" y="${rBot - 12}" text-anchor="end" font-size="15" fill="#6b6150">cm</text>`;
    const xs = x(start), xe = x(end), h = object === 'screw' ? 34 : 64, yb = rTop - 2;
    let obj;
    if (object === 'screw') {
      let threads = '';
      for (let t = xs + 26; t < xe - 10; t += 9) threads += `<line x1="${t}" y1="${yb - h / 2 - 9}" x2="${t + 5}" y2="${yb - h / 2 + 9}" stroke="#6f7a8a" stroke-width="2"/>`;
      obj = `<rect x="${xs}" y="${yb - h}" width="20" height="${h}" rx="3" fill="url(#metalV)"/>
<path d="M${xs + 20},${yb - h / 2 - 9} L${xe - 12},${yb - h / 2 - 9} L${xe},${yb - h / 2} L${xe - 12},${yb - h / 2 + 9} L${xs + 20},${yb - h / 2 + 9} Z" fill="url(#metalV)"/>${threads}
<line x1="${xs + 10}" y1="${yb - h + 6}" x2="${xs + 10}" y2="${yb - 6}" stroke="#5c6675" stroke-width="3"/>
<line x1="${xs}" x2="${xs}" y1="${yb - h / 2}" y2="${rTop}" stroke="#ffd166" stroke-opacity=".0"/>`;
    } else {
      obj = `<rect x="${xs}" y="${yb - h}" width="${xe - xs}" height="${h}" rx="8" fill="#f7a9b8"/>
<rect x="${xs + (xe - xs) * 0.45}" y="${yb - h - 2}" width="${(xe - xs) * 0.55}" height="${h + 4}" rx="4" fill="#3b6fd4"/>
<rect x="${xs}" y="${yb - h}" width="${xe - xs}" height="10" rx="6" fill="#fff" fill-opacity=".25"/>`;
    }
    return frame(rulerG + obj + badge('Zoomed in · cm and mm', 628, 12));
  }

  // ── Tape measure beside a plant (vertical, zoomed) ───────────────────
  function tape(d) {
    const { minor, labelEvery, value, lo, hi } = d;
    const top = 24, bot = 376, y = v => bot - (v - lo) / (hi - lo) * (bot - top);
    const tl = 360, tr = 452, yv = y(value);
    let ticks = '';
    marks(lo, hi, minor).forEach(v => {
      const k = tickKind(v, minor, labelEvery), len = [18, 30, 44][k], yy = y(v);
      ticks += `<line x1="${tl}" x2="${tl + len}" y1="${yy}" y2="${yy}" stroke="#1d1d1d" stroke-width="${k === 2 ? 2.4 : 1.6}"/>`;
      if (k === 2) ticks += `<text x="${tl + 50}" y="${yy + 7}" font-size="20" font-weight="700" fill="#1d1d1d">${label(v, labelEvery)}</text>`;
    });
    // Plant: a stem rising to the top leaf, with a flat card resting on it and touching the tape.
    let leaves = '';
    for (let yy = yv + 46; yy < H + 30; yy += 44) {
      const side = Math.round((yy - yv) / 44) % 2 ? 1 : -1;
      leaves += `<path d="M230,${yy} q${side * 40},-24 ${side * 74},-8 q${-side * 38},22 ${-side * 74},8 Z" fill="#40c057" fill-opacity=".9"/>`;
    }
    const plant = `<path d="M230,${H + 20} C226,${yv + 120} 236,${yv + 60} 230,${yv + 6}" stroke="#2f9e44" stroke-width="7" fill="none"/>${leaves}
<path d="M230,${yv + 4} q-16,-2 -20,14 q14,2 20,-14 Z M230,${yv + 4} q16,-2 20,14 q-14,2 -20,-14 Z" fill="#69db7c"/>
<rect x="196" y="${yv - 6}" width="${tl - 196}" height="6" rx="2" fill="#e9ecef"/>
<text x="196" y="${yv - 12}" font-size="12" fill="#9fb4cc">card on top of the plant</text>`;
    const tapeG = `<g mask="url(#fadeMask)"><rect x="${tl}" y="-10" width="${tr - tl}" height="${H + 20}" fill="#ffd43b"/>
<rect x="${tl}" y="-10" width="6" height="${H + 20}" fill="#fff" fill-opacity=".35"/>${ticks}</g>`;
    return frame(tapeG + plant + badge('Zoomed in · cm', 628, 12));
  }

  // ── Spring balance (newton meter) ──────────────────────────────
  function spring(d) {
    const { max, minor, labelEvery, value, lo, hi } = d;
    const zoomed = !(near(lo, 0) && near(hi, max));
    const top = zoomed ? 24 : 70, bot = zoomed ? 376 : 330;
    const y = v => top + (v - lo) / (hi - lo) * (bot - top);   // reads downwards
    const cx = 330, yv = y(value);
    let ticks = '';
    marks(lo, hi, minor).forEach(v => {
      if (v < -1e-9 || v > max + 1e-9) return;
      const k = tickKind(v, minor, labelEvery), len = [18, 28, 40][k], yy = y(v);
      ticks += `<line x1="${cx - len}" x2="${cx}" y1="${yy}" y2="${yy}" stroke="#1d2433" stroke-width="${k === 2 ? 2.4 : 1.6}"/>`;
      if (k === 2) ticks += `<text x="${cx + 12}" y="${yy + 7}" font-size="21" font-weight="600" fill="#1d2433">${label(v, labelEvery)}</text>`;
    });
    const body = zoomed
      ? `<g mask="url(#fadeMask)"><rect x="${cx - 110}" y="-10" width="220" height="${H + 20}" rx="10" fill="url(#metal)"/>
<rect x="${cx - 70}" y="-10" width="130" height="${H + 20}" fill="#fbfbf6"/>${ticks}
<rect x="${cx - 86}" y="${yv - 3}" width="40" height="6" rx="2" fill="#e03131"/><path d="M${cx - 46},${yv - 8} L${cx - 34},${yv} L${cx - 46},${yv + 8} Z" fill="#e03131"/></g>`
      : `<rect x="${cx - 100}" y="30" width="200" height="330" rx="16" fill="url(#metal)"/>
<rect x="${cx - 70}" y="50" width="130" height="296" rx="6" fill="#fbfbf6"/>
<rect x="${cx - 6}" y="0" width="12" height="32" fill="url(#metal)"/><circle cx="${cx}" cy="0" r="14" fill="none" stroke="url(#metal)" stroke-width="6"/>
${ticks}
<rect x="${cx - 86}" y="${yv - 3}" width="40" height="6" rx="2" fill="#e03131"/><path d="M${cx - 46},${yv - 8} L${cx - 34},${yv} L${cx - 46},${yv + 8} Z" fill="#e03131"/>
<rect x="${cx - 3}" y="360" width="6" height="16" fill="#adb5bd"/><path d="M${cx},376 q-12,4 -6,14 q6,8 12,0" stroke="#adb5bd" stroke-width="5" fill="none"/>
<text x="${cx + 52}" y="340" text-anchor="end" font-size="16" font-weight="700" fill="#5b6b80">N</text>`;
    let thumb = '';
    if (zoomed) {
      const tx = 70, tTop = 70, tBot = 320, ty = v => tTop + v / max * (tBot - tTop);
      thumb = `<rect x="${tx - 18}" y="${tTop - 20}" width="36" height="${tBot - tTop + 40}" rx="8" fill="url(#metal)" opacity=".9"/>
<rect x="${tx - 10}" y="${ty(value) - 2}" width="20" height="4" fill="#e03131"/>
<rect x="${tx - 24}" y="${ty(Math.max(lo, 0))}" width="48" height="${ty(Math.min(hi, max)) - ty(Math.max(lo, 0))}" fill="none" stroke="#ffd166" stroke-width="2" rx="3"/>
<text x="${tx}" y="${tBot + 46}" text-anchor="middle" font-size="12" fill="#9fb4cc">whole spring balance</text>
<line x1="${tx + 24}" y1="${ty(Math.max(lo, 0))}" x2="${cx - 118}" y2="${top}" stroke="#ffd166" stroke-opacity=".35" stroke-dasharray="4 4"/>
<line x1="${tx + 24}" y1="${ty(Math.min(hi, max))}" x2="${cx - 118}" y2="${bot}" stroke="#ffd166" stroke-opacity=".35" stroke-dasharray="4 4"/>`;
    }
    return frame(thumb + body + (zoomed ? badge('Zoomed in · newtons (N)', 628, 12) : badge('Newtons (N)', 628, 12)));
  }

  // ── Dials: kitchen scale, pressure gauge, rev counter, panel meter ─────────
  const P = (cx, cy, r, deg) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
  function arcPath(cx, cy, r, a0, a1) {
    const [x0, y0] = P(cx, cy, r, a0), [x1, y1] = P(cx, cy, r, a1);
    return `M${x0},${y0} A${r},${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 1 ${x1},${y1}`;
  }
  function needle(cx, cy, len, tail, fromDeg, toDeg, colour, width) {
    return `<g data-needle data-cx="${cx}" data-cy="${cy}" data-from="${fromDeg}" data-to="${toDeg}" transform="rotate(${toDeg} ${cx} ${cy})">
<path d="M${cx - width},${cy + tail} L${cx - width * 0.35},${cy - len} L${cx + width * 0.35},${cy - len} L${cx + width},${cy + tail} Z" fill="${colour}"/></g>`;
  }
  function dial(d) {
    const face = d.face;
    if (face === 'meter') return meter(d);
    const cfg = {
      kitchen: { cx: 320, cy: 200, R: 180, a0: 0, a1: 330, faceFill: '#fdfdfb', ink: '#1d2433', bezel: '#e8eef6', needle: '#e03131', font: 17 },
      gauge:   { cx: 320, cy: 205, R: 180, a0: -135, a1: 135, faceFill: '#fdfdfb', ink: '#1d2433', bezel: 'url(#metal)', needle: '#1d2433', font: 20 },
      tacho:   { cx: 320, cy: 210, R: 182, a0: -120, a1: 120, faceFill: '#14171c', ink: '#f1f3f5', bezel: '#2b313b', needle: '#ff6b6b', font: 26 }
    }[face];
    const { cx, cy, R, a0, a1 } = cfg, { min, max, minor, labelEvery, value } = d;
    const ang = v => a0 + (v - min) / (max - min) * (a1 - a0);
    let ticks = '';
    marks(min, max, minor).forEach(v => {
      const k = tickKind(v, minor, labelEvery), len = [10, 16, 24][k], a = ang(v);
      const [xa, ya] = P(cx, cy, R - 16, a), [xb, yb] = P(cx, cy, R - 16 - len, a);
      ticks += `<line x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" stroke="${cfg.ink}" stroke-width="${k === 2 ? 3 : (k ? 2 : 1.4)}"/>`;
      if (k === 2) {
        const [xt, yt] = P(cx, cy, R - 16 - 24 - cfg.font * 0.95, a);
        ticks += `<text x="${xt}" y="${yt + cfg.font * 0.36}" text-anchor="middle" font-size="${cfg.font}" font-weight="700" fill="${cfg.ink}">${label(v, labelEvery)}</text>`;
      }
    });
    let extra = '';
    if (face === 'tacho') extra += `<path d="${arcPath(cx, cy, R - 22, ang(6.5), a1)}" stroke="#e03131" stroke-width="10" fill="none"/>`;
    const sub = face === 'kitchen' ? 'grams (g)' : (face === 'tacho' ? 'r/min' : 'kPa');
    extra += `<text x="${cx}" y="${cy + R * (face === 'tacho' ? 0.62 : 0.42)}" text-anchor="middle" font-size="${d.multiplier ? 24 : 20}" font-weight="700" fill="${cfg.ink}">${esc((d.multiplier ? d.multiplier + ' ' : '') + sub)}</text>`;
    if (face === 'kitchen') extra += `<text x="${cx}" y="${cy - R * 0.34}" text-anchor="middle" font-size="15" fill="#868e96">max ${max >= 1000 ? max / 1000 + ' kg' : max + ' g'}</text>`;
    const body = `<circle cx="${cx}" cy="${cy}" r="${R + 12}" fill="${cfg.bezel}"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="${cfg.faceFill}"/>${extra}${ticks}
${needle(cx, cy, R - 24, 26, ang(min), ang(value), cfg.needle, 5)}
<circle cx="${cx}" cy="${cy}" r="12" fill="${face === 'tacho' ? '#495057' : '#343a40'}"/><circle cx="${cx - 3}" cy="${cy - 3}" r="4" fill="#fff" fill-opacity=".4"/>
<ellipse cx="${cx - 60}" cy="${cy - R * 0.55}" rx="${R * 0.55}" ry="${R * 0.22}" fill="#fff" fill-opacity="${face === 'tacho' ? 0.025 : 0.18}" transform="rotate(-20 ${cx - 60} ${cy - R * 0.55})"/>`;
    return frame(body);
  }

  // Panel meter: needle pivots at the bottom; up to three rows of numbers; sockets underneath.
  function meter(d) {
    const cx = 320, cy = 286, a0 = -46, a1 = 46, rT = 214;
    const rows = d.rows, nMarks = d.minorFrac ? Math.round(1 / d.minorFrac) : Math.round((d.max - d.min) / d.minor);
    const ang = f => a0 + f * (a1 - a0);
    const labelFracs = rows.map(r => r.labelEvery / r.max);
    const row0 = labelFracs[0];
    let ticks = '';
    for (let k = 0; k <= nMarks; k++) {
      const f = k / nMarks;
      const big = labelFracs.some(lf => isMult(f, lf)), mid = !big && isMult(f, row0 / 2);
      const len = big ? 22 : (mid ? 15 : 9), a = ang(f);
      const [xa, ya] = P(cx, cy, rT, a), [xb, yb] = P(cx, cy, rT + len, a);
      ticks += `<line x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" stroke="#1d2433" stroke-width="${big ? 2.4 : 1.4}"/>`;
    }
    const rowR = [rT + 40, rT - 24, rT - 48], rowCol = ['#1d2433', '#a61e4d', '#1c4fa0'];
    let nums = '';
    rows.forEach((r, i) => {
      for (let v = 0; v <= r.max + 1e-9; v = M.round(v + r.labelEvery, 6)) {
        const [xt, yt] = P(cx, cy, rowR[i], ang(v / r.max));
        nums += `<text x="${xt}" y="${yt + 6}" text-anchor="middle" font-size="${i === 0 ? 18 : 16}" font-weight="700" fill="${rowCol[i]}">${label(v, r.labelEvery)}</text>`;
      }
    });
    const frac = d.frac !== undefined ? d.frac : (d.value - d.min) / (d.max - d.min);
    const box = `<rect x="70" y="14" width="500" height="296" rx="14" fill="#2b313b"/>
<rect x="84" y="26" width="472" height="272" rx="8" fill="#f8f4e8"/>
<path d="${arcPath(cx, cy, rT - 6, a0, a1)}" stroke="url(#metal)" stroke-width="6" fill="none" opacity=".9"/>
${ticks}${nums}
<text x="${cx}" y="${cy - 70}" text-anchor="middle" font-size="40" font-weight="800" fill="#1d2433">${esc(d.meterSymbol)}</text>
${needle(cx, cy, rT + 18, 0, a0, ang(frac), '#111', 2.6)}
<rect x="${cx - 90}" y="${cy - 8}" width="180" height="22" fill="#2b313b"/>
<circle cx="${cx}" cy="${cy}" r="10" fill="#495057"/>
<rect x="84" y="26" width="472" height="60" rx="8" fill="#fff" fill-opacity=".08"/>`;
    // Sockets and leads.
    let sockets = '';
    const list = d.sockets ? ['COM −'].concat(d.sockets) : ['−', '+'];
    const plugged = d.sockets ? d.plugged + 1 : 1;
    const n = list.length, sx = i => cx + (i - (n - 1) / 2) * (n > 2 ? 118 : 160), sy = 352;
    sockets += `<rect x="${cx - (n > 2 ? 250 : 170)}" y="318" width="${n > 2 ? 500 : 340}" height="78" rx="10" fill="#343a40"/>`;
    list.forEach((name, i) => {
      const isCom = i === 0, col = isCom ? '#1d1d1d' : '#c92a2a';
      sockets += `<text x="${sx(i)}" y="338" text-anchor="middle" font-size="16" font-weight="700" fill="#f1f3f5">${esc(minus(name))}</text>
<circle cx="${sx(i)}" cy="${sy + 12}" r="14" fill="${col}" stroke="#adb5bd" stroke-width="3"/><circle cx="${sx(i)}" cy="${sy + 12}" r="5" fill="#000"/>`;
    });
    const lead = (i, col) => `<path d="M${sx(i)},${sy + 12} C${sx(i)},${sy + 40} ${sx(i) + (i === 0 ? -30 : 30)},${H} ${sx(i) + (i === 0 ? -50 : 50)},${H + 20}" stroke="${col}" stroke-width="11" fill="none" stroke-linecap="round"/>
<rect x="${sx(i) - 9}" y="${sy + 6}" width="18" height="26" rx="5" fill="${col}"/>`;
    sockets += lead(0, '#212529') + lead(plugged, '#e03131');
    return frame(box + sockets);
  }

  // ── Digital devices ─────────────────────────────────────────────
  // Seven-segment digits drawn as shapes, in the style of a digital clock: tall digits, thick
  // segments with pointed ends and only a hair of a gap, so every number reads at a glance.
  const SEG = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': '' };
  function sevenSeg(text, x, y, h, on) {
    // x,y = top-left; returns {svg, width}
    const w = h * 0.56, t = h * 0.15, g = h * 0.022, gap = h * 0.2;
    let out = '', cx = x;
    const hz = (x0, x1, yy) => `M${x0},${yy} L${x0 + t / 2},${yy - t / 2} L${x1 - t / 2},${yy - t / 2} L${x1},${yy} L${x1 - t / 2},${yy + t / 2} L${x0 + t / 2},${yy + t / 2} Z`;
    const vt = (xx, y0, y1) => `M${xx},${y0} L${xx + t / 2},${y0 + t / 2} L${xx + t / 2},${y1 - t / 2} L${xx},${y1} L${xx - t / 2},${y1 - t / 2} L${xx - t / 2},${y0 + t / 2} Z`;
    const seg = (name, L) => {
      const R = L + w, xl = L + t / 2, xr = R - t / 2, yt = y + t / 2, ym = y + h / 2, yb = y + h - t / 2;
      return {
        a: hz(xl + g, xr - g, yt), g: hz(xl + g, xr - g, ym), d: hz(xl + g, xr - g, yb),
        f: vt(xl, yt + g, ym - g), b: vt(xr, yt + g, ym - g), e: vt(xl, ym + g, yb - g), c: vt(xr, ym + g, yb - g)
      }[name];
    };
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      // The decimal point gets its own narrow slot, so it never touches the digits beside it.
      if (ch === '.') { const dp = t * 1.05; out += `<rect x="${cx - gap * 0.45}" y="${y + h - dp}" width="${dp}" height="${dp}" fill="${on}"/>`; cx += dp + gap * 0.25; continue; }
      if (ch === ':') { out += `<rect x="${cx}" y="${y + h * 0.27}" width="${t}" height="${t}" fill="${on}"/><rect x="${cx}" y="${y + h * 0.63}" width="${t}" height="${t}" fill="${on}"/>`; cx += t + gap; continue; }
      const lit = SEG[ch] !== undefined ? SEG[ch] : '';
      lit.split('').forEach(sg => { out += `<path d="${seg(sg, cx)}" fill="${on}"/>`; });
      cx += w + gap;
    }
    // A slight forward slant, like most real displays.
    const skew = Math.tan(4 * Math.PI / 180);
    return { svg: `<g transform="translate(${(y + h) * skew},0) skewX(-4)">${out}</g>`, width: cx - x - gap };
  }
  // An LCD panel showing text right-aligned, with a unit beside it.
  function lcd(x, y, w, h, text, unit, opts) {
    opts = opts || {};
    const on = opts.on || '#111a10';
    const unitW = unit ? 10 + unit.length * h * 0.17 : 6;
    // Digits as tall as fit, but never wider than the panel.
    let dh = h * 0.74;
    let probe = sevenSeg(text, 0, 0, dh, on);
    const room = w - unitW - 24;
    if (probe.width > room) { dh *= room / probe.width; probe = sevenSeg(text, 0, 0, dh, on); }
    const tx = x + w - unitW - probe.width - 14;
    const seg = sevenSeg(text, tx, y + (h - dh) / 2, dh, on);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${opts.bg || '#c3cfb4'}" stroke="#0007" stroke-width="3"/>
<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h * 0.26}" rx="6" fill="#fff" fill-opacity=".1"/>
${seg.svg}${unit ? `<text x="${x + w - 9}" y="${y + h - (h - dh) / 2}" text-anchor="end" font-size="${h * 0.26}" font-weight="700" fill="${on}">${esc(unit)}</text>` : ''}`;
  }
  function digital(d) {
    const t = d.text, u = d.unit;
    let s = '';
    if (d.device === 'balance' || d.device === 'platform') {
      const plat = d.device === 'platform';
      s += `<path d="M110,300 L530,300 L560,372 L80,372 Z" fill="#dee2e6"/><path d="M80,372 L560,372 L560,384 L80,384 Z" fill="#adb5bd"/>`;
      s += plat ? `<rect x="130" y="276" width="380" height="24" rx="4" fill="url(#metal)"/>
<path d="M230,276 C220,200 250,150 320,148 C390,150 420,200 410,276 Z" fill="#c08a4a"/><path d="M290,150 q30,-34 60,0" stroke="#8c6239" stroke-width="8" fill="none"/>
<text x="320" y="226" text-anchor="middle" font-size="18" font-weight="700" fill="#5c3d1e">FLOUR</text>`
               : `<ellipse cx="320" cy="282" rx="150" ry="20" fill="url(#metal)"/><rect x="310" y="282" width="20" height="18" fill="#868e96"/>
<path d="M262,276 L262,156 L378,156 L378,276 Z" fill="#cfe3ff" fill-opacity=".25" stroke="#d8e7ff" stroke-width="3"/>
<path d="M264,272 L264,218 L376,218 L376,272 Z" fill="#3f8cff" fill-opacity=".45"/>`;
      s += lcd(186, 306, 268, 64, t, u);
      s += `<rect x="100" y="326" width="70" height="28" rx="6" fill="#495057"/><text x="135" y="345" text-anchor="middle" font-size="13" font-weight="700" fill="#f1f3f5">TARE</text>
<rect x="470" y="326" width="70" height="28" rx="6" fill="#495057"/><text x="505" y="345" text-anchor="middle" font-size="13" font-weight="700" fill="#f1f3f5">ON/OFF</text>`;
    } else if (d.device === 'thermo') {
      s += `<path d="M180,250 L180,380 L460,380 L460,250" fill="#cfe3ff" fill-opacity=".12" stroke="#d8e7ff" stroke-opacity=".6" stroke-width="3"/>
<rect x="182" y="300" width="276" height="78" fill="#3f8cff" fill-opacity=".35"/>
<rect x="312" y="170" width="16" height="190" rx="6" fill="url(#metal)"/>
<rect x="180" y="40" width="280" height="150" rx="22" fill="#f1f3f5"/><rect x="180" y="40" width="280" height="150" rx="22" fill="none" stroke="#ced4da" stroke-width="3"/>`;
      s += lcd(200, 62, 240, 74, t, u);
      s += `<circle cx="280" cy="164" r="11" fill="#e03131"/><text x="300" y="169" font-size="13" fill="#495057">ON</text>`;
    } else if (d.device === 'stopwatch') {
      s += `<rect x="304" y="14" width="32" height="30" rx="6" fill="#868e96"/><rect x="200" y="40" width="40" height="22" rx="6" fill="#868e96" transform="rotate(-30 220 51)"/>
<circle cx="320" cy="210" r="168" fill="#343a40"/><circle cx="320" cy="210" r="150" fill="#495057"/>`;
      s += lcd(178, 168, 284, 84, t, '');
      s += `<text x="320" y="290" text-anchor="middle" font-size="15" fill="#ced4da">min : s . hundredths</text>`;
    } else if (d.device === 'multimeter') {
      s += `<rect x="190" y="10" width="260" height="380" rx="26" fill="#f2c230"/><rect x="204" y="24" width="232" height="352" rx="16" fill="#2b2f36"/>`;
      s += lcd(220, 40, 200, 82, t, u);
      // Rotary dial with modes.
      const modes = ['OFF', 'V⎓', 'mV', 'A⎓', 'mA', 'Ω'], cx = 320, cy = 232, sel = Math.max(0, modes.indexOf(d.mode === 'V' ? 'V⎓' : (d.mode === 'A' ? 'A⎓' : d.mode)));
      modes.forEach((m, i) => {
        const a = -100 + i * 40, [x, y] = P(cx, cy, 74, a);
        s += `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="700" fill="${i === sel ? '#ffd43b' : '#ced4da'}">${m}</text>`;
      });
      const sa = -100 + sel * 40, [px, py] = P(cx, cy, 40, sa);
      s += `<circle cx="${cx}" cy="${cy}" r="46" fill="#495057"/><circle cx="${cx}" cy="${cy}" r="40" fill="#343a40"/>
<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="#ffd43b" stroke-width="7" stroke-linecap="round"/>`;
      [['10A', '#c92a2a'], ['VΩmA', '#c92a2a'], ['COM', '#1d1d1d']].forEach(([n, col], i) => {
        const x = 250 + i * 70;
        s += `<text x="${x}" y="338" text-anchor="middle" font-size="13" font-weight="700" fill="#ced4da">${n}</text><circle cx="${x}" cy="358" r="12" fill="${col}" stroke="#adb5bd" stroke-width="3"/>`;
      });
      const leadIn = d.mode === 'A' ? 250 : 320;
      s += `<path d="M${leadIn},358 C${leadIn},400 ${leadIn + 10},400 ${leadIn + 20},420" stroke="#e03131" stroke-width="10" fill="none"/>
<path d="M390,358 C390,400 400,400 410,420" stroke="#212529" stroke-width="10" fill="none"/>`;
    } else if (d.device === 'callipers') {
      s += `<rect x="40" y="150" width="560" height="40" rx="4" fill="url(#metalV)"/>
<path d="M70,190 L70,330 L110,330 L110,190 Z" fill="url(#metal)"/>
<path d="M200,120 L200,330 L160,330 L160,190 L200,190" fill="url(#metal)"/>
<rect x="200" y="96" width="250" height="110" rx="12" fill="#dee2e6" stroke="#868e96" stroke-width="2"/>
<rect x="110" y="224" width="50" height="82" rx="4" fill="#868e96"/><rect x="104" y="234" width="62" height="12" fill="#adb5bd"/><rect x="104" y="284" width="62" height="12" fill="#adb5bd"/>
<text x="135" y="350" text-anchor="middle" font-size="14" fill="#9fb4cc">bolt</text>`;
      s += lcd(214, 108, 222, 62, t, u);
      s += `<circle cx="240" cy="189" r="9" fill="#495057"/><text x="256" y="194" font-size="12" fill="#495057">ZERO</text>`;
    }
    return frame(s);
  }

  function render(d) {
    switch (d.kind) {
      case 'cylinder': return cylinder(d);
      case 'thermometer': return thermometer(d);
      case 'ruler': return ruler(d);
      case 'tape': return tape(d);
      case 'spring': return spring(d);
      case 'dial': return dial(d);
      case 'digital': return digital(d);
    }
    return frame('');
  }

  const api = { render, W, H };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ScalesDraw = api;
})(typeof window !== 'undefined' ? window : globalThis);
