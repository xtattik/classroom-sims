// NMR Lab: chemical environments, splitting, assigning carbon and proton spectra, mystery compounds.
(function () {
  'use strict';
  const M = window.NMRModel, S = window.Stage;
  const { text, line, box, dot, sub, shuffle, on } = S;
  const COL = { a: '#ff8f6b', b: '#6fc3ff', c: '#8fe38f', d: '#e6a1f0' };
  const INK = { a: '#c2410c', b: '#1565c0', c: '#2b7a2b', d: '#8e24aa' };

  // Draws the molecule; returns the atoms' positions so they can be clicked.
  function molecule(key, cy, opts) {
    opts = opts || {};
    const m = M.get(key), xs = m.atoms.map(a => a[1]), step = 130, x0 = 500 - (Math.max(...xs) * step) / 2;
    const at = m.atoms.map(([label, x, y, ce, he]) => ({ label, x: x0 + x * step, y: cy + y * 80, ce, he }));
    m.bonds.forEach(([i, j, o]) => {
      const a = at[i], b = at[j], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), nx = -dy / l * 5, ny = dx / l * 5;
      const seg = k => line([[a.x + dx / l * 30 + nx * k, a.y + dy / l * 30 + ny * k], [b.x - dx / l * 30 + nx * k, b.y - dy / l * 30 + ny * k]], '#cfe3ef', 3);
      if (o === 2) { seg(-1); seg(1); } else seg(0);
    });
    at.forEach(a => {
      const env = opts.nuc === 'c' ? a.ce : a.he, col = env && opts.colour && opts.colour(env);
      dot(a.x, a.y, 30, col || '#2a4057');
      if (opts.picked && env === opts.picked) { const c = S.ctx; c.beginPath(); c.arc(a.x, a.y, 35, 0, 7); c.strokeStyle = '#ffd166'; c.lineWidth = 4; c.stroke(); }
      text(sub(a.label), a.x, a.y, 20, col ? '#10202c' : '#eef6fb', 'center', 750);
    });
    return at;
  }

  // A 13C or 1H spectrum in a rectangle, zero on the right. Returns peak positions.
  function spectrum(r, key, nuc, opts) {
    opts = opts || {};
    const m = M.get(key), ctx = S.ctx, hi = nuc === 'c' ? 220 : 12.5, lo = nuc === 'c' ? 0 : -0.3;
    const X = d => r.x + 30 + (hi - d) / (hi - lo) * (r.w - 50), base = r.y + r.h - 40, top = r.y + 62;
    box(r.x, r.y, r.w, r.h, 12, '#f4efe2');
    if (on('regions')) (nuc === 'c' ? M.C_TABLE : M.H_TABLE.filter(t => !t[0].startsWith('O–H'))).forEach(([n, a, b], i) => {
      ctx.fillStyle = i % 2 ? 'rgba(120,150,220,.16)' : 'rgba(230,150,90,.16)'; ctx.fillRect(X(Math.min(b, hi)), r.y + 24, X(a) - X(Math.min(b, hi)), base - r.y - 24);
      text(n, (X(a) + X(Math.min(b, hi))) / 2, base - 8 - (i % 2) * 13, 10, '#4a4234');
    });
    for (let d = 0; d <= hi; d += nuc === 'c' ? 20 : 1) { line([[X(d), base], [X(d), base + 5]], '#40382a', 1); text(String(d), X(d), base + 15, 12, '#40382a'); }
    line([[X(hi), base], [X(lo), base]], '#40382a', 1.5);
    text(opts.title || (nuc === 'c' ? 'carbon-13 NMR' : 'proton NMR'), r.x + 12, r.y + 14, 13, '#40382a', 'left', 700);
    text('chemical shift δ (ppm)', r.x + r.w - 14, r.y + 14, 12, '#40382a', 'right');
    line([[X(0), base], [X(0), base - 26]], '#9a917c', 2); if (on('labels')) text('TMS', X(0), base - 34, 11, '#7a7260');
    const peaks = Object.entries(m[nuc]).map(([env, v]) => ({ env, d: nuc === 'c' ? v : v[0], n: nuc === 'c' ? 0 : v[1], nb: nuc === 'c' ? 0 : v[2] }));
    const most = Math.max(...peaks.map(p => p.n || 1));
    peaks.forEach(p => {
      p.x = X(p.d);
      const col = (opts.colour && opts.colour(p.env)) || (opts.picked === p.env ? '#c0392b' : '#1f2a33');
      let h = base - top - 8;
      if (nuc === 'c') { const q = m.atoms.filter(a => a[3] === p.env); h *= q.every(a => a[0] === 'C') ? .45 : q.length > 1 ? .95 : .75; line([[p.x, base], [p.x, base - h]], col, opts.picked === p.env ? 6 : 3.5); }
      else {
        const rows = M.pascal(p.nb), tall = Math.max(...rows), sum = rows.reduce((s, v) => s + v, 0);
        h *= 0.3 + 0.7 * (p.n / most) * (tall / sum) ** 0.35;
        rows.forEach((v, i) => { const x = p.x + (i - p.nb / 2) * 5.5; line([[x, base], [x, base - h * v / tall]], col, 2.6); });
      }
      p.y = base - h;
      if (on('numbers')) text(String(p.d), p.x, p.y - 10, 12, col, 'center', 750);
      if (nuc === 'h' && on('integration')) text(p.n + 'H', p.x, p.y - (on('numbers') ? 24 : 10), 13, '#7a2e8a', 'center', 800);
    });
    return { X, peaks, r, base };
  }
  let hit = null, atoms = [];
  const peakAt = (x, y) => {
    if (!hit || y < hit.r.y || y > hit.r.y + hit.r.h) return null;
    let best = null; hit.peaks.forEach(p => { const d = Math.abs(p.x - x); if (d < 22 && (!best || d < best.d)) best = { env: p.env, d }; });
    return best && best.env;
  };
  const atomAt = (x, y) => atoms.find(a => Math.hypot(a.x - x, a.y - y) < 34);
  const cTable = () => `<table class="t"><tr><th>Carbon</th><th>δ (ppm)</th></tr>${M.C_TABLE.map(([n, a, b]) => `<tr><td>${n}</td><td>${a}–${b}</td></tr>`).join('')}</table>`;
  const hTable = () => `<table class="t"><tr><th>Proton</th><th>δ (ppm)</th></tr>${M.H_TABLE.map(([n, a, b]) => `<tr><td>${n}</td><td>${a}–${b}</td></tr>`).join('')}</table>`;
  const chips = (name, list, cur) => `<div class="chips">${list.map(n => `<button type="button" class="chip" data-${name}="${n}" aria-pressed="${cur === n}">${n}</button>`).join('')}</div>`;

  // ---- 1. environments --------------------------------------------------------------------
  const en = { i: 0, c: null, h: null, done: false, msg: '', finished: false };
  const env = {
    draw() {
      const k = M.ENV[en.i], m = M.get(k);
      text(`${m.name}, ${sub(m.formula)}`, 30, 36, 24, '#fff', 'left', 750);
      atoms = [];
      if (en.done) {
        if (on('labels')) { text('carbons: same colour, same environment', 500, 68, 14, '#b9cbd8'); text('hydrogens', 500, 328, 14, '#b9cbd8'); }
        molecule(k, 165, { nuc: 'c', colour: e => COL[e] });
        molecule(k, 420, { nuc: 'h', colour: e => COL[e] });
      } else molecule(k, 300, {});
      if (en.done) {
        text(`${M.signals(k, 'c')} carbon signals`, 250, 590, 22, '#fff', 'center', 750);
        text(`${M.signals(k, 'h')} hydrogen signals`, 750, 590, 22, '#fff', 'center', 750);
      }
    },
    side() {
      if (en.finished) return S.finished('you have counted every molecule', 'Next, see why peaks split.');
      return `<h2>Same or different?</h2><p class="small">A spectrum has one signal for each <b>chemical environment</b>. Atoms that could swap places by symmetry (or by a CH₃ spinning) share a signal.</p>
        <h3>How many carbon signals?</h3>${chips('c', [1, 2, 3, 4], en.c)}<h3>How many hydrogen signals?</h3>${chips('h', [1, 2, 3, 4], en.h)}
        <div class="row"><button type="button" class="btn" data-check="1" ${en.c && en.h && !en.done ? '' : 'disabled'}>Check</button><button type="button" class="btn ghost" data-next="1">${en.i === M.ENV.length - 1 ? 'Finish' : 'Next molecule'}</button></div>
        ${en.msg ? `<div class="fb ${en.done ? 'good' : 'bad'}">${en.msg}</div>` : ''}`;
    },
    click(d) {
      if (d.c) { en.c = +d.c; en.done = false; en.msg = ''; }
      if (d.h) { en.h = +d.h; en.done = false; en.msg = ''; }
      if (d.next && en.i === M.ENV.length - 1) en.finished = true;
      else if (d.next) Object.assign(en, { i: en.i + 1, c: null, h: null, done: false, msg: '' });
      if (d.again) Object.assign(en, { i: 0, c: null, h: null, done: false, msg: '', finished: false });
      if (d.check) {
        const k = M.ENV[en.i], okC = en.c === M.signals(k, 'c'), okH = en.h === M.signals(k, 'h');
        en.done = okC && okH;
        en.msg = en.done ? 'Correct. The matching colours show which atoms share a signal.' : `${okC ? 'Carbon is right.' : 'Check the carbons.'} ${okH ? 'Hydrogen is right.' : 'Check the hydrogens (do not forget O–H).'} Look for symmetry: which groups could swap without you noticing?`;
      }
    },
  };

  // ---- 2. splitting -----------------------------------------------------------------------
  const sp = { n: 1, guess: null, shown: false };
  const split = {
    draw() {
      const n = sp.n;
      text(`A proton with ${n} neighbouring hydrogen${n === 1 ? '' : 's'}`, 30, 36, 24, '#fff', 'left', 750);
      dot(140, 120, 26, '#ffd166'); text('H', 140, 120, 22, '#10202c', 'center', 800); if (on('labels')) text('this proton', 140, 165, 14, '#ffd166');
      for (let i = 0; i < n; i++) { const x = 320 + i * 95; dot(x, 120, 24, '#2a4057'); text('H', x, 120, 20, '#eef6fb', 'center', 800); line([[x, 92], [x, 66]], '#6fc3ff', 4); line([[x - 7, 76], [x, 66], [x + 7, 76]], '#6fc3ff', 3); }
      if (on('labels') && n) text('each neighbour is a tiny magnet: up or down', 320 + (n - 1) * 47, 165, 14, '#b9cbd8');
      if (!sp.shown) { text('Predict how this proton’s signal is split, then reveal.', 500, 400, 20, '#cfe3ef'); return; }
      const rows = M.pascal(n), top = Math.max(...rows);
      rows.forEach((ways, i) => {
        const x = 500 + (i - n / 2) * 130, up = n - i;
        line([[x, 570], [x, 570 - 190 * ways / top]], '#ffd166', 8);
        text(`${ways} way${ways > 1 ? 's' : ''}`, x, 595, 15, '#fff');
        text('↑'.repeat(up) + '↓'.repeat(n - up) || 'none', x, 620, 15, '#6fc3ff');
      });
    },
    side() {
      return `<h2>Why peaks split</h2><p class="small">Hydrogens on the <b>neighbouring carbon</b> nudge the field a proton feels. Each arrangement of their magnets gives a slightly different shift.</p>
        <div class="field"><label for="nb">Neighbours</label><input id="nb" type="range" min="0" max="6" step="1" value="${sp.n}"><b id="nbout">${sp.n}</b></div>
        <h3>How many lines will the signal have?</h3>${chips('g', [1, 2, 3, 4, 5, 6, 7], sp.guess)}
        <div class="row"><button type="button" class="btn" data-reveal="1" ${sp.guess ? '' : 'disabled'}>Reveal</button></div>
        ${sp.shown ? `<div class="fb ${sp.guess === sp.n + 1 ? 'good' : 'bad'}">${sp.guess === sp.n + 1 ? 'Yes' : 'Count the groups in the picture'}: ${sp.n} neighbour${sp.n === 1 ? '' : 's'} gives <b>${sp.n + 1}</b> line${sp.n ? 's' : ''} (${M.SPLIT_NAMES[sp.n]}), heights ${M.pascal(sp.n).join(' : ')}. This is the <b>n + 1 rule</b>.</div>` : ''}`;
    },
    click(d) { if (d.g) { sp.guess = +d.g; sp.shown = false; } if (d.reveal) sp.shown = true; },
    input(el) { sp.n = +el.value; sp.guess = null; sp.shown = false; document.getElementById('nbout').textContent = sp.n; },
  };

  // ---- 3 and 4. assign a spectrum ---------------------------------------------------------
  function assigner(nuc, list, title, table) {
    const st = { i: 0, peak: null, got: {}, msg: '', good: false, finished: false };
    const key = () => list[st.i], done = () => Object.keys(st.got).length === M.signals(key(), nuc);
    const colour = e => st.got[e] ? INK[e] : null;
    return {
      draw() {
        const m = M.get(key());
        text(`${m.name}, ${sub(m.formula)}`, 30, 30, 22, '#fff', 'left', 750);
        atoms = molecule(key(), 150, { nuc, colour: e => st.got[e] ? COL[e] : null });
        hit = spectrum({ x: 40, y: 270, w: 920, h: 350 }, key(), nuc, { picked: st.peak, colour });
      },
      side() {
        if (st.finished) return S.finished('every molecule is assigned', 'You matched each peak to the atoms that cause it.');
        return `<h2>${title}</h2><p class="small"><b>Click a peak</b>, then click the ${nuc === 'c' ? 'carbon' : 'group whose hydrogens'} in the molecule that ${nuc === 'c' ? 'causes it' : 'cause it'}. ${nuc === 'h' ? 'Turn on <b>Integration</b> to see how many H each signal stands for.' : 'Turn on <b>Shift values</b> to read the positions.'}</p>
          <p class="small muted">${Object.keys(st.got).length} of ${M.signals(key(), nuc)} assigned.</p>
          ${st.msg ? `<div class="fb ${st.good ? 'good' : 'bad'}">${st.msg}</div>` : ''}${done() ? '<div class="fb good">All assigned.</div>' : ''}
          ${table()}<div class="row"><button type="button" class="btn ${done() ? '' : 'ghost'}" data-next="1">${st.i === list.length - 1 ? 'Finish' : 'Next molecule'}</button></div>`;
      },
      press(x, y) {
        const e = peakAt(x, y), a = atomAt(x, y);
        if (e) { st.peak = e; st.msg = ''; return; }
        const env = a && (nuc === 'c' ? a.ce : a.he);
        if (!env) return;
        if (!st.peak) { st.msg = 'Pick a peak first.'; st.good = false; return; }
        st.good = env === st.peak;
        if (st.good) {
          st.got[env] = true;
          const v = M.get(key())[nuc][env];
          st.msg = nuc === 'c' ? `Yes: δ ${v}.` : `Yes: δ ${v[0]}, ${v[1]}H, a ${M.SPLIT_NAMES[v[2]]} because it has ${v[2]} neighbouring H.`;
          st.peak = null;
          if (!done()) st.msg += ' <b>Now pick another peak.</b>';
        } else st.msg = nuc === 'c' ? 'Check the shift against the table: what is that carbon bonded to?' : 'Check the shift, the number of H and the splitting.';
      },
      click(d) {
        if (d.next && st.i === list.length - 1) st.finished = true;
        else if (d.next) Object.assign(st, { i: st.i + 1, peak: null, got: {}, msg: '' });
        if (d.again) Object.assign(st, { i: 0, peak: null, got: {}, msg: '', finished: false });
      },
    };
  }

  // ---- 5. mystery compounds ---------------------------------------------------------------
  const my = { order: shuffle(M.MYSTERIES.map((_, i) => i)), n: 0, opts: [], choice: null, done: false, msg: '', score: 0, tried: 0, first: true };
  const mys = () => M.MYSTERIES[my.order[my.n]];
  function newMystery(step) { my.n = (my.n + step) % my.order.length; Object.assign(my, { opts: shuffle(mys().options), choice: null, done: false, msg: '', first: true }); }
  newMystery(0);
  const mystery = {
    draw() {
      const m = mys();
      text(my.done ? M.get(m.key).name : 'Mystery compound ' + String.fromCharCode(65 + my.n), 30, 30, 22, '#fff', 'left', 750);
      spectrum({ x: 40, y: 56, w: 920, h: 310 }, m.key, 'h'); spectrum({ x: 40, y: 380, w: 920, h: 244 }, m.key, 'c');
    },
    side() {
      if (my.finished) return S.finished('all the mystery compounds are solved', `Right first time: ${my.score} of ${my.tried}.`);
      return `<h2>Mystery compounds</h2><p class="small">Use both spectra. Count signals first, then read shift, integration and splitting. Turn on the layers you need.</p>
        <div class="chips">${my.opts.map(k => `<button type="button" class="chip" data-name="${k}" aria-pressed="${my.choice === k}" ${my.done ? 'disabled' : ''}>${M.get(k).name}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn" data-check="1" ${my.choice && !my.done ? '' : 'disabled'}>Check</button><button type="button" class="btn ghost" data-next="1">${my.n === my.order.length - 1 ? 'Finish' : 'Next compound'}</button></div>
        ${my.msg ? `<div class="fb ${my.done ? 'good' : 'bad'}">${my.msg}</div>` : ''}<p class="small muted">Right first time: ${my.score} of ${my.tried}</p>${hTable()}${cTable()}`;
    },
    click(d) {
      if (d.name) { my.choice = d.name; my.msg = ''; }
      if (d.next && my.n === my.order.length - 1) my.finished = true;
      else if (d.next) newMystery(1);
      if (d.again) { Object.assign(my, { n: 0, score: 0, tried: 0, finished: false, order: shuffle(my.order) }); newMystery(0); }
      if (d.check) {
        const m = mys();
        if (my.first) my.tried++;
        if (my.choice === m.key) { if (my.first) my.score++; my.done = true; my.msg = `Correct: <b>${M.get(m.key).name}</b>. ${m.why}`; }
        else my.msg = `Not yet. ${M.get(my.choice).name} would give ${M.signals(my.choice, 'c')} carbon and ${M.signals(my.choice, 'h')} hydrogen signals. Compare those, then the shifts.`;
        my.first = false;
      }
    },
  };

  const L = window.NMRLessons, H = window.Lesson.withHelp;
  S.start({ modes: { start: window.Lesson.tab(L.intro, ['Try the environments', 'data-mode="env"']), env: H(env, L.env), split: H(split, L.split), carbon: H(assigner('c', M.ASSIGN_C, 'Carbon-13 NMR', cTable), L.carbon), proton: H(assigner('h', M.ASSIGN_H, 'Proton NMR', hTable), L.proton), mystery: H(mystery, L.mystery) } });
})();
