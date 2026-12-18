// The titration lab's stage pictures, on the shared LabFX stage: the glassware set-up, the standard solution,
// the volumetric flask and the titration bench. Each picture shows the PHYSICAL result of what the student picked,
// right or wrong (water beads, a trapped bubble, a dripping funnel, residue in a beaker), and never says which is
// right: Perform mode stays free of hints. Everything shown also changes nothing in the page's words, classes or
// controls, so a careful run and a careless one read the same until the student looks.
(function () {
  const { el, svg } = LabKit;
  const { clamp, lerp, ease, roundRect } = LabFX;
  const view = LabKit.safeStore('titration:view');
  let light = view.get('light') === true;
  const stages = new Set();
  const memo = new WeakMap();      // per lab state: what the last picture showed, so a change can be animated
  const memory = (state, key) => {
    if (!memo.has(state)) memo.set(state, {});
    const m = memo.get(state);
    if (!m[key]) m[key] = {};
    return m[key];
  };

  // ---- colours and small pieces ------------------------------------------------------------------------------
  const palette = lit => ({
    glass: lit ? 'rgba(232, 241, 248, 0.85)' : 'rgba(190, 215, 240, 0.10)',
    edge: lit ? '#4a5565' : '#a9bdd3',
    sol: lit ? 'rgba(105, 155, 225, 0.45)' : 'rgba(110, 170, 255, 0.40)',
    water: lit ? 'rgba(160, 205, 240, 0.40)' : 'rgba(185, 220, 255, 0.20)',
    bead: lit ? 'rgba(120, 170, 215, 0.55)' : 'rgba(215, 236, 255, 0.55)',
    beadEdge: lit ? 'rgba(60, 100, 150, 0.7)' : 'rgba(235, 247, 255, 0.85)',
    solid: lit ? '#ffffff' : '#eef2f6',
    solidEdge: lit ? '#8b97a8' : '#c7d2df',
    rubber: '#b8473a',
    label: lit ? '#142030' : '#dce8f5',
  });
  const liquidOf = (P, kind) => kind === 'water' ? P.water : kind === 'none' ? null : P.sol;

  function bead(ctx, P, x, y, r, tint) {
    ctx.fillStyle = tint || P.bead;
    ctx.strokeStyle = P.beadEdge; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, Math.max(0.5, r * 0.3), 0, Math.PI * 2); ctx.fill();
  }
  function drop(ctx, P, x, y, r, tint) {           // a falling drop: round below, pointed above
    ctx.fillStyle = tint || P.sol;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2);
    ctx.quadraticCurveTo(x + r, y - r * 0.4, x + r, y);
    ctx.arc(x, y, r, 0, Math.PI);
    ctx.quadraticCurveTo(x - r, y - r * 0.4, x, y - r * 2);
    ctx.fill();
  }
  function stream(ctx, x1, y1, x2, y2, colour, width) {
    ctx.save();
    ctx.strokeStyle = colour; ctx.lineWidth = width || 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(x2, y1 + (y2 - y1) * 0.15, x2, y2);
    ctx.stroke();
    ctx.restore();
  }
  // Fill the inside of `path` (already in the current transform) from world height y downwards, with a level surface.
  function fillBelow(ctx, path, y, colour, wave) {
    if (!colour) return;
    ctx.save();
    ctx.clip(path);
    ctx.setTransform(currentScale);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(-20, y + (wave ? wave(-20) : 0));
    for (let x = -20; x <= 420; x += 10) ctx.lineTo(x, y + (wave ? wave(x) : 0));
    ctx.lineTo(420, 600); ctx.lineTo(-20, 600); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  let currentScale = null;   // the stage's own transform (device pixels), set at the start of each paint

  // ---- the room light ------------------------------------------------------------------------------------------
  function track(stage) { stages.add(stage); return stage; }
  function lightButton() {
    return el('button', { type: 'button', class: 'room-light', 'aria-pressed': String(light), onclick: () => {
      light = !light;
      view.set('light', light);
      stages.forEach(s => (s.isConnected ? s.set({ light }) : stages.delete(s)));
      document.querySelectorAll('button.room-light').forEach(b => {
        b.setAttribute('aria-pressed', String(light));
        b.textContent = light ? 'Room light: Daylight' : 'Room light: Dim';
      });
    } }, light ? 'Room light: Daylight' : 'Room light: Dim');
  }
  const toolbar = (...buttons) => el('div', { class: 'stage-toolbar' }, ...buttons, lightButton());

  // A plain bench backdrop: wall tiles and the bench top.
  function backdrop(w, h, lit, benchY) {
    const tile = lit ? 'rgba(70, 85, 110, 0.14)' : 'rgba(180, 205, 240, 0.07)';
    return [
      ...[50, 100, 150, 200].filter(y => y < benchY).map(y => svg('line', { x1: 0, x2: w, y1: y, y2: y, stroke: tile })),
      ...[90, 180, 270].map(x => svg('line', { x1: x, x2: x, y1: 0, y2: benchY, stroke: tile })),
      svg('rect', { x: 0, y: benchY, width: w, height: h - benchY, fill: lit ? '#c6d1de' : '#202938' }),
      svg('line', { x1: 0, x2: w, y1: benchY, y2: benchY, stroke: lit ? '#495668' : '#2c3749', 'stroke-width': 1.5 }),
    ];
  }

  // Plays a list of steps one after another. phase(key) is 'before', 'after' or a number 0-1 while it plays.
  function timeline(durations) {
    let seq = [], start = null;
    return {
      play(keys) { seq = keys.slice(); start = null; },
      stop() { seq = []; },
      running: () => seq.length > 0,
      phase(key, t, picked) {
        const i = seq.indexOf(key);
        if (i < 0 || start === null) return i < 0 ? (picked ? 'after' : 'before') : 'before';
        let from = start;
        for (let j = 0; j < i; j++) from += durations[seq[j]] || 1.5;
        const u = (t - from) / (durations[key] || 1.5);
        return u < 0 ? 'before' : u >= 1 ? (picked ? 'after' : 'before') : u;
      },
      tick(t) {
        if (!seq.length) return false;
        if (start === null) start = t;
        const total = seq.reduce((sum, k) => sum + (durations[k] || 1.5), 0);
        if (t - start > total) { seq = []; return false; }
        return true;
      },
    };
  }
  const isU = ph => typeof ph === 'number';

  // ==== 1. the glassware set-up ===================================================================================
  const PIECES = ['burette', 'funnel', 'air', 'pipette', 'flask', 'indicator'];
  const GLASS_TIMES = { burette: 2.6, funnel: 1.6, air: 1.6, pipette: 2.2, flask: 2.4, indicator: 2.6 };
  const GW = 360, GH = 260, GB = 236;
  const BUR = { x0: 56, x1: 68, top: 30, zero: 48, bottom: 186 };
  const FLASK_PATH = 'M56 10 L84 10 L84 60 L118 140 Q124 158 106 158 L34 158 Q16 158 22 140 L56 60 Z';
  const FS = 0.62, FX = 300 - 70 * FS, FY = GB - 2 - 158 * FS;            // the conical flask, sitting on its tile

  function startColour(state, n) {
    try { return TitrationModel.step(state.code, LabPerform.buildChoices(state), n).colourAt(0).css; } catch (e) { return '#ffffff'; }
  }

  function glassScene(lit) {
    const metal = lit ? '#6c7787' : '#8d99aa';
    return svg('svg', { viewBox: `0 0 ${GW} ${GH}` }, ...backdrop(GW, GH, lit, GB),
      // retort stand and clamp for the burette
      svg('rect', { x: 8, y: GB - 6, width: 92, height: 6, rx: 2, fill: metal }),
      svg('rect', { x: 20, y: 14, width: 5, height: GB - 18, fill: metal }),
      svg('rect', { x: 22, y: 108, width: 36, height: 5, fill: metal }),
      svg('rect', { x: 52, y: 104, width: 20, height: 12, rx: 3, fill: 'none', stroke: metal, 'stroke-width': 3 }),
      // white tile under the conical flask, and the waste beaker's spot
      svg('rect', { x: 256, y: GB - 4, width: 88, height: 6, fill: '#ffffff', stroke: '#9aa5b4' }));
  }

  function glassLabel(state, n, opt, P) {
    void P;
    const p = k => state.picks[`s${n}.${k}`];
    const parts = [];
    if (!p('burette')) parts.push('An empty burette with a funnel in its top.');
    else {
      parts.push(`The burette is filled${p('burette') === 'titrant' ? '' : ' (faint streaks show where the liquid mixed with water left inside)'}`
        + `${p('funnel') === 'yes' ? '.' : ', with the funnel still in its top.'}`);
      parts.push(p('air') === 'yes' ? 'The nozzle below the tap is full of liquid.' : 'An air bubble sits in the nozzle below the tap.');
    }
    parts.push(!p('pipette') ? 'A clean, dry pipette.' : p('pipette') === 'solution' ? 'The pipette is wet with a film of the solution.' : 'Water droplets cling inside the pipette bulb.');
    if (p('indicator')) parts.push('The conical flask holds the 25.00 mL portion with indicator, swirled to its starting colour.');
    else parts.push(!p('flask') || p('flask') === 'nothing' ? 'A clean, dry conical flask.'
      : p('flask') === 'water' ? 'Water droplets cling inside the conical flask.' : 'A little solution sits pooled in the bottom of the conical flask.');
    void opt;
    return parts.join(' ');
  }

  function glasswarePreview(state, n) {
    const pick = k => state.picks[`s${n}.${k}`] || null;
    const now = Object.fromEntries(PIECES.map(k => [k, pick(k)]));
    const m = memory(state, 'glass' + n);
    const changed = m.seen ? PIECES.filter(k => now[k] && m.seen[k] !== now[k]) : [];
    m.seen = now;
    const tl = timeline(GLASS_TIMES);
    if (changed.length) tl.play(changed);
    const endCss = startColour(state, n);

    function burette(ctx, P, t) {
      const ph = tl.phase('burette', t, now.burette), phF = tl.phase('funnel', t, now.funnel), phA = tl.phase('air', t, now.air);
      const rinse = now.burette;
      const wet = rinse && rinse !== 'titrant';
      let level = BUR.bottom, colour = P.sol, wave = null, rinseStream = null, fillStream = false, beadsAlpha = 0;
      if (ph === 'after') { level = BUR.zero; beadsAlpha = wet ? 1 : 0; }
      else if (isU(ph)) {
        const r = ph / 0.62, f = (ph - 0.62) / 0.38;
        if (ph < 0.62) {
          colour = liquidOf(P, rinse === 'titrant' ? 'sol' : rinse === 'water' ? 'water' : 'none');
          if (r < 0.35) level = lerp(BUR.bottom, 120, ease(r / 0.35));
          else if (r < 0.62) { level = 120; wave = x => Math.sin(t * 9 + x * 0.6) * 4; }
          else { level = lerp(120, BUR.bottom, ease((r - 0.62) / 0.38)); rinseStream = colour; }
          beadsAlpha = wet ? clamp(r, 0, 1) : 0;
        } else { level = lerp(BUR.bottom, BUR.zero, ease(f)); fillStream = f < 0.95; beadsAlpha = wet ? 1 : 0; }
      }
      const filledUp = level < BUR.bottom - 1 && colour;
      // the tube
      const tube = new Path2D(); tube.rect(BUR.x0, BUR.top, BUR.x1 - BUR.x0, BUR.bottom - BUR.top);
      ctx.fillStyle = P.glass; ctx.fill(tube);
      fillBelow(ctx, tube, level, colour, wave);
      if (wet && (ph === 'after' || (isU(ph) && ph >= 0.62))) {                      // streaks: water mixing into the titrant
        ctx.save(); ctx.clip(tube);
        ctx.strokeStyle = P.water; ctx.lineWidth = 1.4;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          for (let y = Math.max(level, BUR.zero) + 6 + i * 4; y < BUR.bottom; y += 4) {
            const x = 62 + Math.sin(y * 0.09 + i * 2 + t * 0.8) * 3.2;
            if (y === Math.max(level, BUR.zero) + 6 + i * 4) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
      if (beadsAlpha > 0) {                                                           // water beads on the walls above the liquid
        ctx.save(); ctx.globalAlpha = beadsAlpha;
        [[58.5, 34, 1.3], [65.5, 38, 1.1], [58.8, 42, 1], [65, 44.5, 1.2]].concat(level > 60 ? [[59, 70, 1.3], [65.2, 92, 1.1], [58.6, 110, 1.2], [65.4, 130, 1]] : [])
          .forEach(([x, y, r]) => { if (y < level - 2) bead(ctx, P, x, y, r); });
        ctx.restore();
      }
      ctx.strokeStyle = P.edge; ctx.lineWidth = 1.3; ctx.stroke(tube);
      for (let y = BUR.zero; y <= BUR.bottom; y += 13.8) { ctx.beginPath(); ctx.moveTo(BUR.x0, y); ctx.lineTo(BUR.x0 + (Math.round((y - BUR.zero) / 13.8) % 5 === 0 ? 6 : 3), y); ctx.stroke(); }

      // tap and nozzle (also drawn large in the zoom)
      const full = ph === 'after' || (isU(ph) && ph > 0.9);
      const removed = now.air === 'yes' && (phA === 'after' || (isU(phA) && phA > 0.45));
      const open = isU(phA) && now.air === 'yes' && phA > 0.1 && phA < 0.8;
      const spurt = open && full;
      tip(ctx, P, full ? colour || P.sol : null, full && !removed ? (isU(phA) && now.air === 'yes' ? phA / 0.45 : 0) : null, open);
      ctx.save();
      ctx.beginPath(); ctx.arc(124, 186, 30, 0, Math.PI * 2);
      ctx.fillStyle = P.glass === 'rgba(232, 241, 248, 0.85)' ? '#ffffff' : '#0c121c'; ctx.fill();
      ctx.clip();
      ctx.translate(124, 186); ctx.scale(3, 3); ctx.translate(-62, -203);
      tip(ctx, P, full ? colour || P.sol : null, full && !removed ? (isU(phA) && now.air === 'yes' ? phA / 0.45 : 0) : null, open);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = P.label === '#142030' ? '#0072b2' : '#56b4e9'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(124, 186, 30, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(69, 203); ctx.lineTo(94, 192); ctx.stroke();
      ctx.restore();

      // waste beaker under the nozzle
      const wb = new Path2D(); wb.moveTo(42, 214); wb.lineTo(42, GB - 2); wb.lineTo(82, GB - 2); wb.lineTo(82, 214);
      const wbFill = new Path2D(); wbFill.rect(42, 214, 40, GB - 2 - 214);
      ctx.fillStyle = P.glass; ctx.fill(wbFill);
      const waste = (rinse && rinse !== 'nothing' && (ph === 'after' || (isU(ph) && ph > 0.4))) || now.air === 'yes' && phA === 'after';
      if (waste) fillBelow(ctx, wbFill, GB - 9, P.water);
      ctx.strokeStyle = P.edge; ctx.lineWidth = 1.3; ctx.stroke(wb);
      if (rinseStream) stream(ctx, 62, 214, 62, GB - 6, rinseStream, 2);
      if (spurt) stream(ctx, 62, 214, 62, GB - 8, P.sol, 2.6);

      // the funnel
      const goneU = now.funnel === 'yes' ? (phF === 'after' ? 1 : isU(phF) ? ease(phF) : 0) : 0;
      if (goneU < 1) {
        ctx.save();
        ctx.globalAlpha = 1 - goneU;
        ctx.translate(goneU * 50, -goneU * 40);
        const fn = new Path2D('M44 10 L80 10 L64.5 28 L64.5 40 L59.5 40 L59.5 28 Z');
        ctx.fillStyle = P.glass; ctx.fill(fn); ctx.strokeStyle = P.edge; ctx.lineWidth = 1.3; ctx.stroke(fn);
        if (fillStream) { ctx.fillStyle = P.sol; ctx.fillRect(60.5, 12, 3, level - 12); }
        ctx.restore();
      }
      // a funnel left in: a drop slowly forms on its stem and falls onto the liquid
      if (now.funnel === 'no' && (phF === 'after' || isU(phF)) && level <= BUR.zero + 1) {
        const c = ((isU(phF) ? phF * 1.6 : t) % 2.4) / 2.4;
        if (c < 0.75) drop(ctx, P, 62, 40 + c * 2, 0.8 + c * 1.6);
        else drop(ctx, P, 62, 41.5 + (c - 0.75) / 0.25 * (BUR.zero - 42), 2);
      }
      return Boolean(now.funnel === 'no' && now.burette);
    }

    // The tap and nozzle, below the tube (y 186-214). bubble: null for none, else 0..1 how far it has moved out.
    function tip(ctx, P, liquid, bubble, open) {
      const nozzle = new Path2D('M59 194 L65 194 L64 210 L63 214 L61 214 L60 210 Z');
      ctx.fillStyle = P.glass; ctx.fill(nozzle);
      if (liquid) { ctx.fillStyle = liquid; ctx.fill(nozzle); }
      if (bubble !== null && bubble < 1) {
        const y = 203 + bubble * 14;
        ctx.save(); ctx.clip(nozzle);
        ctx.fillStyle = P.glass === 'rgba(232, 241, 248, 0.85)' ? '#f7fbff' : '#121a26';
        ctx.beginPath(); ctx.ellipse(62, y, 2.4, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = P.beadEdge; ctx.lineWidth = 0.5; ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = P.edge; ctx.lineWidth = 1; ctx.stroke(nozzle);
      ctx.fillStyle = '#8d99aa'; roundRect(ctx, 55, 186, 14, 8, 2); ctx.fill();               // the tap body
      ctx.save(); ctx.translate(62, 190); ctx.rotate(open ? Math.PI / 2 : 0);
      ctx.fillStyle = '#d9dee6'; roundRect(ctx, -10, -1.5, 20, 3, 1.5); ctx.fill();           // the handle: across = closed
      ctx.restore();
    }

    function pipette(ctx, P, t) {
      const ph = tl.phase('pipette', t, now.pipette), v = now.pipette;
      const cx = 196;
      let angle = 0, level = 212, colour = null, beadsAlpha = v && v !== 'solution' && ph === 'after' ? 1 : 0, film = v === 'solution' && ph === 'after';
      if (isU(ph)) {
        colour = v === 'nothing' ? null : v === 'water' ? P.water : P.sol;
        if (ph < 0.35) level = lerp(212, 112, ease(ph / 0.35));
        else if (ph < 0.7) { level = 112; angle = Math.sin((ph - 0.35) / 0.35 * Math.PI * 2) * 0.35; }
        else level = lerp(112, 212, ease((ph - 0.7) / 0.3));
        if (v === 'nothing') beadsAlpha = ph;
        else if (v === 'water') beadsAlpha = ph > 0.7 ? (ph - 0.7) / 0.3 : 0;
        film = v === 'solution' && ph > 0.7;
      }
      // the rinse beaker below, only while rinsing
      if (isU(ph) && colour) {
        const rb = new Path2D(); rb.rect(176, 214, 40, GB - 2 - 214);
        ctx.fillStyle = P.glass; ctx.fill(rb); fillBelow(ctx, rb, 222, colour);
        ctx.strokeStyle = P.edge; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(176, 214); ctx.lineTo(176, GB - 2); ctx.lineTo(216, GB - 2); ctx.lineTo(216, 214); ctx.stroke();
      }
      ctx.save();
      ctx.translate(cx, 118); ctx.rotate(angle); ctx.translate(-cx, -118);
      const body = new Path2D();
      body.rect(cx - 2.5, 26, 5, 70);
      body.ellipse(cx, 118, 13, 24, 0, 0, Math.PI * 2);
      body.rect(cx - 2, 140, 4, 62);
      body.moveTo(cx - 2, 201); body.lineTo(cx - 0.6, 212); body.lineTo(cx + 0.6, 212); body.lineTo(cx + 2, 201); body.closePath();
      ctx.fillStyle = P.glass; ctx.fill(body);
      if (colour) fillBelow(ctx, body, level, colour);
      if (film) { ctx.save(); ctx.clip(body); ctx.fillStyle = P.sol; ctx.globalAlpha = 0.35; ctx.fill(body); ctx.restore(); }
      if (beadsAlpha > 0 || film) {
        ctx.save(); ctx.globalAlpha = film ? 1 : beadsAlpha;
        [[cx - 7, 108, 1.6], [cx + 6, 116, 1.4], [cx - 4, 128, 1.8], [cx + 8, 130, 1.2], [cx + 2, 100, 1.1], [cx, 160, 1.1], [cx, 182, 1]]
          .forEach(([x, y, r]) => bead(ctx, P, x, y, r, film ? P.sol : null));
        ctx.restore();
      }
      ctx.strokeStyle = P.edge; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx - 2.5, 26); ctx.lineTo(cx - 2.5, 95.5); ctx.moveTo(cx + 2.5, 26); ctx.lineTo(cx + 2.5, 95.5); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, 118, 13, 24, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 2, 141.8); ctx.lineTo(cx - 2, 201); ctx.lineTo(cx - 0.6, 212); ctx.moveTo(cx + 2, 141.8); ctx.lineTo(cx + 2, 201); ctx.lineTo(cx + 0.6, 212); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 5, 62); ctx.lineTo(cx + 5, 62); ctx.stroke();                       // the 25.00 mL mark
      ctx.fillStyle = P.rubber; ctx.beginPath(); ctx.arc(cx, 17, 9, 0, Math.PI * 2); ctx.fill();          // pipette filler
      ctx.fillRect(cx - 3, 22, 6, 7);
      ctx.restore();
    }

    function flask(ctx, P, t) {
      const ph = tl.phase('flask', t, now.flask), phI = tl.phase('indicator', t, now.indicator), v = now.flask;
      const shape = new Path2D(FLASK_PATH);
      let tilt = 0, level = null, colour = null, beadsAlpha = 0, pool = false, squirt = null, pour = null, drops = null, bloom = 0;
      const rinseCol = v === 'water' ? P.water : P.sol;
      if (ph === 'after' || (phI !== 'before' && v)) { beadsAlpha = v === 'nothing' ? 0 : 1; pool = v === 'solution'; }
      if (isU(ph) && v !== 'nothing') {
        if (ph < 0.3) { level = lerp(158, 138, ph / 0.3); colour = rinseCol; if (v === 'water') squirt = ph / 0.3; else pour = rinseCol; }
        else if (ph < 0.6) { level = 138; colour = rinseCol; tilt = Math.sin((ph - 0.3) / 0.3 * Math.PI * 4) * 0.09; }
        else { const u = (ph - 0.6) / 0.4; tilt = -Math.sin(u * Math.PI) * 0.9; level = lerp(138, 162, ease(u)); colour = rinseCol; beadsAlpha = u; pool = v === 'solution' && u > 0.8; }
      }
      // the 25.00 mL portion and the indicator
      if (phI === 'after') { level = 108; colour = endCss; }
      else if (isU(phI)) {
        if (phI < 0.4) { level = lerp(160, 108, ease(phI / 0.4)); colour = P.water; pour = P.water; }
        else { level = 108; colour = P.water; if (phI < 0.72) drops = (phI - 0.4) / 0.32; else bloom = (phI - 0.72) / 0.28; }
      }
      const base = ctx.getTransform();
      ctx.save();
      ctx.translate(300, GB - 2); ctx.rotate(tilt); ctx.translate(-300, -(GB - 2));
      ctx.translate(FX, FY); ctx.scale(FS, FS);
      ctx.fillStyle = P.glass; ctx.fill(shape);
      if (level !== null && colour) {
        const worldY = FY + level * FS;
        fillBelow(ctx, shape, worldY, colour);
        if (bloom > 0) {
          ctx.save(); ctx.clip(shape); ctx.setTransform(base);
          const r = 8 + bloom * 50;
          const g = ctx.createRadialGradient(300, FY + 135 * FS, 0, 300, FY + 135 * FS, r);
          g.addColorStop(0, endCss); g.addColorStop(0.7, endCss); g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = ease(bloom);
          ctx.fillStyle = g; ctx.fillRect(240, FY + level * FS, 120, 120);
          ctx.restore();
        }
      }
      if (pool && phI === 'before') fillBelow(ctx, shape, FY + 149 * FS, P.sol);
      if (beadsAlpha > 0 && phI === 'before') {
        ctx.save(); ctx.globalAlpha = beadsAlpha; ctx.setTransform(base);
        ctx.translate(300, GB - 2); ctx.rotate(tilt); ctx.translate(-300, -(GB - 2));
        [[290, 170, 1.6], [312, 176, 1.4], [284, 190, 1.8], [318, 196, 1.5], [300, 160, 1.2], [296, 204, 1.4], [323, 208, 1.2], [279, 210, 1.3]]
          .forEach(([x, y, r]) => bead(ctx, P, x, y, r, v === 'solution' ? P.sol : null));
        ctx.restore();
      }
      ctx.strokeStyle = P.edge; ctx.lineWidth = 1.3 / FS; ctx.stroke(shape);
      ctx.restore();
      ctx.setTransform(base);
      if (squirt !== null) {                                                    // wash bottle
        ctx.save(); ctx.fillStyle = P.glass; ctx.strokeStyle = P.edge; ctx.lineWidth = 1.2;
        roundRect(ctx, 330, 62, 22, 34, 5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(336, 62); ctx.quadraticCurveTo(334, 48, 318, 50); ctx.stroke();
        ctx.restore();
        ctx.save(); ctx.strokeStyle = P.water; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.lineDashOffset = -t * 40;
        ctx.beginPath(); ctx.moveTo(318, 50); ctx.quadraticCurveTo(300, 52, 300, FY + 20 * FS); ctx.stroke(); ctx.restore();
      }
      if (pour) stream(ctx, 300, 56, 300, FY + (level || 150) * FS, pour, 2.4);
      if (drops !== null) {                                                     // dropper bottle: three drops of indicator
        ctx.save(); ctx.fillStyle = P.rubber; roundRect(ctx, 296, 92, 8, 9, 3); ctx.fill();
        ctx.fillStyle = P.glass; ctx.strokeStyle = P.edge; ctx.lineWidth = 1; ctx.fillRect(298.5, 101, 3, 18); ctx.strokeRect(298.5, 101, 3, 18);
        const k = (drops * 3) % 1, y = 120 + ease(k) * (FY + 108 * FS - 120);
        drop(ctx, P, 300, y, 1.8, endCss === '#ffffff' ? P.beadEdge : endCss);
        ctx.restore();
      }
    }

    const stage = track(LabFX.stage({
      w: GW, h: GH, className: 'glass-stage', light, label: glassLabel(state, n),
      scene: glassScene,
      paint: (ctx, { t, still, light: lit }) => {
        currentScale = ctx.getTransform();
        const P = palette(lit);
        if (still) tl.stop();
        const playing = tl.tick(t);
        const dripping = burette(ctx, P, t);
        pipette(ctx, P, t);
        flask(ctx, P, t);
        return playing || (dripping && !still);
      },
    }));
    const replay = el('button', { type: 'button', class: 'replay', onclick: () => {
      tl.play(PIECES.filter(k => now[k])); stage.refresh(); } }, 'Replay the set-up');
    return el('div', { class: 'stage-picture' }, stage, toolbar(replay));
  }

  // ==== 2. the standard solution =====================================================================================
  const SW = 360, SH = 190, SB = 172;
  const STANDARD_TIMES = { substance: 1.2, dry: 1.4, weighed: 1.2, rinseBeaker: 2.6 };

  function standardScene(lit) {
    return svg('svg', { viewBox: `0 0 ${SW} ${SH}` }, ...backdrop(SW, SH, lit, SB),
      // the analytical balance
      svg('rect', { x: 18, y: SB - 30, width: 124, height: 30, rx: 4, fill: lit ? '#d5dce5' : '#3a4352', stroke: lit ? '#6c7787' : '#56627a' }),
      svg('rect', { x: 30, y: SB - 24, width: 62, height: 16, rx: 2, fill: '#0f1a12' }),
      svg('rect', { x: 52, y: SB - 36, width: 66, height: 6, rx: 2, fill: lit ? '#9aa5b4' : '#7c889a' }));
  }

  function standardLabel(state) {
    const p = state.picks, parts = [];
    parts.push(p.substance ? `The chosen substance is on the bench${state.weighed !== null ? ', and a weighed portion is on the balance' : ''}.` : 'An empty weighing boat on the balance.');
    if (p.substance && p.substance !== 'hcl' && (p.dry === 'no' || p.substance === 'naoh')) parts.push('The solid looks damp, with a moist sheen.');
    if (p.rinseBeaker === 'no') parts.push('Some of the solution is left behind as residue in the beaker.');
    if (p.rinseBeaker === 'yes') parts.push('The beaker has been rinsed into the volumetric flask and is clean.');
    return parts.join(' ');
  }

  function standardPreview(state) {
    const now = { substance: state.picks.substance, dry: state.picks.dry, weighed: state.weighed, rinseBeaker: state.picks.rinseBeaker };
    const m = memory(state, 'standard');
    const changed = m.seen ? Object.keys(STANDARD_TIMES).filter(k => now[k] !== null && now[k] !== undefined && m.seen[k] !== now[k]) : [];
    m.seen = now;
    const tl = timeline(STANDARD_TIMES);
    if (changed.length) tl.play(changed);

    function solid(ctx, P, x, y, amount, t, lit) {         // a heap of the substance centred on (x, y), amount 0..1.4
      const s = now.substance, damp = s === 'naoh' || (now.dry === 'no' && s !== 'hcl'), dried = now.dry === 'yes';
      if (!s || amount <= 0) return;
      const k = Math.sqrt(amount);
      if (s === 'hcl') {                                    // a liquid: a small stoppered bottle with fumes
        ctx.fillStyle = P.glass; ctx.strokeStyle = P.edge; ctx.lineWidth = 1.1;
        roundRect(ctx, x - 9, y - 22, 18, 22, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(240, 235, 200, 0.45)'; ctx.fillRect(x - 8, y - 12, 16, 11);
        for (let i = 0; i < 3; i++) {
          const u = ((t * 0.4 + i / 3) % 1);
          ctx.fillStyle = `rgba(${lit ? '120, 130, 145' : '210, 220, 235'}, ${0.35 * (1 - u)})`;
          ctx.beginPath(); ctx.arc(x + Math.sin(u * 5 + i) * 4, y - 24 - u * 22, 3 + u * 5, 0, Math.PI * 2); ctx.fill();
        }
        return;
      }
      ctx.save();
      if (s === 'naoh') {
        [[-7, -2], [-2, -3], [3, -2], [8, -1], [-5, -6], [1, -7], [6, -5]].slice(0, Math.max(2, Math.round(7 * k))).forEach(([dx, dy]) => {
          ctx.fillStyle = P.solid; ctx.strokeStyle = P.solidEdge; ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 3, 2.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      } else if (s === 'na2co3-10h2o' && !dried) {
        [[-8, -3], [-1, -5], [6, -3], [-4, -9], [3, -10]].slice(0, Math.max(2, Math.round(5 * k))).forEach(([dx, dy], i) => {
          ctx.fillStyle = 'rgba(235, 245, 255, 0.8)'; ctx.strokeStyle = P.solidEdge; ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(x + dx - 3, y + dy + 2); ctx.lineTo(x + dx - 1, y + dy - 3 - i % 2); ctx.lineTo(x + dx + 3, y + dy - 2); ctx.lineTo(x + dx + 3, y + dy + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        });
      } else {
        ctx.fillStyle = P.solid; ctx.strokeStyle = P.solidEdge; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.ellipse(x, y, 13 * k, 7 * k, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (damp) [[-5, -2], [4, -3], [0, -5]].forEach(([dx, dy]) => {      // clumps
          ctx.fillStyle = lit ? '#dfe5ec' : '#cfd8e2'; ctx.beginPath(); ctx.arc(x + dx * k, y + dy * k, 2.2, 0, Math.PI * 2); ctx.fill();
        });
      }
      if (damp) {                                           // a moist sheen and a few beads of water
        ctx.globalCompositeOperation = lit ? 'source-over' : 'lighter';
        ctx.fillStyle = 'rgba(150, 200, 255, 0.22)';
        ctx.beginPath(); ctx.ellipse(x, y - 2, 14 * k, 6 * k, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        [[-11, 0], [10, -1]].forEach(([dx, dy]) => bead(ctx, P, x + dx * k, y + dy, 1.2));
      }
      ctx.restore();
    }

    function paint(ctx, { t, still, light: lit }) {
      currentScale = ctx.getTransform();
      const P = palette(lit);
      if (still) tl.stop();
      const playing = tl.tick(t);
      const phS = tl.phase('substance', t, now.substance), phD = tl.phase('dry', t, now.dry);
      const phW = tl.phase('weighed', t, now.weighed !== null), phR = tl.phase('rinseBeaker', t, now.rinseBeaker);

      // the reagent bottle beside the balance
      if (now.substance) {
        ctx.save(); ctx.globalAlpha = isU(phS) ? ease(phS) : phS === 'before' ? 0 : 1;
        ctx.fillStyle = P.glass; ctx.strokeStyle = P.edge; ctx.lineWidth = 1.2;
        roundRect(ctx, 152, SB - 40, 30, 40, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = lit ? '#2d3e52' : '#9fb3c8'; ctx.fillRect(160, SB - 48, 14, 8);
        solid(ctx, P, 167, SB - 6, 0.7, t, lit);
        ctx.restore();
      }
      // a warm shimmer while the solid dries in the oven
      if (isU(phD) && now.dry === 'yes') {
        ctx.save(); ctx.strokeStyle = `rgba(255, 170, 80, ${0.5 * Math.sin(phD * Math.PI)})`; ctx.lineWidth = 1.2;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let y = SB - 50; y > SB - 90; y -= 3) ctx.lineTo(160 + i * 7 + Math.sin(y * 0.3 + t * 6) * 2, y); ctx.stroke(); }
        ctx.restore();
      }
      // weighing boat and portion on the balance pan, and the readout
      const weighU = now.weighed === null ? 0 : phW === 'after' ? 1 : isU(phW) ? ease(phW) : 0;
      ctx.fillStyle = lit ? '#eef1f5' : '#d7dde5'; ctx.strokeStyle = P.solidEdge; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(66, SB - 37); ctx.lineTo(104, SB - 37); ctx.lineTo(99, SB - 43); ctx.lineTo(71, SB - 43); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (now.weighed !== null) solid(ctx, P, 85, SB - 42, clamp(now.weighed / 2.6, 0.35, 1.4) * weighU, t, lit);
      ctx.save();
      ctx.fillStyle = '#7CFC9A'; ctx.font = '600 11px ui-monospace, Consolas, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(`${((now.weighed || 0) * weighU).toFixed(3)} g`, 89, SB - 16);
      ctx.restore();

      // the beaker the solid is dissolved in, and the volumetric flask it goes into
      const pivot = [262, 104];
      let tilt = 0, inBeaker = now.weighed !== null && now.substance ? 1 : 0, residue = false, squirt = false, poured = 0;
      if (phR === 'after') { inBeaker = 0; residue = now.rinseBeaker === 'no'; poured = 1; }
      else if (isU(phR)) {
        const yes = now.rinseBeaker === 'yes';
        if (phR < 0.4) { const u = phR / 0.4; tilt = Math.sin(u * Math.PI) * 1.0; inBeaker = 1 - u; poured = u * 0.85; }
        else if (yes && phR < 0.7) { squirt = true; inBeaker = (phR - 0.4) / 0.3 * 0.4; poured = 0.85; }
        else if (yes) { const u = (phR - 0.7) / 0.3; tilt = Math.sin(u * Math.PI) * 1.0; inBeaker = 0.4 * (1 - u); poured = 0.85 + 0.15 * u; }
        else { inBeaker = 0; poured = 0.85; residue = true; }
        if (!yes && phR >= 0.4) residue = true;
      }
      const beaker = new Path2D('M210 104 L210 166 Q210 170 214 170 L258 170 Q262 170 262 166 L262 104');
      const beakerIn = new Path2D('M210 104 L210 166 Q210 170 214 170 L258 170 Q262 170 262 166 L262 104 Z');
      ctx.save();
      ctx.translate(pivot[0], pivot[1]); ctx.rotate(tilt); ctx.translate(-pivot[0], -pivot[1]);
      ctx.fillStyle = P.glass; ctx.fill(beakerIn);
      if (inBeaker > 0) fillBelow(ctx, beakerIn, lerp(168, 136, inBeaker) + tilt * 18, P.sol);
      if (residue && !squirt) {
        ctx.fillStyle = P.solid; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.ellipse(236, 167, 20, 2.6, 0, 0, Math.PI * 2); ctx.fill();
        [[216, 150], [256, 142], [219, 132], [252, 160]].forEach(([x, y]) => bead(ctx, P, x, y, 1.5, P.sol));
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = P.edge; ctx.lineWidth = 1.3; ctx.stroke(beaker);
      ctx.restore();
      if (tilt > 0.5) stream(ctx, 265, 108, 318, 116, P.sol, 2.2);
      if (squirt) {
        ctx.save(); ctx.fillStyle = P.glass; ctx.strokeStyle = P.edge; ctx.lineWidth = 1.2;
        roundRect(ctx, 196, 44, 20, 32, 5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(206, 44); ctx.quadraticCurveTo(212, 32, 226, 36); ctx.stroke();
        ctx.strokeStyle = P.water; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.lineDashOffset = -t * 40;
        ctx.beginPath(); ctx.moveTo(226, 36); ctx.quadraticCurveTo(236, 40, 238, 150); ctx.stroke();
        ctx.restore();
      }
      // small volumetric flask with a filter funnel
      const vf = new Path2D('M314 120 L314 140 Q298 146 298 158 Q298 170 320 170 Q342 170 342 158 Q342 146 326 140 L326 120 Z');
      ctx.fillStyle = P.glass; ctx.fill(vf);
      if (poured > 0) fillBelow(ctx, vf, lerp(170, 146, poured), P.sol);
      ctx.strokeStyle = P.edge; ctx.lineWidth = 1.2; ctx.stroke(vf);
      const fn = new Path2D('M306 108 L334 108 L322 120 L322 128 L318 128 L318 120 Z');
      ctx.fillStyle = P.glass; ctx.fill(fn); ctx.stroke(fn);
      return playing || (now.substance === 'hcl' && !still);
    }

    const stage = track(LabFX.stage({ w: SW, h: SH, className: 'standard-stage', light, label: standardLabel(state), scene: standardScene, paint }));
    const replay = el('button', { type: 'button', class: 'replay', onclick: () => {
      tl.play(Object.keys(STANDARD_TIMES).filter(k => now[k] !== null && now[k] !== undefined)); stage.refresh(); } }, 'Replay');
    return el('div', { class: 'stage-picture' }, stage, toolbar(replay));
  }

  // ==== 3. the volumetric flask: water going in, and mixing ===============================================================
  function volumetric(state, levelKey, filledKey) {
    const level = state[levelKey], filled = state[filledKey];
    const m = memory(state, 'vol' + levelKey);
    const added = m.level !== undefined && level > m.level ? level - m.level : 0;
    const mixed = m.filled === false && filled;
    m.level = level; m.filled = filled;
    let start = null;
    const surface = lv => clamp(60 - (lv - 250) * 10, 24, 150);
    const drops = added >= 5 ? 0 : added >= 1 ? 5 : added >= 0.2 ? 3 : added > 0 ? 1 : 0;
    const duration = added >= 5 ? 0.9 : drops ? 0.3 * drops + 0.3 : mixed ? 1.4 : 0;
    const stage = track(LabFX.stage({
      w: 290, h: 262, className: 'volumetric-stage', light, label: null,
      scene: () => Bench.volumetricView(level, filled),
      paint: (ctx, { t, still, light: lit }) => {
        if (still || !duration) return false;
        if (start === null) start = t;
        const u = (t - start) / duration;
        if (u >= 1) return false;
        const P = palette(lit);
        if (added >= 5) stream(ctx, 80, 0, 80, surface(level), P.water, 3);
        else for (let i = 0; i < drops; i++) {
          const k = (u * duration - i * 0.3) / 0.3;
          if (k > 0 && k < 1) drop(ctx, P, 80, lerp(2, surface(level) - 3, ease(k)), 2.2, P.beadEdge);
        }
        if (mixed) {
          ctx.save(); ctx.strokeStyle = `rgba(${lit ? '40, 90, 150' : '170, 215, 255'}, ${0.6 * Math.sin(u * Math.PI)})`; ctx.lineWidth = 1.6;
          for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(80, 212, 22 + i * 9, u * 8 + i, u * 8 + i + 1.6); ctx.stroke(); }
          ctx.restore();
        }
        return true;
      },
    }));
    return stage;
  }

  // ==== 4. the titration bench: drops, a trapped bubble, a dripping funnel, and the flash near the end point =============
  function bench(state, n, reading, colour, model, glass) {
    const delivered = state.delivered[n];
    const m = memory(state, 'bench' + n);
    const added = m.delivered !== undefined && delivered > m.delivered ? delivered - m.delivered : 0;
    const bubbleOut = added > 0 && m.delivered === 0 && !glass.bubbleRemoved;
    m.delivered = delivered;
    const drops = added >= 1 ? 6 : added >= 0.1 ? 2 : added > 0 ? 1 : 0;
    const near = added > 0 && model.colourAt && model.colourAt(delivered + 1.5).words !== colour.words;
    const flash = near ? model.colourAt(delivered + 1.5).css : null;
    const level = 20 + clamp(reading, 0, 50) / 50 * 280;
    let start = null;

    const burette = track(LabFX.stage({
      w: 140, h: 400, className: 'burette-stage', light, label: null,
      scene: () => Bench.buretteView(reading, colour.css),
      paint: (ctx, { t, still, light: lit }) => {
        const P = palette(lit);
        if (start === null) start = t;
        const e = t - start;
        // liquid in the nozzle, and a bubble until the first addition carries it out
        const nozzle = new Path2D('M56.6 310 L63.4 310 L60.8 329 L59.2 329 Z');
        ctx.fillStyle = P.sol; ctx.fill(nozzle);
        const bubbleY = !glass.bubbleRemoved && delivered === 0 ? 318 : bubbleOut && !still && e < 0.5 ? 318 + e * 50 : null;
        if (bubbleY !== null) {
          ctx.save(); ctx.clip(nozzle);
          ctx.fillStyle = lit ? '#f7fbff' : '#121a26';
          ctx.beginPath(); ctx.ellipse(60, bubbleY, 2.2, 3.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        // a funnel left in the top, slowly dripping
        let dripping = false;
        if (glass.funnelLeftIn) {
          const fn = new Path2D('M42 2 L78 2 L62.5 16 L62.5 30 L57.5 30 L57.5 16 Z');
          ctx.fillStyle = P.glass; ctx.fill(fn); ctx.strokeStyle = P.edge; ctx.lineWidth = 1.2; ctx.stroke(fn);
          if (!still && level > 34) {
            dripping = true;
            const c = (t % 2.6) / 2.6;
            if (c < 0.75) drop(ctx, P, 60, 31 + c * 2, 0.8 + c * 1.6);
            else drop(ctx, P, 60, lerp(33, level - 3, (c - 0.75) / 0.25), 2);
          } else drop(ctx, P, 60, 32, 1.6);
        }
        // drops leaving the tip
        let falling = false;
        if (!still) for (let i = 0; i < drops; i++) {
          const k = (e - i * 0.13) / 0.3;
          if (k > 0 && k < 1) { falling = true; drop(ctx, P, 60, lerp(332, 356, ease(k)), 1.8); }
        }
        return dripping || falling || (bubbleOut && e < 0.5);
      },
    }));

    let fStart = null;
    const flask = track(LabFX.stage({
      w: 140, h: 212, className: 'flask-stage', light, label: null,
      scene: () => Bench.flaskView(colour.css, true),
      paint: (ctx, { t, still, light: lit }) => {
        if (still || !added) return false;
        if (fStart === null) fStart = t;
        const e = t - fStart;
        const P = palette(lit);
        const surfaceY = 26 + 108;
        let more = false;
        for (let i = 0; i < drops; i++) {                       // drops landing, each with a ripple
          const k = (e - i * 0.13) / 0.3;
          if (k > 0 && k < 1) { more = true; drop(ctx, P, 70, lerp(40, surfaceY - 3, ease(k)), 2.2); }
          const r = (e - i * 0.13 - 0.3) / 0.6;
          if (r > 0 && r < 1) {
            more = true;
            ctx.strokeStyle = `rgba(${lit ? '40, 80, 130' : '220, 240, 255'}, ${0.6 * (1 - r)})`; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.ellipse(70, surfaceY + 2, 4 + r * 18, 1 + r * 2.5, 0, 0, Math.PI * 2); ctx.stroke();
          }
        }
        if (flash) {                                           // a swirl of the next colour where the drops land, fading as it mixes
          const u = (e - 0.25) / 1.6;
          if (u > 0 && u < 1) {
            more = true;
            const shape = new Path2D(FLASK_PATH);
            ctx.save(); ctx.translate(0, 26); ctx.clip(shape); ctx.translate(0, -26);
            ctx.globalAlpha = 0.85 * Math.sin(Math.min(1, u * 3) * Math.PI / 2) * (1 - u);
            const g = ctx.createRadialGradient(70 + Math.sin(u * 6) * 8, surfaceY + 12, 0, 70, surfaceY + 12, 8 + u * 30);
            g.addColorStop(0, flash); g.addColorStop(0.6, flash); g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = g; ctx.fillRect(0, surfaceY - 2, 140, 60);
            ctx.restore();
          } else if (u <= 0) more = true;
        }
        return more;
      },
    }));
    return [burette, flask];
  }

  globalThis.TitrationFX = { glasswarePreview, standardPreview, volumetric, bench, toolbar };
})();
