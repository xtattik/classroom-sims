// Activity 2: a shake table. An unprotected building and the student's design get the same earthquake.
(function () {
  'use strict';
  const M = window.QuakeModel, L = window.Lab, ctx = L.ctx;

  function bench(kind) {
    const s = { kind, picks: [], quake: kind === 'house' ? 'jolt' : 'roll', predict: '', run: null, t: 0, done: false, log: [] };
    const options = kind === 'house' ? M.HOUSE_OPTIONS : M.TOWER_OPTIONS;
    const reset = () => { s.run = null; s.t = 0; s.done = false; s.predict = ''; };

    function start() {
      const plain = M.shake(M.design(kind, []), s.quake), mine = M.shake(M.design(kind, s.picks), s.quake);
      s.run = { plain, mine }; s.t = 0; s.done = false;
    }
    function finish() {
      s.done = true;
      const { plain, mine } = s.run;
      s.log.unshift({ quake: M.QUAKES[s.quake].name.split(':')[0], design: s.picks.map(k => options[k].name.split(' (')[0]).join(', ') || 'No protection', cost: M.cost(kind, s.picks), verdict: mine.verdict, score: mine.score, plain: plain.score });
      s.log.length = Math.min(s.log.length, 6);
      L.render();
    }

    // Draw one building at its position in the current frame.
    function building(cx, baseY, result, picks) {
      const has = k => picks.includes(k), house = kind === 'house';
      const design = M.design(kind, picks);
      const at = s.run ? result.frames[Math.min(result.frames.length - 1, Math.floor(s.t / result.dt))] : null;
      const iso = design.nodes[0].isolator ? 1 : 0;
      const n = design.nodes.length;
      const u = at ? at.u : new Array(n).fill(0);
      const ground = at ? at.ground * (house ? 4 : 5) : 0;
      const zoom = house ? 1500 : 80; // drawn movement, exaggerated
      const storeyH = house ? 105 : 36, width = house ? 200 : 110;
      const gx = cx + ground;
      // table
      ctx.fillStyle = '#6c7d8a'; L.rr(gx - 170, baseY + 16, 340, 20, 6); ctx.fill();
      ctx.fillStyle = '#39485a'; ctx.fillRect(cx - 185, baseY + 36, 370, 10);
      let y = baseY + 16, x = gx;
      if (iso) {
        const nx = gx + u[0] * zoom;
        for (let k = 0; k < 4; k++) {
          const px = -width / 2 + 14 + k * (width - 28) / 3;
          L.line([[gx + px, y - 2], [nx + px, y - 14]], house ? '#111' : '#2f2f2f', house ? 24 : 16);
          if (!house) L.line([[gx + px - 8, y - 8], [gx + px + 8, y - 8]], '#c0c8d0', 2);
        }
        y -= 18; x = nx;
        ctx.fillStyle = '#9fb0bd'; ctx.fillRect(x - width / 2 - 8, y, width + 16, 6);
      } else y -= 2;
      const collapsed = at ? at.collapsed : -1;
      const floors = n - iso;
      if (collapsed >= 0) {
        // the failed floor gives way and everything above comes down on it
        const colour = house ? '#b4533f' : '#9fb0bd';
        for (let k = 0; k < 70; k++) {
          const rx = x - width * 0.75 + (k * 53) % (width * 1.5), ry = y - 8 - ((k * 17) % 60) * (1 - Math.abs(rx - x) / (width * 1.2));
          ctx.fillStyle = k % 9 === 0 ? '#e8d3b0' : colour; ctx.fillRect(rx, ry, 24, 11);
          ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.strokeRect(rx, ry, 24, 11);
        }
        return;
      }
      let px = x, py = y;
      for (let i = 0; i < floors; i++) {
        const nx = gx + u[i + iso] * zoom, ny = py - storeyH;
        const state = at ? at.state[i + iso] : 0;
        const wall = house ? ['#c4694f', '#b4603f', '#96503a'][Math.min(2, state)] : ['#37566f', '#5a5446', '#6e4a3a'][Math.min(2, state)];
        L.poly([[px - width / 2, py], [px + width / 2, py], [nx + width / 2, ny], [nx - width / 2, ny]], wall, '#111b26');
        const mid = (f, g) => [px - width / 2 + width * f + (nx - px) * g, py - storeyH * g];
        if (house) {
          for (let r = 1; r < 8; r++) L.line([mid(0, r / 8), mid(1, r / 8)], 'rgba(255,230,210,.28)', 1);
          L.poly([mid(.15, .25), mid(.38, .25), mid(.38, .7), mid(.15, .7)], '#20303f');
          L.poly([mid(.62, .25), mid(.85, .25), mid(.85, .7), mid(.62, .7)], '#20303f');
          if (has('ropes')) for (const f of [.07, .5, .93]) L.line([mid(f, 0), mid(f, 1)], '#f0dc9a', 3);
          if (has('band')) L.line([mid(-.02, .93), mid(1.02, .93)], '#8b5a2b', 11);
        } else {
          for (let c = 0; c < 4; c++) L.poly([mid(.08 + c * .23, .22), mid(.23 + c * .23, .22), mid(.23 + c * .23, .8), mid(.08 + c * .23, .8)], '#9fd8ff');
          if (has('brace')) { L.line([mid(0, 0), mid(1, 1)], '#ffd166', 2.5); L.line([mid(1, 0), mid(0, 1)], '#ffd166', 2.5); }
          if (has('dampers')) { L.line([mid(.02, .1), mid(.3, .9)], '#8fe3a0', 4); }
        }
        if (state >= 1) L.line([mid(.45, 0), mid(.55, .35), mid(.42, .6), mid(.52, .95)], '#140b05', 2);
        if (state >= 2) { L.line([mid(0, .9), mid(.3, .5), mid(.2, .05)], '#140b05', 3.5); L.line([mid(1, .1), mid(.75, .55), mid(.9, .95)], '#140b05', 3.5); }
        px = nx; py = ny;
      }
      if (house) {
        const heavy = !has('light');
        L.poly([[px - width / 2 - 18, py], [px, py - 62], [px + width / 2 + 18, py]], heavy ? '#7c4a36' : '#a9b8c6', '#111b26');
        if (heavy) for (let k = 1; k < 5; k++) L.line([[px - width / 2 + k * 14, py - k * 9], [px + width / 2 - k * 14, py - k * 9]], 'rgba(0,0,0,.35)', 4);
        if (has('stones')) for (const dx of [-55, -18, 22, 56]) { ctx.beginPath(); ctx.ellipse(px + dx, py - 52 + Math.abs(dx) * .5, 15, 11, 0, 0, 7); ctx.fillStyle = '#8b929a'; ctx.fill(); }
      } else {
        ctx.fillStyle = '#6c7d8a'; ctx.fillRect(px - width / 2 - 3, py - 7, width + 6, 7);
        if (has('tmd')) {
          const rel = at ? (at.tmd - u[n - 1]) : 0, bx = px + Math.max(-40, Math.min(40, rel * zoom));
          L.line([[px, py], [bx, py + 34]], '#e8d3b0', 2);
          ctx.beginPath(); ctx.arc(bx, py + 42, 15, 0, 7); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = '#5a4300'; ctx.stroke();
        }
      }
    }

    function draw(dt) {
      if (s.run && !s.done) {
        s.t += dt;
        if (s.t >= M.QUAKES[s.quake].length) finish();
      }
      const baseY = 490;
      L.text('No protection', 250, 34, 22, '#cfe3ef');
      L.text('Your design', 750, 34, 22, '#8fe3a0');
      const shown = s.run ? s.run : { plain: null, mine: null };
      building(250, baseY, shown.plain, []);
      building(750, baseY, shown.mine, s.picks);
      L.line([[500, 60], [500, 540]], 'rgba(255,255,255,.14)', 2);
      if (s.done) {
        [[250, s.run.plain], [750, s.run.mine]].forEach(([x, r]) => L.text(r.verdict, x, 64, 22, ['#8fe3a0', '#ffd166', '#ffb27d', '#ff8c8c'][r.worst], 'center', 800));
      }
      // ground shaking record
      const q = M.QUAKES[s.quake], scale = M.quakeScale(q), pts = [];
      for (let i = 0; i <= 900; i++) pts.push([50 + i, 590 - M.quakeShape(q, i / 900 * q.length) * scale * 7]);
      L.line(pts, 'rgba(159,216,255,.55)', 1);
      if (s.run) { const x = 50 + 900 * Math.min(1, s.t / q.length); L.line([[x, 556], [x, 624]], '#ffd166', 2); }
      if (L.on('labels')) L.text('Ground shaking (the same for both). Building movement is exaggerated.', 500, 628, 14, '#cfe3ef');
      if (L.on('numbers') && s.done) {
        L.text(`Top floor moved up to ${(s.run.plain.roofPeak * 100).toFixed(1)} cm`, 250, 540, 17, '#fff');
        L.text(`Top floor moved up to ${(s.run.mine.roofPeak * 100).toFixed(1)} cm`, 750, 540, 17, '#fff');
      }
    }

    function side() {
      const spent = M.cost(kind, s.picks), budget = M.BUDGET[kind], running = s.run && !s.done;
      const opts = Object.entries(options).map(([k, o]) => {
        const on = s.picks.includes(k), no = !on && spent + o.cost > budget;
        return `<label class="opt ${on ? 'on' : ''}"><input type="checkbox" data-opt="${k}" ${on ? 'checked' : ''} ${no || running ? 'disabled' : ''}><span><b>${o.name}</b> (${o.cost})<small>${o.how}</small></span></label>`;
      }).join('');
      let fb = '';
      if (s.done) {
        const { plain, mine } = s.run, change = plain.score - mine.score;
        const said = { less: change > 5, same: Math.abs(change) <= 5, more: change < -5 }[s.predict];
        fb = `<div class="fb ${change > 5 ? 'good' : 'bad'}">Damage score: <b>${plain.score}</b> without protection, <b>${mine.score}</b> with yours (0 = untouched, 100 = collapsed). ${said ? 'Your prediction was right.' : 'Compare that with your prediction.'}</div>`;
        if (kind === 'tower' && s.quake === 'jolt') fb += '<p class="small">Tall buildings sway slowly, so fast jolts barely move them. Try the slow, rolling earthquake.</p>';
        if (kind === 'house' && s.quake === 'roll') fb += '<p class="small">A low, stiff house hardly notices slow rolling waves. Try the fast, sharp jolts.</p>';
      }
      const intro = kind === 'house'
        ? 'A two-storey brick home with a heavy roof, like many in places with little money for engineering. Spend up to 6 to protect it.'
        : 'A tall office tower in an earthquake zone. Spend up to 7 to protect it.';
      return `<h2>${kind === 'house' ? 'Protect a simple house' : 'Protect a skyscraper'}</h2><p class="small">${intro}</p>
        <div class="field"><label for="quake">Earthquake</label><select id="quake" ${running ? 'disabled' : ''}>${Object.entries(M.QUAKES).map(([k, q]) => `<option value="${k}" ${k === s.quake ? 'selected' : ''}>${q.name}</option>`).join('')}</select></div>
        ${opts}<p class="small"><b>Spent ${spent} of ${budget}</b></p>
        <h3>Predict: compared with no protection, your building will have</h3>
        <div class="seg">${[['less', 'Less damage'], ['same', 'About the same'], ['more', 'More damage']].map(([k, t]) => `<button type="button" data-predict="${k}" aria-pressed="${s.predict === k}" ${running ? 'disabled' : ''}>${t}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn" data-shake="1" ${s.predict && !running ? '' : 'disabled'}>Shake both buildings</button></div>${fb}
        ${s.log.length ? `<h3>Your tests</h3><table class="t"><tr><th>Earthquake</th><th>Design</th><th>Cost</th><th>Score</th></tr>${s.log.map(r => `<tr><td>${r.quake}</td><td>${r.design}</td><td>${r.cost}</td><td>${r.score} <span class="muted">(vs ${r.plain})</span></td></tr>`).join('')}</table>
        <p class="small muted">Which single change helps most for its cost? Change one thing at a time to find out.</p>` : ''}`;
    }

    L.register(kind, {
      draw, side,
      act(b) {
        if (b.dataset.predict) { s.predict = b.dataset.predict; s.run = null; s.done = false; }
        if (b.dataset.shake) start();
      },
      change(el) {
        if (el.dataset.opt) { s.picks = el.checked ? [...s.picks, el.dataset.opt] : s.picks.filter(k => k !== el.dataset.opt); reset(); }
        if (el.id === 'quake') { s.quake = el.value; reset(); }
      },
    });
  }
  bench('house');
  bench('tower');
})();
