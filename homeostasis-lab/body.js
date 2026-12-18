/*
 * Homeostasis Lab: the picture. A dark stage with a see-through body, its organs, blood and nerves,
 * the day's surroundings, and a close-up of one body cell. Everything the student changes shows up here
 * as something physical: sweat on the skin, a flushed or pale body, shivering muscles, hormones drifting
 * through the blood, nerve signals racing down the spinal cord, faster breathing and heartbeat, a cell that
 * shrinks or swells and enzymes that stop working.
 * Calm by design: no flashing; warnings are steady glows that grow, and motion is gentle.
 */
(function () {
  'use strict';
  var M = window.HomeostasisModel;
  var W = 760, H = 540, CX = 345;
  var TAU = Math.PI * 2;
  function clamp(x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------ geometry
  // Right half of the body outline (x relative to the centre line); the left half is its mirror image.
  var RIGHT = [[13, 122], [15, 140], [42, 148], [70, 157], [86, 172], [93, 205], [100, 250], [107, 300], [112, 334],
    [116, 352], [106, 360], [97, 344], [90, 300], [83, 252], [76, 214], [66, 200], [62, 240], [56, 290], [60, 322],
    [64, 352], [58, 410], [52, 470], [50, 500], [58, 516], [22, 518], [20, 470], [16, 410], [6, 362], [0, 360]];

  function outlinePoints() {
    var pts = RIGHT.map(function (p) { return [CX + p[0], p[1]]; });
    for (var i = RIGHT.length - 2; i >= 0; i--) pts.push([CX - RIGHT[i][0], RIGHT[i][1]]);
    return pts;
  }
  var OUTLINE = outlinePoints();

  function bodyPath(ctx, dx) {
    ctx.beginPath();
    var p = OUTLINE, n = p.length;
    ctx.moveTo((p[0][0] + p[n - 1][0]) / 2 + dx, (p[0][1] + p[n - 1][1]) / 2);
    for (var i = 0; i < n; i++) {
      var a = p[i], b = p[(i + 1) % n];
      ctx.quadraticCurveTo(a[0] + dx, a[1], (a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2);
    }
    ctx.closePath();
    ctx.moveTo(CX + 30 + dx, 90);
    ctx.ellipse(CX + dx, 90, 30, 36, 0, 0, TAU);
  }

  // Blood vessel routes (from the heart) for particles to travel along.
  var HEART = [CX + 14, 204];
  var VESSELS = [
    [HEART, [CX + 4, 160], [CX + 6, 128], [CX + 10, 100], [CX, 70], [CX - 10, 100], [CX - 6, 128], [CX - 4, 160], HEART],
    [HEART, [CX + 50, 165], [CX + 84, 190], [CX + 95, 260], [CX + 104, 335], [CX + 92, 270], [CX + 78, 200], HEART],
    [HEART, [CX - 30, 170], [CX - 82, 190], [CX - 93, 260], [CX - 102, 335], [CX - 90, 270], [CX - 76, 200], HEART],
    [HEART, [CX - 4, 240], [CX - 4, 330], [CX + 34, 380], [CX + 36, 500], [CX + 30, 400], [CX + 6, 320], HEART],
    [HEART, [CX - 4, 240], [CX - 8, 330], [CX - 36, 380], [CX - 36, 500], [CX - 30, 400], [CX - 10, 320], HEART],
    [HEART, [CX - 12, 250], [CX - 30, 258], [CX + 6, 284], [CX + 30, 300], [CX - 30, 300], [CX - 4, 240], HEART]
  ];
  function pathLength(path) {
    var L = [0];
    for (var i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    return L;
  }
  var VLEN = VESSELS.map(pathLength);
  function along(path, lens, f) {
    var d = (f % 1) * lens[lens.length - 1];
    for (var i = 1; i < path.length; i++) {
      if (d <= lens[i]) {
        var t = (d - lens[i - 1]) / ((lens[i] - lens[i - 1]) || 1);
        return [lerp(path[i - 1][0], path[i][0], t), lerp(path[i - 1][1], path[i][1], t)];
      }
    }
    return path[path.length - 1];
  }

  // Nerve routes from the brain to each effector.
  var BRAIN = [CX, 84];
  var NERVES = {
    sweat: [BRAIN, [CX, 120], [CX, 170], [CX + 70, 190], [CX + 94, 240]],
    vessels: [BRAIN, [CX, 120], [CX, 170], [CX - 70, 190], [CX - 94, 240]],
    shiver: [BRAIN, [CX, 120], [CX, 330], [CX + 30, 370], [CX + 36, 410]],
    breath: [BRAIN, [CX, 120], [CX, 160], [CX - 26, 190]],
    kidneys: [BRAIN, [CX, 120], [CX, 280], [CX + 28, 300]]
  };
  var NLEN = {};
  Object.keys(NERVES).forEach(function (k) { NLEN[k] = pathLength(NERVES[k]); });

  var ORGAN = {
    brain: [CX, 80], pancreas: [CX + 8, 284], liver: [CX - 28, 258], stomach: [CX + 26, 262], heart: HEART,
    lungs: [CX - 28, 196], kidneys: [CX + 30, 302], muscles: [CX + 38, 410], skin: [CX - 96, 250], mouth: [CX, 112]
  };

  // Skin points that sweat.
  var SWEAT_SPOTS = [[CX - 20, 66], [CX + 20, 66], [CX, 60], [CX - 66, 205], [CX + 66, 205], [CX - 96, 240], [CX + 96, 240],
    [CX - 58, 260], [CX + 58, 260], [CX - 104, 300], [CX + 104, 300], [CX - 40, 170], [CX + 40, 170]];

  // ------------------------------------------------------------------ small drawing helpers
  function glow(ctx, x, y, r, rgb, alpha) {
    if (alpha <= 0.002 || r <= 0) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')');
    g.addColorStop(0.5, 'rgba(' + rgb + ',' + alpha * 0.35 + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function callout(ctx, x, y, tx, ty, text) {
    ctx.save();
    ctx.font = '600 11px system-ui, -apple-system, "Segoe UI", sans-serif';
    var w = ctx.measureText(text).width + 12, h = 19;
    var bx = clamp(tx - w / 2, 4, W - w - 4), by = clamp(ty - h / 2, 4, H - h - 4);
    ctx.strokeStyle = 'rgba(143, 211, 255, 0.8)'; ctx.fillStyle = 'rgba(143, 211, 255, 0.9)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx + w / 2, by + h / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(10, 17, 30, 0.92)'; ctx.strokeStyle = '#4a85b5'; ctx.lineWidth = 1;
    roundRect(ctx, bx, by, w, h, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#eaf4ff'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 6, by + h / 2 + 0.5);
    ctx.restore();
  }

  // ------------------------------------------------------------------ the renderer
  function Body(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;          // animation clock (real seconds)
    this.breathPhase = 0;
    this.heartPhase = 0;
    this.sweatDrops = [];
    this.signals = [];      // nerve signals travelling
    this.puffs = [];        // breath out
    this.intake = [];       // food / water going in
    this.wind = [];
    this.flowSeed = [];
    for (var i = 0; i < 160; i++) this.flowSeed.push({ v: i % VESSELS.length, f: Math.random(), s: 0.7 + Math.random() * 0.6 });
    this.resize();
  }

  Body.prototype.resize = function () {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = W * dpr; this.canvas.height = H * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // A nerve signal from the brain to an effector (fast) when the student changes a nervous control.
  Body.prototype.signal = function (to) {
    if (NERVES[to]) this.signals.push({ to: to, f: 0 });
  };
  Body.prototype.swallow = function (kind) {
    for (var i = 0; i < 6; i++) this.intake.push({ kind: kind, f: -i * 0.12 });
  };

  // view: { stage, s (state), c (controls), env, labels (bool), t }
  Body.prototype.draw = function (view, realDt) {
    var ctx = this.ctx, s = view.s, c = view.c, stage = view.stage;
    var dt = reduceMotion ? 0 : realDt;
    var speed = view.running ? 1 : 0;
    this.time += dt;
    var active = function (k) { return stage.conditions.indexOf(k) >= 0; };

    // Rates that drive the motion
    var activity = view.env.activity;
    var breathLevel = active('co2') ? c.breath : (activity > 0.5 ? 1 : 0);
    var bpm = M.HEART_BPM[breathLevel] + 25 * activity;
    var brpm = M.BREATHS_PER_MIN[breathLevel] + 6 * activity;
    this.heartPhase += dt * speed * bpm / 60;
    this.breathPhase += dt * speed * brpm / 60;

    // ---------- background
    ctx.clearRect(0, 0, W, H);
    var bg = ctx.createRadialGradient(CX, 260, 40, CX, 260, 520);
    bg.addColorStop(0, '#13213a'); bg.addColorStop(1, '#060a14');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // faint floor grid
    ctx.save();
    ctx.strokeStyle = 'rgba(120, 170, 230, 0.07)'; ctx.lineWidth = 1;
    for (var gx = -6; gx <= 6; gx++) { ctx.beginPath(); ctx.moveTo(CX + gx * 28, 520); ctx.lineTo(CX + gx * 70, 540); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, 520); ctx.lineTo(W, 520); ctx.stroke();
    ctx.restore();

    this.drawSurroundings(view, dt * speed);

    // ---------- body glow (temperature aura) and warnings
    var T = s.temp, hot = clamp((T - 37) / 1.5, 0, 1), cold = clamp((37 - T) / 1.5, 0, 1);
    glow(ctx, CX, 270, 250, '255, 120, 40', 0.28 * hot);
    glow(ctx, CX, 270, 250, '80, 160, 255', 0.26 * cold);
    var strainMax = 0;
    stage.conditions.forEach(function (k) { strainMax = Math.max(strainMax, s.strain[k] || 0); });
    if (strainMax > 0.02) glow(ctx, CX, 280, 300, strainMax > 0.6 ? '255, 80, 60' : '255, 180, 60', 0.08 + 0.22 * strainMax);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(CX, 522, 90, 10, 0, 0, TAU); ctx.fill();

    // ---------- the body
    var shake = c.shiver && !reduceMotion ? Math.sin(this.time * 55) * 0.9 : 0;
    var flush = c.vessels > 0 ? 1 : 0, pale = c.vessels < 0 ? 1 : 0;
    ctx.save();
    bodyPath(ctx, shake);
    var fill = ctx.createLinearGradient(0, 60, 0, 520);
    if (flush) { fill.addColorStop(0, 'rgba(255, 120, 120, 0.30)'); fill.addColorStop(1, 'rgba(255, 90, 90, 0.16)'); }
    else if (pale) { fill.addColorStop(0, 'rgba(200, 225, 255, 0.10)'); fill.addColorStop(1, 'rgba(170, 200, 255, 0.05)'); }
    else { fill.addColorStop(0, 'rgba(110, 210, 220, 0.16)'); fill.addColorStop(1, 'rgba(90, 170, 210, 0.08)'); }
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = flush ? 'rgba(255, 140, 130, 0.95)' : pale ? 'rgba(200, 220, 255, 0.75)' : 'rgba(130, 225, 235, 0.85)';
    ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = flush ? 16 : 9;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(shake, 0);
    // clip organs and blood to the body
    bodyPath(ctx, 0); ctx.clip();

    // skin blood vessels near the surface: thicker and brighter when widened, thin when narrowed
    ctx.strokeStyle = flush ? 'rgba(255, 90, 90, 0.55)' : pale ? 'rgba(255, 90, 90, 0.10)' : 'rgba(255, 90, 90, 0.25)';
    ctx.lineWidth = flush ? 2.4 : pale ? 0.8 : 1.4;
    VESSELS.forEach(function (path) {
      ctx.beginPath(); ctx.moveTo(path[0][0], path[0][1]);
      for (var i = 1; i < path.length; i++) ctx.lineTo(path[i][0], path[i][1]);
      ctx.stroke();
    });

    // nerves: spinal cord and branches
    ctx.strokeStyle = 'rgba(255, 230, 140, 0.28)'; ctx.lineWidth = 1.6;
    Object.keys(NERVES).forEach(function (k) {
      var p = NERVES[k];
      ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
      for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
      ctx.stroke();
    });

    // lungs
    var br = 1 + 0.07 * Math.sin(this.breathPhase * TAU) * (reduceMotion ? 0 : 1);
    var co2High = active('co2') ? clamp((s.co2 - 42) / 12, 0, 1) : 0;
    ctx.fillStyle = 'rgba(' + Math.round(lerp(120, 170, co2High)) + ',' + Math.round(lerp(180, 150, co2High)) + ', 255, 0.30)';
    ctx.strokeStyle = 'rgba(140, 200, 255, 0.6)'; ctx.lineWidth = 1.2;
    [-1, 1].forEach(function (side) {
      ctx.beginPath(); ctx.ellipse(CX + side * 26, 198, 20 * br, 34 * br, side * 0.12, 0, TAU); ctx.fill(); ctx.stroke();
    });
    if (breathLevel > 0) glow(ctx, CX, 198, 70, '140, 200, 255', 0.10 * breathLevel);

    // liver, stomach, pancreas, kidneys
    ctx.fillStyle = 'rgba(190, 100, 70, 0.55)';
    ctx.beginPath(); ctx.ellipse(CX - 26, 258, 30, 15, -0.15, 0, TAU); ctx.fill();
    var digesting = clamp(view.env.meal * 3, 0, 1);
    glow(ctx, CX + 26, 262, 46, '255, 190, 90', 0.35 * digesting);
    ctx.fillStyle = 'rgba(230, 170, 110, 0.55)';
    ctx.beginPath(); ctx.ellipse(CX + 26, 262, 17, 13, 0.3, 0, TAU); ctx.fill();
    var ins = s.insulin || 0, gcg = s.glucagon || 0;
    glow(ctx, CX + 8, 284, 50, '255, 205, 80', 0.5 * ins);
    glow(ctx, CX + 8, 284, 50, '190, 130, 255', 0.5 * gcg);
    ctx.fillStyle = 'rgba(246, 200, 95, 0.75)';
    ctx.beginPath(); ctx.ellipse(CX + 8, 285, 25, 6, -0.12, 0, TAU); ctx.fill();
    var kid = c.kidneys || 0;
    if (active('water') && kid !== 0) glow(ctx, CX, 304, 60, kid < 0 ? '90, 200, 255' : '255, 230, 120', 0.3);
    ctx.fillStyle = 'rgba(200, 80, 80, 0.65)';
    [-1, 1].forEach(function (side) { ctx.beginPath(); ctx.ellipse(CX + side * 32, 304, 8, 13, side * -0.2, 0, TAU); ctx.fill(); });

    // heart
    var beat = reduceMotion ? 0 : Math.max(0, Math.sin(this.heartPhase * TAU)) ** 6;
    var hs = 11 * (1 + 0.12 * beat);
    glow(ctx, HEART[0], HEART[1], 34, '255, 80, 100', 0.25 + 0.3 * beat);
    ctx.fillStyle = '#ff5a6e';
    ctx.beginPath();
    ctx.moveTo(HEART[0], HEART[1] + hs);
    ctx.bezierCurveTo(HEART[0] - hs * 1.4, HEART[1], HEART[0] - hs * 0.8, HEART[1] - hs, HEART[0], HEART[1] - hs * 0.35);
    ctx.bezierCurveTo(HEART[0] + hs * 0.8, HEART[1] - hs, HEART[0] + hs * 1.4, HEART[1], HEART[0], HEART[1] + hs);
    ctx.fill();

    // thigh and arm muscles (shivering)
    if (c.shiver) {
      ctx.strokeStyle = 'rgba(255, 170, 120, 0.8)'; ctx.lineWidth = 1.5;
      [[CX + 36, 400], [CX - 36, 400], [CX + 88, 230], [CX - 88, 230]].forEach(function (m, i) {
        glow(ctx, m[0], m[1], 30, '255, 150, 90', 0.35);
        ctx.beginPath();
        for (var k = 0; k < 6; k++) {
          var yy = m[1] - 14 + k * 5.5, off = (k % 2 ? 4 : -4) * (reduceMotion ? 1 : Math.sin(this.time * 30 + i));
          if (k === 0) ctx.moveTo(m[0] + off, yy); else ctx.lineTo(m[0] + off, yy);
        }
        ctx.stroke();
      }, this);
    }

    // blood: glucose (white), insulin (gold), glucagon (violet), ADH (teal)
    var flow = (0.06 + bpm / 1400) * dt * speed;
    var nGlucose = active('glucose') ? Math.round(clamp(s.glucose, 0, 14) * 6) : 26;
    var nIns = Math.round(ins * 30), nGcg = Math.round(gcg * 30), nAdh = active('water') && kid < 0 ? 16 : 0;
    var need = nGlucose + nIns + nGcg + nAdh;
    for (var i = 0; i < Math.min(need, this.flowSeed.length); i++) {
      var p = this.flowSeed[i];
      p.f += flow * p.s;
      var pos = along(VESSELS[p.v], VLEN[p.v], p.f);
      var col = i < nGlucose ? '255, 255, 255' : i < nGlucose + nIns ? '255, 205, 80' : i < nGlucose + nIns + nGcg ? '200, 140, 255' : '90, 220, 230';
      var big = i >= nGlucose;
      ctx.fillStyle = 'rgba(' + col + ',' + (big ? 0.95 : 0.7) + ')';
      ctx.beginPath(); ctx.arc(pos[0], pos[1], big ? 2.4 : 1.6, 0, TAU); ctx.fill();
      if (big) glow(ctx, pos[0], pos[1], 7, col, 0.5);
    }

    // brain (control centre): glows while you're making decisions
    var think = clamp(this.signals.length * 0.5, 0, 1);
    glow(ctx, CX, 80, 44, '255, 150, 200', 0.2 + 0.35 * think);
    ctx.fillStyle = 'rgba(255, 160, 200, 0.7)';
    ctx.beginPath(); ctx.ellipse(CX, 78, 21, 15, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 210, 230, 0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(CX, 64); ctx.lineTo(CX, 92); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 240, 160, 0.9)';
    ctx.beginPath(); ctx.arc(CX, 93, 2.6, 0, TAU); ctx.fill(); // hypothalamus
    ctx.restore();

    // nerve signals (fast)
    for (var j = this.signals.length - 1; j >= 0; j--) {
      var sg = this.signals[j];
      sg.f += (reduceMotion ? 1 : realDt * 1.8);
      if (sg.f >= 1) { this.signals.splice(j, 1); continue; }
      var sp = along(NERVES[sg.to], NLEN[sg.to], Math.min(0.999, sg.f));
      glow(ctx, sp[0] + shake, sp[1], 16, '255, 240, 150', 0.9);
      ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(sp[0] + shake, sp[1], 3, 0, TAU); ctx.fill();
    }

    // sweat drops
    if (c.sweat && !reduceMotion) {
      if (Math.random() < dt * speed * 18) {
        var spot = SWEAT_SPOTS[Math.floor(Math.random() * SWEAT_SPOTS.length)];
        this.sweatDrops.push({ x: spot[0] + (Math.random() - 0.5) * 6, y: spot[1], vy: 6, life: 0, max: 1.6 + Math.random() });
      }
    }
    for (var d = this.sweatDrops.length - 1; d >= 0; d--) {
      var dr = this.sweatDrops[d];
      dr.life += dt; dr.vy += 14 * dt; dr.y += dr.vy * dt;
      if (dr.life > dr.max) { this.sweatDrops.splice(d, 1); continue; }
      var a = 1 - dr.life / dr.max;
      ctx.fillStyle = 'rgba(170, 225, 255,' + (0.85 * a) + ')';
      ctx.beginPath(); ctx.moveTo(dr.x + shake, dr.y - 4); ctx.quadraticCurveTo(dr.x + 3 + shake, dr.y + 1, dr.x + shake, dr.y + 2.5);
      ctx.quadraticCurveTo(dr.x - 3 + shake, dr.y + 1, dr.x + shake, dr.y - 4); ctx.fill();
    }
    if (c.sweat && reduceMotion) {
      ctx.fillStyle = 'rgba(170, 225, 255, 0.85)';
      SWEAT_SPOTS.forEach(function (sp2) { ctx.beginPath(); ctx.arc(sp2[0], sp2[1] + 4, 2.2, 0, TAU); ctx.fill(); });
    }

    // breathing out (carbon dioxide)
    if (!reduceMotion && Math.random() < dt * speed * (1.5 + breathLevel * 2.5)) {
      this.puffs.push({ x: CX + 4, y: 114, vx: 18 + Math.random() * 14, vy: -4 + Math.random() * 6, life: 0, max: 1.8 });
    }
    for (var q = this.puffs.length - 1; q >= 0; q--) {
      var pf = this.puffs[q];
      pf.life += dt; pf.x += pf.vx * dt; pf.y += pf.vy * dt;
      if (pf.life > pf.max) { this.puffs.splice(q, 1); continue; }
      ctx.fillStyle = 'rgba(200, 210, 225,' + 0.35 * (1 - pf.life / pf.max) + ')';
      ctx.beginPath(); ctx.arc(pf.x, pf.y, 2 + pf.life * 3, 0, TAU); ctx.fill();
    }

    // food and water going in
    for (var r = this.intake.length - 1; r >= 0; r--) {
      var it = this.intake[r];
      it.f += (reduceMotion ? 1 : realDt * 0.9);
      if (it.f >= 1) { this.intake.splice(r, 1); continue; }
      if (it.f < 0) continue;
      var from = [CX + 120, 70], mouth = [CX + 2, 112], belly = [CX + 26, 262];
      var pos2 = it.f < 0.5 ? [lerp(from[0], mouth[0], it.f * 2), lerp(from[1], mouth[1], it.f * 2)] : [lerp(mouth[0], belly[0], (it.f - 0.5) * 2), lerp(mouth[1], belly[1], (it.f - 0.5) * 2)];
      var colr = it.kind === 'water' ? '110, 200, 255' : it.kind === 'salt' ? '240, 240, 240' : '255, 200, 110';
      glow(ctx, pos2[0], pos2[1], 9, colr, 0.6);
      ctx.fillStyle = 'rgb(' + colr + ')'; ctx.beginPath(); ctx.arc(pos2[0], pos2[1], 2.6, 0, TAU); ctx.fill();
    }

    this.drawCell(view);
    if (view.labels) this.drawLabels(view, shake);
  };

  // ------------------------------------------------------------------ surroundings
  Body.prototype.drawSurroundings = function (view, dt) {
    var ctx = this.ctx, stage = view.stage, t = view.s.t;
    var w = { hot: 0, cold: 0, wind: 0, swim: 0, exercise: 0, race: 0 };
    stage.events.forEach(function (ev) {
      var k = ev.kind;
      if (w[k] === undefined) return;
      w[k] = Math.max(w[k], M.weight(ev, t));
    });
    if (view.tutorialEnv) { w.hot = Math.min(1, Math.max(0, view.tutorialEnv.heat) / 0.055); w.wind = Math.min(1, Math.max(0, -view.tutorialEnv.heat) / 0.055); }
    var move = Math.max(w.exercise, w.race);

    // sun
    if (w.hot > 0.01) {
      glow(this.ctx, 660, 70, 210, '255, 170, 60', 0.35 * w.hot);
      glow(this.ctx, 660, 70, 60, '255, 230, 140', 0.9 * w.hot);
      ctx.fillStyle = 'rgba(255, 220, 120,' + w.hot + ')';
      ctx.beginPath(); ctx.arc(660, 70, 26, 0, TAU); ctx.fill();
      // heat shimmer
      ctx.strokeStyle = 'rgba(255, 190, 120,' + 0.25 * w.hot + ')'; ctx.lineWidth = 1.5;
      for (var i = 0; i < 4; i++) {
        var x0 = 430 + i * 60;
        ctx.beginPath();
        for (var y = 500; y > 380; y -= 6) ctx.lineTo(x0 + Math.sin(y / 14 + this.time * 2 + i) * 5, y);
        ctx.stroke();
      }
    }
    // cold air / wind streaks
    var windy = Math.max(w.wind, w.cold);
    if (windy > 0.01) {
      glow(ctx, 120, 200, 260, '90, 150, 255', 0.18 * windy);
      if (!reduceMotion && Math.random() < dt * 14 * windy) this.wind.push({ x: -40, y: 60 + Math.random() * 420, v: 120 + Math.random() * 80, len: 30 + Math.random() * 50 });
    }
    ctx.lineWidth = 1.4;
    for (var j = this.wind.length - 1; j >= 0; j--) {
      var s = this.wind[j];
      s.x += s.v * dt;
      if (s.x > W + 60) { this.wind.splice(j, 1); continue; }
      ctx.strokeStyle = 'rgba(180, 215, 255,' + 0.35 * Math.max(windy, 0.3) + ')';
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.quadraticCurveTo(s.x + s.len / 2, s.y - 4, s.x + s.len, s.y); ctx.stroke();
    }
    if (w.cold > 0.01) {
      // air-conditioner vent
      ctx.fillStyle = 'rgba(200, 220, 255,' + 0.5 * w.cold + ')';
      roundRect(ctx, 560, 30, 150, 26, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(60, 90, 140,' + 0.8 * w.cold + ')';
      for (var v = 0; v < 6; v++) { ctx.beginPath(); ctx.moveTo(572 + v * 22, 46); ctx.lineTo(586 + v * 22, 46); ctx.stroke(); }
    }
    // water for the swim
    if (w.swim > 0.01) {
      var top = lerp(540, 360, w.swim);
      var grad = ctx.createLinearGradient(0, top, 0, H);
      grad.addColorStop(0, 'rgba(40, 140, 220, 0.55)'); grad.addColorStop(1, 'rgba(10, 50, 120, 0.75)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 12) ctx.lineTo(x, top + Math.sin(x / 40 + this.time * 1.4) * 4);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      this.waterTop = top;
    } else this.waterTop = null;
    // running: speed lines and a moving track
    if (move > 0.01) {
      ctx.strokeStyle = 'rgba(160, 220, 255,' + 0.35 * move + ')'; ctx.lineWidth = 2;
      for (var k = 0; k < 7; k++) {
        var yy = 150 + k * 50, xx = ((k * 97 - this.time * 260 * move) % 300 + 300) % 300;
        ctx.beginPath(); ctx.moveTo(CX + 130 + xx * 0.5, yy); ctx.lineTo(CX + 170 + xx * 0.5, yy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(CX - 130 - xx * 0.5, yy); ctx.lineTo(CX - 170 - xx * 0.5, yy); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(160, 220, 255,' + 0.3 * move + ')';
      for (var m = 0; m < 12; m++) { var tx = ((m * 70 - this.time * 300 * move) % W + W) % W; ctx.fillRect(tx, 528, 30, 3); }
    }
  };

  // ------------------------------------------------------------------ one body cell, close up
  Body.prototype.drawCell = function (view) {
    var ctx = this.ctx, s = view.s, stage = view.stage;
    var active = function (k) { return stage.conditions.indexOf(k) >= 0; };
    var x = 640, y = 400, R = 74;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 14, 26, 0.85)'; ctx.strokeStyle = 'rgba(120, 180, 240, 0.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip();

    var water = active('water') ? s.water : 100;
    var scale = 1 + (water - 100) * 0.03;
    var enzyme = M.enzymeActivity(s.temp);
    var energy = active('glucose') ? clamp((s.glucose - 2) / 3, 0.1, 1) : 1;
    var co2 = active('co2') ? clamp((s.co2 - 42) / 14, 0, 1) : 0;
    var cr = 46 * scale;
    // membrane wobbles when too hot (proteins losing shape)
    var hotWobble = clamp((s.temp - 37.4) / 1.5, 0, 1);
    var g = ctx.createRadialGradient(x - 10, y - 10, 5, x, y, cr);
    g.addColorStop(0, 'rgba(120, 230, 190,' + (0.15 + 0.3 * energy) + ')'); g.addColorStop(1, 'rgba(60, 160, 140, 0.25)');
    ctx.fillStyle = g; ctx.strokeStyle = 'rgba(150, 255, 210, 0.8)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (var a = 0; a <= 64; a++) {
      var th = a / 64 * TAU;
      var rr = cr + Math.sin(th * 5 + this.time * 0.8) * 1.5 + Math.sin(th * 3 - this.time) * (water < 99 ? (100 - water) * 1.2 : 0);
      ctx.lineTo(x + Math.cos(th) * rr, y + Math.sin(th) * rr);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // nucleus
    ctx.fillStyle = 'rgba(150, 120, 255, 0.45)';
    ctx.beginPath(); ctx.arc(x + 8 * scale, y - 6 * scale, 13 * scale, 0, TAU); ctx.fill();
    // enzymes: little shapes that bite and release while working well
    var spin = this.time * (0.3 + 0.9 * clamp((s.temp - 34.5) / 2.5, 0, 1));
    for (var i = 0; i < 6; i++) {
      var ang = i / 6 * TAU + spin * 0.4;
      var ex = x + Math.cos(ang) * 28 * scale, ey = y + Math.sin(ang) * 28 * scale;
      var mouth = (0.15 + 0.35 * Math.abs(Math.sin(this.time * 4 * enzyme + i))) * enzyme;
      var wob = hotWobble * 3;
      ctx.fillStyle = 'rgba(255, 210, 90,' + (0.4 + 0.6 * enzyme) + ')';
      ctx.beginPath(); ctx.moveTo(ex, ey);
      for (var b = 0; b <= 12; b++) {
        var tb = ang + mouth + b / 12 * (TAU - 2 * mouth);
        var rb = 6 + Math.sin(b * 2.3 + this.time * 3) * wob;
        ctx.lineTo(ex + Math.cos(tb) * rb, ey + Math.sin(tb) * rb);
      }
      ctx.closePath(); ctx.fill();
      if (enzyme > 0.6 && Math.sin(this.time * 4 + i) > 0.92) glow(ctx, ex, ey, 10, '255, 240, 160', 0.5 * enzyme);
    }
    // carbon dioxide building up inside
    if (co2 > 0) {
      ctx.fillStyle = 'rgba(200, 200, 210, 0.6)';
      for (var k = 0; k < Math.round(co2 * 14); k++) {
        var ca = k * 2.39996, cd = 10 + (k * 7) % 30;
        ctx.beginPath(); ctx.arc(x + Math.cos(ca) * cd * scale, y + Math.sin(ca) * cd * scale, 2.5, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();

    // caption
    var note = 'Working well';
    if (s.temp > 37.6) note = 'Too hot: enzymes losing shape';
    else if (s.temp < 36.3) note = 'Too cold: enzymes slowing';
    if (active('glucose') && s.glucose < 3.8) note = 'Short of glucose for energy';
    if (active('water') && s.water < 98) note = 'Losing water: shrinking';
    if (active('water') && s.water > 102) note = 'Too much water: swelling';
    if (active('co2') && s.co2 > 46) note = 'Carbon dioxide building up';
    ctx.font = '600 12px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.fillStyle = '#cfe3ff';
    ctx.fillText('Inside one of your cells', x, y - R - 10);
    ctx.fillStyle = note === 'Working well' ? '#8ff0c0' : '#ffc27a';
    ctx.fillText(note, x, y + R + 18);
    if (view.numbers) {
      ctx.fillStyle = '#9fb4cc'; ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText('Enzymes working: ' + Math.round(enzyme * 100) + '%', x, y + R + 34);
    }
    ctx.textAlign = 'left';
  };

  // ------------------------------------------------------------------ labels
  Body.prototype.drawLabels = function (view, dx) {
    var ctx = this.ctx, stage = view.stage;
    var has = function (k) { return stage.conditions.indexOf(k) >= 0; };
    callout(ctx, CX + 2 + dx, 80, CX - 150, 40, 'Brain: control centre');
    callout(ctx, CX - 104 + dx, 300, CX - 190, 330, 'Skin: receptors, sweat glands');
    callout(ctx, HEART[0] + dx, HEART[1], CX + 175, 170, 'Heart');
    callout(ctx, CX - 34 + dx, 196, CX - 185, 200, 'Lungs');
    if (has('glucose')) {
      callout(ctx, CX + 20 + dx, 286, CX + 175, 290, 'Pancreas (insulin, glucagon)');
      callout(ctx, CX - 40 + dx, 258, CX - 190, 262, 'Liver (stores glucose)');
    } else callout(ctx, CX - 40 + dx, 258, CX - 190, 262, 'Liver');
    if (has('water')) callout(ctx, CX + 38 + dx, 306, CX + 150, 330, 'Kidneys (water)');
    callout(ctx, CX + 36 + dx, 410, CX + 140, 450, 'Muscles (shivering)');
    callout(ctx, CX + 4 + dx, 160, CX + 170, 110, 'Nerves (fast signals)');
  };

  window.HomeostasisBody = { Body: Body, W: W, H: H };
})();
