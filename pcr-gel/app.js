// PCR and Gel Lab: page logic. Four stations: primers, PCR, gel, results.
(function () {
  'use strict';
  const M = window.PcrModel, D = window.PcrDraw;
  const $ = id => document.getElementById(id);
  const esc = D.esc;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CAPS = ['#e85d75', '#f2a541', '#4a9fd8', '#6cc070', '#b0b8c4', '#9b6be0'];
  const LADDER_CAP = '#333a48';
  const STEPS = [['primers', 'Design primers'], ['pcr', 'Run the PCR'], ['gel', 'Run the gel'], ['results', 'Read the results']];
  const MIN_PER_SECOND = 4;     // gel run: 1 second on screen = 4 minutes in the lab

  let S = null;
  let raf = null;

  // ── helpers ───────────────────────────────────────────────
  const lay = name => window.Layers && window.Layers.isOn(name);
  function stopAnim() { cancelAnimationFrame(raf); raf = null; }
  function fmtCopies(n) {
    if (n < 1) return '0';
    if (n < 10000) return Math.round(n).toLocaleString('en-AU');
    const e = Math.floor(Math.log10(n)), m = n / Math.pow(10, e);
    return m.toFixed(1) + ' × 10' + D.sup(e);
  }
  function region() { return M.REGIONS[S.regionId]; }
  function samples() { return S.case.samples; }
  function sampleById(id) { return id === 'ladder' ? { id: 'ladder', name: 'DNA ladder', short: 'Ladder' } : samples().find(s => s.id === id); }
  function capOf(id) { return id === 'ladder' ? LADDER_CAP : CAPS[samples().findIndex(s => s.id === id) % CAPS.length]; }
  function feedback(text, good, shakeEl) {
    const fb = $('fb'); if (!fb) return;
    fb.hidden = !text; fb.className = 'feedback ' + (good ? 'good' : 'bad'); fb.innerHTML = text || '';
    if (shakeEl && !reduceMotion) { shakeEl.classList.remove('shake'); void shakeEl.offsetWidth; shakeEl.classList.add('shake'); }
  }
  function primerDone(kind) {
    const p = S.primers[kind];
    return p.start != null && p.bases.join('') === M.primerNeeded(region(), kind, p.side, p.start);
  }
  function primersSnapshot() { return { fwd: { side: S.primers.fwd.side, start: S.primers.fwd.start }, rev: { side: S.primers.rev.side, start: S.primers.rev.start } }; }
  function fullPrimers(p) {
    const r = region();
    return { fwd: { ...p.fwd, bases: M.primerNeeded(r, 'fwd', p.fwd.side, p.fwd.start).split('') },
             rev: { ...p.rev, bases: M.primerNeeded(r, 'rev', p.rev.side, p.rev.start).split('') } };
  }
  function guide(html) { return S.guided ? `<div class="guide"><div class="gtag">Walkthrough</div>${html}</div>` : ''; }
  function nameOf(id) { return sampleById(id).name; }
  function bestPair() {
    const r = region(), p = S.primers;
    return Math.min(M.bestAnneal(M.topWindow(r, p.fwd.side, p.fwd.start)), M.bestAnneal(M.topWindow(r, p.rev.side, p.rev.start)));
  }
  function newGel() { return { wells: Array(D.GEL.wells).fill(null), loaded: Array(D.GEL.wells).fill(0), vmin: 0, voltage: 100, leadsOk: null, running: false, stained: false, view: 'room', selected: null, hover: -1, stopped: false }; }

  // ── menu and start ───────────────────────────────────────────
  function showMenu() {
    stopAnim(); S = null;
    $('menuView').hidden = false; $('labView').hidden = true; window.scrollTo(0, 0);
  }
  // opts: { guided, ready, seed }. Guided = fixed walkthrough case with ready-made primers and explanations.
  // Otherwise a random case (seeded, so a teacher can share it with ?seed=).
  function start(caseId, opts) {
    stopAnim();
    opts = opts || {};
    const guided = !!opts.guided;
    const seed = guided ? 0 : (opts.seed || 1 + Math.floor(Math.random() * 99999));
    const c = guided ? M.walkthroughCase(caseId) : M.makeCase(caseId, seed);
    const ready = guided || !!opts.ready;
    S = { caseId, case: c, guided, seed, regionIdx: 0, regionId: c.regions[0], ready,
          primers: { fwd: { side: 'L', start: null, bases: [] }, rev: { side: 'R', start: null, bases: [] } },
          active: 'fwd', hover: null, bad: null,
          settings: { denature: 90, anneal: 66, extend: 64, cycles: 20 },
          pcr: null, gel: newGel(), lastWells: null, answers: {}, station: 'primers', tube: c.samples[0].id };
    if (ready) S.primers = fullPrimers(M.readyPrimers(S.regionId));
    $('menuView').hidden = true; $('labView').hidden = false;
    go('primers');
  }
  function go(station) {
    stopAnim();
    S.station = station;
    renderSteps();
    ({ primers: renderPrimers, pcr: renderPcr, gel: renderGel, results: renderResults, final: renderFinal })[station]();
    if (window.Layers) window.Layers.refresh();
    window.scrollTo(0, 0);
  }
  function renderSteps() {
    const idx = STEPS.findIndex(s => s[0] === S.station);
    const regionTag = S.case.regions.length > 1 ? ` · ${region().name}` : '';
    $('steps').innerHTML = `<span class="done" style="cursor:pointer" id="toMenu">← Cases</span>` +
      STEPS.map((s, i) => `<span class="${i === idx ? 'now' : (i < idx || S.station === 'final') ? 'done' : ''}">${i + 1}. ${s[1]}</span>`).join('') +
      `<span class="done">${esc(S.case.title)}${regionTag}</span>` +
      (S.guided ? '<span class="done">Guided walkthrough</span>' : `<span class="done" title="Teachers: add ?case=${S.caseId}&amp;seed=${S.seed} to the address to give a class this same case">Case ${S.seed}</span>`);
    $('toMenu').addEventListener('click', showMenu);
  }

  // ── 1. Primers ─────────────────────────────────────────────
  function renderPrimers() {
    const partner = S.regionIdx > 0;
    const ready = S.ready || partner;
    $('station').innerHTML = `
      <div class="stage"><div id="strip"></div><div class="stagecap" id="stripCap"></div></div>
      <div class="card mt">
        ${partner ? `<h2>${esc(region().name)}: your lab partner's primers</h2>
          <p style="margin-top:0">Region 1 could not tell everyone apart, so the lab tests a second region. Its repeat is a different length. Your lab partner has already designed the primers. Check that they sit on either side of the target and point towards it, then run the PCR.</p>`
        : `<h2>Design two primers</h2>
          <p style="margin-top:0">${esc(S.case.intro)}</p>
          <p>The purple <b>target</b> is a stretch of DNA where a short sequence repeats. The number of repeats differs between people, so the copied piece is a different length in different people. To copy only this region, you need two <b>primers</b>: short single strands of DNA that stick next to the target and show the polymerase enzyme where to start copying. New DNA is always added in the direction of the green arrow.</p>`}
        ${primerGuide()}
        ${ready ? '' : `
          <div class="ptabs" id="ptabs"></div>
          <p id="pstep" style="margin:4px 0"></p>
          <div class="bases" id="bases">${M.BASES.map(b => `<button data-b="${b}" style="background:${D.COL[b]}" aria-label="Add base ${b}">${b}</button>`).join('')}<button data-b="back" style="background:#6b7480;width:auto;padding:0 12px;font-size:1rem">⌫ Undo</button></div>
          <p class="muted" style="margin:0;font-size:.88rem">You can also type A, T, C or G on the keyboard.</p>`}
        <div id="fb" class="feedback" hidden></div>
        <div class="maths" data-layer="maths"><b>Why G and C matter:</b> a G–C base pair is held by three hydrogen bonds and an A–T pair by two. A primer with more G and C holds on more tightly, so it stays stuck at a higher temperature. In this model, best annealing temperature ≈ 40 + 36 × (fraction of bases that are G or C). Real primers are longer, and labs use a more careful formula, but the idea is the same: the anneal step must be cool enough for <i>both</i> primers.</div>
        <details id="chal" ${ready ? 'hidden' : ''}><summary>Challenge: write the reverse primer the way a lab orders it</summary>
          <p>Primer sequences are always written from the 5′ end to the 3′ end. On the picture, the reverse primer runs 3′ to 5′ from left to right. Write it 5′ → 3′:</p>
          <p><input id="r53" class="mono" maxlength="8" size="12" autocomplete="off" spellcheck="false"> <button class="btn small" id="r53go">Check</button> <span id="r53fb"></span></p>
        </details>
        <div class="actions">
          <button class="btn" id="next" disabled>Next: run the PCR →</button>
          ${ready ? '' : '<button class="btn ghost" id="hint" hidden>Check my primers</button><button class="linkbtn" id="useReady">Use ready-made primers instead</button>'}
        </div>
        <div id="hints"></div>
      </div>`;
    const svgBox = $('strip');
    svgBox.addEventListener('click', e => { if (!ready) stripClick(e, false); });
    svgBox.addEventListener('mousemove', e => { if (!ready) stripClick(e, true); });
    svgBox.addEventListener('mouseleave', () => { S.hover = null; drawStrip(); });
    if (!ready) {
      $('bases').querySelectorAll('button').forEach(b => b.addEventListener('click', () => b.dataset.b === 'back' ? undoBase() : addBase(b.dataset.b)));
      $('useReady').addEventListener('click', () => { S.primers = fullPrimers(M.readyPrimers(S.regionId)); S.ready = true; S.pcr = null; S.gel = newGel(); renderPrimers(); window.Layers && window.Layers.refresh(); });
      $('hint').addEventListener('click', showHints);
      $('r53go').addEventListener('click', checkR53);
    }
    $('next').addEventListener('click', () => go('pcr'));
    updatePrimerUI();
  }
  function primerGuide() {
    if (!S.guided) return '';
    const r = region(), p = S.primers;
    const f = M.topWindow(r, p.fwd.side, p.fwd.start), rv = M.topWindow(r, p.rev.side, p.rev.start);
    const f53 = M.primer5to3(r, 'fwd', p.fwd.side, p.fwd.start), r53 = M.primer5to3(r, 'rev', p.rev.side, p.rev.start);
    const gcN = s => s.split('').filter(b => b === 'G' || b === 'C').length;
    return guide(`<b>Why these primers?</b> A lab would order them as forward <span class="mono">5′-${f53}-3′</span> and reverse <span class="mono">5′-${r53}-3′</span>.
      <ol>
        <li><b>They sit on either side of the target.</b> The polymerase only copies DNA that lies between the two primers, so the copied piece always includes the repeat. Its length then depends on how many repeats each person has.</li>
        <li><b>They point towards each other.</b> New DNA is only added in the direction of each green arrow (onto the primer's 3′ end). Copying from the forward primer runs right, across the target, and copying from the reverse primer runs left. If either pointed away, the target would never be copied.</li>
        <li><b>Each one pairs with one strand.</b> The forward primer pairs with the bottom strand and the reverse primer with the top strand, using A–T and C–G. A primer only sticks where its bases match.</li>
        <li><b>Half their bases are G or C</b> (${gcN(f)} of 8 and ${gcN(rv)} of 8). A G–C pair has three hydrogen bonds and an A–T pair has two, so G and C make a primer hold on more tightly. These two both hold best at about ${M.bestAnneal(f)} °C, so one anneal temperature suits both. Remember this number for the next station.</li>
        <li><b>Real primers are 18 to 25 bases long</b> so they match only one place in the 3 billion base pairs of human DNA. Here they are 8 bases so they fit on the screen.</li>
      </ol>`);
  }
  function drawStrip() {
    if (!$('strip')) return;
    const ready = S.ready || S.regionIdx > 0;
    $('strip').innerHTML = D.strip(region(), { fwd: S.primers.fwd, rev: S.primers.rev, active: ready ? null : S.active, labels: lay('labels'), numbers: lay('numbers'), hover: S.hover, bad: S.bad });
    const bothDone = primerDone('fwd') && primerDone('rev');
    $('stripCap').textContent = ready ? 'The two primers (yellow) are already in place. Green arrows show which way new DNA is added.'
      : bothDone ? 'Both primers built. Green arrows show which way the polymerase will add new DNA.'
      : S.active === 'fwd' ? 'Forward primer: it pairs with the bottom strand. Click the DNA where it should stick.' : 'Reverse primer: it pairs with the top strand. Click the DNA where it should stick.';
  }
  function stripClick(e, hoverOnly) {
    const svg = $('strip').querySelector('svg'); if (!svg) return;
    const r = svg.getBoundingClientRect();
    const vx = (e.clientX - r.left) * D.STRIP.w / r.width;
    const hit = D.stripHit(region(), vx);
    if (hoverOnly) { const k = hit ? hit.side + hit.idx : ''; if (k !== (S.hover ? S.hover.side + S.hover.idx : '')) { S.hover = hit; drawStrip(); } return; }
    if (!hit) return;
    const p = S.primers[S.active];
    p.side = hit.side; p.start = M.clampStart(hit.idx); p.bases = []; S.bad = null;
    S.pcr = null; S.gel = newGel();
    feedback(`Now build the ${S.active === 'fwd' ? 'forward' : 'reverse'} primer: add the base that pairs with each base on the ${S.active === 'fwd' ? 'bottom' : 'top'} strand, from left to right.`, true);
    updatePrimerUI();
  }
  function addBase(b) {
    const kind = S.active, p = S.primers[kind];
    if (p.start == null) { feedback('First click the DNA where this primer should stick.', false, $('strip')); return; }
    const need = M.primerNeeded(region(), kind, p.side, p.start);
    const i = p.bases.length;
    if (i >= M.PRIMER_LEN) return;
    if (b !== need[i]) {
      const strandBase = kind === 'fwd' ? M.PAIR[M.topWindow(region(), p.side, p.start)[i]] : M.topWindow(region(), p.side, p.start)[i];
      S.bad = { kind, idx: i }; drawStrip();
      feedback(`${b} does not pair with the <b>${strandBase}</b> on the ${kind === 'fwd' ? 'bottom' : 'top'} strand. Remember: A pairs with T, and C pairs with G.`, false, $('bases'));
      return;
    }
    S.bad = null; p.bases.push(b);
    if (p.bases.length === M.PRIMER_LEN) {
      const other = kind === 'fwd' ? 'rev' : 'fwd';
      feedback(`${kind === 'fwd' ? 'Forward' : 'Reverse'} primer built.${primerDone(other) ? ' Both primers are ready.' : ` Now place the ${other === 'fwd' ? 'forward' : 'reverse'} primer.`}`, true);
      if (!primerDone(other)) S.active = other;
    } else feedback('', true);
    updatePrimerUI();
  }
  function undoBase() { const p = S.primers[S.active]; p.bases.pop(); S.bad = null; feedback('', true); updatePrimerUI(); }
  function updatePrimerUI() {
    drawStrip();
    const both = primerDone('fwd') && primerDone('rev');
    $('next').disabled = !both;
    if ($('ptabs')) {
      $('ptabs').innerHTML = ['fwd', 'rev'].map(k => `<button data-k="${k}" aria-pressed="${S.active === k}">${k === 'fwd' ? 'Forward primer' : 'Reverse primer'} ${primerDone(k) ? '<span class="ok">✓</span>' : ''}</button>`).join('');
      $('ptabs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.active = b.dataset.k; S.bad = null; feedback('', true); updatePrimerUI(); }));
      const p = S.primers[S.active];
      $('pstep').innerHTML = p.start == null ? `<b>Step 1:</b> click the DNA where the ${S.active === 'fwd' ? 'forward' : 'reverse'} primer should stick (it covers ${M.PRIMER_LEN} bases).`
        : primerDone(S.active) ? `<b>Done.</b> Click somewhere else on the DNA to move this primer, or pick the other primer above.`
        : `<b>Step 2:</b> add base ${p.bases.length + 1} of ${M.PRIMER_LEN}.`;
      $('hint').hidden = !both;
    }
  }
  function showHints() {
    const r = region(), p = S.primers, out = [];
    const arr = M.arrangement(p);
    const bf = M.bestAnneal(M.topWindow(r, p.fwd.side, p.fwd.start)), br = M.bestAnneal(M.topWindow(r, p.rev.side, p.rev.start));
    if (arr === 'none') out.push('Follow the green arrows. New DNA is only added in the direction each arrow points. Will the copying from the two primers meet with the target in between?');
    if (arr === 'same-side') out.push('Both primers are on the same side of the target. Will the piece between them include the repeat that differs between people?');
    if (Math.min(M.gc(M.topWindow(r, p.fwd.side, p.fwd.start)), M.gc(M.topWindow(r, p.rev.side, p.rev.start))) < 0.375) out.push('Count the G and C bases. One primer is mostly A and T, so it only holds on at a low temperature.');
    if (Math.abs(bf - br) >= 9) out.push('Your two primers need very different temperatures to stick. Both have to stick in the same anneal step.');
    $('hints').innerHTML = `<div class="info">${out.length ? '<b>Things to think about:</b><ul class="tight">' + out.map(t => `<li>${t}</li>`).join('') + '</ul>' : '<b>These primers look good.</b> Switch on <i>Numbers</i> to see the temperature they like for the anneal step.'}</div>`;
  }
  function checkR53() {
    const p = S.primers.rev;
    if (!primerDone('rev')) { $('r53fb').textContent = 'Build the reverse primer first.'; return; }
    const want = M.primer5to3(region(), 'rev', p.side, p.start), got = $('r53').value.toUpperCase().replace(/[^ATCG]/g, '');
    $('r53fb').innerHTML = got === want ? '<b style="color:var(--good)">Correct.</b> Read the primer from its 5′ end, which is on the right.'
      : got === p.bases.join('') ? '<b style="color:var(--bad)">Not yet.</b> That is left to right. Which end of the reverse primer is 5′?' : '<b style="color:var(--bad)">Not yet.</b> Check the 5′ and 3′ labels (switch on Labels).';
  }

  // ── 2. PCR ─────────────────────────────────────────────────
  function renderPcr() {
    const st = S.settings;
    const sl = (id, label, min, max, hint) => `<div class="sl"><label for="${id}">${label} <output id="${id}O">${st[id]}${id === 'cycles' ? '' : ' °C'}</output></label>
      <input type="range" id="${id}" min="${min}" max="${max}" value="${st[id]}"><div class="hint">${hint}</div></div>`;
    $('station').innerHTML = `
      <div class="twocol">
        <div class="stage"><canvas id="cyc"></canvas><div class="stagecap">The tubes: one for each sample. The block heats and cools them for every cycle.</div></div>
        <div class="stage"><canvas id="mol"></canvas><div class="stagecap">Up close inside one tube.</div></div>
      </div>
      <div class="card mt">
        <h2>Set the thermal cycler</h2>
        <p style="margin-top:0">Each tube holds the person's DNA, your two primers, free nucleotides (A, T, C and G) and <b>Taq polymerase</b>, an enzyme from bacteria that live in hot springs. Every cycle has three steps. Set a temperature for each step and choose how many cycles to run.</p>
        <ul class="tight">
          <li><b>Denature:</b> heat until the hydrogen bonds break and the two strands separate.</li>
          <li><b>Anneal:</b> cool so the primers can stick (by base pairing) to the single strands. Too hot and they cannot stay stuck; too cool and they also stick where the match is only partly right.</li>
          <li><b>Extend:</b> Taq polymerase adds nucleotides to the end of each primer, building a new strand. Taq works fastest at the temperature of its hot spring.</li>
        </ul>
        ${pcrGuide()}
        ${S.guided ? '' : `<details><summary>Stuck? Hints about the temperatures</summary><ul class="tight">
          <li>The strands come apart properly above about 94 °C.</li>
          <li>The anneal step should be a few degrees below the temperature your primers hold best at (switch on <i>Numbers</i> at the primer station to see it).</li>
          <li>Taq comes from <i>Thermus aquaticus</i>, a bacterium in hot springs at about 70 °C.</li>
          <li>Each cycle can double the copies. A tiny trace of DNA needs more doublings before there is enough to see.</li></ul></details>`}
        <div class="sliders">
          ${sl('denature', 'Denature', 80, 100, 'Separates the strands')}
          ${sl('anneal', 'Anneal', 40, 75, 'Primers stick')}
          ${sl('extend', 'Extend', 50, 80, 'Taq builds new strands')}
          ${sl('cycles', 'Number of cycles', 5, 40, 'Each cycle can double the copies')}
        </div>
        <div class="readouts">
          <div class="readout"><div class="k">Cycle</div><div class="v" id="roCycle">0</div></div>
          <div class="readout"><div class="k">Copies of the target in <select id="tube">${samples().map(s => `<option value="${s.id}" ${s.id === S.tube ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div><div class="v" id="roCopies">–</div></div>
          <div class="readout" data-layer="numbers"><div class="k">DNA made (ng per µL)</div><div class="v" id="roConc">0</div><div class="conc"><div id="concBar"></div></div></div>
        </div>
        <div class="actions">
          ${S.guided ? '<button class="btn ghost" id="checkSet">Check my settings</button>' : ''}
          <button class="btn" id="run">▶ Start PCR</button>
          <button class="btn ghost" id="skip" hidden>Skip to the end</button>
          <button class="btn" id="next" hidden>Next: run the gel →</button>
          <button class="btn ghost" id="back">← Primers</button>
        </div>
        <div id="fb" class="feedback" hidden></div>
        <div id="setCheck"></div>
        <div data-layer="graph" class="mt"><h3>Copies after each cycle</h3><canvas id="amp" style="width:100%;max-width:620px;display:block"></canvas>
          <p class="muted" style="font-size:.88rem">The coloured line is the tube picked in the drop-down above; the grey lines are the other tubes. The scale goes up in powers of ten. A straight rising line means the copies double every cycle; the curve flattens once the primers and nucleotides start to run out.</p>
          <h3>Temperature during two cycles</h3><canvas id="tgraph" style="width:100%;max-width:620px;display:block"></canvas></div>
        <div class="maths" data-layer="maths"><b>Doubling:</b> if every copy is copied in every cycle, copies after <i>n</i> cycles = starting copies × 2<sup><i>n</i></sup>. After 30 cycles one piece becomes 2<sup>30</sup> ≈ 1.07 × 10⁹ pieces. Real tubes are not perfect: copies = starting copies × (1 + <i>E</i>)<sup><i>n</i></sup>, where <i>E</i> is the fraction copied each cycle (about 0.9 to 0.95 in a good PCR) <span id="effLine"></span>.</div>
      </div>`;
    ['denature', 'anneal', 'extend', 'cycles'].forEach(id => $(id).addEventListener('input', e => {
      S.settings[id] = +e.target.value; $(id + 'O').textContent = S.settings[id] + (id === 'cycles' ? '' : ' °C');
      if (S.pcr) { S.pcr = null; S.gel = newGel(); $('next').hidden = true; $('run').textContent = '▶ Start PCR'; feedback('Settings changed. Run the PCR again to see what they do.', true); }
      drawPcrStill();
    }));
    $('tube').addEventListener('change', e => { S.tube = e.target.value; drawPcrStill(); });
    $('run').addEventListener('click', runPcr);
    if ($('checkSet')) $('checkSet').addEventListener('click', showSettingCheck);
    $('skip').addEventListener('click', () => { if (S.anim) S.anim.skip = true; });
    $('next').addEventListener('click', () => go('gel'));
    $('back').addEventListener('click', () => go('primers'));
    drawPcrStill();
  }
  function pcrGuide() {
    if (!S.guided) return '';
    const best = bestPair(), trace = S.caseId === 'forensic';
    return guide(`<b>Suggested settings, and why</b>. Set the sliders yourself, then use <i>Check my settings</i> before you start.
      <table>
        <tr><th>Denature</th><td><b>94–96 °C</b></td><td>Heat breaks the hydrogen bonds between the base pairs, so the two strands come apart and each can be copied. Below about 90 °C many strands stay stuck together.</td></tr>
        <tr><th>Anneal</th><td><b>about ${best - 5}–${best - 1} °C</b></td><td>Your primers hold best at about ${best} °C, so cool to a few degrees below that. Too hot (above about ${best + 3} °C) and the primers cannot stay stuck, so nothing is copied. Too cool (below about ${best - 8} °C) and they also stick where the match is only partly right, which copies the wrong pieces and adds extra bands.</td></tr>
        <tr><th>Extend</th><td><b>72 °C</b></td><td>Taq polymerase comes from <i>Thermus aquaticus</i>, a bacterium that lives in hot springs. It works fastest at about 72 °C, and it survives the 95 °C steps that would destroy most enzymes. Far from 72 °C it builds new strands slowly.</td></tr>
        <tr><th>Cycles</th><td><b>28–32</b></td><td>Each cycle doubles the copies: 30 cycles turns one piece into about a billion (2³⁰). ${trace ? 'The crime-scene drop starts with much less DNA than the cheek swabs, so it needs a few extra cycles to catch up (each 3 cycles is about 8 times more).' : 'A cheek swab gives plenty of DNA, but it still needs about 25 cycles before a band can be seen.'} More than about 35 cycles lets copying errors build up.</td></tr>
      </table>`);
  }
  // Each setting against what its step needs. Used by the walkthrough check.
  function settingProblems() {
    const s = S.settings, best = bestPair(), out = [];
    out.push(s.denature >= 94 && s.denature <= 98 ? [true, `Denature ${s.denature} °C: hot enough to separate the strands.`] : [false, s.denature < 94 ? `Denature ${s.denature} °C: too cool. Many strands stay stuck together, so they can't be copied.` : `Denature ${s.denature} °C: hotter than needed. Even Taq slowly wears out this hot.`]);
    out.push(s.anneal > best + 2 ? [false, `Anneal ${s.anneal} °C: too hot for your primers (best about ${best} °C). They won't stay stuck, so little or nothing gets copied.`]
      : s.anneal < best - 8 ? [false, `Anneal ${s.anneal} °C: too cool. Primers will also stick where the match is only partly right, giving extra bands.`]
      : [true, `Anneal ${s.anneal} °C: cool enough for the primers to stick, but not so cool they stick in the wrong places.`]);
    out.push(Math.abs(s.extend - 72) <= 3 ? [true, `Extend ${s.extend} °C: right for Taq polymerase.`] : [false, `Extend ${s.extend} °C: Taq works best at about 72 °C. At this temperature it builds new strands slowly.`]);
    out.push(s.cycles < 27 ? [false, `${s.cycles} cycles: probably too few for every band to show, especially ${S.caseId === 'forensic' ? 'the small crime-scene sample' : 'any faint sample'}.`]
      : s.cycles > 35 ? [false, `${s.cycles} cycles: more than needed. Copying errors build up once the primers run low.`] : [true, `${s.cycles} cycles: enough doublings for clear bands.`]);
    return out;
  }
  function showSettingCheck() {
    const list = settingProblems();
    $('setCheck').innerHTML = `<div class="guide"><div class="gtag">Settings check</div><ul class="chk">${list.map(([ok, t]) => `<li class="${ok ? 'ok' : 'no'}">${esc(t)}</li>`).join('')}</ul>${list.every(x => x[0]) ? '<b>All good. Start the PCR.</b>' : (S.pcr ? 'Change the settings marked ✗, then run the PCR again.' : 'You can still run it to see what happens, then come back and fix it.')}</div>`;
  }
  function computePcr() {
    const results = {};
    samples().forEach(s => { results[s.id] = M.amplify(S.regionId, s, primersSnapshot(), S.settings); });
    return { results, settings: { ...S.settings }, primers: primersSnapshot() };
  }
  function tubeGlow(copies) { return Math.max(0, Math.min(1, (Math.log10(Math.max(1, copies)) - 9.5) / 3)); }
  function drawPcrFrame(c, phase, p, temp, step, data, time, idx) {
    const at = Math.min(idx == null ? c : idx, S.settings.cycles);
    const show = lay('labels');
    D.cycler($('cyc'), { temp, step, cycle: c, cycles: S.settings.cycles, labels: show, time,
      tubes: samples().map(s => ({ label: s.short, colour: capOf(s.id), glow: data ? tubeGlow(data.results[s.id].history[at]) : 0 })) });
    const res = data ? data.results[S.tube] : null;
    const copies = res ? res.history[at] : 0;
    D.molecules($('mol'), { phase, p, cycle: Math.max(1, c), rep: M.cycleReport(region(), primersSnapshot(), S.settings), primers: primersSnapshot(), labels: show,
      copiesText: res ? `${sampleById(S.tube).name}: ${fmtCopies(copies)} copies` : '',
      ratio: res && res.history[0] > 0 ? copies / res.history[0] : 1, ratioText: res && res.history[0] > 0 ? fmtCopies(copies / res.history[0]) : '' });
    $('roCycle').textContent = c;
    $('roCopies').textContent = res ? fmtCopies(copies) : '–';
    const conc = res && res.total > 0 ? res.ngPerUl * copies / res.total : 0;
    $('roConc').textContent = conc < 0.01 ? (conc > 0 ? '< 0.01' : '0') : conc.toFixed(conc < 1 ? 2 : 1);
    $('concBar').style.width = Math.min(100, conc / 50 * 100) + '%';
    if (lay('graph')) {
      const upto = data ? at : 0;
      D.ampGraph($('amp'), data ? samples().map(s => ({ id: s.id, label: s.name, colour: capOf(s.id), values: data.results[s.id].history.slice(0, upto + 1) })) : [], S.settings.cycles, S.tube);
      D.tempGraph($('tgraph'), S.settings);
    }
    if (lay('maths') && $('effLine')) {
      const rep = M.cycleReport(region(), primersSnapshot(), S.settings);
      $('effLine').innerHTML = lay('numbers') ? `. With your settings, <i>E</i> ≈ ${rep.efficiency.toFixed(2)} while there is plenty of primer` : '';
    }
  }
  function drawPcrStill() {
    if (S.pcr) drawPcrFrame(S.settings.cycles, 'fast', 1, 4, 'hold', S.pcr, 0);
    else drawPcrFrame(0, 'idle', 0, 25, '', null, 0);
  }
  function runPcr() {
    stopAnim();
    const data = computePcr();
    S.gel = newGel();
    const n = S.settings.cycles, slow = Math.min(3, n);
    const STEP = 1300, FAST = 160;
    const slowDur = slow * 3 * STEP, total = slowDur + (n - slow) * FAST;
    $('run').disabled = true; $('skip').hidden = false; $('next').hidden = true; feedback('', true);
    const names = ['denature', 'anneal', 'extend'], temps = [S.settings.denature, S.settings.anneal, S.settings.extend];
    S.anim = { skip: reduceMotion };
    const t0 = performance.now();
    const frame = now => {
      const el = Math.max(0, now - t0);     // first frame time can be slightly before t0
      if (el >= total || S.anim.skip) return finish();
      if (el < slowDur) {
        const k = Math.floor(el / STEP), c = Math.floor(k / 3) + 1, ph = k % 3, p = (el % STEP) / STEP;
        const target = temps[ph], from = ph === 0 ? (c === 1 ? 25 : temps[2]) : temps[ph - 1];
        const temp = from + (target - from) * Math.min(1, p * 4);
        drawPcrFrame(c, names[ph], p, temp, names[ph], data, now, ph === 2 && p > 0.85 ? c : c - 1);
      } else {
        const c = slow + Math.floor((el - slowDur) / FAST) + 1;
        const p = ((el - slowDur) % FAST) / FAST, ph = Math.min(2, Math.floor(p * 3));
        drawPcrFrame(Math.min(n, c), 'fast', 1, temps[ph], names[ph], data, now);
      }
      raf = requestAnimationFrame(frame);
    };
    const finish = () => {
      stopAnim(); S.pcr = data; S.anim = null;
      drawPcrFrame(n, 'fast', 1, 4, 'hold', data, 0);
      $('run').disabled = false; $('run').textContent = '↻ Run again'; $('skip').hidden = true; $('next').hidden = false;
      const weak = samples().filter(s => s.copies > 0 && Math.max(0, ...M.laneBands(data.results[s.id]).filter(b => !b.stray).map(b => M.brightness(b.ng))) < 0.1);
      if (weak.length) feedback(`PCR finished, but ${weak.length === samples().filter(s => s.copies > 0).length ? 'none of the tubes' : 'some tubes (' + weak.map(s => s.name).join(', ') + ')'} made enough copies to see on a gel. Pick a tube in the drop-down to compare copies. ${S.guided ? 'Use <i>Check my settings</i> to find out why.' : 'Think about which step is not working: check each temperature against what that step needs (see the hints above), and the number of cycles.'}`, false);
      else feedback(`PCR finished: ${n} cycles. Every tube has made enough copies for the gel.${S.guided && S.caseId === 'forensic' ? ' Use the drop-down to compare the crime-scene tube with a suspect\'s: it started with less DNA, so it has fewer copies.' : ''}`, true);
      if (S.guided) showSettingCheck();
    };
    raf = requestAnimationFrame(frame);
  }

  // ── 3. Gel ─────────────────────────────────────────────────
  function renderGel() {
    const g = S.gel;
    const rack = [{ id: 'ladder', name: 'DNA ladder (sizes)' }].concat(samples());
    $('station').innerHTML = `
      <div class="gelgrid">
        <div class="stage"><canvas id="gel" class="gelcanvas"></canvas><div class="stagecap" id="gelCap"></div></div>
        <div class="card">
          <h2>Run the gel</h2>
          ${guide(`<b>What to do, and why</b><ol>
            <li><b>Load the ladder in the first well</b>, then one sample per well, with the negative control last. The ladder is a mix of DNA pieces of known sizes to measure against. The negative control has no DNA, so its lane should stay empty; a band there would mean something was contaminated.</li>
            <li><b>Black (−) lead at the wells end.</b> DNA has a negative charge (from the phosphate groups in its backbone), so it moves towards the positive electrode. With the red (+) lead at the far end, the DNA runs down the gel. Labs remember it as "run to red".</li>
            <li><b>100 V</b> is a good choice. A higher voltage is faster but heats the gel and makes bands fuzzy.</li>
            <li><b>Stop when the blue dye is about three-quarters of the way down</b> (about 45 mm on the ruler you get with <i>Numbers</i>). Too short and the bands are bunched near the wells; too long and the smallest pieces run off the end.</li>
            <li><b>Stain, then look under blue light.</b> DNA is colourless. The stain sticks to DNA and glows under blue light, so the bands appear.</li></ol>`)}
          <h3>1. Load the wells</h3>
          <p style="margin-top:0">Pick a tube, then click a well. The sample has a blue loading dye in it so you can see it go in. The <b>ladder</b> is a mix of DNA pieces of known sizes.</p>
          <div class="rack" id="rack">${rack.map(s => `<button data-id="${s.id}" aria-pressed="${g.selected === s.id}"><span class="cap" style="background:${capOf(s.id)}"></span>${esc(s.name)}</button>`).join('')}</div>
          <div class="wells" id="wellList"></div>
          <div class="actions" style="margin-top:6px">${S.lastWells ? '<button class="btn ghost small" id="same">Load the same as last time</button>' : ''}<button class="btn ghost small" id="newGel">Pour a new gel</button></div>
          <h3>2. Connect the leads</h3>
          <p style="margin-top:0">Think about the charge on a DNA molecule. Which lead should go at the end with the wells?</p>
          <div class="actions" style="margin-top:0"><button class="btn ghost small" data-lead="ok">Black (−) at the wells end</button><button class="btn ghost small" data-lead="bad">Red (+) at the wells end</button></div>
          <h3>3. Run</h3>
          <p style="margin-top:0">Voltage <select id="volt"><option value="50">50 V</option><option value="100">100 V</option><option value="150">150 V</option></select> &nbsp; Run time: <b id="runTime">0 min</b></p>
          <p class="muted" style="margin:0;font-size:.88rem">DNA has no colour, so you cannot see it while it runs. Watch the blue loading dye instead.</p>
          <div class="actions"><button class="btn" id="runGel">▶ Start the run</button></div>
          <h3>4. Stain and look</h3>
          <div class="actions" style="margin-top:0"><button class="btn" id="stain" disabled>Stain the gel and view under blue light</button><button class="btn ghost small" id="view" hidden></button></div>
          <div id="fb" class="feedback" hidden></div>
          <div class="actions"><button class="btn" id="next" disabled>Next: read the results →</button><button class="btn ghost" id="back">← PCR</button></div>
        </div>
      </div>`;
    $('volt').value = g.voltage;
    $('rack').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (g.stained || g.running || g.vmin) return gelLocked(); g.selected = b.dataset.id; $('rack').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); gelUI(); }));
    if ($('same')) $('same').addEventListener('click', () => { if (g.stained || g.running || g.vmin) return gelLocked(); S.lastWells.forEach((id, i) => { g.wells[i] = id; g.loaded[i] = id ? 1 : 0; }); gelUI(); });
    $('newGel').addEventListener('click', () => { stopAnim(); const v = g.voltage, lo = g.leadsOk; S.gel = newGel(); S.gel.voltage = v; S.gel.leadsOk = lo; renderGel(); window.Layers && window.Layers.refresh(); });
    document.querySelectorAll('[data-lead]').forEach(b => b.addEventListener('click', () => { if (g.running || g.vmin) return gelLocked(); g.leadsOk = b.dataset.lead === 'ok'; gelUI(); }));
    $('volt').addEventListener('change', e => { g.voltage = +e.target.value; gelUI(); });
    $('runGel').addEventListener('click', toggleRun);
    $('stain').addEventListener('click', () => { g.stained = true; g.view = 'blue'; S.lastWells = g.wells.slice(); gelUI(); feedback('The stain sticks to DNA and glows under blue light. Each glowing band is millions of copies of the same size.', true); });
    $('view').addEventListener('click', () => { g.view = g.view === 'blue' ? 'room' : 'blue'; gelUI(); });
    $('next').addEventListener('click', () => go('results'));
    $('back').addEventListener('click', () => go('pcr'));
    const cv = $('gel');
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * D.GEL.W / r.width, (e.clientY - r.top) * D.GEL.H / r.height]; };
    cv.addEventListener('mousemove', e => { const h = D.gelHit(...pos(e)); if (h !== g.hover) { g.hover = h; drawGel(); } });
    cv.addEventListener('mouseleave', () => { g.hover = -1; drawGel(); });
    cv.addEventListener('click', e => loadWell(D.gelHit(...pos(e))));
    gelUI();
  }
  function gelLocked() { feedback('This gel has already been run. Pour a new gel to load it again.', false); }
  function loadWell(i) {
    const g = S.gel;
    if (i < 0) return;
    if (g.stained || g.running || g.vmin) return gelLocked();
    if (!g.selected) { feedback('Pick a tube first, then click a well.', false, $('rack')); return; }
    g.wells[i] = g.selected; g.loaded[i] = 0;
    const t0 = performance.now();
    const step = now => { g.loaded[i] = reduceMotion ? 1 : Math.min(1, Math.max(0, now - t0) / 450); drawGel(); if (g.loaded[i] < 1) raf = requestAnimationFrame(step); else gelUI(); };
    raf = requestAnimationFrame(step);
    feedback('', true);
  }
  function gelLanes() {
    const g = S.gel;
    return g.wells.map((id, i) => {
      if (!id) return null;
      const bands = id === 'ladder' ? M.ladderBands() : (S.pcr ? M.laneBands(S.pcr.results[id]) : []);
      return { label: sampleById(id).short, colour: capOf(id), bands, loaded: g.loaded[i] };
    });
  }
  function drawGel(time) {
    const g = S.gel;
    D.gel($('gel'), { lanes: gelLanes(), vmin: g.vmin, leadsOk: g.leadsOk, voltage: g.voltage, running: g.running, stained: g.stained, view: g.view,
      labels: lay('labels'), numbers: lay('numbers'), time: time || 0, hover: g.hover });
  }
  function gelUI() {
    const g = S.gel; if (!$('gel')) return;
    drawGel();
    const loadedIds = g.wells.filter(Boolean);
    $('wellList').innerHTML = loadedIds.length ? 'Loaded: ' + g.wells.map((id, i) => id ? `well ${i + 1} ${esc(sampleById(id).short)}` : null).filter(Boolean).join(', ') : 'No wells loaded yet.';
    document.querySelectorAll('[data-lead]').forEach(b => { const on = g.leadsOk !== null && (b.dataset.lead === 'ok') === g.leadsOk; b.classList.toggle('ghost', !on); });
    $('runTime').textContent = Math.round(Math.abs(g.vmin) / g.voltage) + ' min';
    $('runGel').textContent = g.running ? '■ Stop the run' : g.vmin ? 'Run finished' : '▶ Start the run';
    $('runGel').disabled = !g.running && (!!g.vmin || g.stained);
    $('stain').disabled = g.running || !g.vmin || g.stained;
    $('view').hidden = !g.stained; $('view').textContent = g.view === 'blue' ? 'Switch to room light' : 'Switch to blue light';
    $('next').disabled = !g.stained;
    const d = M.dyeDistance(g.vmin);
    $('gelCap').textContent = g.stained ? (g.view === 'blue' ? 'Under blue light: stained DNA glows. Bands that travelled further are smaller pieces.' : 'Room light: the stain is invisible without blue light.')
      : g.running ? (g.leadsOk ? 'Running: the dye moves away from the wells.' : 'Running…') : g.vmin ? (d < 0 ? 'The dye moved out of the wells the wrong way and into the buffer.' : 'Run stopped.') : 'Gel in its tank of buffer, wells at the top.';
  }
  function toggleRun() {
    const g = S.gel;
    if (g.running) { g.running = false; stopAnim(); gelUI(); return; }
    if (!g.wells.some(Boolean)) { feedback('Load at least one well first.', false, $('rack')); return; }
    if (g.leadsOk === null) { feedback('Connect the leads first.', false); return; }
    if (g.loaded.some((l, i) => g.wells[i] && l < 1)) return;
    g.running = true; feedback('', true); gelUI();
    let last = performance.now();
    const step = now => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
      g.vmin += (g.leadsOk ? 1 : -1) * g.voltage * dt * MIN_PER_SECOND;
      const d = M.dyeDistance(g.vmin);
      if (d > M.GEL_MM + 12 || d < -10) {
        g.running = false; drawGel(now); gelUI();
        feedback(d < 0 ? 'The dye has gone out of the top of the wells into the buffer. Something is pulling the DNA the wrong way.' : 'The dye ran right off the end of the gel. Small pieces of DNA may have run off too.', false);
        return;
      }
      drawGel(now);
      if (Math.floor(g.vmin / g.voltage) !== Math.floor((g.vmin - g.voltage * dt * MIN_PER_SECOND) / g.voltage)) $('runTime').textContent = Math.round(Math.abs(g.vmin) / g.voltage) + ' min';
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  // ── 4. Results ─────────────────────────────────────────────
  function questionsFor() {
    const c = S.case, ri = S.regionIdx, nm = nameOf;
    const scene = c.samples[0];
    if (S.caseId === 'forensic' && ri === 0) return {
      id: 'f1', q: 'Compare the crime-scene lane with each suspect\'s lane. What does Region 1 show?',
      opts: [['sa', 'Only Suspect A matches the crime scene'], ['sb', 'Only Suspect B matches'], ['sc', 'Only Suspect C matches'], ['two', 'Two suspects match, so Region 1 cannot tell them apart'], ['none', 'Nobody matches']],
      right: 'two',
      why: `${nm(c.other)}'s bands do not all line up with the crime-scene bands, so ${nm(c.other)}'s DNA did not come from the scene. ${nm(c.culprit)} and ${nm(c.brother)} both have the same two bands as the scene. Many people share the same pair of sizes in one region, so one region is not enough. The lab tests another region.`,
      sizeOf: 'scene', sizeN: Math.min(...scene.alleles.r1), sizeText: 'the crime-scene sample\'s <b>lower</b> band (the smaller piece)',
      next: ['Next: test Region 2 →', () => nextRegion()],
    };
    if (S.caseId === 'forensic') {
      const odd = c.samples.find(s => s.id === c.brother).alleles.r2.find(n => !scene.alleles.r2.includes(n));
      return {
        id: 'f2', q: 'Using Region 1 and Region 2 together, whose DNA matches the crime-scene sample?',
        opts: [['sa', 'Suspect A'], ['sb', 'Suspect B'], ['sc', 'Suspect C'], ['two', 'Two of them'], ['none', 'Nobody']],
        right: c.culprit,
        why: `In Region 2, ${nm(c.culprit)} still matches both crime-scene bands. ${nm(c.brother)} shares only one band; the other is a different size, so ${nm(c.brother)} is excluded. Only ${nm(c.culprit)} matches in both regions.`,
        sizeOf: c.brother, sizeN: odd, sizeText: `${esc(nm(c.brother))}'s band in Region 2 that does <b>not</b> match the crime scene`,
        next: ['Finish: how sure can we be? →', () => go('final')],
      };
    }
    const other = c.father === 'ma' ? 'mb' : 'ma';
    return {
      id: 'p1', q: 'Which man could be the child\'s biological father?',
      opts: [['ma', 'Man A'], ['mb', 'Man B'], ['both', 'Either man'], ['neither', 'Neither man']],
      right: c.father || 'neither',
      why: 'The child has two bands, one from each parent. One of them lines up with a band of the mother\'s, so it came from her. The other band must have come from the biological father. ' +
        (c.father ? `${nm(c.father)} has a band at exactly that position. ${nm(other)} does not, so he is excluded.` : 'Neither man has a band at that position, so neither of them can be the biological father.'),
      sizeOf: 'child', sizeN: c.paternal, sizeText: 'the child\'s band that came from the <b>father</b> (the one that is not the mother\'s)',
      next: ['Finish: how sure can we be? →', () => go('final')],
    };
  }
  function nextRegion() {
    S.regionIdx = 1; S.regionId = S.case.regions[1];
    S.primers = fullPrimers(M.readyPrimers(S.regionId));
    S.pcr = null; S.gel = newGel(); S.gel.leadsOk = null;
    go('primers');
  }
  function diagnose() {
    const out = [], g = S.gel, rep = S.pcr ? M.cycleReport(region(), S.pcr.primers, S.pcr.settings) : null, set = S.pcr ? S.pcr.settings : S.settings;
    if (rep) {
      if (rep.arrangement === 'none') out.push(['The primers point away from each other (or overlap), so no copies of the target were made. The primers need to sit on either side of the target, pointing towards it.', 'primers']);
      if (rep.arrangement === 'same-side') out.push(['Both primers are on the same side of the target, so every person makes the same small piece without the repeat. It runs off the end of the gel.', 'primers']);
      if (rep.fD < 0.5) out.push([`The denature step (${set.denature} °C) was not hot enough to separate the strands properly. Above about 94 °C works well.`, 'pcr']);
      else if (rep.fD < 1 && set.denature < 94) out.push([`The denature step (${set.denature} °C) only separated some strands. A little hotter works better.`, 'pcr']);
      if (rep.fA < 0.5) out.push([`The anneal step (${set.anneal} °C) was too hot for the primers to stay stuck (best about ${Math.min(rep.bestF, rep.bestR)} °C for your primers).`, 'pcr']);
      if (rep.loose > 0) out.push([`The anneal step (${set.anneal} °C) was cool enough for a primer to stick where the match is only partly right, which makes extra bands.`, 'pcr']);
      if (rep.fE < 0.8) out.push([`Taq polymerase works best at about 72 °C. At ${set.extend} °C it built new strands slowly.`, 'pcr']);
      if (set.cycles > 35) out.push(['So many cycles let mistakes build up once the primers ran low, giving extra faint bands. 25 to 35 cycles is usual.', 'pcr']);
      const faint = samples().filter(s => s.copies > 0).some(s => { const b = M.laneBands(S.pcr.results[s.id]); return !b.length || Math.max(...b.map(x => M.brightness(x.ng))) < 0.15; });
      if (faint && rep.arrangement === 'spans' && rep.efficiency > 0.5) out.push([`${set.cycles} cycles did not make enough copies for every sample to show clearly. The crime-scene trace starts with the least DNA.`, 'pcr']);
    }
    if (g.leadsOk === false) out.push(['The leads were the wrong way round. DNA is negatively charged (phosphate groups), so it moves towards the positive (red) electrode. It went back out of the wells.', 'gel']);
    const d = M.dyeDistance(g.vmin);
    if (g.leadsOk && d < 25) out.push(['The gel was not run for long enough, so the bands are bunched up near the wells.', 'gel']);
    if (g.leadsOk && d > M.GEL_MM + 2) out.push(['The gel ran too long and the dye ran off the end. The smallest ladder bands ran off too.', 'gel']);
    if (g.voltage >= 150) out.push(['A high voltage heats the gel, which makes bands fuzzy.', 'gel']);
    if (!g.wells.includes('ladder')) out.push(['No ladder was loaded, so there is nothing to measure band sizes against.', 'gel']);
    const missing = samples().filter(s => s.copies > 0 && !g.wells.includes(s.id));
    if (missing.length) out.push([`Not every sample was loaded (missing: ${missing.map(s => s.name).join(', ')}).`, 'gel']);
    if (!g.wells.includes('neg')) out.push(['Tip: labs always run a negative control (no DNA). An empty lane shows nothing got contaminated.', 'gel']);
    return out;
  }
  function renderResults() {
    const Q = questionsFor(), prev = S.answers[Q.id] || {};
    const problems = diagnose();
    const serious = problems.filter(p => !p[0].startsWith('Tip:'));
    $('station').innerHTML = `
      <div class="gelgrid">
        <div class="stage"><canvas id="gel"></canvas><div class="stagecap">Your stained gel. Each lane is one well.</div></div>
        <div class="card">
          <h2>Read the results</h2>
          ${guide(`<b>How to read a gel.</b><ul>
            <li>Each lane is one sample. Each glowing band is millions of copies of one size of DNA. Smaller pieces slip through the gel faster, so they are further from the wells.</li>
            <li>Everyone has two copies of each region, one from each parent, so most people show two bands. One band means both copies are the same size.</li>
            <li>Two samples match only when <i>every</i> band lines up at the same height. One different band is enough to rule a person out.</li>
            <li>Check the controls: the ladder gives known sizes, and the negative control lane should be empty.${S.caseId === 'paternity' ? '' : ''}</li>
            ${S.caseId === 'paternity' ? '<li>For a family: each of the child\'s bands must be found in one parent. Find the band that came from the mother first; the other one came from the father.</li>' : ''}</ul>`)}
          <p style="margin-top:0"><b>${esc(Q.q)}</b></p>
          <div class="choices" id="choices">${Q.opts.map(([v, t]) => `<label><input type="radio" name="q" value="${v}" ${prev.choice === v ? 'checked' : ''}> <span>${esc(t)}</span></label>`).join('')}</div>
          <div class="actions" style="margin-top:4px"><button class="btn" id="check">Check my answer</button></div>
          <div id="fb" class="feedback" hidden></div>
          <div data-layer="numbers" class="mt">
            <h3>Measure a band</h3>
            <p style="margin-top:0">Use the ladder to estimate the size of ${Q.sizeText}, in base pairs (bp). Switch on <i>Graphs</i> for a size chart.</p>
            <p><input type="number" id="size" min="50" max="1500" step="1" value="${prev.size || ''}"> bp <button class="btn small" id="sizeGo">Check</button></p>
            <div id="sizeFb"></div>
          </div>
          <div data-layer="graph" class="mt"><h3>Ladder size chart</h3><canvas id="curve" style="width:100%;display:block"></canvas>
            <p class="muted" style="font-size:.88rem">Dots: the ladder bands on your gel. The red line marks where the band you are measuring stopped. Read across from where it meets the dashed line.</p></div>
          <div class="maths" data-layer="maths"><b>Why a log scale?</b> The distance a piece moves falls roughly in a straight line with the <i>logarithm</i> of its size: log₁₀(size) ≈ a − b × distance. So a piece 10 times bigger does not move 10 times less; it moves a fixed amount less. That is why the ladder bands bunch up near the wells.</div>
          ${serious.length ? `<details id="diag" class="mt" open><summary>My gel doesn't look right: help me check it</summary><ul class="tight">${problems.map(p => `<li>${esc(p[0])} <button class="linkbtn" data-fix="${p[1]}">Fix at the ${p[1] === 'primers' ? 'primers' : p[1] === 'pcr' ? 'PCR' : 'gel'} station</button></li>`).join('')}</ul></details>`
            : problems.length ? `<div class="info">${esc(problems[0][0])}</div>` : ''}
          <div class="actions"><button class="btn" id="next" ${prev.checked ? '' : 'hidden'}>${esc(Q.next[0])}</button><button class="btn ghost" id="back">← Gel</button></div>
        </div>
      </div>`;
    drawGel();
    $('check').addEventListener('click', () => {
      const v = (document.querySelector('input[name=q]:checked') || {}).value;
      if (!v) { feedback('Choose an answer first.', false, $('choices')); return; }
      const ok = v === Q.right;
      S.answers[Q.id] = { ...(S.answers[Q.id] || {}), choice: v, checked: true, right: ok };
      document.querySelectorAll('#choices label').forEach(l => { const val = l.querySelector('input').value; l.classList.toggle('right', val === Q.right); l.classList.toggle('wrong', val === v && !ok); });
      feedback((ok ? '<b>Yes.</b> ' : '<b>Not quite.</b> ') + esc(Q.why), ok);
      $('next').hidden = false;
    });
    $('sizeGo').addEventListener('click', () => checkSize(Q));
    document.querySelectorAll('[data-fix]').forEach(b => b.addEventListener('click', () => go(b.dataset.fix)));
    $('next').addEventListener('click', Q.next[1]);
    $('back').addEventListener('click', () => go('gel'));
    drawCurve(Q);
  }
  function targetBand(Q) {
    if (!S.pcr) return null;
    const bp = M.productSize(region(), S.pcr.primers, Q.sizeN);
    return M.laneBands(S.pcr.results[Q.sizeOf]).find(b => !b.stray && b.bp === bp) || null;
  }
  function checkSize(Q) {
    const b = targetBand(Q), v = +$('size').value, out = $('sizeFb');
    S.answers[Q.id] = { ...(S.answers[Q.id] || {}), size: v };
    const d = b ? M.distance(b.bp, S.gel.vmin) : -1;
    if (!b || !S.gel.wells.includes(Q.sizeOf) || M.brightness(b.ng) <= 0 || d < 0 || d > M.GEL_MM) { out.innerHTML = '<div class="info">That band is not visible on your gel, so it cannot be measured. Use the help list below to fix your gel and try again.</div>'; return; }
    if (!S.gel.wells.includes('ladder')) { out.innerHTML = '<div class="info">There is no ladder on this gel to compare with. Run a new gel with a ladder.</div>'; return; }
    if (!v) { out.innerHTML = '<div class="feedback bad">Type your estimate first.</div>'; return; }
    const err = Math.abs(v - b.bp) / b.bp;
    out.innerHTML = err <= 0.1 ? `<div class="feedback good"><b>Good estimate.</b> In this model the band is ${b.bp} bp. Anything within about 10% is a good reading from a gel.</div>`
      : `<div class="feedback bad"><b>Not quite.</b> Find the two ladder bands just above and below it. Is your band closer to one of them? ${lay('graph') ? '' : 'The size chart (Graphs) can help.'}</div>`;
  }
  function drawCurve(Q) {
    if (!$('curve') || !lay('graph')) return;
    const vmin = S.gel.vmin;
    const pts = S.gel.wells.includes('ladder') && S.gel.leadsOk ? M.LADDER.map(bp => ({ bp, d: M.distance(bp, vmin) })).filter(p => p.d >= 0 && p.d <= M.GEL_MM) : [];
    const b = targetBand(Q);
    const marks = b && S.gel.wells.includes(Q.sizeOf) && M.brightness(b.ng) > 0 && S.gel.leadsOk ? [{ d: M.distance(b.bp, vmin), label: 'your band' }].filter(m => m.d >= 0 && m.d <= M.GEL_MM) : [];
    D.curveGraph($('curve'), pts, marks);
  }

  // ── Finish ─────────────────────────────────────────────────
  function renderFinal() {
    const f = S.caseId === 'forensic';
    $('station').innerHTML = `<div class="card" style="max-width:900px">
      <h2>${f ? 'Case closed? How sure can we be?' : 'How sure can we be?'}</h2>
      ${f ? `<p style="margin-top:0"><b>A twist:</b> ${esc(nameOf(S.case.culprit))} and ${esc(nameOf(S.case.brother))} are brothers. Brothers and sisters get their DNA from the same two parents, so they often share bands. That is why Region 1 could not tell them apart.</p>
        <ul class="tight">
          <li>Real forensic labs test about 20 regions at once. The chance that two unrelated people match in all of them is tiny (usually less than one in a billion), but relatives match more often.</li>
          <li>A match shows the person's DNA was there. It does not show <i>when</i> or <i>how</i> it got there: DNA can be carried on objects or other people.</li>
          <li>A non-match is strong evidence: if the bands are different, the sample did not come from that person.</li>
        </ul>
        <h3>Discuss</h3>
        <ul class="tight">
          <li>Police keep DNA profiles in databases. Whose profiles should be stored, and for how long?</li>
          <li>"Familial searching" looks for relatives of an unknown person in a database. Is it fair to the relatives?</li>
          <li>A crime-scene trace has very little DNA and can be contaminated. Why did your lab run a negative control?</li>
        </ul>`
      : `<ul class="tight" style="margin-top:0">
          <li>Every child gets one copy of each region from each parent, so every band in the child must be found in the mother or the father.</li>
          <li><b>Excluding</b> a man is very strong evidence: if he does not have the band the child got from its father, he cannot be the father (apart from a rare mutation). Real labs want mismatches in at least two regions before they exclude someone; this model uses one region to keep it short.</li>
          <li><b>Including</b> a man only shows he <i>could</i> be the father. Real tests use about 20 regions and give a probability, often above 99.99%.</li>
        </ul>
        <h3>Discuss</h3>
        <ul class="tight">
          <li>Should anyone be able to buy a home paternity test? Whose consent should be needed?</li>
          <li>A test can reveal things a family did not expect. Who should get the results, and how?</li>
          <li>The same techniques diagnose inherited diseases. How is a diagnostic test different from a paternity test?</li>
        </ul>`}
      <div class="note">Remember: this was a simplified model. Real primers are longer, real cycles take minutes, and forensic labs use short repeats measured by capillary electrophoresis rather than a gel.</div>
      ${S.guided ? '<div class="info"><b>Ready for more?</b> Try <i>Do it yourself</i>: you design the primers, and every case has new results.</div>' : ''}
      <div class="actions">${S.guided ? '' : `<button class="btn" id="again">New ${f ? 'crime scene' : 'family'} (new results)</button>`}<button class="btn${S.guided ? '' : ' ghost'}" id="other">Try the ${f ? 'paternity' : 'forensic'} case</button><button class="btn ghost" id="menu">← All cases</button></div>
    </div>`;
    $('other').addEventListener('click', () => start(f ? 'paternity' : 'forensic', { guided: S.guided }));
    $('menu').addEventListener('click', showMenu);
    if ($('again')) $('again').addEventListener('click', () => start(S.caseId, { ready: S.ready }));
  }

  // ── wiring ─────────────────────────────────────────────────
  document.querySelectorAll('[data-case]').forEach(b => b.addEventListener('click', () => start(b.dataset.case, { guided: !!b.dataset.guided })));
  document.addEventListener('keydown', e => {
    if (!S || S.station !== 'primers' || S.ready || S.regionIdx > 0) return;
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.toUpperCase();
    if (M.BASES.includes(k)) { addBase(k); e.preventDefault(); }
    else if (e.key === 'Backspace') { undoBase(); e.preventDefault(); }
  });
  window.addEventListener('layerchange', () => {
    if (!S) return;
    if (S.station === 'primers') drawStrip();
    else if (S.station === 'pcr' && !raf) drawPcrStill();
    else if (S.station === 'gel' && !S.gel.running) gelUI();
    else if (S.station === 'results') { drawGel(); drawCurve(questionsFor()); }
  });
  window.addEventListener('resize', () => { if (S && S.station === 'pcr' && !raf) drawPcrStill(); });

  // teacher links: ?case=forensic|paternity, then &guided (walkthrough), &seed=1234 (a set random case), &ready (skip primer design)
  const q = new URLSearchParams(location.search);
  if (M.CASES[q.get('case')]) start(q.get('case'), { guided: q.has('guided'), ready: q.has('ready'), seed: parseInt(q.get('seed'), 10) || 0 });
})();
