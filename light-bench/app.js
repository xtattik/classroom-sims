// Light Bench: the page. Walkthrough, bench, focus, images, predict and test, telescope.
(function () {
  'use strict';
  const M = window.BenchModel, O = window.Optics, S = window.Stage, D = window.BenchDraw, { chips, fb, btn, row } = window.Poe, { text, line, box, dot } = S, { PALE, GOLD, RAY, GHOST, title, on } = D;
  const Q = new URLSearchParams(location.search), CM = M.CM, EYE = '../eye-lab/';
  const slide = (id, label, v, min, max, step, show) => `<label class="slide"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"><output>${show === undefined ? v : show}</output></label>`;
  const setOut = (el, t) => { const o = el.parentNode.querySelector('output'); if (o) o.textContent = t; };
  const ray = (x, y, a) => ({ x, y, a });
  const par = (x, y, n, gap) => O.fan({ x, y, a: 0, rays: n, gap });
  const shoot = (rs, ps, o) => rs.map(r => O.trace(r, ps, o));

  // ---- Start here ----------------------------------------------------------------------------------
  const still = (ps, rs, extra, o) => () => { D.grid(); const t = shoot(rs, ps, o); D.rays(t); ps.forEach(p => D.piece(p)); if (extra) extra(t); };
  const mirror45 = [M.make('flat', 560, 330, 35)], glass = [Object.assign(M.make('block', 540, 320, 25))], cx = [M.make('convex2', 420, 320, 0, 8)], cv = [M.make('concave2', 460, 320, 0, 8)];
  const srcBox = (x, y) => D.rayBox({ x, y, a: 0 });
  const intro = [
    { t: 'Light travels in straight lines', p: '<p>A <b>ray box</b> is a lamp in a box with a thin slot at the front. The slot lets out a thin line of light, called a <b>ray</b>.</p><p>A ray keeps going straight until it hits something.</p>', fig() { still([], [ray(200, 320, 0)])(); srcBox(200, 320); text('ray box', 158, 400, 20, PALE); text('ray', 620, 290, 22, RAY); },
      ask: ['Nothing is in the way. Where does the ray go?', ['It slows down and stops', 'Straight on', 'It slowly curves down'], 1, 'In your classroom it would keep going until it hit the wall.'] },
    { t: 'Mirrors bounce light', p: '<p>Light bounces off a mirror like a ball bounces off a wall. This is <b>reflection</b>.</p><p>The pink dashed line is the <b>normal</b>. It stands at 90° to the mirror. We measure both angles from it.</p>', fig() { still(mirror45, [ray(200, 330, 0)], t => D.angles(t[0]))(); srcBox(200, 330); text('normal', 455, 268, 18, '#ff9ecb'); },
      ask: ['The ray comes in at 35° from the normal. At what angle does it leave?', ['35°', '55°', '90°'], 0, 'The angle in always equals the angle out. This is the law of reflection.'] },
    { t: 'Glass bends light', p: '<p>Light slows down when it goes into glass. If it goes in at an angle, it also changes direction. This is <b>refraction</b>.</p><p>Think of a shopping trolley rolling from a path onto grass at an angle. The wheel that hits the grass first slows first, so the trolley swings around.</p>', fig() { still(glass, [ray(200, 320, 0)], t => D.angles(t[0]))(); srcBox(200, 320); text('glass block', 540, 420, 20, PALE); },
      ask: ['Which way does light bend as it goes into the glass?', ['Towards the normal', 'Away from the normal'], 0, 'It slows down, so it bends towards the normal. It bends away again as it speeds up on the way out.'] },
    { t: 'A convex lens brings light together', p: '<p>A lens is a piece of glass with curved sides. Each ray hits the curve at a different angle, so each ray bends by a different amount.</p><p>A <b>convex</b> lens is thicker in the middle. It brings parallel rays to one point, called the <b>focus</b>.</p>', fig() { still(cx, par(200, 320, 5, 20), t => { const f = O.focus(t); dot(f.x, f.y, 7, '#7ef0a0'); text('focus', f.x, f.y - 56, 20, '#7ef0a0'); line([[420, 470], [f.x, 470]], PALE, 2); line([[420, 460], [420, 480]], PALE, 2); line([[f.x, 460], [f.x, 480]], PALE, 2); text('focal length', (420 + f.x) / 2, 494, 20, PALE); })(); srcBox(200, 320); },
      ask: ['Which ray goes straight through without bending?', ['The top one', 'The middle one', 'None of them'], 1, 'The middle ray hits both faces straight on, so it doesn’t bend.'] },
    { t: 'A concave lens spreads light', p: '<p>A <b>concave</b> lens is thinner in the middle. It caves in, like a <b>cave</b>. It spreads rays apart.</p><p>Follow the dashed lines back. The light seems to come from a point behind the lens.</p>', fig() { still(cv, par(200, 320, 5, 20), t => D.back(t, O.focus(t)))(); srcBox(200, 320); },
      ask: ['A lens is thick at the edges and thin in the middle. What does it do?', ['Brings light together', 'Spreads light apart'], 1, 'Thin in the middle means concave, and concave lenses spread light.'] },
    { t: 'You are ready', p: '<p>On the bench, you can:</p><ul><li><b>Drag</b> a piece to move it</li><li>Drag the yellow <b>↻</b> dot to turn it</li><li>Use the <b>sliders</b> in the panel to make small changes, or to do all of it without a mouse</li></ul><p>The curved pieces have a slider that changes how curved they are. You can’t do that with real glass!</p>', fig(g, t) { const p = [M.make('convex2', 400, 320, 0, 8.5 + 4 * Math.sin(t * 0.8))], r = shoot(par(200, 320, 5, 20), p); D.grid(); D.rays(r); D.piece(p[0], true); srcBox(200, 320); text('thin lens, thick lens', 400, 450, 20, PALE); } },
  ];

  // ---- 1. Bench ---------------------------------------------------------------------------------------
  const b = {};
  const FREE = Q.get('free') === '1';
  function benchLoad(i) { const g = i < M.GOALS.length ? M.GOALS[i] : null; Object.assign(b, { i, g, box: Object.assign({}, M.BOX, g ? g.box : { rays: 3 }), ps: [], sel: null, msg: '', ok: false, drag: null }); }
  benchLoad(FREE ? M.GOALS.length : Math.max(0, Math.min(M.GOALS.length, (+Q.get('goal') || 1) - 1)));
  const walls = () => (b.g && b.g.walls) || [];
  const shot = () => M.run(b.box, [...b.ps, ...walls()]);
  const cur = () => (b.sel === 'box' ? b.box : b.ps[b.sel]);
  const touched = () => { if (!b.ok) b.msg = ''; };
  const norm = a => Math.round(((a + 180) % 360 + 360) % 360 - 180);
  const clampX = v => Math.max(20, Math.min(980, v)), clampY = v => Math.max(50, Math.min(620, v));
  const inside = (p, x, y) => { const [lx, ly] = O.toLocal(p, x, y); const w = p.kind === 'block' || p.kind === 'prism' ? 70 : p.kind === 'right' ? 55 : 34; return Math.abs(lx) < w && Math.abs(ly) < 90; };
  const bench = {
    draw() {
      D.grid(S.on('numbers')); title(b.g ? b.g.title : 'Free play');
      const ts = shot(), star = b.g && b.g.star; walls().forEach(w => D.piece(w));
      D.rays(ts); b.ps.forEach((p, i) => D.piece(p, i === b.sel)); D.rayBox(b.box, b.sel === 'box');
      if (star) D.star(...star, b.ok);
      if (S.on('angles') && ts.length) { const t = ts[b.box.white ? 3 : 0]; D.angles(t); }
      if (S.on('labels')) b.ps.forEach(p => { const k = M.KIT[p.id], y = Math.min(604, p.y + 104); text(k.name, p.x, y, 16, PALE, 'center', 700); if (S.on('numbers') && p.f) text(`f = ${(Math.abs(p.f) / CM).toFixed(1)} cm`, p.x, y + 20, 16, '#ffc4e0', 'center', 700); });
      const s = b.sel !== null && cur(); if (s && b.sel !== 'box') D.handle(s); if (b.sel === 'box') { const [x, y] = D.boxHandle(b.box); dot(x, y, 11, GOLD); text('↻', x, y + 1, 18, '#1b2a36', 'center', 800); }
      if (!b.ps.length) text('Add a piece from the kit in the panel', 560, 590, 20, PALE, 'center', 600);
    },
    side() {
      const kit = b.g ? b.g.kit : M.ALL, s = b.sel !== null ? cur() : null, isBox = b.sel === 'box';
      let h = b.g ? `<p class="small muted">Challenge ${b.i + 1} of ${M.GOALS.length}</p><div class="goal"><h3>${b.g.title}</h3><p>${b.g.ask}</p></div>` : '<h2>Free play</h2><p>Every piece is unlocked. Try this: can you send one ray in a complete loop, or make three rays cross at two places?</p>';
      if (b.msg) h += fb(b.ok ? 'good' : 'bad', b.msg);
      if (b.g) h += row(b.ok ? btn('data-nextgoal="1"', b.i < M.GOALS.length - 1 ? 'Next challenge' : 'Finish') : btn('data-check="1"', 'Check'));
      else h += (b.won ? S.finished('the whole kit is yours', 'You have used reflection and refraction to put light where you want it.') : row(btn('data-again="1"', 'Do the challenges', true))) + row(btn('data-mode="focus"', 'Next: find the focus'));
      h += `<h3>Add a piece</h3><div class="chips">${kit.map(id => `<button type="button" class="chip" data-add="${id}" ${b.ps.length >= 6 ? 'disabled' : ''}>+ ${M.KIT[id].name}</button>`).join('')}</div>`;
      h += `<h3>Change</h3><div class="chips"><button type="button" class="chip" data-sel="box" aria-pressed="${isBox}">Ray box</button>${b.ps.map((p, i) => `<button type="button" class="chip" data-sel="${i}" aria-pressed="${b.sel === i}">${i + 1}. ${M.KIT[p.id].name}</button>`).join('')}</div>`;
      if (s) {
        if (isBox && !b.g) h += `<h3>Rays</h3>${chips('rays', b.box.rays, [[1, '1'], [3, '3'], [5, '5']])}${chips('spread', b.box.spread ? 1 : 0, [[0, 'Side by side'], [1, 'Spreading out']])}${chips('white', b.box.white ? 1 : 0, [[0, 'Yellow light'], [1, 'White light']])}`;
        h += slide('px', 'Left or right', Math.round(s.x), 20, 980, 1, ((s.x) / CM).toFixed(1)) + slide('py', 'Up or down', Math.round(s.y), 50, 620, 1, ((640 - s.y) / CM).toFixed(1)) + slide('pa', 'Turn', norm(s.a), -180, 180, 1, norm(s.a) + '°');
        if (!isBox && s.f) { const k = M.KIT[s.id]; h += slide('pf', s.kind === 'lens' ? (k.sign > 0 ? 'Thin to thick' : 'Slightly to very curved') : 'Gentle to strong curve', (100 * (k.hi - Math.abs(s.f) / CM) / (k.hi - k.lo)).toFixed(0), 0, 100, 1, 'f ' + (Math.abs(s.f) / CM).toFixed(1)) + '<p class="small muted">f is the focal length in cm. A thicker or more curved piece has a shorter one.</p>'; }
        if (!isBox) h += row(btn('data-del="1"', 'Remove this piece', true));
      } else h += '<p class="small muted">Choose a piece here or click it in the picture.</p>';
      return h + (b.ps.length ? row(btn('data-clear="1"', 'Clear the bench', true)) : '');
    },
    click(d) {
      if (d.add && b.ps.length < 6) { const n = b.ps.length; b.ps.push(M.make(d.add, 400 + (n % 3) * 190, n > 2 ? 480 : b.box.y > 420 ? b.box.y - 60 : b.box.y, 0)); b.sel = n; touched(); }
      if (d.sel !== undefined) b.sel = d.sel === 'box' ? 'box' : +d.sel;
      if (d.del) { b.ps.splice(b.sel, 1); b.sel = null; touched(); }
      if (d.clear) { b.ps = []; b.sel = null; touched(); }
      if (d.rays) b.box.rays = +d.rays; if (d.spread) { b.box.spread = d.spread === '1'; b.box.gap = b.box.spread ? 7 : 22; } if (d.white) b.box.white = d.white === '1';
      if (d.check) { const t = shot(); b.ok = b.g.ok(t, b.ps, b.g); b.msg = b.ok ? b.g.done : b.g.hint(t); }
      if (d.nextgoal) { b.won = true; benchLoad(b.i + 1); }
      if (d.again) benchLoad(0);
    },
    input(el) {
      const s = b.sel !== null && cur(), v = +el.value; if (!s) return; b.ok = false; b.msg = '';
      if (el.id === 'px') { s.x = v; setOut(el, (v / CM).toFixed(1)); } if (el.id === 'py') { s.y = v; setOut(el, ((640 - v) / CM).toFixed(1)); } if (el.id === 'pa') { s.a = v; setOut(el, v + '°'); }
      if (el.id === 'pf') { const k = M.KIT[s.id]; M.setF(s, k.hi - v / 100 * (k.hi - k.lo)); setOut(el, 'f ' + (Math.abs(s.f) / CM).toFixed(1)); }
    },
    grab(x, y) {
      const s = b.sel !== null && cur();
      if (s) { const [hx, hy] = b.sel === 'box' ? D.boxHandle(b.box) : O.toWorld(s, 0, -D.HANDLE); if (Math.hypot(hx - x, hy - y) < 24) { b.drag = { turn: true }; return true; } }
      for (let i = b.ps.length - 1; i >= 0; i--) if (inside(b.ps[i], x, y)) { b.sel = i; b.drag = { dx: b.ps[i].x - x, dy: b.ps[i].y - y }; return true; }
      const [lx, ly] = O.toLocal(b.box, x, y); if (lx > -90 && lx < 10 && Math.abs(ly) < 60) { b.sel = 'box'; b.drag = { dx: b.box.x - x, dy: b.box.y - y }; return true; }
      b.sel = null; return false;
    },
    drag(x, y) {
      const s = cur(); if (!s || !b.drag) return; b.ok = false; b.msg = '';
      if (b.drag.turn) { const cx0 = b.sel === 'box' ? s.x - 43 * Math.cos(s.a * O.RAD) : s.x, cy0 = b.sel === 'box' ? s.y - 43 * Math.sin(s.a * O.RAD) : s.y; s.a = norm(Math.atan2(y - cy0, x - cx0) / O.RAD + 90); } else { s.x = clampX(x + b.drag.dx); s.y = clampY(y + b.drag.dy); }
    },
    drop() { b.drag = null; },
  };

  // ---- 2. Find the focus ------------------------------------------------------------------------------------
  const fo = {};
  const foReset = () => Object.assign(fo, { i: 0, at: 2, ok: false, msg: '', log: [], q: null, tries: 0 }); foReset();
  const focusMode = {
    draw() {
      D.grid(true); const r = M.FOCUS[fo.i]; if (!r) { title('What you measured'); const a = M.FOCUS.slice(0, 3); a.forEach((x, k) => { const y = 150 + k * 170, p = Object.assign({}, x.piece, { x: 330, y }); D.rays(shoot(O.fan({ x: 120, y, a: 0, rays: 3, gap: 22 }), [p])); on(c => { c.fillStyle = '#0f1f30'; c.fillRect(0, y + 80, 1000, 10); }); D.piece(p); text(`${x.answer.toFixed(1)} cm`, 800, y - 52, 22, GOLD); }); return; }
      title(r.name); const t = M.run(r.box, [r.piece]); D.rays(t); D.piece(r.piece, true); D.rayBox(r.box);
      const x = r.piece.x + r.dir * fo.at * CM, y0 = r.piece.y;
      if (r.virtual) { const f = O.focus(t); D.back(t, { x: f.x, y: f.y }); }
      line([[x, y0 - 120], [x, y0 + 150]], '#7ef0a0', 2, [6, 5]); line([[x, y0 + 130], [r.piece.x, y0 + 130]], '#7ef0a0', 2); text(`${fo.at.toFixed(1)} cm`, (x + r.piece.x) / 2, y0 + 152, 22, '#7ef0a0', 'center', 800);
      if (S.on('labels')) text('marker', x, y0 - 134, 18, '#7ef0a0');
    },
    side() {
      const table = fo.log.length ? `<table class="t"><tr><th>Piece</th><th>Focal length</th></tr>${fo.log.map((v, i) => `<tr><td>${M.FOCUS[i].name}</td><td>${v.toFixed(1)} cm</td></tr>`).join('')}</table>` : '';
      const r = M.FOCUS[fo.i];
      if (!r) {
        let h = `<h2>What you measured</h2>${table}<h3>What happens to the focal length when a lens gets thicker?</h3>${chips('last', fo.q, [['short', 'It gets shorter'], ['long', 'It gets longer'], ['same', 'It stays the same']], { stack: true })}`;
        if (fo.q === 'short') h += fb('good', 'Yes. A thicker lens has steeper curves, so it bends light more. The rays meet sooner. We call it a <b>stronger</b> lens.') + S.finished('you can measure a focal length', 'With a real lens, point it at a bright window across the room and catch the sharp picture on paper. The distance from the lens to the paper is the focal length. Never look at the Sun through a lens.') + row(btn('data-mode="image"', 'Next: make an image'));
        else if (fo.q) h += fb('bad', 'Look at the first three rows of your table.');
        return h;
      }
      let h = `<p class="small muted">Piece ${fo.i + 1} of ${M.FOCUS.length}</p><h2>${r.name}</h2><p>${r.virtual ? 'These rays never meet. Follow the dashed lines back to the point that they <b>seem</b> to come from. Put the marker there.' : 'The rays from the ray box are parallel. Slide the green marker to the point where they <b>meet</b>.'}</p><p>The distance from the ${r.mirror ? 'mirror' : 'middle of the lens'} to that point is the <b>focal length</b>.</p>`;
      h += slide('mark', 'Marker distance', fo.at, 1, 15, 0.5, fo.at.toFixed(1) + ' cm') + (fo.msg ? fb(fo.ok ? 'good' : 'bad', fo.msg) : '') + row(fo.ok ? btn('data-nextf="1"', 'Next') : btn('data-check="1"', 'Check'));
      return h + table;
    },
    input(el) { if (el.id === 'mark' && !fo.ok) { fo.at = +el.value; fo.msg = ''; setOut(el, fo.at.toFixed(1) + ' cm'); } },
    click(d) {
      const r = M.FOCUS[fo.i];
      if (d.check) { const e = fo.at - r.answer; fo.ok = Math.abs(e) <= 0.5; if (fo.ok) fo.log.push(fo.at); fo.msg = fo.ok ? `Yes, about ${fo.at.toFixed(1)} cm.${Math.abs(r.f - 5) < 0.1 && !r.mirror ? ' Look closely: the outside rays cross a little early. Real round lenses do this too, which makes pictures slightly blurry.' : ''}${r.virtual ? ' This is a <b>virtual</b> focus, because no light really goes there.' : ''}` : e < 0 ? 'The marker is too close. Move it further away.' : 'The marker is too far away. Move it closer.'; }
      if (d.nextf) { fo.i++; fo.ok = false; fo.msg = ''; fo.at = 2; }
      if (d.last) fo.q = d.last; if (d.again) foReset();
    },
  };

  // ---- 3. Images ------------------------------------------------------------------------------------------------
  const im = {};
  function imLoad(i) { const g = M.IMAGE_GOALS[i]; Object.assign(im, { i, g: g || null, ok: false, msg: '' }, g ? g.start : { dev: 'convex', f: 12, d: 30, s: 20 }); } imLoad(0);
  const K = 10, AX = 250; // pixels per cm, and the height of the axis
  const screenOn = () => im.dev === 'convex' && (!im.g || im.g.screen);
  const image = {
    draw() {
      const mir = M.DEVICES[im.dev].mirror, x0 = mir ? 620 : 450, p = M.picture(im.dev, im.f, im.d), ox = x0 - im.d * K, oh = 74, dir = mir ? -1 : 1, ix = x0 + dir * p.v * K, ih = oh * p.m, near = Math.abs(ix) < 4000 && !p.none, scr = screenOn();
      title(M.DEVICES[im.dev].name); line([[20, AX], [980, AX]], 'rgba(207,227,239,.45)', 1.5, [10, 7]);
      if (im.dev !== 'flat') [-1, 1].forEach(s => { if (mir && s === (im.dev === 'concaveM' ? 1 : -1)) return; const fx = x0 + s * im.f * K; dot(fx, AX, 5, '#ff9ecb'); if (S.on('labels')) text(S.on('numbers') ? `F ${im.f} cm` : 'F', fx, AX - 18, 18, '#ff9ecb', 'center', 800); });
      // Two rays from the tip of the flame: one parallel to the axis, one through the centre.
      const ty = AX - oh, sx = x0 + im.s * K, mid = mir ? AX + (ty - AX) : 0, outs = [[ty, near ? [ix - x0, AX - ih - ty] : [dir * im.f * K, oh]], [AX, near ? [ix - x0, AX - ih - AX] : mir ? [-im.d * K, oh] : [im.d * K, oh]]];
      outs.forEach(([y, v]) => {
        line([[ox, ty], [x0, y]], RAY, 2.5); D.arrow([ox, ty], [x0, y], RAY);
        let [vx, vy] = v; if (Math.sign(vx) !== dir) { if (near) line([[x0, y], [ix, AX - ih]], GHOST, 1.6, [7, 7]); vx = -vx; vy = -vy; }
        const end = scr ? sx : mir ? 0 : 1000, k = (end - x0) / vx; line([[x0, y], [end, y + vy * k]], RAY, 2.5); D.arrow([x0, y], [end, y + vy * k], RAY);
      });
      D.standing(im.dev, x0, AX, 125, im.dev === 'flat' ? 99 : im.f); on(c => { D.candle(c, ox, AX, oh); if (near && !(scr)) D.candle(c, ix, AX, ih, true); });
      if (S.on('labels')) { text('candle', ox, AX + (im.d < 6 ? 46 : 24), 18, PALE); if (near && !scr && ix > 40 && ix < 960) text(p.real ? 'real image' : 'virtual image', ix, AX + (p.real ? -42 : 24), 18, p.real ? '#7ef0a0' : GHOST); }
      if (S.on('numbers')) { const yy = 386; line([[ox, yy], [x0, yy]], PALE, 1.5); text(`${im.d} cm`, (ox + x0) / 2, yy + 14, 17, PALE); if (scr) { line([[x0, yy], [sx, yy]], PALE, 1.5); text(`${im.s} cm`, (sx + x0) / 2, yy + 14, 17, PALE); } }
      // What the screen shows, or what you see
      const vx = 380, vy = 436, vw = 240, vh = 190; box(0, 420, 1000, 220, 0, '#101f2f');
      if (scr) { line([[sx, AX - 118], [sx, AX + 118]], '#fff', 6); if (S.on('labels')) text('screen', sx, AX + 136, 18, '#fff'); }
      const src = screenPic(p, scr), blur = scr ? Math.min(60, M.screenBlur(im.f, im.d, im.s) * 62) : 0;
      on(c => { c.beginPath(); c.roundRect(vx, vy, vw, vh, 10); c.clip(); O.blurDraw(c, src, vx, vy, vw, vh, blur < 1.2 ? 0 : blur); }); line([[vx, vy], [vx + vw, vy], [vx + vw, vy + vh], [vx, vy + vh], [vx, vy]], '#8a97a3', 3);
      text(scr ? 'On the screen' : 'The image', vx - 16, vy + 24, 20, GOLD, 'right', 800);
      if (!scr) { text(p.none ? 'no image: the rays' : p.size === 'the same size' ? 'the same size' : `${p.size} (${Math.abs(p.m).toFixed(1)} ×)`, vx + vw + 16, vy + 30, 20, '#fff', 'left'); text(p.none ? 'leave side by side' : p.upright ? 'right way up' : 'upside down', vx + vw + 16, vy + 60, 20, '#fff', 'left'); if (!p.none) text(p.real ? 'real: light meets there' : 'virtual: light only', vx + vw + 16, vy + 90, 20, '#fff', 'left'); if (!p.none && !p.real) text('seems to come from there', vx + vw + 16, vy + 116, 20, '#fff', 'left'); }
    },
    side() {
      const g = im.g, devs = g ? g.dev : Object.keys(M.DEVICES);
      let h = g ? `<p class="small muted">Challenge ${im.i + 1} of ${M.IMAGE_GOALS.length}</p><div class="goal"><h3>Your job</h3><p>${g.ask}</p></div>` : '<h2>Free play</h2><p>Every lens and mirror is unlocked. Which ones can turn the candle upside down? Which ones never do?</p>';
      if (im.msg) h += fb(im.ok ? 'good' : 'bad', im.msg);
      h += g ? row(im.ok ? btn('data-nextgoal="1"', im.i < M.IMAGE_GOALS.length - 1 ? 'Next challenge' : 'Finish') : btn('data-check="1"', 'Check')) : S.finished('you can make images', 'Light that really meets makes a <b>real</b> image, and you can catch it on a screen. If it only seems to come from a point, the image is <b>virtual</b>.') + row(btn('data-mode="predict"', 'Next: predict and test'));
      if (devs.length > 1) h += `<h3>Choose</h3>${chips('dev', im.dev, devs.map(d => [d, M.DEVICES[d].name]))}`;
      h += slide('imd', 'Candle distance', im.d, 3, 42, 1, im.d + ' cm') + (im.dev === 'flat' ? '' : slide('imf', 'Focal length', im.f, 6, 20, 1, im.f + ' cm')) + (screenOn() ? slide('ims', 'Screen distance', im.s, 5, 52, 0.5, im.s + ' cm') : '');
      return h;
    },
    input(el) { const v = +el.value, k = { imd: 'd', imf: 'f', ims: 's' }[el.id]; if (!k) return; im[k] = v; im.ok = false; im.msg = ''; setOut(el, v + ' cm'); },
    click(d) {
      if (d.dev) { im.dev = d.dev; im.ok = false; im.msg = ''; }
      if (d.check) { im.ok = im.g.ok(im); im.msg = im.ok ? im.g.done : im.g.hint; }
      if (d.nextgoal) imLoad(im.i + 1); if (d.again) imLoad(0);
    },
  };
  const scrC = document.createElement('canvas'); scrC.width = 480; scrC.height = 380;
  function screenPic(p, scr) { const c = scrC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = scr ? '#1c1a22' : '#12202e'; c.fillRect(0, 0, 480, 380); if (p.none && !scr) return scrC; const m = Math.max(-6, Math.min(6, isFinite(p.m) ? p.m : -6)), h = 170 * m; c.globalAlpha = 1; D.candle(c, 240, 190 + h / 2, h); return scrC; }

  // ---- 4. Predict and test ----------------------------------------------------------------------------------------
  const play = (ps, rs, o) => (g, s) => { D.grid(); const t = shoot(rs, ps, o); if (s.p > 0) D.rays(t, s.p * 1.05); ps.forEach(p => D.piece(p)); return t; };
  const P = { blk: [M.make('block', 540, 320, 35)], thin: [M.make('convex2', 380, 190, 0, 12)], thick: [M.make('convex2', 380, 460, 0, 6)], lens: [M.make('convex2', 400, 320, 0, 6)], dish: [M.make('concaveM', 700, 320, 0, 8)] };
  const water = (c => () => on(k => { k.fillStyle = 'rgba(40,120,190,.35)'; k.fillRect(0, 60, 1000, 580); text('water', 90, 600, 22, '#9fd8ff'); }))();
  const rounds = [
    { title: 'Through a glass block', intro: 'A ray hits a glass block with flat, parallel sides. It hits at an angle.', ask: 'which way will the ray go after it leaves the block?', go: 'Turn on the ray', secs: 4,
      options: [['same', 'The same direction, but shifted to one side'], ['bent', 'A new direction'], ['line', 'Straight on, as if the block wasn’t there']], right: 'same',
      draw(g, s) { play(P.blk, [ray(200, 320, 0)])(g, s); srcBox(200, 320); if (s.over) { line([[200, 320], [1000, 320]], '#7f95a6', 1.5, [6, 8]); } },
      saw: 'The ray came out pointing the same way, but shifted to one side. The dashed line shows the path without the block.',
      why: [['undo', 'The second side bends the ray back by the same amount'], ['no', 'Glass doesn’t bend light', 'Look inside the block. The ray does change direction there.'], ['pull', 'The glass pushed the whole ray sideways', 'The ray moved sideways because it travelled at a slant. What happened at each surface?']], whyRight: 'undo',
      because: 'It bends towards the normal going in, and away from the normal coming out. The sides are parallel, so the two bends cancel. That is why things look normal through a window.' },
    { title: 'A thin lens and a thick lens', intro: 'Two convex lenses get the same rays. The top lens is thin. The bottom lens is thick.', ask: 'which lens will bring the rays together first?', go: 'Turn on the rays', secs: 4,
      options: [['thin', 'The thin lens'], ['thick', 'The thick lens'], ['same', 'Both at the same distance']], right: 'thick',
      draw(g, s) { D.grid(); [[P.thin, 190], [P.thick, 460]].forEach(([p, y]) => { const t = shoot(par(200, y, 5, 16), p); if (s.p) { on(c => { c.beginPath(); c.rect(0, y - 110, 1000, 220); c.clip(); D.rays(t, s.p * 1.05); }); } p.forEach(x => D.piece(x)); srcBox(200, y); if (s.over) { const f = O.focus(t); dot(f.x, f.y, 7, '#7ef0a0'); } }); },
      saw: 'The thick lens brought the rays together much sooner.',
      why: [['steep', 'Its surfaces are more curved, so they bend the light more'], ['slow', 'The light is tired after going through more glass', 'Light goes back to full speed when it leaves the glass. Which lens has steeper sides?'], ['big', 'Thick lenses collect more light', 'Both lenses got the same five rays.']], whyRight: 'steep',
      because: 'The steeper the surface, the more the light bends. A thicker convex lens is a <b>stronger</b> lens with a shorter focal length.' },
    { title: 'Cover half the lens', intro: 'A lens makes a sharp picture of a candle on a screen. We will cover the <b>top half</b> of the lens with black card.', ask: 'what will happen to the picture?', go: 'Cover half the lens', secs: 4,
      options: [['half', 'Half of the picture disappears'], ['dim', 'The whole picture is still there, but dimmer'], ['gone', 'The whole picture disappears']], right: 'dim',
      draw(g, s) {
        const x0 = 430, y0 = 300, sx = 760, tip = [140, 220], base = [140, 300], it = [sx, 380], ib = [sx, 300], k = Math.min(1, s.p * 1.3);
        [-90, -45, 0, 45, 90].forEach(h => { const cov = h < 0 && k > (h + 100) / 110; [[tip, it, RAY], [base, ib, '#ff9ecb']].forEach(([a, z, col]) => { line([a, [x0, y0 + h]], col, 1.6); if (!cov) line([[x0, y0 + h], z], col, 1.6); }); });
        D.standing('convex', x0, y0, 120, 12); on(c => { D.candle(c, 140, 300, 80); }); box(x0 - 26, y0 - 130, 14, 130 * k, 2, '#000'); line([[x0 - 26, y0 - 130 + 130 * k], [x0 - 12, y0 - 130 + 130 * k]], '#fff', 2); line([[sx, 170], [sx, 430]], '#fff', 6);
        box(820, 190, 150, 220, 10, '#1c1a22'); on(c => { c.globalAlpha = 1 - 0.5 * k; D.candle(c, 895, 238, -130); }); text('on the screen', 895, 434, 18, PALE);
      },
      saw: 'The whole candle is still there. It is just dimmer.',
      why: [['all', 'Light from every part of the candle goes through every part of the lens'], ['top', 'The top of the lens only makes the top of the picture', 'Then half the picture would be gone. Follow the rays from the flame. Where do they hit the lens?'], ['round', 'Light bends around the card', 'The card does block that light. Is there another way from the flame to the screen?']], whyRight: 'all',
      because: 'The bottom half of the lens still gets light from the flame <b>and</b> from the base. Half the light is missing, so the picture is dimmer.' },
    { title: 'A glass lens under water', intro: 'A lens in air brings rays to a focus. We will put the same lens and ray box <b>under water</b>.', ask: 'what will happen to the focus?', go: 'Fill the tank', secs: 5,
      options: [['near', 'It moves closer to the lens'], ['far', 'It moves further from the lens'], ['same', 'It stays in the same place']], right: 'far',
      draw(g, s) { D.grid(); if (s.p > 0) water(); const o = { medium: 1 + 0.33 * Math.min(1, s.p * 1.2) }, t = shoot(par(200, 320, 5, 16), P.lens, o); D.rays(t); P.lens.forEach(p => D.piece(p)); srcBox(200, 320); const f0 = O.focus(shoot(par(200, 320, 5, 16), P.lens)); dot(f0.x, 320, 6, '#7ef0a0'); text('focus in air', f0.x, 250, 18, '#7ef0a0'); },
      saw: 'The rays hardly bent. They now meet a long way from the lens.',
      why: [['speed', 'Light is already slowed by water, so its speed changes less at the glass'], ['push', 'Water pushes the light outwards', 'Nothing pushes the light. Bending depends on how much its speed changes.'], ['weak', 'The light gets weaker in water', 'Weaker light would be dimmer, but it would still bend the same way.']], whyRight: 'speed',
      because: 'Bending comes from a <b>change of speed</b>. Glass slows light only a little more than water does. Your eyes have the same problem when you open them under water.' },
    { title: 'A lamp at the focus', intro: 'A concave mirror brings parallel rays to its focus. We will do the opposite, and put a small lamp <b>at the focus</b>.', ask: 'what will the light do after it hits the mirror?', go: 'Turn on the lamp', secs: 4,
      options: [['par', 'It leaves in a straight, parallel beam'], ['back', 'It goes back to the lamp'], ['out', 'It spreads out in every direction']], right: 'par',
      draw(g, s) { D.grid(); const at = 700 - 8 * CM, rs = [-20, -12, -5, 5, 12, 20].map(a => ray(at, 320, a)), t = shoot(rs, P.dish); if (s.p) D.rays(t, s.p * 1.05); P.dish.forEach(p => D.piece(p)); on(c => { c.shadowColor = '#fff3b0'; c.shadowBlur = s.p ? 30 : 0; dot(at, 320, 12, s.p ? '#fff6c8' : '#7c8790'); }); text('lamp', at, 360, 18, PALE); },
      saw: 'Every ray left the mirror side by side, as a parallel beam.',
      why: [['rev', 'Light can travel the same path in either direction'], ['mir', 'All mirrors make parallel beams', 'A flat mirror would leave them spreading. Why does this spot work?'], ['hot', 'The lamp is very bright', 'A dim lamp makes the same pattern.']], whyRight: 'rev',
      because: 'Parallel light meets at the focus, so light from the focus leaves parallel. Torches and car headlights work this way.' },
    { title: 'Split, then rejoin', intro: 'A prism splits white light into colours. Isaac Newton used a <b>lens</b> to bring the colours back to one spot. He put a <b>second prism</b> at that spot.', ask: 'what will come out of the second prism?', go: 'Turn on the light', secs: 5,
      options: [['more', 'Colours that are spread even further apart'], ['white', 'White light'], ['none', 'No light']], right: 'white',
      draw(g, s) {
        D.grid(); const { box, pieces } = M.REJOIN, t = M.run(box, pieces); if (s.p) D.rays(t, s.p * 1.05); pieces.forEach(p => D.piece(p)); D.rayBox(box);
        if (S.on('labels')) { text('first prism', 240, 190, 18, PALE); text('lens', 472, 180, 18, PALE); text('second prism', 765, 222, 18, PALE); if (s.p >= 1) { text('colours', 370, 310, 18, PALE); text('white again', 800, 440, 18, '#fff', 'center', 800); } }
      },
      saw: 'The lens brought the colours together. The second prism turned them all to face the same way, so they left as one white ray.',
      why: [['join', 'The colours were in the white light all along, and they were brought back together'], ['bleach', 'The second prism took the colours away', 'Glass is clear. It doesn’t absorb any of these colours.'], ['make', 'Prisms turn colours into white', 'The first prism did the opposite. What happens to the paths of the colours after the lens?']], whyRight: 'join',
      because: 'Newton used this to show that a prism doesn’t make colours. It only separates the colours that are already in white light. He needed the lens too: two prisms alone can leave the colours side by side, which still looks like a rainbow.' },
  ];

  // ---- 5. Telescope ---------------------------------------------------------------------------------------------------
  const sc = {};
  function scLoad(i) { const g = M.SCOPE_GOALS[i]; Object.assign(sc, { i, g: g || null, ok: false, msg: '', wide: 6 }, g ? g.start : { target: 'moon', fo: 60, fe: 10, sep: 70 }); } scLoad(FREE ? 99 : 0);
  const SX = 96, PX = 5.4, AY = 190;
  const scopeMode = {
    draw() {
      const s = M.scope(sc.fo, sc.fe, sc.sep), ex = SX + sc.sep * PX, F = sc.fo * PX, fe = sc.fe * PX, th = 0.034; title('Your telescope, from the side');
      const wid = { 3: 30, 6: 52, 12: 86 }[sc.wide];
      on(c => { c.fillStyle = 'rgba(120,150,175,.13)'; c.strokeStyle = 'rgba(160,190,210,.5)'; c.lineWidth = 2; c.beginPath(); c.roundRect(SX - 14, AY - wid - 12, Math.max(30, ex - SX + 20), 2 * wid + 24, 8); c.fill(); c.stroke(); });
      // Two bundles: light from the middle of the target, and light from its top edge. The angles are stretched.
      [[0, RAY], [th, '#ff9ecb']].forEach(([a, col]) => [-0.8, 0, 0.8].forEach(k => {
        const h = k * wid, m1 = (a * F - h) / F, hy = h + m1 * (ex - SX), m2 = m1 - hy / fe, far = Math.min(950, ex + 44);
        line([[0, AY + h - a * SX], [SX, AY + h]], col, 1.8); line([[SX, AY + h], [ex, AY + hy]], col, 1.8); if (Math.abs(hy) > 76) return;
        line([[ex, AY + hy], [far, AY + hy + m2 * (far - ex)]], col, 1.8);
      }));
      D.standing('convex', SX, AY, wid + 6, sc.fo / 5); D.standing(sc.fe > 0 ? 'convex' : 'concave', ex, AY, 38, Math.abs(sc.fe) * 1.1); D.eye(Math.min(968, ex + 62), AY, 0.8);
      if (S.on('labels')) { text('front lens', SX, AY + wid + 32, 18, PALE); text('eyepiece', ex, AY + Math.max(64, wid + 32), 18, PALE); text('light from far away', 10, 64, 18, PALE, 'left'); }
      if (S.on('numbers')) { const y = 318; line([[SX, y], [ex, y]], PALE, 2); text(`${sc.sep} cm`, (SX + ex) / 2, y + 16, 19, '#fff', 'center', 800); if (sc.sep > sc.fo) { dot(SX + F, AY, 5, '#7ef0a0'); text(`${sc.fo}`, (SX + SX + F) / 2, y - 12, 16, '#7ef0a0'); text(`${sc.sep - sc.fo}`, (SX + F + ex) / 2, y - 12, 16, '#7ef0a0'); } }
      text(M.SKY[sc.target].name, 236, 372, 21, GOLD, 'center', 800); text('without a telescope', 236, 396, 17, PALE); D.view(236, 520, 104, { target: sc.target, mag: 1, flip: false, wide: 1.5, wrong: 0 });
      text('through your telescope', 620, 352, 20, GOLD, 'center', 800); D.view(620, 500, 132, { target: sc.target, mag: s.mag, flip: s.flip, wide: sc.wide, wrong: s.wrong });
      if (S.on('labels')) { text(s.sharp ? 'sharp' : 'blurry', 776, 440, 21, s.sharp ? '#7ef0a0' : '#ffb27a', 'left', 800); text(`${+s.mag.toFixed(1)} × bigger`, 776, 472, 21, '#fff', 'left', 800); text(s.flip ? 'upside down' : 'right way up', 776, 504, 21, '#fff', 'left', 800); if (sc.target === 'stars') text(`${D.starsSeen(sc.wide, s.mag)} stars`, 776, 536, 21, '#fff', 'left', 800); }
    },
    side() {
      const g = sc.g, s = M.scope(sc.fo, sc.fe, sc.sep);
      let h = g ? `<p class="small muted">Challenge ${sc.i + 1} of ${M.SCOPE_GOALS.length}</p><div class="goal"><h3>Your job</h3><p>${g.ask}</p></div>` : '<h2>Free play</h2>';
      if (!sc.i && !sc.ok && g) h += '<p class="small">The <b>front lens</b> makes a tiny, real image inside the tube. The <b>eyepiece</b> is a magnifying glass that you use to look at it. It only works at the right distance.</p>';
      if (sc.msg) h += fb(sc.ok ? 'good' : 'bad', sc.msg);
      h += g ? row(sc.ok ? btn('data-nextgoal="1"', sc.i < M.SCOPE_GOALS.length - 1 ? 'Next challenge' : 'Finish') : btn('data-check="1"', 'Check')) : !sc.won ? row(btn('data-again="1"', 'Do the challenges', true)) : S.finished('you can build a telescope', 'Distance between lenses = the two focal lengths added together. Magnification = focal length of the front lens ÷ focal length of the eyepiece. A wider front lens shows fainter things.') + row(btn('data-mode="eye"', 'Next: your eye'));
      if (!g) h += `<h3>Look at</h3>${chips('target', sc.target, Object.keys(M.SKY).map(k => [k, M.SKY[k].name]))}`;
      h += slide('sep', 'Distance between lenses', sc.sep, 20, 125, 0.5, sc.sep + ' cm');
      if (!(g && g.lock)) h += `<h3>Front lens: focal length</h3>${chips('fo', sc.fo, M.FRONT.map(v => [v, v + ' cm']))}<h3>Front lens: width</h3>${chips('wide', sc.wide, M.WIDE.map(v => [v, v + ' cm']))}<h3>Eyepiece: focal length</h3>${chips('fe', sc.fe, M.EYEPIECE.map(v => [v, `${v > 0 ? v : '−' + -v} cm ${v > 0 ? 'convex' : 'concave'}`]))}`;
      return h + `<p class="small"><b>Magnification:</b> ${sc.fo} ÷ ${Math.abs(sc.fe)} = ${+s.mag.toFixed(1)}</p><p class="small muted">Never look at the Sun through a real telescope or lens. It can blind you in an instant.</p>`;
    },
    input(el) { if (el.id === 'sep') { sc.sep = +el.value; sc.ok = false; sc.msg = ''; setOut(el, sc.sep + ' cm'); } },
    click(d) {
      ['fo', 'fe', 'wide'].forEach(k => { if (d[k]) { sc[k] = +d[k]; sc.ok = false; sc.msg = ''; } }); if (d.target) sc.target = d.target;
      if (d.check) { const s = M.scope(sc.fo, sc.fe, sc.sep); sc.ok = sc.g.ok(s, sc); sc.msg = sc.ok ? sc.g.done : (s.sharp ? '' : 'The view is still blurry. ') + sc.g.hint; }
      if (d.nextgoal) { sc.won = true; scLoad(sc.i + 1); } if (d.again) scLoad(0);
    },
  };

  // ---- 6. On to the eye -------------------------------------------------------------------------------------------------
  const eyeMode = {
    draw() { title('The best lens you own'); const y = 320; on(c => { c.beginPath(); c.arc(640, y, 150, 0, 7); c.fillStyle = '#f7f2ea'; c.fill(); c.strokeStyle = '#8a97a3'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(640, y, 146, -1.2, 1.2); c.strokeStyle = '#e0524b'; c.lineWidth = 8; c.stroke(); });
      on(c => D.candle(c, 150, y + 60, 130)); [[y - 70, y + 24, RAY], [y + 60, y - 22, '#ff9ecb']].forEach(([a, z, col]) => { line([[150, a], [520, y], [784, z]], col, 2.5); D.arrow([150, a], [520, y], col); }); D.standing('convex', 520, y, 52, 9); on(c => D.candle(c, 768, y - 22, -46)); if (S.on('labels')) { text('lens', 560, y + 66, 20, '#37495a'); text('retina', 838, y, 20, PALE); } },
    side: () => `<h2>Your eye is a light bench</h2><p>It has two convex lenses and a screen. It makes an upside-down picture, just like the candle on your screen.</p><p>In the <b>Eye Lab</b>, you can see how the eye works, focus near and far, choose glasses and contact lenses for people, and find out how laser surgery changes an eye.</p><div class="row"><a class="btn" style="text-decoration:none" href="${EYE}">Open the Eye Lab</a></div>`,
  };

  // ---- Dragging on the canvas -----------------------------------------------------------------------------------------------
  const modes = { start: window.Lesson.tab(intro, ['Go to the bench', 'data-mode="bench"']), bench, focus: focusMode, image, predict: window.Poe.predict({ title: 'Predict and test', rounds, done: ['you tested your ideas about light', 'Scientists change their minds when a test surprises them.'], next: ['Next: build a telescope', 'scope'] }), scope: scopeMode, eye: eyeMode };
  const cv0 = document.getElementById('stage'), at = e => { const r = cv0.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 640 / r.height]; };
  let held = false;
  cv0.addEventListener('pointerdown', e => { const m = modes[S.mode]; if (!S.started || !m.grab) return; held = m.grab(...at(e)); if (held) cv0.setPointerCapture(e.pointerId); S.render(); });
  cv0.addEventListener('pointermove', e => { const m = modes[S.mode]; if (held) { m.drag(...at(e)); return; } cv0.style.cursor = m.grab ? 'grab' : 'default'; });
  ['pointerup', 'pointercancel'].forEach(k => cv0.addEventListener(k, () => { if (!held) return; held = false; modes[S.mode].drop(); S.render(); }));
  rounds.forEach((r, i) => { const n = (i + 1) % 3; r.why = [...r.why.slice(n), ...r.why.slice(0, n)]; }); // so that the right reason isn't always first
  S.start({ modes });
})();
