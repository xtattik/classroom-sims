// PCR and Gel Lab: pictures. The DNA strip is SVG; the thermocycler, molecules and gel are canvas.
(function (root) {
  'use strict';
  const M = root.PcrModel;
  const COL = { A: '#e8a33d', T: '#d9534f', C: '#4a9fd8', G: '#5cb85c' };
  const SOFT = { A: '#4a3a1c', T: '#4a2224', C: '#1c3a50', G: '#20402a' };
  const STAGE = '#0b1322';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Size a canvas for sharp drawing; returns the 2D context scaled to CSS pixels.
  function fit(canvas, w, h) {
    const dpr = Math.min(2, root.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    canvas.style.aspectRatio = w + ' / ' + h;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function glow(ctx, color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
  function noGlow(ctx) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }

  // ── 1. The DNA strip with primers (SVG) ───────────────────────
  // Geometry shared with the click handler in app.js.
  const STRIP = { cell: 16, x0: 28, w: 1256, yRev: 50, yTop: 100, yBot: 140, yFwd: 190, h: 240 };
  function stripLayout(region) {
    const c = STRIP.cell, L = STRIP.x0, Lw = M.FLANK * c;
    const g1 = L + Lw + 8, g1w = 64, rep = g1 + g1w + 8, repw = 136, g2 = rep + repw + 8, g2w = 64, R = g2 + g2w + 8;
    return { L, Lw, g1, g1w, rep, repw, g2, g2w, R, Rw: M.FLANK * c, c };
  }
  function cellX(lay, side, i) { return (side === 'L' ? lay.L : lay.R) + i * lay.c; }

  // st: { fwd:{side,start,bases[]}, rev:{...}, active:'fwd'|'rev', labels, numbers, hover:{side,idx}, bad:{kind,idx} }
  function strip(region, st) {
    const lay = stripLayout(region), c = lay.c;
    let s = `<svg viewBox="0 0 ${STRIP.w} ${STRIP.h}" role="img" aria-label="Double-stranded DNA around the target region, with the primers you have placed">`;
    s += `<defs><linearGradient id="repG" x1="0" x2="1"><stop offset="0" stop-color="#6a3fb5"/><stop offset=".5" stop-color="#9b6be0"/><stop offset="1" stop-color="#6a3fb5"/></linearGradient>
      <pattern id="repP" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" fill="#ffffff14"/></pattern>
      <filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
    s += `<rect width="${STRIP.w}" height="${STRIP.h}" fill="${STAGE}"/>`;
    // backbones
    [STRIP.yTop, STRIP.yBot].forEach(y => {
      s += `<line x1="${lay.L - 4}" y1="${y}" x2="${lay.R + lay.Rw + 4}" y2="${y}" stroke="#3a4a66" stroke-width="2" stroke-dasharray="${''}"/>`;
    });
    // flank bases
    ['L', 'R'].forEach(side => {
      const seq = side === 'L' ? region.left : region.right;
      for (let i = 0; i < M.FLANK; i++) {
        const x = cellX(lay, side, i), b = seq[i], p = M.PAIR[b];
        s += `<line x1="${x + c / 2}" y1="${STRIP.yTop + 10}" x2="${x + c / 2}" y2="${STRIP.yBot - 10}" stroke="#55647d" stroke-width="1.5" stroke-dasharray="${b === 'G' || b === 'C' ? '2 2' : '4 3'}"/>`;
        s += base(x, STRIP.yTop, b) + base(x, STRIP.yBot, p);
      }
    });
    // hidden stretches and the repeat
    const pill = (x, w, txt) => `<g><rect x="${x}" y="${STRIP.yTop - 12}" width="${w}" height="${STRIP.yBot - STRIP.yTop + 24}" rx="10" fill="#16223a" stroke="#2c3b58"/>
      <text x="${x + w / 2}" y="${(STRIP.yTop + STRIP.yBot) / 2 + 4}" fill="#8fa3c2" font-size="12" text-anchor="middle">${txt}</text></g>`;
    s += pill(lay.g1, lay.g1w, `… ${region.gapL} …`) + pill(lay.g2, lay.g2w, `… ${region.gapR} …`);
    s += `<g filter="url(#gl)"><rect x="${lay.rep}" y="${STRIP.yTop - 14}" width="${lay.repw}" height="${STRIP.yBot - STRIP.yTop + 28}" rx="10" fill="url(#repG)"/>
      <rect x="${lay.rep}" y="${STRIP.yTop - 14}" width="${lay.repw}" height="${STRIP.yBot - STRIP.yTop + 28}" rx="10" fill="url(#repP)"/></g>
      <text x="${lay.rep + lay.repw / 2}" y="${(STRIP.yTop + STRIP.yBot) / 2 - 4}" fill="#fff" font-size="14" font-weight="700" text-anchor="middle">Target</text>
      <text x="${lay.rep + lay.repw / 2}" y="${(STRIP.yTop + STRIP.yBot) / 2 + 14}" fill="#efe6ff" font-size="11.5" text-anchor="middle">${region.unit}-base repeat × ?</text>`;
    if (st.labels) {
      const lx = lay.L - 22, rx = lay.R + lay.Rw + 22;
      s += `<text x="${lx}" y="${STRIP.yTop + 4}" fill="#c9d6e6" font-size="12" font-weight="700">5′</text><text x="${rx}" y="${STRIP.yTop + 4}" fill="#c9d6e6" font-size="12" font-weight="700" text-anchor="end">3′</text>`;
      s += `<text x="${lx}" y="${STRIP.yBot + 4}" fill="#c9d6e6" font-size="12" font-weight="700">3′</text><text x="${rx}" y="${STRIP.yBot + 4}" fill="#c9d6e6" font-size="12" font-weight="700" text-anchor="end">5′</text>`;
      s += `<text x="${lay.rep + lay.repw / 2}" y="${STRIP.yTop - 22}" fill="#d9c6ff" font-size="11.5" text-anchor="middle">differs between people</text>`;
      s += `<text x="${lay.g1 + lay.g1w / 2}" y="${STRIP.yTop - 18}" fill="#8fa3c2" font-size="10.5" text-anchor="middle">bases not shown</text>`;
      s += `<text x="${lay.L + lay.Lw / 2}" y="${STRIP.yTop - 16}" fill="#8fa3c2" font-size="11" text-anchor="middle">top strand</text>`;
      s += `<text x="${lay.L + lay.Lw / 2}" y="${STRIP.yBot + 26}" fill="#8fa3c2" font-size="11" text-anchor="middle">bottom strand</text>`;
    }
    // hover outline where a primer would go
    if (st.hover && st.active) {
      const hs = M.clampStart(st.hover.idx), x = cellX(lay, st.hover.side, hs);
      const y = st.active === 'fwd' ? STRIP.yBot - 12 : STRIP.yTop - 12;
      s += `<rect x="${x - 2}" y="${y}" width="${M.PRIMER_LEN * c + 4}" height="24" rx="6" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="4 3"/>`;
    }
    s += primer(region, lay, st.fwd, 'fwd', st);
    s += primer(region, lay, st.rev, 'rev', st);
    s += '</svg>';
    return s;

    function base(x, y, b) {
      return `<rect x="${x + 1}" y="${y - 10}" width="${c - 2}" height="20" rx="4" fill="${SOFT[b]}" stroke="${COL[b]}" stroke-width="1"/>
        <text x="${x + c / 2}" y="${y + 4.5}" fill="${COL[b]}" font-size="12.5" font-weight="800" text-anchor="middle" font-family="ui-monospace,Consolas,monospace">${b}</text>`;
    }
  }

  function primer(region, lay, p, kind, st) {
    if (!p || p.start == null) return '';
    const c = lay.c, x = cellX(lay, p.side, p.start), w = M.PRIMER_LEN * c;
    const y = kind === 'fwd' ? STRIP.yFwd : STRIP.yRev;
    const strandY = kind === 'fwd' ? STRIP.yBot : STRIP.yTop;
    const active = st.active === kind;
    const need = M.primerNeeded(region, kind, p.side, p.start);
    let s = `<g>`;
    // window on the strand it pairs with
    s += `<rect x="${x - 2}" y="${strandY - 12}" width="${w + 4}" height="24" rx="6" fill="none" stroke="${active ? '#ffd166' : '#ffd16688'}" stroke-width="2"/>`;
    // rungs from primer to strand
    for (let i = 0; i < M.PRIMER_LEN; i++) {
      const filled = p.bases[i];
      const y1 = kind === 'fwd' ? strandY + 10 : y + 10, y2 = kind === 'fwd' ? y - 10 : strandY - 10;
      if (filled) s += `<line x1="${x + i * c + c / 2}" y1="${y1}" x2="${x + i * c + c / 2}" y2="${y2}" stroke="#ffd16699" stroke-width="1.5"/>`;
    }
    // the primer body
    s += `<rect x="${x - 3}" y="${y - 13}" width="${w + 6}" height="26" rx="7" fill="#2b2410" stroke="#ffd166" stroke-width="${active ? 2 : 1.2}" ${active ? 'filter="url(#gl)"' : ''}/>`;
    for (let i = 0; i < M.PRIMER_LEN; i++) {
      const b = p.bases[i], bx = x + i * c;
      const bad = st.bad && st.bad.kind === kind && st.bad.idx === i;
      if (b) s += `<text x="${bx + c / 2}" y="${y + 4.5}" fill="${COL[b]}" font-size="12.5" font-weight="800" text-anchor="middle" font-family="ui-monospace,Consolas,monospace">${b}</text>`;
      else s += `<rect x="${bx + 3}" y="${y - 7}" width="${c - 6}" height="14" rx="3" fill="none" stroke="${bad ? '#ff6b6b' : (active && i === p.bases.length ? '#ffd166' : '#6b5d3a')}" stroke-width="1.2" stroke-dasharray="2 2"/>`;
    }
    // arrow: the direction new DNA is added
    const ay = y;
    if (kind === 'fwd') s += `<path d="M ${x + w + 5} ${ay} l 22 0 m -8 -6 l 8 6 l -8 6" stroke="#7CFC9A" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    else s += `<path d="M ${x - 5} ${ay} l -22 0 m 8 -6 l -8 6 l 8 6" stroke="#7CFC9A" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    if (st.labels) {
      const tx = x + w / 2, ty = kind === 'fwd' ? y + 28 : y - 19;
      s += `<text x="${tx}" y="${ty}" fill="#ffd166" font-size="12" font-weight="700" text-anchor="middle">${kind === 'fwd' ? 'Forward primer' : 'Reverse primer'}</text>`;
      const ends = kind === 'fwd' ? ['5′', '3′'] : ['3′', '5′'];
      s += `<text x="${x - 8}" y="${y + 4}" fill="#c9b27a" font-size="10.5" text-anchor="end">${ends[0]}</text><text x="${x + w + (kind === 'fwd' ? 32 : 8)}" y="${y + 4}" fill="#c9b27a" font-size="10.5">${ends[1]}</text>`;
    }
    if (st.numbers && p.bases.length === M.PRIMER_LEN && p.bases.join('') === need) {
      const g = M.gc(need), best = M.bestAnneal(M.topWindow(region, p.side, p.start));
      const tx = x + w / 2, ty = kind === 'fwd' ? y + (st.labels ? 44 : 30) : y - (st.labels ? 34 : 19);
      s += `<text x="${tx}" y="${ty}" fill="#9fd8ff" font-size="11.5" text-anchor="middle">G+C ${Math.round(g * 100)}% · best anneal ≈ ${best} °C</text>`;
    }
    return s + '</g>';
  }

  // Which side and index a click at viewBox x falls on (or null).
  function stripHit(region, vx) {
    const lay = stripLayout(region);
    if (vx >= lay.L && vx < lay.L + lay.Lw) return { side: 'L', idx: Math.floor((vx - lay.L) / lay.c) };
    if (vx >= lay.R && vx < lay.R + lay.Rw) return { side: 'R', idx: Math.floor((vx - lay.R) / lay.c) };
    return null;
  }

  // ── 2. Thermocycler (canvas) ────────────────────────────────
  function tempColour(t, a) {
    // 4 °C ice blue -> 55 teal -> 72 amber -> 95 red
    const stops = [[4, [80, 150, 255]], [55, [60, 200, 210]], [72, [255, 180, 60]], [95, [255, 70, 50]]];
    let c = stops[stops.length - 1][1];
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i], [t1, c1] = stops[i + 1];
      if (t <= t0) { c = c0; break; }
      if (t <= t1) { const k = (t - t0) / (t1 - t0); c = c0.map((v, j) => Math.round(v + (c1[j] - v) * k)); break; }
    }
    return `rgba(${c[0]},${c[1]},${c[2]},${a == null ? 1 : a})`;
  }

  // cy: { temp, step, cycle, cycles, tubes:[{label, glow 0..1, colour}], labels, numbers, time }
  function cycler(canvas, cy) {
    const W = 520, H = 330, ctx = fit(canvas, W, H);
    ctx.fillStyle = STAGE; ctx.fillRect(0, 0, W, H);
    // bench
    const bench = ctx.createLinearGradient(0, H - 60, 0, H); bench.addColorStop(0, '#1a2436'); bench.addColorStop(1, '#0d1524');
    ctx.fillStyle = bench; ctx.fillRect(0, H - 54, W, 54);
    // machine body
    const bx = 60, by = 70, bw = 400, bh = 210;
    const body = ctx.createLinearGradient(0, by, 0, by + bh); body.addColorStop(0, '#d9dee6'); body.addColorStop(1, '#9aa3b2');
    rr(ctx, bx, by, bw, bh, 18); ctx.fillStyle = body; ctx.fill();
    // lid (open, tilted back)
    ctx.save(); ctx.translate(bx + 30, by + 8);
    rr(ctx, 0, -46, 230, 46, 10); ctx.fillStyle = '#b8c0cc'; ctx.fill(); ctx.strokeStyle = '#7c8696'; ctx.stroke();
    ctx.fillStyle = '#7c8696'; ctx.fillRect(16, -10, 198, 6);
    ctx.restore();
    // heated block with glow
    const kx = bx + 30, ky = by + 22, kw = 230, kh = 120;
    glow(ctx, tempColour(cy.temp, .9), 18 + 22 * Math.max(0, (cy.temp - 40) / 55));
    rr(ctx, kx, ky, kw, kh, 10); ctx.fillStyle = '#2a3140'; ctx.fill(); noGlow(ctx);
    const heat = ctx.createLinearGradient(0, ky, 0, ky + kh); heat.addColorStop(0, tempColour(cy.temp, .55)); heat.addColorStop(1, tempColour(cy.temp, .15));
    rr(ctx, kx, ky, kw, kh, 10); ctx.fillStyle = heat; ctx.fill();
    // heat shimmer lines (gentle)
    if (cy.temp > 85) {
      ctx.strokeStyle = 'rgba(255,140,90,.25)'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const x = kx + 25 + i * 45, t = (cy.time || 0) / 900 + i;
        ctx.beginPath(); for (let y = 0; y < 40; y += 4) ctx.lineTo(x + Math.sin(t + y / 8) * 3, ky - 6 - y); ctx.stroke();
      }
    }
    // tubes
    const n = cy.tubes.length, gap = kw / n;
    cy.tubes.forEach((tb, i) => {
      const tx = kx + gap * i + gap / 2, ty = ky + 14;
      // cap
      ctx.fillStyle = tb.colour; rr(ctx, tx - 13, ty - 18, 26, 12, 4); ctx.fill();
      // tube
      ctx.beginPath(); ctx.moveTo(tx - 11, ty - 6); ctx.lineTo(tx + 11, ty - 6); ctx.lineTo(tx + 7, ty + 52); ctx.quadraticCurveTo(tx, ty + 64, tx - 7, ty + 52); ctx.closePath();
      ctx.fillStyle = 'rgba(230,240,255,.28)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      // liquid glows green as DNA builds up (like a dye that lights up when it binds DNA)
      const g = Math.max(0, Math.min(1, tb.glow));
      ctx.beginPath(); ctx.moveTo(tx - 8, ty + 28); ctx.lineTo(tx + 8, ty + 28); ctx.lineTo(tx + 6, ty + 51); ctx.quadraticCurveTo(tx, ty + 61, tx - 6, ty + 51); ctx.closePath();
      glow(ctx, `rgba(110,255,150,${0.9 * g})`, 22 * g);
      ctx.fillStyle = `rgba(${Math.round(150 - 60 * g)},${Math.round(200 + 55 * g)},${Math.round(230 - 90 * g)},${0.55 + 0.4 * g})`; ctx.fill(); noGlow(ctx);
      if (cy.labels) { ctx.fillStyle = '#e8eef7'; ctx.font = '600 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(tb.label, tx, ky + kh - 8); }
    });
    // display panel
    const px = bx + 280, py = by + 26, pw = 100, ph = 74;
    rr(ctx, px, py, pw, ph, 8); ctx.fillStyle = '#0c1a14'; ctx.fill(); ctx.strokeStyle = '#4c5666'; ctx.stroke();
    ctx.fillStyle = '#7CFC9A'; glow(ctx, 'rgba(124,252,154,.7)', 8);
    ctx.font = '700 22px ui-monospace,Consolas,monospace'; ctx.textAlign = 'center';
    ctx.fillText(Math.round(cy.temp) + '°C', px + pw / 2, py + 30);
    ctx.font = '600 12px ui-monospace,Consolas,monospace';
    ctx.fillText(cy.cycle > 0 ? `cycle ${cy.cycle}/${cy.cycles}` : 'ready', px + pw / 2, py + 50);
    ctx.fillText(cy.step || '', px + pw / 2, py + 66); noGlow(ctx);
    // buttons on the machine (decor)
    ['#5cb85c', '#d9534f', '#4a9fd8'].forEach((c, i) => { ctx.beginPath(); ctx.arc(px + 22 + i * 28, py + ph + 26, 8, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    ctx.fillStyle = '#4c5666'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'left'; ctx.fillText('THERMAL CYCLER', bx + 30, by + bh - 18);
    if (cy.labels) {
      ctx.fillStyle = '#c9d6e6'; ctx.font = '12px system-ui'; ctx.textAlign = 'left';
      ctx.fillText('Heated block: changes temperature for each step.', 14, H - 30);
      ctx.fillText('The liquid glows brighter as copies of the DNA build up.', 14, H - 12);
    }
  }

  // ── 3. Molecules: one cycle up close (canvas) ───────────────
  // mv: { phase:'denature'|'anneal'|'extend'|'idle'|'fast', p 0..1, cycle, rep (cycleReport), primers, labels, copies }
  function molecules(canvas, mv) {
    const W = 520, H = 330, ctx = fit(canvas, W, H);
    const tint = { denature: 'rgba(255,80,50,.10)', anneal: 'rgba(80,170,255,.10)', extend: 'rgba(255,180,60,.10)' }[mv.phase] || 'rgba(0,0,0,0)';
    ctx.fillStyle = STAGE; ctx.fillRect(0, 0, W, H); ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H);
    const titles = { denature: 'Denature: heat separates the two strands', anneal: 'Anneal: cool so primers can stick', extend: 'Extend: polymerase builds new strands', idle: 'Up close: one piece of DNA', fast: 'Every cycle doubles the copies' };
    ctx.fillStyle = '#e8eef7'; ctx.font = '700 14px system-ui'; ctx.textAlign = 'left'; ctx.fillText(titles[mv.phase] || '', 14, 24);
    if (mv.phase === 'fast') return fastPanel(ctx, W, H, mv);
    const rep = mv.rep || { fD: 1, fA: 1, fE: 1, arrangement: 'spans' };
    const pairs = Math.min(4, Math.pow(2, Math.max(0, (mv.cycle || 1) - 1)));
    const rowH = (H - 60) / pairs;
    const x0 = 40, x1 = W - 40, len = x1 - x0;
    const tA = x0 + len * 0.42, tB = x0 + len * 0.58;              // target region
    const siteF = mv.primers.fwd.side === 'L' ? x0 + len * 0.24 : x0 + len * 0.72;
    const siteR = mv.primers.rev.side === 'R' ? x0 + len * 0.70 : x0 + len * 0.22;
    const pw = len * 0.07;
    const sep = mv.phase === 'idle' ? 0 : mv.phase === 'denature' ? ease(mv.p) * rep.fD : rep.fD;
    for (let k = 0; k < pairs; k++) {
      const cy = 46 + rowH * k + rowH / 2, gap = Math.min(16, rowH * 0.18) + sep * Math.min(34, rowH * 0.28);
      const wobble = mv.phase === 'denature' && rep.fD < 0.5 ? Math.sin(mv.p * 30 + k) * 2 : 0;
      const yT = cy - gap + wobble, yB = cy + gap - wobble;
      strand(ctx, x0, x1, yT, '#e8a33d', tA, tB);
      strand(ctx, x0, x1, yB, '#4a9fd8', tA, tB);
      if (sep < 0.2) { ctx.strokeStyle = 'rgba(160,180,210,.35)'; ctx.lineWidth = 1; for (let x = x0 + 4; x < x1; x += 9) { ctx.beginPath(); ctx.moveTo(x, yT + 3); ctx.lineTo(x, yB - 3); ctx.stroke(); } }
      // primers
      if (mv.phase === 'anneal' || mv.phase === 'extend') {
        const pa = mv.phase === 'anneal' ? ease(mv.p) : 1;
        const stick = rep.fD > 0.2 && rep.fA > 0.3;
        // forward primer pairs with the bottom (blue) strand, reverse with the top (orange)
        const fy = yB - 7, ry = yT + 7;
        const off = stick ? (1 - pa) * 40 : (mv.phase === 'anneal' ? Math.sin(pa * Math.PI) * 30 + 10 : 60);
        if (rep.fD > 0.2) {
          primerArrow(ctx, siteF, fy - off, pw, +1, stick ? 1 : 0.5);
          primerArrow(ctx, siteR, ry + off, pw, -1, stick ? 1 : 0.5);
        }
        if (mv.phase === 'extend' && stick) {
          const e = ease(mv.p) * Math.min(1, rep.fE + 0.15);
          // new strand grows from the primer's 3' end in the arrow direction
          const fEnd = siteF + pw + (x1 - siteF - pw) * e, rEnd = siteR - (siteR - x0) * e;
          newStrand(ctx, siteF + pw, fEnd, fy); newStrand(ctx, rEnd, siteR, ry);
          polymerase(ctx, fEnd, fy); polymerase(ctx, rEnd, ry);
        }
      }
      if (mv.labels && k === 0) {
        ctx.font = '11px system-ui'; ctx.fillStyle = '#c9d6e6'; ctx.textAlign = 'center';
        ctx.fillText('target', (tA + tB) / 2, yT - 9);
        if ((mv.phase === 'anneal' || mv.phase === 'extend') && rep.fA > 0.3 && rep.fD > 0.2) {
          ctx.fillStyle = '#ffd166'; ctx.fillText('forward primer', siteF + pw / 2, yB + 20); ctx.fillText('reverse primer', siteR - pw / 2, yT - 9 - (rowH > 120 ? 12 : 0));
        }
        if (mv.phase === 'extend' && rep.fA > 0.3 && rep.fD > 0.2) { ctx.fillStyle = '#7CFC9A'; ctx.fillText('new DNA', x1 - 40, yB + 20); }
      }
    }
    if (mv.labels) {
      ctx.textAlign = 'left'; ctx.font = '11px system-ui';
      [['#e8a33d', 'template strand'], ['#4a9fd8', 'template strand'], ['#9b6be0', 'target region'], ['#7CFC9A', 'new strand']].forEach(([c, t], i) => {
        ctx.fillStyle = c; ctx.fillRect(14 + i * 125, H - 16, 12, 6); ctx.fillStyle = '#c9d6e6'; ctx.fillText(t, 30 + i * 125, H - 10);
      });
    }
  }
  function ease(p) { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); }
  function strand(ctx, x0, x1, y, col, tA, tB) {
    ctx.lineCap = 'round'; ctx.lineWidth = 5;
    ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    glow(ctx, 'rgba(155,107,224,.9)', 10); ctx.strokeStyle = '#9b6be0'; ctx.beginPath(); ctx.moveTo(tA, y); ctx.lineTo(tB, y); ctx.stroke(); noGlow(ctx);
  }
  function primerArrow(ctx, x, y, w, dir, a) {
    ctx.globalAlpha = a; glow(ctx, 'rgba(255,209,102,.8)', 8);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    const xa = dir > 0 ? x : x - w, xb = dir > 0 ? x + w : x;
    ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke();
    ctx.lineWidth = 2.5; const tip = dir > 0 ? xb : xa;
    ctx.beginPath(); ctx.moveTo(tip - dir * 7, y - 6); ctx.lineTo(tip + dir * 1, y); ctx.lineTo(tip - dir * 7, y + 6); ctx.stroke();
    noGlow(ctx); ctx.globalAlpha = 1;
  }
  function newStrand(ctx, xa, xb, y) {
    if (xb <= xa) return;
    glow(ctx, 'rgba(124,252,154,.8)', 10); ctx.strokeStyle = '#7CFC9A'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke(); noGlow(ctx);
  }
  function polymerase(ctx, x, y) {
    glow(ctx, 'rgba(124,252,154,.6)', 12);
    ctx.fillStyle = 'rgba(60,180,110,.85)'; ctx.beginPath(); ctx.ellipse(x, y, 11, 8, 0, 0, 7); ctx.fill(); noGlow(ctx);
  }
  function fastPanel(ctx, W, H, mv) {
    // one dot per starting piece's worth of copies: shows how many times the DNA has multiplied (up to 256 dots)
    const ratio = Math.max(1, mv.ratio || 1), dots = Math.min(256, Math.round(ratio));
    const cols = 32, size = Math.min(12, (W - 60) / cols);
    for (let i = 0; i < dots; i++) {
      const x = 30 + (i % cols) * size * 1.25, y = 50 + Math.floor(i / cols) * size * 1.25;
      glow(ctx, 'rgba(155,107,224,.8)', 6); ctx.fillStyle = '#b48cff'; ctx.beginPath(); ctx.arc(x + size / 2, y + size / 2, size * 0.42, 0, 7); ctx.fill(); noGlow(ctx);
    }
    ctx.fillStyle = '#c9d6e6'; ctx.font = '13px system-ui'; ctx.textAlign = 'left';
    const times = ratio < 1.05 ? 'Almost no new copies: the DNA is not being copied.'
      : ratio < 256 ? `${Math.round(ratio)} times as much target DNA as at the start (one dot each)`
      : `${mv.ratioText} times as much target DNA as at the start: far too many dots to draw.`;
    ctx.fillText(times, 30, H - 40);
    if (mv.copiesText) { ctx.fillStyle = '#7CFC9A'; ctx.font = '700 15px system-ui'; ctx.fillText(mv.copiesText, 30, H - 18); }
  }

  // ── 4. Gel (canvas) ─────────────────────────────────────────
  const GEL = { W: 560, H: 470, wells: 8 };
  function gelGeom() {
    const gx = 70, gw = 400, gy = 60, gh = 360;          // gel slab
    const wellY = gy + 26, mmPx = (gh - 46) / M.GEL_MM;   // well to far end = 60 mm
    const lane = i => gx + 30 + i * ((gw - 60) / (GEL.wells - 1));
    return { gx, gw, gy, gh, wellY, mmPx, lane, wellW: 30, wellH: 9 };
  }
  // gs: { lanes:[{ label, colour, bands:[{bp,ng,ladder,stray}], loaded:0..1 } | null], vmin, leadsOk, voltage, running,
  //       stained, view:'room'|'blue', labels, numbers, time, hover:i }
  function gel(canvas, gs) {
    const W = GEL.W, H = GEL.H, ctx = fit(canvas, W, H), g = gelGeom();
    const blue = gs.view === 'blue';
    ctx.fillStyle = blue ? '#05070d' : STAGE; ctx.fillRect(0, 0, W, H);
    // tank
    rr(ctx, g.gx - 40, g.gy - 40, g.gw + 80, g.gh + 80, 16);
    ctx.fillStyle = blue ? '#0a1020' : '#1b2a44'; ctx.fill(); ctx.strokeStyle = blue ? '#1d2840' : '#3f557a'; ctx.lineWidth = 2; ctx.stroke();
    // buffer
    rr(ctx, g.gx - 30, g.gy - 30, g.gw + 60, g.gh + 60, 12); ctx.fillStyle = blue ? 'rgba(20,40,90,.35)' : 'rgba(90,150,220,.22)'; ctx.fill();
    // electrodes (wells end and far end)
    const none = gs.leadsOk == null;
    const topCol = none ? '#56607a' : gs.leadsOk ? '#222' : '#c0392b', botCol = none ? '#56607a' : gs.leadsOk ? '#c0392b' : '#222';
    ctx.lineWidth = 3; ctx.strokeStyle = topCol; ctx.beginPath(); ctx.moveTo(g.gx - 20, g.gy - 18); ctx.lineTo(g.gx + g.gw + 20, g.gy - 18); ctx.stroke();
    ctx.strokeStyle = botCol; ctx.beginPath(); ctx.moveTo(g.gx - 20, g.gy + g.gh + 18); ctx.lineTo(g.gx + g.gw + 20, g.gy + g.gh + 18); ctx.stroke();
    // bubbles when current flows
    if (gs.running) {
      const t = (gs.time || 0) / 1000;
      for (let i = 0; i < 26; i++) {
        const x = g.gx - 14 + ((i * 53) % (g.gw + 28)), ph = (t * (0.6 + (i % 5) * 0.15) + i * 0.37) % 1;
        ctx.fillStyle = `rgba(220,235,255,${0.45 * (1 - ph)})`;
        ctx.beginPath(); ctx.arc(x, g.gy - 18 - ph * 14, 1.6 + (i % 3) * 0.5, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 9, g.gy + g.gh + 18 - ph * 14, 1.2 + (i % 2) * 0.6, 0, 7); ctx.fill();   // more bubbles at one end in real life; kept even and calm here
      }
    }
    // gel slab
    rr(ctx, g.gx, g.gy, g.gw, g.gh, 6);
    if (blue) { ctx.fillStyle = '#0d1a1a'; ctx.fill(); }
    else { const sl = ctx.createLinearGradient(0, g.gy, 0, g.gy + g.gh); sl.addColorStop(0, 'rgba(230,240,250,.30)'); sl.addColorStop(1, 'rgba(210,225,240,.20)'); ctx.fillStyle = sl; ctx.fill(); }
    ctx.strokeStyle = blue ? '#1c3433' : 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.stroke();
    // wells
    gs.lanes.forEach((ln, i) => {
      const x = g.lane(i);
      rr(ctx, x - g.wellW / 2, g.wellY - g.wellH / 2, g.wellW, g.wellH, 2);
      ctx.fillStyle = blue ? '#071010' : 'rgba(20,35,60,.65)'; ctx.fill();
      if (gs.hover === i && !gs.running) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke(); }
      if (ln && ln.loaded > 0 && !blue) {
        // sample with blue loading dye sinks into the well
        ctx.fillStyle = `rgba(70,80,210,${0.75 * ln.loaded})`;
        rr(ctx, x - g.wellW / 2 + 2, g.wellY - g.wellH / 2 + g.wellH * (1 - ln.loaded), g.wellW - 4, g.wellH * ln.loaded, 2); ctx.fill();
      }
    });
    // dye fronts (room light only) and DNA bands (blue light after staining)
    const vmin = gs.vmin || 0;
    gs.lanes.forEach((ln, i) => {
      if (!ln || ln.loaded < 1) return;
      const x = g.lane(i);
      if (!blue) {
        const d = M.dyeDistance(vmin);
        if (d > -6 && d < M.GEL_MM + 2 && Math.abs(vmin) > 1) {
          const y = g.wellY + d * g.mmPx;
          const grd = ctx.createLinearGradient(0, y - 6, 0, y + 6); grd.addColorStop(0, 'rgba(80,80,220,0)'); grd.addColorStop(.5, 'rgba(80,80,220,.75)'); grd.addColorStop(1, 'rgba(80,80,220,0)');
          ctx.fillStyle = grd; ctx.fillRect(x - g.wellW / 2, y - 6, g.wellW, 12);
        }
      }
      if (blue && gs.stained) {
        const blur = gs.voltage >= 150 ? 1.7 : gs.voltage <= 50 ? 0.85 : 1;
        ln.bands.forEach(b => {
          const d = M.distance(b.bp, vmin);
          if (d < -0.5 || d > M.GEL_MM) return;
          const br = M.brightness(b.ng);
          if (br <= 0) return;
          const y = g.wellY + Math.max(0, d) * g.mmPx, hh = (2.2 + 2.2 * br) * blur;
          glow(ctx, `rgba(120,255,140,${0.8 * br})`, 10 * br);
          ctx.fillStyle = `rgba(${Math.round(120 + 110 * br)},255,${Math.round(140 + 80 * br)},${0.25 + 0.75 * br})`;
          rr(ctx, x - g.wellW / 2 + 1, y - hh / 2, g.wellW - 2, hh, hh / 2); ctx.fill(); noGlow(ctx);
        });
      }
    });
    // labels and numbers
    ctx.textAlign = 'center';
    if (gs.labels) {
      gs.lanes.forEach((ln, i) => { if (ln) { ctx.fillStyle = blue ? '#9fb0c8' : '#e8eef7'; ctx.font = '600 11px system-ui'; ctx.fillText(ln.label, g.lane(i), g.gy - 26 + 0); } });
      ctx.font = '700 13px system-ui';
      if (none) { ctx.fillStyle = '#8fa3c2'; ctx.fillText('electrode (no lead yet)', g.gx + 60, g.gy - 46 + 2); ctx.fillText('electrode (no lead yet)', g.gx + 60, g.gy + g.gh + 42); }
      else {
        ctx.fillStyle = gs.leadsOk ? '#bbb' : '#ff7b6b'; ctx.fillText(gs.leadsOk ? '− (black)' : '+ (red)', g.gx + 20, g.gy - 46 + 2);
        ctx.fillStyle = gs.leadsOk ? '#ff7b6b' : '#bbb'; ctx.fillText(gs.leadsOk ? '+ (red)' : '− (black)', g.gx + 20, g.gy + g.gh + 42);
      }
      ctx.fillStyle = blue ? '#7e8ea8' : '#c9d6e6'; ctx.font = '11px system-ui'; ctx.textAlign = 'right';
      ctx.fillText('wells', g.gx - 6, g.wellY + 4);
    }
    if (gs.numbers) {
      // ruler (mm from the wells)
      ctx.strokeStyle = blue ? '#4c5f7d' : '#9fb3cf'; ctx.fillStyle = blue ? '#7e8ea8' : '#c9d6e6'; ctx.lineWidth = 1; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
      const rx = g.gx + g.gw + 8;
      for (let mm = 0; mm <= M.GEL_MM; mm += 5) {
        const y = g.wellY + mm * g.mmPx; ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + (mm % 10 ? 4 : 8), y); ctx.stroke();
        if (mm % 10 === 0) ctx.fillText(mm + ' mm', rx + 10, y + 3);
      }
      // ladder sizes beside a ladder lane, once stained
      if (blue && gs.stained) {
        const li = gs.lanes.findIndex(l => l && l.loaded >= 1 && l.bands.some(b => b.ladder));
        if (li >= 0) {
          ctx.textAlign = 'right'; ctx.fillStyle = '#9fd8ff'; ctx.font = '10.5px system-ui';
          gs.lanes[li].bands.forEach(b => { const d = M.distance(b.bp, vmin); if (d >= 0 && d <= M.GEL_MM) ctx.fillText(b.bp + ' bp', g.lane(li) - g.wellW / 2 - 4, g.wellY + d * g.mmPx + 3.5); });
        }
      }
    }
  }
  function gelHit(vx, vy) {
    const g = gelGeom();
    for (let i = 0; i < GEL.wells; i++) if (Math.abs(vx - g.lane(i)) < 22 && vy > g.gy - 40 && vy < g.gy + g.gh) return i;
    return -1;
  }

  // ── 5. Graphs ───────────────────────────────────────────────
  function axes(ctx, W, H, pad, xl, yl) {
    ctx.strokeStyle = '#9aa7b8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b); ctx.stroke();
    ctx.fillStyle = '#3d4a5c'; ctx.font = '12px system-ui'; ctx.textAlign = 'center'; ctx.fillText(xl, (pad.l + W - pad.r) / 2, H - 6);
    ctx.save(); ctx.translate(13, (pad.t + H - pad.b) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yl, 0, 0); ctx.restore();
  }
  // series: [{label, colour, values:[copies per cycle]}]
  // series: [{id, label, colour, values:[copies per cycle]}]; sel = id of the tube picked in the drop-down.
  // The picked tube is drawn in its colour; the others are faint grey for comparison.
  function ampGraph(canvas, series, cycles, sel) {
    const W = 520, H = 230, ctx = fit(canvas, W, H), pad = { l: 56, r: 12, t: 12, b: 34 };
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    axes(ctx, W, H, pad, 'Cycle', 'Copies (log scale)');
    const xmax = Math.max(1, cycles), X = c => pad.l + (W - pad.l - pad.r) * c / xmax;
    const Y = v => H - pad.b - (H - pad.t - pad.b) * (Math.log10(Math.max(1, v)) / 13);
    ctx.fillStyle = '#5b6878'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'right';
    for (let e = 0; e <= 12; e += 3) { const y = Y(Math.pow(10, e)); ctx.fillText(e === 0 ? '1' : '10' + sup(e), pad.l - 5, y + 3); ctx.strokeStyle = '#eef1f5'; ctx.beginPath(); ctx.moveTo(pad.l + 1, y); ctx.lineTo(W - pad.r, y); ctx.stroke(); }
    ctx.textAlign = 'center'; for (let c = 0; c <= xmax; c += 5) ctx.fillText(c, X(c), H - pad.b + 14);
    const line = (s, colour, width) => {
      if (!s.values.length || s.values[0] <= 0) return;      // a tube with no DNA has no line on a log scale
      ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.beginPath();
      s.values.forEach((v, c) => { const x = X(c), y = Y(v); c ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
    };
    series.filter(s => s.id !== sel).forEach(s => line(s, '#c9d1dc', 1.5));
    const picked = series.find(s => s.id === sel);
    ctx.textAlign = 'left'; ctx.font = '12px system-ui';
    if (picked) {
      line(picked, picked.colour, 3);
      ctx.fillStyle = picked.colour === '#b0b8c4' ? '#7c8696' : picked.colour; ctx.fillText('— ' + picked.label, pad.l + 8, pad.t + 12);
      if (picked.values[0] <= 0) {
        // zero copies sit on the bottom of the graph: draw a flat line along it
        ctx.strokeStyle = picked.colour === '#b0b8c4' ? '#7c8696' : picked.colour; ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(X(0), H - pad.b - 2); ctx.lineTo(X(picked.values.length - 1), H - pad.b - 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#5b6878'; ctx.fillText('No DNA in this tube, so there is nothing to copy: it stays at 0 copies.', pad.l + 8, pad.t + 28);
      }
    }
    if (series.some(s => s.id !== sel && s.values[0] > 0)) { ctx.fillStyle = '#9aa6b5'; ctx.fillText('— other tubes', pad.l + 8, pad.t + (picked && picked.values[0] <= 0 ? 44 : 28)); }
  }
  function sup(n) { return String(n).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''); }
  // Temperature trace for two cycles of the current settings
  function tempGraph(canvas, settings) {
    const W = 520, H = 150, ctx = fit(canvas, W, H), pad = { l: 46, r: 12, t: 10, b: 30 };
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    axes(ctx, W, H, pad, 'Time (two cycles)', '°C');
    const Y = t => H - pad.b - (H - pad.t - pad.b) * (t - 20) / 85;
    ctx.fillStyle = '#5b6878'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'right';
    [25, 50, 75, 100].forEach(t => ctx.fillText(t, pad.l - 5, Y(t) + 3));
    const seg = [['', 25, 0.4], ['D', settings.denature, 1], ['A', settings.anneal, 1], ['E', settings.extend, 1.3], ['D', settings.denature, 1], ['A', settings.anneal, 1], ['E', settings.extend, 1.3]];
    const total = seg.reduce((s, x) => s + x[2], 0), X = t => pad.l + (W - pad.l - pad.r) * t / total;
    let t = 0, prev = 25; ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(25));
    seg.forEach(([l, temp, d]) => { ctx.lineTo(X(t + 0.15), Y(temp)); ctx.lineTo(X(t + d), Y(temp)); if (l) { ctx.fillStyle = '#3d4a5c'; ctx.textAlign = 'center'; ctx.fillText(l, X(t + d / 2), Y(temp) - 5); } t += d; prev = temp; });
    ctx.stroke();
  }
  // Standard curve: ladder points (distance vs log size) and a line; marks for the student's bands
  function curveGraph(canvas, points, marks) {
    const W = 520, H = 260, ctx = fit(canvas, W, H), pad = { l: 56, r: 14, t: 12, b: 36 };
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    axes(ctx, W, H, pad, 'Distance from well (mm)', 'Size (bp, log scale)');
    const X = d => pad.l + (W - pad.l - pad.r) * d / M.GEL_MM;
    const Y = bp => H - pad.b - (H - pad.t - pad.b) * (Math.log10(bp) - 1.9) / (3.1 - 1.9);
    ctx.fillStyle = '#5b6878'; ctx.font = '10.5px system-ui'; ctx.textAlign = 'right';
    [100, 200, 300, 500, 700, 1000].forEach(bp => { ctx.fillText(bp, pad.l - 5, Y(bp) + 3); ctx.strokeStyle = '#eef1f5'; ctx.beginPath(); ctx.moveTo(pad.l + 1, Y(bp)); ctx.lineTo(W - pad.r, Y(bp)); ctx.stroke(); });
    ctx.textAlign = 'center'; for (let d = 0; d <= M.GEL_MM; d += 10) ctx.fillText(d, X(d), H - pad.b + 14);
    if (points.length >= 2) {
      const fitL = M.fitLadder(points);
      ctx.strokeStyle = '#7a8aa0'; ctx.setLineDash([5, 4]); ctx.beginPath();
      ctx.moveTo(X(0), Y(fitL.size(0))); ctx.lineTo(X(M.GEL_MM), Y(fitL.size(M.GEL_MM))); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#1f5f74'; points.forEach(p => { ctx.beginPath(); ctx.arc(X(p.d), Y(p.bp), 4, 0, 7); ctx.fill(); });
    (marks || []).forEach(m => {
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(X(m.d), H - pad.b); ctx.lineTo(X(m.d), pad.t); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#c0392b'; ctx.textAlign = 'left'; ctx.fillText(m.label, X(m.d) + 4, pad.t + 12);
    });
  }

  root.PcrDraw = { COL, STRIP, strip, stripHit, cycler, molecules, gel, gelGeom, gelHit, GEL, ampGraph, tempGraph, curveGraph, tempColour, esc, sup };
})(this);
