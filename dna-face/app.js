// DNA Face Builder: page logic for the four modes.
(function () {
  'use strict';
  const M = window.DnaModel, F = window.FaceDraw, D = window.DnaDraw;
  const $ = id => document.getElementById(id);
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FEATS = M.FEATURES;
  const SWATCH = { eyeColour: F.IRIS, hairColour: F.HAIR };

  let S = null;          // state of the current activity
  let timerId = null, sceneId = null;

  // ── helpers ────────────────────────────────────────────────
  function chips(code) { return `<span class="code">${code.split('').map(b => `<b style="background:${D.COL[b]}">${b}</b>`).join('')}</span>`; }
  function optLabel(f, o) { return (SWATCH[f.id] ? `<span class="sw" style="background:${SWATCH[f.id][o.id]}"></span>` : '') + o.name; }
  function showView(v) { $('menuView').hidden = v !== 'menu'; $('playView').hidden = v !== 'play'; window.scrollTo(0, 0); }
  function stopTimers() { clearInterval(timerId); timerId = null; cancelAnimationFrame(sceneId); sceneId = null; }
  function face(traits, mutations, opts) { $('face').innerHTML = F.render(traits, mutations, S.skin, opts); }
  function dna(opts) { $('dna').innerHTML = D.ladder(S.pairs, opts || { current: S.f }); }
  function card(html) { $('card').innerHTML = html; }
  function feedback(text, good, shakeEl) {
    const fb = $('fb'); if (!fb) return;
    fb.hidden = !text; fb.className = 'feedback ' + (good ? 'good' : 'bad'); fb.textContent = text || '';
    if (shakeEl && !reduceMotion) { shakeEl.classList.remove('shake'); void shakeEl.offsetWidth; shakeEl.classList.add('shake'); }
  }
  function strandOf(pairs) { return pairs.map(p => p.top).join(''); }
  function menu() { stopTimers(); S = null; showView('menu'); }

  // ── start: pick a skin colour (and a timer for the mutation challenge) ──────────
  function start(mode) {
    stopTimers();
    S = { mode, skin: M.SKIN[2].fill, f: 0, choice: null, pairs: [], intended: {}, notes: {}, mistakes: 0, seconds: 8 };
    showView('play');
    $('dna').hidden = false;
    if (mode === 'write') return startWrite();
    if (mode === 'match') return startMatch();
    face({}, {}, {});
    $('faceCap').textContent = 'Your face template. The dashed outline shows the gene you are building. The face appears when the cells grow it.';
    dna({ current: -1 });
    card(`<h2>${mode === 'mutate' ? 'Mutation challenge' : 'Build a face'}</h2>
      <p style="margin-top:0">First, pick a skin colour for your face. Skin colour is controlled by many genes, so it is not part of this model.</p>
      <div class="skins">${M.SKIN.map(s => `<button data-skin="${s.fill}" style="background:${s.fill}" aria-label="${s.name}" aria-pressed="${s.fill === S.skin}"></button>`).join('')}</div>
      ${mode === 'mutate' ? `<p><b>Time for each gene:</b> <select id="secs"><option value="12">12 seconds (steady)</option><option value="8" selected>8 seconds (fast)</option><option value="5">5 seconds (frantic)</option></select></p>
      <div class="info">This time, mistakes are <b>not</b> stopped. A wrong base can change a feature or cause a mutation. If the clock runs out, the rest of the gene is copied in a rush, and rushed copying makes more mistakes.</div>` : ''}
      <div class="actions"><button class="btn" id="go">Start building</button><button class="btn ghost" id="back">← Menu</button></div>`);
    $('card').querySelectorAll('[data-skin]').forEach(b => b.addEventListener('click', () => {
      S.skin = b.dataset.skin; $('card').querySelectorAll('[data-skin]').forEach(x => x.setAttribute('aria-pressed', x === b)); face({}, {}, {});
    }));
    $('go').addEventListener('click', () => { if ($('secs')) S.seconds = +$('secs').value; featureStep(0); });
    $('back').addEventListener('click', menu);
  }

  // ── build one feature ────────────────────────────────────────
  function featureStep(i) {
    S.f = i; S.choice = null;
    const f = FEATS[i];
    face({}, {}, { highlight: f.id });   // the face stays hidden until the cells grow it
    dna();
    card(`<div class="stepline">Gene ${i + 1} of ${FEATS.length}${S.mode === 'mutate' ? '<div class="timer"><div id="bar"></div></div><span id="secsLeft"></span>' : ''}</div>
      <h2 style="margin-top:6px">${f.ask}</h2>
      <div class="options">${f.options.map(o => `<button class="opt" data-opt="${o.id}" aria-pressed="false"><span class="nm">${optLabel(f, o)}</span>${chips(o.code)}</button>`).join('')}</div>
      <div id="trayArea" hidden>
        <p style="margin:6px 0 0">Now add the base pairs for <span id="needCode"></span>, in order. Pick the piece that fits the next base.</p>
        <div class="tray" id="tray"></div>
        <button class="linkbtn" id="change">Change my choice</button>
      </div>
      <div class="feedback" id="fb" hidden></div>
      <div class="actions"><button class="btn ghost" id="back">← Menu</button></div>`);
    $('card').querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => choose(f.options.find(o => o.id === b.dataset.opt))));
    $('change').addEventListener('click', () => { if (S.pairs.length === S.f * 3) { S.choice = null; $('trayArea').hidden = true; $('card').querySelectorAll('[data-opt]').forEach(x => { x.setAttribute('aria-pressed', 'false'); x.disabled = false; }); } });
    $('back').addEventListener('click', menu);
    if (S.mode === 'mutate') startTimer();
  }

  function choose(o) {
    if (S.pairs.length > S.f * 3) return;   // already started placing this gene
    S.choice = o;
    $('card').querySelectorAll('[data-opt]').forEach(x => x.setAttribute('aria-pressed', x.dataset.opt === o.id));
    $('needCode').innerHTML = chips(o.code);
    $('trayArea').hidden = false;
    buildTray();
    feedback('');
  }

  function buildTray() {
    const items = M.tray();
    $('tray').innerHTML = items.map(([t, b]) => `<button data-t="${t}" data-b="${b}" aria-label="Base pair ${t} with ${b}">${D.piece(t, b)}</button>`).join('');
    $('tray').querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => place(btn.dataset.t, btn.dataset.b, btn)));
  }

  function place(top, bottom, btn) {
    const pos = S.pairs.length - S.f * 3;
    if (S.mode === 'write') return placeWrite(top, bottom, btn);
    if (!S.choice || pos >= 3) return;
    const need = S.choice.code[pos];
    if (S.mode === 'mutate') {
      S.pairs.push({ top, bottom, state: M.PAIR[top] !== bottom ? 'mismatch' : undefined, need });
      dna(); $('change').hidden = true;
      if (S.pairs.length === (S.f + 1) * 3) featureDone();
      return;
    }
    const r = M.checkPair(top, bottom, need);
    if (r === 'mismatch') return feedback(`${top} and ${bottom} don't fit together. A always pairs with T, and C always pairs with G.`, false, btn);
    if (r === 'wrongBase') return feedback(`That pair fits, but the code needs ${need} next (base ${pos + 1} of ${S.choice.code}).`, false, btn);
    S.pairs.push({ top, bottom });
    $('change').hidden = true;
    feedback(pos === 2 ? '' : `${top} pairs with ${bottom}. Next base: ${S.choice.code[pos + 1]}.`, true);
    dna();
    if (S.pairs.length === (S.f + 1) * 3) featureDone();
  }

  function featureDone() {
    clearInterval(timerId); timerId = null;
    S.intended[FEATS[S.f].id] = S.choice.id;
    if (S.f + 1 < FEATS.length) setTimeout(() => featureStep(S.f + 1), S.mode === 'mutate' ? 150 : 350);
    else setTimeout(replicationStep, 350);
  }

  // Mutation challenge: a clock for each gene. When it runs out, the gene is finished in a rush.
  function startTimer() {
    const t0 = performance.now(), total = S.seconds * 1000;
    clearInterval(timerId);
    timerId = setInterval(() => {
      const left = Math.max(0, total - (performance.now() - t0));
      if ($('bar')) $('bar').style.width = (left / total * 100) + '%';
      if ($('secsLeft')) $('secsLeft').textContent = Math.ceil(left / 1000) + ' s';
      if (left <= 0) { clearInterval(timerId); timerId = null; rush(); }
    }, 100);
  }
  function rush() {
    const f = FEATS[S.f];
    if (!S.choice) { S.choice = f.options[Math.floor(Math.random() * f.options.length)]; S.notes[f.id] = 'noChoice'; }
    else S.notes[f.id] = 'rushed';
    while (S.pairs.length < (S.f + 1) * 3) {
      const need = S.choice.code[S.pairs.length - S.f * 3], top = M.rushedBase(need);
      S.pairs.push({ top, bottom: M.PAIR[top], need });
    }
    dna();
    featureDone();
  }

  // ── unzip and copy ─────────────────────────────────────────────
  function replicationStep() {
    let repaired = 0;
    if (S.mode === 'mutate') {
      S.pairs = S.pairs.map(p => {
        if (p.state !== 'mismatch') return p;
        repaired++; const fix = M.settlePair(p.top, p.bottom, p.need);
        return { top: fix.top, bottom: M.PAIR[fix.top], repaired: true };
      });
    }
    S.repairedCount = repaired;
    face({}, {}, {});
    dna({ current: -1 });
    card(`<h2>Copy the DNA</h2>
      ${repaired ? `<div class="info">Before copying, <b>proofreading enzymes</b> checked the DNA. They found <b>${repaired}</b> base pair${repaired > 1 ? 's' : ''} that didn't fit (a mismatch) and repaired ${repaired > 1 ? 'them' : 'it'}.</div>` : ''}
      <p style="margin-top:0">Your DNA is built. Before a cell divides, it must copy its DNA so that each new cell gets a full set. First the two strands <b>unzip</b>: the base pairs come apart down the middle.</p>
      <div class="actions"><button class="btn" id="unzip">Unzip the DNA</button></div>
      <div id="copyArea" hidden>
        <p>Each old strand is now a <b>template</b>. Add the new base that pairs with each exposed base (the yellow <b>?</b>).</p>
        <div class="bases">${M.BASES.map(b => `<button data-base="${b}" style="background:${D.COL[b]}">${b}</button>`).join('')}</div>
      </div>
      <div class="feedback" id="fb" hidden></div>
      <div class="actions" id="after" hidden><button class="btn" id="rest">Copy the other 27 base pairs</button></div>`);
    $('unzip').addEventListener('click', () => {
      $('unzip').hidden = true; $('copyArea').hidden = false;
      S.rep = [null, null, null, null, null, null];
      drawRep();
    });
    $('card').querySelectorAll('[data-base]').forEach(b => b.addEventListener('click', () => repBase(b.dataset.base, b)));
    $('rest').addEventListener('click', copyRest);
  }
  function repNeed(i) {
    const code = strandOf(S.pairs.slice(0, 3));
    return i < 3 ? M.PAIR[code[i]] : code[i - 3];
  }
  function drawRep() {
    const next = S.rep.indexOf(null);
    $('dna').innerHTML = D.replication(strandOf(S.pairs.slice(0, 3)), S.rep, { next });
  }
  function repBase(b, btn) {
    const i = S.rep.indexOf(null); if (i < 0) return;
    const need = repNeed(i), against = i < 3 ? strandOf(S.pairs.slice(0, 3))[i] : M.complement(strandOf(S.pairs.slice(0, 3)))[i - 3];
    if (b !== need) return feedback(`${b} doesn't pair with ${against}. ${against} always pairs with ${M.PAIR[against]}.`, false, btn);
    S.rep[i] = b; drawRep();
    if (S.rep.indexOf(null) < 0) {
      feedback('Both copies of this gene match the original exactly. Each copy has one old strand and one new strand.', true);
      $('copyArea').hidden = true; $('after').hidden = false;
    } else feedback(`${against} pairs with ${b}.`, true);
  }
  function copyRest() {
    $('after').innerHTML = '';
    feedback('Done: two identical copies of all 30 base pairs. Now the cell can divide, and divide again…', true);
    $('dna').innerHTML = D.ladder(S.pairs, { current: -1, label: 'The copied DNA' });
    $('after').hidden = false;
    $('after').innerHTML = `<button class="btn" id="grow">Grow the face ▶</button>`;
    $('grow').addEventListener('click', cutScene);
  }

  // ── cut scene: cells divide, then the face draws in ────────────────────────
  function cutScene() {
    const strand = strandOf(S.pairs);
    const result = S.mode === 'mutate' ? M.decode(strand, S.intended) : { traits: S.intended, mutations: {}, notes: [] };
    S.result = result;
    card(`<h2>Growing your face</h2><p style="margin-top:0">Each time a cell divides, it copies all of its DNA first, so every new cell carries the same code.</p>
      <p class="cellcount" id="cellCount" aria-live="polite">Cells: 1</p>
      <div class="actions"><button class="btn ghost" id="skip">Skip ▶▶</button></div>`);
    $('skip').addEventListener('click', () => { stopTimers(); reveal(); });
    $('faceCap').textContent = 'Cells dividing…';
    const fw = $('face').closest('.facewrap');
    if (fw && fw.getBoundingClientRect().top < 0 || fw && fw.getBoundingClientRect().bottom > innerHeight) fw.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    if (reduceMotion) return reveal();
    const W = 400, H = 480, dpr = Math.min(2, window.devicePixelRatio || 1);
    $('face').innerHTML = `<canvas width="${W * dpr}" height="${H * dpr}" aria-label="Cells dividing"></canvas>`;
    const ctx = $('face').querySelector('canvas').getContext('2d'); ctx.scale(dpr, dpr);
    const layout = n => Array.from({ length: n }, (_, i) => {
      const r = n === 1 ? 0 : 150 * Math.sqrt((i + 0.5) / n), a = i * 2.39996;
      return [200 + r * Math.cos(a) * 0.86, 245 + r * Math.sin(a)];
    });
    const rad = n => n === 1 ? 52 : 140 / Math.sqrt(n);
    const GENS = 6, STEP = 800, FADE = 700;
    const t0 = performance.now();
    function frame(now) {
      const t = Math.max(0, now - t0);   // the first frame time can be a little before t0
      ctx.fillStyle = '#0b1322'; ctx.fillRect(0, 0, W, H);
      const g = Math.min(GENS, Math.floor(t / STEP)), f = Math.min(1, (t - g * STEP) / STEP), e = f * f * (3 - 2 * f);
      const n = 2 ** g, from = layout(Math.max(1, n / 2)), to = layout(n), rFrom = rad(Math.max(1, n / 2)), rTo = rad(n);
      const done = t > GENS * STEP;
      const fade = done ? Math.min(1, (t - GENS * STEP) / FADE) : 0;
      for (let i = 0; i < n; i++) {
        const p = g === 0 ? to[0] : from[Math.floor(i / 2)], q = to[i], k = done ? 1 : (g === 0 ? 1 : e);
        const x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k, r = (g === 0 ? rTo : rFrom * 0.8 + (rTo - rFrom * 0.8) * k) * (1 - fade * 0.3);
        ctx.globalAlpha = 1 - fade;
        ctx.fillStyle = S.skin; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#7a2a5e'; ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (fade > 0) {   // the cells settle into the shape of a head
        ctx.globalAlpha = fade; ctx.fillStyle = S.skin;
        ctx.beginPath(); ctx.ellipse(200, 260, 108, 150, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
      const cells = done ? 2 ** GENS : n;
      ctx.fillStyle = '#e6eefb'; ctx.font = '600 17px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`Cells: ${cells}   ·   DNA copies made: ${cells - 1}`, 200, 462);
      const cc = $('cellCount'); if (cc && cc.dataset.n != cells) { cc.dataset.n = cells; cc.textContent = `Cells: ${cells} · DNA copies made: ${cells - 1}`; }
      if (t < GENS * STEP + FADE) sceneId = requestAnimationFrame(frame);
      else drawIn(result);
    }
    sceneId = requestAnimationFrame(frame);
  }
  // Features appear one at a time on the template.
  function drawIn(result) {
    let k = 0;
    const order = FEATS.map(f => f.id);
    $('faceCap').textContent = 'The face grows, feature by feature…';
    timerId = setInterval(() => {
      k++;
      const t = {}, m = {};
      order.slice(0, k).forEach(id => { t[id] = result.traits[id]; if (result.mutations[id]) m[id] = result.mutations[id]; });
      face(t, m, {});
      if (k >= order.length) { clearInterval(timerId); timerId = null; setTimeout(reveal, 400); }
    }, 220);
  }

  // ── the result ───────────────────────────────────────────────
  function reveal() {
    stopTimers();
    const r = S.result;
    face(r.traits, r.mutations, { label: 'Your finished face' });
    $('faceCap').textContent = 'Your finished face, built from your DNA.';
    $('dna').innerHTML = D.ladder(S.pairs, { current: -1 });
    const noteFor = id => r.notes.find(n => n.feature === id);
    const rows = FEATS.map((f, i) => {
      const code = strandOf(S.pairs.slice(i * 3, i * 3 + 3)), got = f.options.find(o => o.id === r.traits[f.id]);
      if (S.mode !== 'mutate') return `<tr><td>${f.name}</td><td>${chips(code)}</td><td>${optLabel(f, got)}</td></tr>`;
      const want = f.options.find(o => o.id === S.intended[f.id]), n = noteFor(f.id);
      let what = `<span class="pill ok">${S.notes[f.id] === 'noChoice' ? 'As copied' : 'As chosen'}</span>`;
      if (n && n.type === 'unwanted') what = `<span class="pill unwanted">Different feature</span> You got <b>${n.got}</b> instead of ${n.wanted}: a changed base made another option's code.`;
      if (n && n.type === 'silent') what = '<span class="pill silent">Silent change</span> The third base changed, but this feature is the same.';
      if (n && n.type === 'mutation') { const mu = M.MUTATIONS[n.effect]; what = `<span class="pill ${mu.kind}">${mu.kind === 'harmful' ? 'Harmful' : 'Harmless'} mutation</span> <b>${mu.name}.</b> ${mu.text}`; }
      if (S.notes[f.id] === 'rushed') what += ' <span class="muted">(The clock ran out, so part of this gene was copied in a rush.)</span>';
      if (S.notes[f.id] === 'noChoice') what += ' <span class="muted">(The clock ran out before you chose, so a random option was copied.)</span>';
      return `<tr><td>${f.name}<br><span class="muted">wanted ${want.name.toLowerCase()} ${chips(want.code)}</span></td><td>${chips(code)}</td><td>${what}</td></tr>`;
    }).join('');
    const counts = { mutation: r.notes.filter(n => n.type === 'mutation').length, unwanted: r.notes.filter(n => n.type === 'unwanted').length, silent: r.notes.filter(n => n.type === 'silent').length };
    card(`<h2>Your face</h2>
      ${S.mode === 'mutate' ? `<p style="margin-top:0">Changed bases: <b>${counts.mutation}</b> mutation${counts.mutation === 1 ? '' : 's'}, <b>${counts.unwanted}</b> different feature${counts.unwanted === 1 ? '' : 's'}, <b>${counts.silent}</b> silent change${counts.silent === 1 ? '' : 's'}${S.repairedCount ? `, and <b>${S.repairedCount}</b> mismatch${S.repairedCount > 1 ? 'es' : ''} repaired by enzymes` : ''}.</p>`
                            : '<p style="margin-top:0">Every feature came from the code you built. Your copied DNA carries exactly the same code, so every cell in this face has it.</p>'}
      <table class="sum"><tr><th>Feature</th><th>Code</th><th>${S.mode === 'mutate' ? 'What happened' : 'Result'}</th></tr>${rows}</table>
      ${S.mode === 'mutate' ? EXPLAIN : `<div class="note"><b>In real life:</b> features like these are controlled by many genes, each thousands of bases long, plus the environment. This model uses one three-base code per feature to show the idea that the order of bases is a code.</div>`}
      <div class="actions"><button class="btn" id="again">${S.mode === 'mutate' ? 'Try the challenge again' : 'Build another face'}</button>
      ${S.mode === 'mutate' ? '' : '<button class="btn ghost" id="toMut">Try the mutation challenge</button>'}<button class="btn ghost" id="back">← Menu</button></div>`);
    $('again').addEventListener('click', () => start(S.mode));
    if ($('toMut')) $('toMut').addEventListener('click', () => start('mutate'));
    $('back').addEventListener('click', menu);
  }

  const EXPLAIN = `<details open class="info"><summary>How often do mutations happen, and how does the body deal with them?</summary>
    <ul>
      <li>A <b>mutation</b> is a change in the order of bases in DNA. Most happen by accident when DNA is copied. Others are caused by <b>mutagens</b> such as UV light, the chemicals in cigarette smoke, and radiation.</li>
      <li>DNA copying is very accurate. The copying enzyme makes about 1 mistake in every 100 000 bases, but <b>proofreading and repair enzymes</b> fix almost all of them. Only about 1 base in a billion is left wrong after each copy.</li>
      <li>Your DNA has about 3 billion base pairs, so each time a cell copies its DNA, only a few changes slip through. Each person is born with roughly 50 to 100 new mutations that neither parent had.</li>
      <li>Most mutations have <b>no effect</b>. They are in DNA that doesn't code for anything, or they are "silent" (like a changed third base here). A few are harmful, and a very few are helpful. Helpful ones are the raw material for evolution.</li>
      <li>A cell whose DNA is too badly damaged can destroy itself. Damage that isn't fixed can build up, and is one cause of cancer. That's one reason to wear sunscreen.</li>
      <li>Mutations in body cells are not passed on. Only mutations in <b>sex cells</b> (eggs and sperm) can be inherited by children.</li>
    </ul></details>`;

  // ── write the code for a given face ────────────────────────────────
  function startWrite() {
    S.target = M.randomTraits(); S.skin = M.SKIN[Math.floor(Math.random() * M.SKIN.length)].fill;
    face(S.target, {}, { label: 'The face to write a code for' });
    $('faceCap').textContent = 'Write the DNA code for this face.';
    writeStep(0);
  }
  function chartRows(fs, now) {
    return fs.map(f => f.options.map((o, j) => `<tr class="${f === now ? 'now' : ''}"><td>${j === 0 ? `<b>${f.name}</b>` : ''}</td><td>${optLabel(f, o)}</td><td>${chips(o.code)}</td></tr>`).join('')).join('');
  }
  function writeStep(i) {
    S.f = i;
    const f = FEATS[i];
    face(S.target, {}, { highlight: f.id });
    dna();
    card(`<div class="stepline">Gene ${i + 1} of ${FEATS.length} · mistakes: ${S.mistakes}</div>
      <h2 style="margin-top:6px">${f.name}</h2>
      <p style="margin-top:0">Look at the face's ${f.name.toLowerCase()}, find it in the chart, then add its three base pairs in order.</p>
      <table class="chart">${chartRows([f], f)}</table>
      <details style="margin-top:8px"><summary>Show the whole chart</summary><table class="chart">${chartRows(FEATS, f)}</table></details>
      <div class="tray" id="tray"></div>
      <div class="feedback" id="fb" hidden></div>
      <div class="actions"><button class="btn ghost" id="back">← Menu</button></div>`);
    buildTray();
    $('back').addEventListener('click', menu);
  }
  function placeWrite(top, bottom, btn) {
    const f = FEATS[S.f];
    if (M.PAIR[top] !== bottom) { S.mistakes++; return feedback(`${top} and ${bottom} don't fit together. A pairs with T, and C pairs with G.`, false, btn); }
    S.pairs.push({ top, bottom }); dna();
    const done = S.pairs.length - S.f * 3;
    if (done < 3) return feedback(`Added ${top}–${bottom}.`, true);
    const code = strandOf(S.pairs.slice(S.f * 3)), want = f.options.find(o => o.id === S.target[f.id]);
    if (code === want.code) {
      feedback(`Right: ${want.name.toLowerCase()} is ${want.code}.`, true);
      if (S.f + 1 < FEATS.length) setTimeout(() => writeStep(S.f + 1), 500); else setTimeout(writeDone, 500);
      return;
    }
    S.mistakes++;
    const made = f.options.find(o => o.code === code);
    S.pairs.length = S.f * 3; dna();
    feedback(made ? `${code} would make ${made.name.toLowerCase()}, but this face has a different ${f.name.toLowerCase()}. Those pairs were taken off. Try again.`
                  : `${code} isn't a code in the chart. Those pairs were taken off. Check the chart and try again.`, false, btn);
  }
  function writeDone() {
    face(S.target, {}, {});
    const m = S.mistakes;
    card(`<h2>Code complete</h2>
      <p style="margin-top:0">You wrote all 30 base pairs for this face with <b>${m}</b> mistake${m === 1 ? '' : 's'}. ${m === 0 ? 'Perfect!' : m <= 3 ? 'Well done.' : 'Try another face and aim for fewer mistakes.'}</p>
      <p>Top strand: ${FEATS.map((f, i) => chips(strandOf(S.pairs.slice(i * 3, i * 3 + 3)))).join(' ')}</p>
      <div class="actions"><button class="btn" id="again">Another face</button><button class="btn ghost" id="back">← Menu</button></div>`);
    $('again').addEventListener('click', () => start('write'));
    $('back').addEventListener('click', menu);
  }

  // ── match the DNA to the face ────────────────────────────────────
  function startMatch() { S.round = 0; S.score = 0; S.answerSlots = M.answerSlots(5, 3); $('dna').hidden = true; matchStep(); }
  function strandHtml(s) {
    return `<span class="code">${FEATS.map((f, i) => `<span class="trip" title="${f.name}">${s.substr(i * 3, 3).split('').map(b => `<b style="background:${D.COL[b]}">${b}</b>`).join('')}</span>`).join('')}</span>`;
  }
  function matchStep() {
    const R = M.matchRound(null, S.answerSlots[S.round]); S.match = R;
    S.skin = M.SKIN[Math.floor(Math.random() * M.SKIN.length)].fill;
    face(R.traits, {}, { label: 'Which DNA strand makes this face?' });
    $('faceCap').textContent = 'Which DNA strand makes this face?';
    card(`<div class="stepline">Face ${S.round + 1} of 5 · score ${S.score}</div>
      <h2 style="margin-top:6px">Which strand makes this face?</h2>
      <p style="margin-top:0">Each strand is read in threes, in this order: ${FEATS.map(f => f.name.toLowerCase()).join(', ')}.</p>
      <details><summary>Show the chart of codes</summary><table class="chart">${chartRows(FEATS, null)}</table></details>
      <div class="strands">${R.strands.map((s, i) => `<button class="strand" data-i="${i}"><b>Strand ${'ABC'[i]}</b><br>${strandHtml(s)}</button>`).join('')}</div>
      <div class="feedback" id="fb" hidden></div>
      <div class="actions"><button class="btn" id="next" hidden>Next face →</button><button class="btn ghost" id="back">← Menu</button></div>`);
    $('card').querySelectorAll('.strand').forEach(b => b.addEventListener('click', () => matchPick(+b.dataset.i)));
    $('next').addEventListener('click', () => { S.round++; if (S.round < 5) matchStep(); else matchDone(); });
    $('back').addEventListener('click', menu);
  }
  function matchPick(i) {
    const R = S.match; if (R.picked !== undefined) return; R.picked = i;
    const btns = $('card').querySelectorAll('.strand');
    btns[R.answer].classList.add('right');
    if (i === R.answer) { S.score++; feedback('Right! Every three-base code on that strand matches a feature of this face.', true); }
    else {
      btns[i].classList.add('wrong');
      const t = M.decode(R.strands[i]).traits;
      const diffs = FEATS.filter(f => t[f.id] !== R.traits[f.id]).map(f => {
        const a = f.options.find(o => o.id === t[f.id]), b = f.options.find(o => o.id === R.traits[f.id]);
        return `${f.name.toLowerCase()}: ${a.name.toLowerCase()} (${a.code}), not ${b.name.toLowerCase()}`;
      });
      feedback(`Not that one. Strand ${'ABC'[i]} would give ${diffs.join('; ')}. The right strand is ${'ABC'[R.answer]}.`, false);
    }
    $('next').hidden = false;
  }
  function matchDone() {
    card(`<h2>You matched ${S.score} out of 5</h2>
      <p style="margin-top:0">${S.score === 5 ? 'Perfect matching!' : 'Tip: check one feature at a time. Rule out any strand with a code that doesn\'t fit.'}</p>
      <div class="actions"><button class="btn" id="again">Play again</button><button class="btn ghost" id="back">← Menu</button></div>`);
    $('again').addEventListener('click', () => start('match'));
    $('back').addEventListener('click', menu);
  }

  // ── wiring ──────────────────────────────────────────────────
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => start(b.dataset.mode)));
  window.DnaFace = { get state() { return S; } };   // read-only handle for automated checks
  const startMode = new URLSearchParams(location.search).get('mode');
  if (['build', 'write', 'match', 'mutate'].includes(startMode)) start(startMode); else showView('menu');
})();
