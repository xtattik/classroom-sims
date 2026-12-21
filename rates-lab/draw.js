// Rates Lab pictures: the reaction box, gas syringe, rate graph, energy graph and energy hill.
// Everything is drawn on a 1000 x 640 world (the app scales it for sharp screens).
(function () {
  'use strict';
  const M = window.RateModel;
  const W = 1000, H = 640;
  const COL = {
    acid: '#ff7b6b', acidHot: '#ffd166', zinc: '#b9c2cf', zincDark: '#7d8796', ion: '#9aa3b0',
    bubble: '#e9f6ff', copper: '#e0874a', liquid: 'rgba(80,150,230,0.16)', glass: 'rgba(190,215,245,0.55)',
    a: '#7fb8ff', b: '#ffad5c', ink: '#e8eefa', muted: '#9aa8c4', grid: 'rgba(160,180,230,0.16)', good: '#7ee0a1', ea: '#ffd166'
  };
  const RUN_COLORS = ['#ffad5c', '#7fb8ff', '#c49bff', '#7ee0a1', '#ff8fa3'];

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }
  function label(ctx, text, x, y, o) {
    o = o || {};
    ctx.save();
    ctx.font = `${o.bold === false ? '' : '600 '}${o.size || 14}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
    if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 4; }
    ctx.fillStyle = o.color || COL.ink;
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  function background(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b1222'); g.addColorStop(1, '#060a14');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function panel(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = 'rgba(14,22,42,.92)'; ctx.strokeStyle = 'rgba(150,175,230,.35)'; ctx.lineWidth = 1.2;
    rr(ctx, x, y, w, h, 10); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ── The reaction box ──────────────────────────────────────────────────────────────
  // o: { labels, energy, title, titleColor, lid, now }
  function box(ctx, run, x, y, s, o) {
    o = o || {};
    const bw = M.BOX.w * s, bh = M.BOX.h * s;
    ctx.save();
    // liquid
    const lg = ctx.createLinearGradient(0, y, 0, y + bh);
    lg.addColorStop(0, 'rgba(90,160,240,0.10)'); lg.addColorStop(1, 'rgba(70,140,230,0.24)');
    rr(ctx, x, y, bw, bh, 6 * s + 2); ctx.fillStyle = lg; ctx.fill();
    ctx.save(); rr(ctx, x, y, bw, bh, 6 * s + 2); ctx.clip();
    ctx.translate(x, y); ctx.scale(s, s);
    const t = run.t;
    // catalyst specks
    for (const c of run.catalyst) {
      ctx.fillStyle = COL.copper; ctx.shadowColor = 'rgba(224,135,74,.8)'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.ellipse(c.x, c.y, 9, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
    // dissolved zinc ions
    ctx.fillStyle = 'rgba(170,180,195,.55)';
    for (const q of run.ions) { ctx.beginPath(); ctx.arc(q.x, q.y, 2.6, 0, Math.PI * 2); ctx.fill(); }
    // zinc
    const G = M.GRAIN;
    for (const g of run.zinc) {
      if (!g.alive) continue;
      const zg = ctx.createLinearGradient(g.x, g.y, g.x + G, g.y + G);
      zg.addColorStop(0, '#e3e8ef'); zg.addColorStop(1, COL.zincDark);
      ctx.fillStyle = zg; ctx.fillRect(g.x + 0.4, g.y + 0.4, G - 0.8, G - 0.8);
    }
    // collision rings (gentle): gold for a reaction, faint for a bounce
    for (const f of run.flashes) {
      const a = (t - f.t) / 0.6;
      if (a < 0 || a > 1) continue;
      if (f.win) {
        ctx.strokeStyle = `rgba(255,209,102,${0.85 * (1 - a)})`; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(f.x, f.y, 5 + 16 * a, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.strokeStyle = `rgba(220,230,255,${0.35 * (1 - a)})`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(f.x, f.y, 3 + 6 * a, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // acid particles
    const R = M.R_ACID;
    for (const p of run.acid) {
      if (!p.alive) continue;
      const hot = o.energy && M.energyOf(p) >= run.ea;
      if (hot) {
        ctx.fillStyle = 'rgba(255,209,102,.28)';
        ctx.beginPath(); ctx.arc(p.x, p.y, R + 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = hot ? COL.acidHot : COL.acid;
      ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath(); ctx.arc(p.x - R * 0.35, p.y - R * 0.35, R * 0.35, 0, Math.PI * 2); ctx.fill();
    }
    // bubbles of hydrogen
    ctx.strokeStyle = COL.bubble; ctx.lineWidth = 1.6;
    for (const b of run.bubbles) {
      const rad = 4 + Math.min(3, (t - b.born) * 4);
      ctx.fillStyle = 'rgba(233,246,255,.18)';
      ctx.beginPath(); ctx.arc(b.x, b.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    // glass
    ctx.strokeStyle = COL.glass; ctx.lineWidth = 2.5;
    rr(ctx, x, y, bw, bh, 6 * s + 2); ctx.stroke();
    if (o.title) label(ctx, o.title, x + bw / 2, y - 16, { size: o.titleSize || 16, color: o.titleColor || COL.ink });
    ctx.restore();
  }

  function legend(ctx, x, y, o) {
    // a calm key instead of labels that chase moving particles
    o = o || {};
    const items = [
      ['acid', 'Acid particle'], ['zinc', 'Zinc (metal)'], ['bubble', 'Hydrogen gas bubble'], ['ion', 'Dissolved zinc']
    ];
    if (o.catalyst) items.push(['copper', 'Catalyst (copper)']);
    if (o.energy) items.push(['hot', 'Has enough energy to react']);
    let cx = x;
    const sz = o.size || 13;
    ctx.save();
    ctx.font = `600 ${sz}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    for (const [k, text] of items) {
      const w = ctx.measureText(text).width + 30;
      if (o.wrap && cx + w > x + o.wrap) { cx = x; y += sz + 10; }
      const ix = cx + 8, iy = y;
      if (k === 'acid' || k === 'hot') {
        if (k === 'hot') { ctx.fillStyle = 'rgba(255,209,102,.3)'; ctx.beginPath(); ctx.arc(ix, iy, 9, 0, 7); ctx.fill(); }
        ctx.fillStyle = k === 'hot' ? COL.acidHot : COL.acid; ctx.beginPath(); ctx.arc(ix, iy, 5.5, 0, 7); ctx.fill();
      } else if (k === 'zinc') {
        const zg = ctx.createLinearGradient(ix - 6, iy - 6, ix + 6, iy + 6); zg.addColorStop(0, '#e3e8ef'); zg.addColorStop(1, COL.zincDark);
        ctx.fillStyle = zg; ctx.fillRect(ix - 6, iy - 6, 12, 12);
      } else if (k === 'bubble') {
        ctx.strokeStyle = COL.bubble; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(ix, iy, 6, 0, 7); ctx.stroke();
      } else if (k === 'ion') {
        ctx.fillStyle = 'rgba(170,180,195,.8)'; ctx.beginPath(); ctx.arc(ix, iy, 3, 0, 7); ctx.fill();
      } else if (k === 'copper') {
        ctx.fillStyle = COL.copper; ctx.beginPath(); ctx.ellipse(ix, iy, 8, 3.2, 0, 0, 7); ctx.fill();
      }
      ctx.fillStyle = COL.muted; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText(text, ix + 13, iy + 1);
      cx += w;
    }
    ctx.restore();
  }

  // ── Gas syringe (explore) ────────────────────────────────────────────────────────
  function syringe(ctx, ml, x, y, w, o) {
    o = o || {};
    const h = 44, max = 100;
    ctx.save();
    // barrel
    ctx.fillStyle = 'rgba(200,220,250,.06)'; ctx.strokeStyle = COL.glass; ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 6); ctx.fill(); ctx.stroke();
    const px = x + 6 + (w - 18) * Math.min(1, ml / max);
    // gas inside
    ctx.fillStyle = 'rgba(233,246,255,.16)'; ctx.fillRect(x + 2, y + 3, px - x - 2, h - 6);
    // plunger
    ctx.fillStyle = '#cfd8e6'; ctx.fillRect(px, y + 4, 7, h - 8);
    ctx.fillStyle = '#8f9bb0'; ctx.fillRect(px + 7, y + h / 2 - 4, x + w + 70 - px - 7, 8);
    ctx.fillStyle = '#cfd8e6'; ctx.fillRect(x + w + 66, y + 2, 8, h - 4);
    // scale
    ctx.strokeStyle = 'rgba(220,230,255,.55)'; ctx.lineWidth = 1;
    for (let v = 0; v <= max; v += 10) {
      const tx = x + 6 + (w - 18) * v / max;
      ctx.beginPath(); ctx.moveTo(tx, y); ctx.lineTo(tx, y + (v % 50 === 0 ? 12 : 7)); ctx.stroke();
      if (o.numbers && v % 20 === 0) label(ctx, String(v), tx, y - 9, { size: 11, color: COL.muted });
    }
    if (o.labels) label(ctx, 'Gas syringe (collects the hydrogen)', x + w / 2, y + h + 16, { size: 13, color: COL.muted });
    label(ctx, ml.toFixed(1) + ' mL', x + w + 40, y - 14, { size: 15, color: COL.bubble });
    ctx.restore();
  }

  // ── Rate graph: gas made against time ────────────────────────────────────────────
  // lines: [{ run, color, label, faint }]
  function niceMax(t) {
    const steps = [20, 30, 40, 60, 80, 100, 120, 150, 180, 240, 300, 400, 600];
    for (const s of steps) if (t <= s) return s;
    return Math.ceil(t / 100) * 100;
  }
  function graph(ctx, lines, x, y, w, h, o) {
    o = o || {};
    panel(ctx, x, y, w, h);
    const L = x + 52, R = x + w - 16, T = y + 34, B = y + h - 42;
    let tEnd = 20;
    for (const ln of lines) tEnd = Math.max(tEnd, ln.run.done ? ln.run.doneAt + 5 : ln.run.t);
    const tMax = o.tMax || niceMax(tEnd);
    const vMax = 100;
    const px = t => L + (R - L) * t / tMax, py = v => B - (B - T) * v / vMax;
    ctx.save();
    ctx.strokeStyle = COL.grid; ctx.lineWidth = 1;
    const tStep = tMax <= 40 ? 5 : tMax <= 100 ? 10 : tMax <= 200 ? 20 : tMax <= 400 ? 50 : 100;
    for (let t = 0; t <= tMax + 1e-9; t += tStep) { ctx.beginPath(); ctx.moveTo(px(t), T); ctx.lineTo(px(t), B); ctx.stroke(); }
    for (let v = 0; v <= vMax; v += 20) { ctx.beginPath(); ctx.moveTo(L, py(v)); ctx.lineTo(R, py(v)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,230,255,.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.stroke();
    for (let t = 0; t <= tMax + 1e-9; t += tStep * (tMax / tStep > 8 ? 2 : 1)) label(ctx, String(t), px(t), B + 13, { size: 11, color: COL.muted, shadow: false, bold: false });
    for (let v = 0; v <= vMax; v += 20) label(ctx, String(v), L - 8, py(v), { size: 11, color: COL.muted, align: 'right', shadow: false, bold: false });
    label(ctx, 'Time (s)', (L + R) / 2, B + 30, { size: 12.5, color: COL.muted, shadow: false });
    ctx.save(); ctx.translate(x + 15, (T + B) / 2); ctx.rotate(-Math.PI / 2);
    label(ctx, 'Gas made (mL)', 0, 0, { size: 12.5, color: COL.muted, shadow: false }); ctx.restore();
    label(ctx, o.title || 'Gas made over time', x + w / 2, y + 17, { size: 14 });
    // lines
    lines.forEach(ln => {
      const run = ln.run;
      ctx.strokeStyle = ln.color; ctx.lineWidth = ln.faint ? 2 : 3; ctx.globalAlpha = ln.faint ? 0.55 : 1;
      if (ln.faint) ctx.setLineDash([6, 4]); else ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(px(0), py(0));
      let last = 0;
      for (const e of run.gasLog) {
        if (e.t > tMax) break;
        ctx.lineTo(px(e.t), py(last * M.ML_PER_BUBBLE)); ctx.lineTo(px(e.t), py(e.n * M.ML_PER_BUBBLE)); last = e.n;
      }
      ctx.lineTo(px(Math.min(tMax, run.done ? Math.max(run.doneAt, run.t) : run.t)), py(last * M.ML_PER_BUBBLE));
      ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    });
    // key (bottom right, where the lines have not reached yet)
    let ky = B - 12;
    ctx.font = '600 11.5px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    const maxW = (R - L) - 40;
    lines.slice().reverse().forEach(ln => {
      if (!ln.label) return;
      let text = ln.label;
      while (ctx.measureText(text).width > maxW - 24 && text.length > 4) text = text.slice(0, -2);
      if (text !== ln.label) text = text.trim() + '…';
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = 'rgba(14,22,42,.85)'; ctx.fillRect(R - tw - 30, ky - 8, tw + 28, 16);
      ctx.fillStyle = ln.color; ctx.globalAlpha = ln.faint ? 0.7 : 1; ctx.fillRect(R - tw - 26, ky - 2, 16, 4); ctx.globalAlpha = 1;
      label(ctx, text, R - 4, ky, { size: 11.5, align: 'right', color: ln.faint ? COL.muted : COL.ink, shadow: false });
      ky -= 17;
    });
    ctx.restore();
    return { tMax };
  }

  // ── Energy graph: how many particles have each energy ────────────────────────────
  // sets: [{ run, color, label }]
  const E_MAX = 7;
  function energyGraph(ctx, sets, x, y, w, h, o) {
    o = o || {};
    panel(ctx, x, y, w, h);
    const L = x + 18, R = x + w - 14, T = y + 34, B = y + h - 30;
    const px = e => L + (R - L) * e / E_MAX;
    const bins = 18, bw = E_MAX / bins;
    let yMax = 0.1;
    sets.forEach(st => { for (let e = 0.05; e < 3; e += 0.05) yMax = Math.max(yMax, M.energyDensity(e, st.run.kt) * 1.18); });
    const py = v => B - (B - T) * Math.min(1.08, v / yMax);
    ctx.save();
    label(ctx, o.title || 'Energy of the acid particles', x + w / 2, y + 17, { size: 14 });
    ctx.strokeStyle = 'rgba(220,230,255,.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.stroke();
    label(ctx, 'Energy →', R - 30, B + 14, { size: 11.5, color: COL.muted, shadow: false });
    label(ctx, 'Slow', L + 18, B + 14, { size: 11.5, color: COL.muted, shadow: false });
    label(ctx, 'Fast', (L + R) / 2, B + 14, { size: 11.5, color: COL.muted, shadow: false });
    const single = sets.length === 1;
    sets.forEach((st, k) => {
      const run = st.run, alive = run.acid.filter(p => p.alive);
      // bars (one run) from the particles now
      if (single && alive.length) {
        const counts = new Array(bins).fill(0);
        alive.forEach(p => { const i = Math.min(bins - 1, Math.floor(M.energyOf(p) / bw)); counts[i]++; });
        counts.forEach((c, i) => {
          const v = c / alive.length / bw;
          const e0 = i * bw;
          ctx.fillStyle = e0 + bw / 2 >= run.ea ? 'rgba(255,209,102,.55)' : 'rgba(255,123,107,.45)';
          ctx.fillRect(px(e0) + 1, py(v), px(bw) - px(0) - 2, B - py(v));
        });
      }
      // smooth curve (the shape expected at this temperature)
      ctx.strokeStyle = st.color; ctx.lineWidth = 2.4; ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const e = E_MAX * i / 120, v = M.energyDensity(e, run.kt);
        if (i === 0) ctx.moveTo(px(e), py(v)); else ctx.lineTo(px(e), py(v));
      }
      ctx.stroke();
      if (!single) {
        // shade the part with enough energy
        ctx.fillStyle = st.color; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.moveTo(px(run.ea), B);
        for (let i = 0; i <= 80; i++) { const e = run.ea + (E_MAX - run.ea) * i / 80; ctx.lineTo(px(e), py(M.energyDensity(e, run.kt))); }
        ctx.lineTo(px(E_MAX), B); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      }
    });
    // activation energy line(s)
    const eas = [...new Set(sets.map(st => st.run.ea))];
    if (o.eaNone && !eas.includes(o.eaNone)) {
      ctx.strokeStyle = 'rgba(255,209,102,.45)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px(o.eaNone), T - 4); ctx.lineTo(px(o.eaNone), B); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'Without catalyst', px(o.eaNone) + 4, T + 2, { size: 10.5, align: 'left', color: 'rgba(255,209,102,.7)', shadow: false });
    }
    eas.forEach((ea, k) => {
      ctx.strokeStyle = COL.ea; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px(ea), T - 4); ctx.lineTo(px(ea), B); ctx.stroke();
      if (eas.length === 1) {
        label(ctx, 'Activation energy', px(ea) + 4, T + (o.eaNone && ea !== o.eaNone ? 16 : 2), { size: 11, align: 'left', color: COL.ea, shadow: false });
      } else {
        // several runs with different activation energies: tag each line with its run's letter and colour
        const st = sets.find(x => x.run.ea === ea);
        label(ctx, st.label || '', px(ea) - 5, T + 2, { size: 12, align: 'right', color: st.color, shadow: false });
        if (k === eas.length - 1 || ea === Math.max(...eas)) label(ctx, 'Activation energy', px(Math.max(...eas)) + 4, T + 2, { size: 11, align: 'left', color: COL.ea, shadow: false });
      }
    });
    // share with enough energy
    let ty = T + 40;
    sets.forEach(st => {
      const pct = Math.round(100 * M.fractionAbove(st.run.ea, st.run.kt));
      label(ctx, (st.label ? st.label + ': ' : '') + pct + '% have enough energy', R - 4, ty, { size: 12, align: 'right', color: sets.length > 1 ? st.color : COL.ea, shadow: false });
      ty += 17;
    });
    ctx.restore();
  }

  // ── Energy hill (energy profile) with collisions trying to get over ─────────────
  function hill(ctx, run, balls, x, y, w, h, o) {
    o = o || {};
    panel(ctx, x, y, w, h);
    const L = x + 30, R = x + w - 14, T = y + 30, B = y + h - 14;
    const eMax = Math.max(o.eaNone || 0, run.ea) * 1.3;
    const base = 0.6, prod = 0.0;          // reactants a little above products (gives out heat)
    const py = e => B - (B - T) * (e) / (eMax + base);
    const curve = (ea, s) => {
      // s 0..1 along the reaction
      const top = base + ea;
      if (s < 0.25) return base;
      if (s > 0.8) return prod;
      if (s < 0.5) { const u = (s - 0.25) / 0.25; return base + (top - base) * (0.5 - 0.5 * Math.cos(Math.PI * u)); }
      const u = (s - 0.5) / 0.3; return top + (prod - top) * (0.5 - 0.5 * Math.cos(Math.PI * u));
    };
    const pxs = s => L + (R - L) * s;
    ctx.save();
    label(ctx, 'Energy hill: a collision must get over the top', x + w / 2, y + 15, { size: 13 });
    ctx.save(); ctx.translate(x + 13, (T + B) / 2); ctx.rotate(-Math.PI / 2);
    label(ctx, 'Energy', 0, 0, { size: 11.5, color: COL.muted, shadow: false }); ctx.restore();
    if (o.eaNone && o.eaNone !== run.ea) {
      ctx.strokeStyle = 'rgba(220,230,255,.35)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i <= 100; i++) { const s = i / 100; i ? ctx.lineTo(pxs(s), py(curve(o.eaNone, s))) : ctx.moveTo(pxs(s), py(curve(o.eaNone, s))); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.strokeStyle = '#dfe7f7'; ctx.lineWidth = 2.6; ctx.beginPath();
    for (let i = 0; i <= 100; i++) { const s = i / 100; i ? ctx.lineTo(pxs(s), py(curve(run.ea, s))) : ctx.moveTo(pxs(s), py(curve(run.ea, s))); }
    ctx.stroke();
    // activation energy arrow
    const ax = pxs(0.17);
    ctx.strokeStyle = 'rgba(255,209,102,.45)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ax - 6, py(base + run.ea)); ctx.lineTo(pxs(0.5), py(base + run.ea)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = COL.ea; ctx.fillStyle = COL.ea; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(ax, py(base)); ctx.lineTo(ax, py(base + run.ea) + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax, py(base + run.ea)); ctx.lineTo(ax - 4, py(base + run.ea) + 8); ctx.lineTo(ax + 4, py(base + run.ea) + 8); ctx.closePath(); ctx.fill();
    label(ctx, 'Activation', ax + 5, py(base + run.ea / 2) - 7, { size: 10.5, align: 'left', color: COL.ea, shadow: false });
    label(ctx, 'energy', ax + 5, py(base + run.ea / 2) + 7, { size: 10.5, align: 'left', color: COL.ea, shadow: false });
    label(ctx, 'Reactants', pxs(0.08), py(base) - 10, { size: 10.5, color: COL.muted, shadow: false });
    label(ctx, 'Products', pxs(0.9), py(prod) - 10, { size: 10.5, color: COL.muted, shadow: false });
    if (o.eaNone && o.eaNone !== run.ea) label(ctx, 'Catalyst: lower hill', pxs(0.5), py(base + o.eaNone) - 10, { size: 10.5, color: '#dfe7f7', shadow: false });
    // balls: { e, win, age } age 0..1.6 s
    balls.forEach(b => {
      const top = 0.5, a = b.age;
      let s;
      if (b.win) s = Math.min(1, 0.25 + a * 0.6);
      else { const reach = 0.25 + 0.25 * Math.min(1, b.e / run.ea) * 0.98; const up = Math.min(1, a / 0.6); const down = Math.max(0, (a - 0.6) / 0.7); s = 0.12 + (reach - 0.12) * up - (reach - 0.12) * Math.min(1, down); }
      s = Math.max(0.04, Math.min(0.97, s));
      const yy = py(curve(run.ea, s)) - 6;
      const alpha = Math.max(0, 1 - Math.max(0, a - 1.1) / 0.5);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = b.win ? COL.ea : COL.acid;
      ctx.beginPath(); ctx.arc(pxs(s), yy, 5.5, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
      void top;
    });
    ctx.restore();
  }

  window.RateDraw = { W, H, COL, RUN_COLORS, background, panel, label, box, legend, syringe, graph, energyGraph, hill, niceMax };
})();
