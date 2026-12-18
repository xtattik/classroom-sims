// LabFX: the shared "lab stage" for labs where something visibly happens (flames, sparks, liquids, colour changes).
// A stage is a fixed SVG scene (the apparatus, drawn once) with a transparent <canvas> on top for anything that
// moves or glows. It is dark by default so glows and colours read clearly, with a light "room light" version that
// is also used when the page is printed. Reduced motion gets one still frame showing the end state.
// The build adds this file to a lab only when the lab's own code mentions LabFX.
(function () {
  const { el } = LabKit;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function roundRect(ctx, x, y, w, h, r) {
    const [tl, tr, br, bl] = (Array.isArray(r) ? r : [r, r, r, r]).map(v => Math.min(v, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br); ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl); ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  // A soft round glow, e.g. light from a flame or a hot sample. rgb is 'r, g, b'.
  function glow(ctx, x, y, r, rgb, alpha, additive) {
    if (alpha <= 0 || r <= 0) return;
    ctx.save();
    if (additive) ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
    g.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.35})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // A label with a pointer line, drawn on the canvas. Always optional: the same facts are in the page's text.
  function callout(ctx, stage, x, y, tx, ty, text, light) {
    ctx.save();
    ctx.font = '600 10.5px system-ui, -apple-system, "Segoe UI", sans-serif';
    const padX = 6, boxH = 18, boxW = ctx.measureText(text).width + padX * 2;
    const bx = clamp(tx - boxW / 2, 6, stage.w - 6 - boxW), by = clamp(ty - boxH / 2, 6, stage.h - 6 - boxH);
    const line = light ? '#1e3554' : '#8fd3ff';
    ctx.strokeStyle = line; ctx.fillStyle = line; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx + boxW / 2, by + boxH / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = light ? 'rgba(255, 255, 255, 0.94)' : 'rgba(13, 19, 31, 0.9)';
    ctx.strokeStyle = light ? '#4f6d92' : '#4a85b5'; ctx.lineWidth = 1;
    roundRect(ctx, bx, by, boxW, boxH, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = light ? '#142030' : '#eaf4ff'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + padX, by + boxH / 2 + 0.5);
    ctx.restore();
  }

  // A pool of short-lived particles (smoke, sparks, bubbles, drops). Each has x, y, vx, vy, life, maxLife and
  // whatever else the lab adds. g pulls it down (sparks, drops); grow makes it swell (smoke).
  function particles(max) {
    const list = [];
    return {
      list,
      add(p) { if (list.length < max) list.push({ life: 0, vx: 0, vy: 0, g: 0, grow: 0, ...p }); },
      clear() { list.length = 0; },
      step(dt, drift) {
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.life += dt;
          if (p.life >= p.maxLife) { list.splice(i, 1); continue; }
          p.vy += p.g * dt;
          p.x += p.vx * dt + (drift ? drift(p) * dt : 0);
          p.y += p.vy * dt;
          p.r += p.grow * dt;
        }
      },
    };
  }

  // Random-count helper: on average `rate` per second, as a whole number for this frame.
  const spawnCount = (rate, dt) => { const n = rate * dt; return Math.floor(n) + (Math.random() < n % 1 ? 1 : 0); };

  const live = new Set();
  let printing = false;
  if (typeof addEventListener === 'function') {
    addEventListener('beforeprint', () => { printing = true; live.forEach(s => s.isConnected ? s.refresh() : live.delete(s)); });
    addEventListener('afterprint', () => { printing = false; live.forEach(s => s.isConnected ? s.refresh() : live.delete(s)); });
  }

  // stage({ w, h, label, light, className, scene(light) -> <svg>, paint(ctx, frame), moving() -> bool })
  // frame = { t, dt, still, light, stage }: still is true for a reduced-motion, paused or printed frame.
  // paint may return false to say nothing is moving any more: the animation then stops until .refresh().
  // With label: null the stage adds no role or label of its own, and the scene keeps its own (an existing
  // apparatus drawing with its own aria-label, given a canvas on top).
  // Returns the stage element, with:
  //   .set(patch)   change options (light, label, moving...) and redraw as needed
  //   .rescene()    rebuild the SVG scene (when the apparatus changes)
  //   .refresh()    redraw now, restarting or stopping the animation to match moving()
  function stage(options) {
    const opts = { w: 320, h: 360, label: '', light: false, className: '', moving: () => true, ...options };
    const canvas = el('canvas', { class: 'fx-canvas', 'aria-hidden': 'true' });
    const root = opts.label === null ? el('div', {}, canvas) : el('div', { role: 'img', 'aria-label': opts.label }, canvas);
    let scene = null, sceneLight = null, frame = null, last = 0, elapsed = 0, visible = true;
    root.w = opts.w; root.h = opts.h;

    const isLight = () => Boolean(opts.light || printing);
    function ctx2d() {
      const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(opts.w * dpr)) { canvas.width = Math.round(opts.w * dpr); canvas.height = Math.round(opts.h * dpr); }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, opts.w, opts.h);
      return ctx;
    }
    function paint(dt, still) {
      return opts.paint(ctx2d(), { t: elapsed, dt, still, light: isLight(), stage: root });
    }
    function rescene() {
      const next = opts.scene(isLight());
      next.classList.add('fx-scene');
      if (opts.label !== null) next.setAttribute('aria-hidden', 'true');
      if (scene) scene.replaceWith(next); else root.insertBefore(next, canvas);
      scene = next; sceneLight = isLight();
      root.scene = scene;
    }
    function stop() { if (frame) cancelAnimationFrame(frame); frame = null; }
    function refresh() {
      root.className = ['fx-stage', opts.className, isLight() ? 'light' : ''].filter(Boolean).join(' ');
      if (sceneLight !== isLight()) rescene();
      stop();
      if (printing || reduceMotion() || !opts.moving()) { paint(0, true); return; }
      last = performance.now();
      const tick = now => {
        frame = null;
        if (!root.isConnected) { live.delete(root); return; }
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now; elapsed += dt;
        if (paint(dt, false) !== false && visible) frame = requestAnimationFrame(tick);
      };
      if (paint(0, false) !== false && visible) frame = requestAnimationFrame(tick);
    }

    root.set = patch => {
      const sceneChanged = 'light' in patch && Boolean(patch.light) !== Boolean(opts.light);
      Object.assign(opts, patch);
      if ('label' in patch && opts.label !== null) root.setAttribute('aria-label', opts.label);
      if (sceneChanged) rescene();
      refresh();
    };
    root.rescene = rescene;
    root.refresh = refresh;

    // Stop drawing while the stage is scrolled out of sight (saves battery on Chromebooks and phones).
    if (typeof IntersectionObserver === 'function') {
      new IntersectionObserver(entries => {
        const now = entries[entries.length - 1].isIntersecting;
        if (now === visible) return;
        visible = now;
        if (visible && root.isConnected) refresh(); else stop();
      }).observe(root);
    }
    live.add(root);
    rescene();
    refresh();
    return root;
  }

  globalThis.LabFX = { stage, particles, spawnCount, glow, callout, roundRect, reduceMotion, clamp, lerp, ease };
})();
