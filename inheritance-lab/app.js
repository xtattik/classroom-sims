// Inheritance Lab: page logic for Punnett squares, pedigrees and breeding challenges.
(function () {
  'use strict';
  const M = window.InheritModel, D = window.InheritDraw;
  const $ = id => document.getElementById(id);
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROUNDS = { punnett: 6, pedigree: 5 };
  const PCTS = [0, 25, 50, 75, 100];
  let S = null;

  // ── helpers ──────────────────────────────────────────────────
  function showView(v) { $('menuView').hidden = v !== 'menu'; $('playView').hidden = v !== 'play'; window.scrollTo(0, 0); }
  function stage(html) { $('stage').innerHTML = html; }
  function card(html) { $('card').innerHTML = html; }
  function on(sel, ev, fn) { $('card').querySelectorAll(sel).forEach(el => el.addEventListener(ev, fn)); }
  function feedback(id, text, kind, shakeEl) {
    const fb = $(id); if (!fb) return;
    fb.hidden = !text; fb.className = 'feedback ' + (kind || 'info'); fb.innerHTML = text || '';
    if (shakeEl && !reduceMotion) { shakeEl.classList.remove('shake'); void shakeEl.offsetWidth; shakeEl.classList.add('shake'); }
  }
  function cap(s) { return s[0].toUpperCase() + s.slice(1); }
  function org(id) { return M.ORGS[id]; }
  function pic(o, g, size) { return D.organism(o, M.showsDom(g), { size }); }
  function phen(o, g) { return M.showsDom(g) ? org(o).dom : org(o).rec; }
  function menu() { S = null; showView('menu'); }
  function backBtn() { return '<button class="btn ghost" id="toMenu">← Menu</button>'; }
  function wireBack() { const b = $('toMenu'); if (b) b.addEventListener('click', menu); }
  function stepline(text) { return `<div class="stepline">${text}</div>`; }
  function miniSquare(g1, g2) {
    const sq = M.square(g1, g2);
    return `<table class="mini"><tr><th></th>${sq.top.map(t => `<th>${t}</th>`).join('')}</tr>${sq.side.map((s, r) => `<tr><th>${s}</th>${sq.boxes[r].map(b => `<td>${b}</td>`).join('')}</tr>`).join('')}</table>`;
  }
  function pctChoices(id) { return `<div class="choices" id="${id}">${PCTS.map(p => `<button class="choice" data-pct="${p}">${p}%</button>`).join('')}</div>`; }

  // ══ Punnett squares ═══════════════════════════════════════════════
  function startPunnett(level) {
    S = { kind: 'punnett', level, i: 0, score: 0, n: level === 4 ? 4 : 6 };
    showView('play');
    nextPunnett();
  }
  function nextPunnett() {
    if (S.i >= S.n) return punnettDone();
    S.slip = false;
    if (S.level === 4) return dihyStep();
    S.R = M.punnettRound(S.level);
    if (S.level === 3) return backStep();
    if (S.level === 2) { S.known = [false, false]; return parentsStep(); }
    S.known = [true, true];
    gridStep();
  }
  function roundLine() { return stepline(`Level ${S.level} · cross ${S.i + 1} of ${S.n} · right first time: ${S.score}`); }
  function parentsStage(extra) {
    const R = S.R, o = R.org;
    const one = (g, k, d) => `<div class="parent">${pic(o, g, 110)}<div class="gt">${S.known[k] ? g : '?'}</div><div class="who">${S.level === 2 ? cap(d) : `Parent ${k + 1}: ${phen(o, g)}`}</div></div>`;
    stage(`<h4>The cross: ${org(o).plural}, ${org(o).feature}</h4>
      <div class="parents">${one(R.p1, 0, R.d1)}<div class="times">×</div>${one(R.p2, 1, R.d2)}</div>
      <p class="cap">${org(o).letter} = ${org(o).dom} (dominant), ${org(o).letter.toLowerCase()} = ${org(o).rec} (recessive)</p>${extra || ''}`);
  }

  // Level 2: genotypes from words.
  function parentsStep() {
    const R = S.R, o = org(R.org);
    parentsStage();
    const row = (k, d) => `<h3>Parent ${k + 1} is ${d}.</h3><div class="choices" data-parent="${k}">${M.allThree(o.letter).map(g => `<button class="choice" data-g="${g}" aria-pressed="false">${g}</button>`).join('')}</div><div class="feedback" id="fbP${k}" hidden></div>`;
    card(`${roundLine()}<h2>What are the parents' genotypes?</h2>
      <p style="margin-top:0">${o.letter} is the dominant allele (${o.dom}) and ${o.letter.toLowerCase()} is the recessive allele (${o.rec}).</p>
      ${row(0, R.d1)}${row(1, R.d2)}
      <div class="actions"><button class="btn" id="checkP">Check</button>${backBtn()}</div>`);
    const picks = [null, null];
    on('[data-parent] .choice', 'click', e => {
      const b = e.currentTarget, k = +b.parentElement.dataset.parent;
      if (S.known[k]) return;
      picks[k] = b.dataset.g;
      b.parentElement.querySelectorAll('.choice').forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.remove('wrong'); });
    });
    $('checkP').addEventListener('click', () => {
      const want = [R.p1, R.p2];
      if (picks.some(p => p === null)) return feedback('fbP' + (picks[0] === null ? 0 : 1), 'Choose a genotype for this parent first.', 'info');
      [0, 1].forEach(k => {
        if (S.known[k]) return;
        const btn = $('card').querySelector(`[data-parent="${k}"] [data-g="${picks[k]}"]`);
        if (picks[k] === want[k]) { S.known[k] = true; btn.classList.add('right'); btn.parentElement.querySelectorAll('.choice').forEach(x => { x.disabled = true; }); feedback('fbP' + k, 'Right. ' + M.why(R.org, want[k]), 'good'); }
        else { S.slip = true; btn.classList.add('wrong'); feedback('fbP' + k, hintFor(R.org, picks[k], want[k]), 'bad', btn); }
      });
      parentsStage();
      if (S.known[0] && S.known[1]) {
        $('checkP').outerHTML = '<button class="btn" id="toGrid">Next: the Punnett square →</button>';
        $('toGrid').addEventListener('click', gridStep);
      }
    });
    wireBack();
  }
  function hintFor(o, got, want) {
    const O = org(o);
    if (M.domCount(want) === 0) return `Not quite. A ${O.rec} ${O.name} shows the recessive trait. How many recessive alleles does it need to show it?`;
    if (M.domCount(got) === 0) return `Not quite. This one is ${O.dom}, so it must have at least one ${O.letter}.`;
    if (M.domCount(want) === 2) return `Not quite. "Pure-breeding" or "homozygous" means both alleles are the same.`;
    return `Not quite. Look at the clue again. Where could a ${O.rec} parent or ${O.rec} ${O.young} have got a ${O.letter.toLowerCase()} from?`;
  }

  // Levels 1-2: the square itself.
  function gridStep() {
    const R = S.R, o = org(R.org), L = o.letter, l = L.toLowerCase();
    S.known = [true, true];
    parentsStage();
    S.cells = { top: [null, null], side: [null, null], box: [[null, null], [null, null]] };
    const head = (k, i) => `<button class="cell head" data-cell="${k}:${i}" aria-label="${k === 'top' ? 'Parent 1' : 'Parent 2'} allele ${i + 1}, empty">?</button>`;
    const box = (r, c) => `<button class="cell" data-cell="box:${r}${c}" aria-label="Box row ${r + 1} column ${c + 1}, empty">?</button>`;
    card(`${roundLine()}<h2>Fill in the Punnett square</h2>
      <p style="margin-top:0">Parent 1 (<b>${R.p1}</b>) goes across the top and parent 2 (<b>${R.p2}</b>) down the side. Click a box to change it.</p>
      <div class="grid" id="grid">
        <div class="corner">Parent 1 →<br>Parent 2 ↓</div>${head('top', 0)}${head('top', 1)}
        ${head('side', 0)}${box(0, 0)}${box(0, 1)}
        ${head('side', 1)}${box(1, 0)}${box(1, 1)}
      </div>
      <p class="hintline">Shaded edges: each parent's two alleles. Inner boxes: the letter above plus the letter beside it. Each click cycles through ${L}, ${l} (edges) or ${L}${L}, ${L}${l}, ${l}${l} (boxes).</p>
      <div class="feedback" id="fbG" hidden></div>
      <div class="actions"><button class="btn" id="checkG">Check my square</button>${backBtn()}</div>`);
    const cyc = { head: [null, L, l], box: [null, L + L, L + l, l + l] };
    on('.cell', 'click', e => {
      const b = e.currentTarget, [k, idx] = b.dataset.cell.split(':');
      if (b.classList.contains('locked')) return;
      const list = k === 'box' ? cyc.box : cyc.head;
      let cur = k === 'box' ? S.cells.box[idx[0]][idx[1]] : S.cells[k][idx];
      cur = list[(list.indexOf(cur) + 1) % list.length];
      if (k === 'box') S.cells.box[idx[0]][idx[1]] = cur; else S.cells[k][idx] = cur;
      b.textContent = cur || '?'; b.classList.toggle('filled', !!cur); b.classList.remove('right', 'wrong');
      b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/, .*$/, ', ' + (cur || 'empty')));
    });
    $('checkG').addEventListener('click', checkGrid);
    wireBack();
  }
  function checkGrid() {
    const R = S.R, C = S.cells;
    const sameAlleles = (got, g) => got.every(x => x) && got.slice().sort().join('') === g.split('').sort().join('');
    const topOk = sameAlleles(C.top, R.p1), sideOk = sameAlleles(C.side, R.p2);
    let wrong = 0;
    const mark = (sel, ok) => { const el = $('card').querySelector(`[data-cell="${sel}"]`); el.classList.toggle('right', ok); el.classList.toggle('wrong', !ok); if (!ok) wrong++; };
    [0, 1].forEach(i => { mark('top:' + i, topOk); mark('side:' + i, sideOk); });
    [0, 1].forEach(r => [0, 1].forEach(c => {
      const want = C.top[c] && C.side[r] ? M.norm(C.top[c] + C.side[r]) : null;
      mark(`box:${r}${c}`, !!want && C.box[r][c] === want);
    }));
    if (!wrong) {
      $('card').querySelectorAll('.cell').forEach(el => el.classList.add('locked'));
      [0, 1].forEach(r => [0, 1].forEach(c => { if (!M.showsDom(C.box[r][c])) $('card').querySelector(`[data-cell="box:${r}${c}"]`).classList.add('rec'); }));
      feedback('fbG', 'Your square is right.', 'good');
      $('checkG').outerHTML = '';
      return questionStep();
    }
    S.slip = true;
    let tip = `${wrong} box${wrong > 1 ? 'es need' : ' needs'} another look. `;
    if (!topOk || !sideOk) tip += 'Each parent passes on one of its two alleles, so the edges hold that parent\'s two letters. ';
    else tip += 'Each box takes the letter above it and the letter beside it (write the capital first). ';
    feedback('fbG', tip, 'bad', $('grid'));
  }
  function questionStep() {
    const R = S.R;
    const q = document.createElement('div');
    q.innerHTML = `<h3>${R.ask}</h3>${pctChoices('pq')}<div class="feedback" id="fbQ" hidden></div>`;
    $('fbG').after(q);
    on('#pq .choice', 'click', e => {
      const b = e.currentTarget, got = +b.dataset.pct;
      if ($('pq').dataset.done) return;
      $('pq').dataset.done = 1;
      $('pq').querySelectorAll('.choice').forEach(x => { x.disabled = true; if (+x.dataset.pct === R.answerPct) x.classList.add('right'); });
      const ok = got === R.answerPct;
      if (!ok) { b.classList.add('wrong'); S.slip = true; }
      feedback('fbQ', (ok ? 'Right. ' : `Not quite: it's ${R.answerPct}%. `) + explainQ(R), ok ? 'good' : 'bad');
      if (!S.slip) S.score++;
      showBrood();
      const nx = document.createElement('div'); nx.className = 'actions';
      nx.innerHTML = `<button class="btn" id="nextR">${S.i + 1 < S.n ? 'Next cross →' : 'See my score'}</button>`;
      $('fbQ').after(nx);
      $('nextR').addEventListener('click', () => { S.i++; nextPunnett(); });
    });
  }
  function explainQ(R) {
    const o = org(R.org), s = R.stats, L = o.letter, l = L.toLowerCase();
    const n = { rec: s.rec, dom: s.dom, het: s.counts.het, hom: s.counts.hom }[R.q];
    const what = { rec: `${l}${l} (${o.rec})`, dom: `with at least one ${L} (${o.dom})`, het: `${L}${l} (heterozygous)`, hom: `${L}${L} (homozygous dominant)` }[R.q];
    return `${n} of the 4 boxes ${n === 1 ? 'is' : 'are'} ${what}, and ${n} out of 4 = ${n * 25}%.`;
  }
  function showBrood() {
    const R = S.R, sq = M.square(R.p1, R.p2).boxes.flat();
    parentsStage(`<h4 style="margin-top:12px">The four boxes as ${org(R.org).young}</h4><div class="brood fadein">${sq.map(g => `<div class="kid">${pic(R.org, g, 70)}<b>${g}</b>${phen(R.org, g)}</div>`).join('')}</div>
      <p class="cap">Each box is one possible ${org(R.org).youngOne}, all equally likely. Real families are random, so the actual numbers vary.</p>`);
  }

  // Level 3: work backwards from offspring.
  function backStep() {
    const R = S.R, o = org(R.org);
    const per = R.org === 'pea' ? R.n / 20 : 1;
    const icons = (count, dom) => Array.from({ length: Math.round(count / per) }, () => D.organism(R.org, dom, { size: R.org === 'pea' ? 40 : 46 })).join('');
    stage(`<h4>Offspring from one cross: ${R.n} ${o.young}</h4>
      <div class="brood fadein">${icons(R.counts.dom, true)}${icons(R.counts.rec, false)}</div>
      <p class="cap"><b class="counter">${R.counts.dom} ${o.dom}</b> and <b class="counter">${R.counts.rec} ${o.rec}</b>${per > 1 ? ` (each picture stands for ${per} ${o.young})` : ''}.</p>`);
    card(`${roundLine()}<h2>Which cross made these ${o.young}?</h2>
      <p style="margin-top:0">${o.letter} = ${o.dom} (dominant), ${o.letter.toLowerCase()} = ${o.rec} (recessive). Work out roughly what fraction are ${o.rec}, then pick the cross that gives that fraction.</p>
      <div class="choices" id="bq">${R.options.map((c, k) => `<button class="choice" data-k="${k}">${c[0]} × ${c[1]}</button>`).join('')}</div>
      <div class="feedback" id="fbB" hidden></div>
      <div class="actions" id="bNext" hidden><button class="btn" id="nextR">${S.i + 1 < S.n ? 'Next →' : 'See my score'}</button></div>
      <div class="actions">${backBtn()}</div>`);
    on('#bq .choice', 'click', e => {
      if ($('bq').dataset.done) return; $('bq').dataset.done = 1;
      const k = +e.currentTarget.dataset.k, ok = k === R.answer, c = R.options[R.answer];
      $('bq').querySelectorAll('.choice').forEach(x => { x.disabled = true; if (+x.dataset.k === R.answer) x.classList.add('right'); });
      if (!ok) e.currentTarget.classList.add('wrong'); else S.score++;
      const pct = Math.round(100 * R.counts.rec / R.n);
      feedback('fbB', `${ok ? 'Right.' : 'Not quite.'} ${R.counts.rec} out of ${R.n} is about <b>${pct}% ${o.rec}</b>. The expected results are: ${R.options.map((x, i) => `${x[0]} × ${x[1]} → ${[0, 25, 50, 100][i]}%`).join(', ')}. The closest is <b>${c[0]} × ${c[1]}</b>:${miniSquare(c[0], c[1])}Real results are never exactly the prediction, because each offspring is a separate chance event.`, ok ? 'good' : 'bad');
      $('bNext').hidden = false;
      $('nextR').addEventListener('click', () => { S.i++; nextPunnett(); });
    });
    wireBack();
  }
  function punnettDone() {
    stage(`<h4>Level ${S.level} complete</h4><div class="parents">${D.pea(true, { size: 110 })}${D.pig(true, { size: 120 })}${D.pea(false, { size: 110 })}</div>`);
    const s = S.score, n = S.n;
    card(`<h2>You got ${s} out of ${n} right first time</h2>
      <p style="margin-top:0">${s === n ? 'Excellent: every cross right first time.' : s >= n - 2 ? 'Well done. Try again to get them all first time.' : 'Keep practising. Fill the edges first, then combine one letter from the top with one from the side.'}</p>
      <div class="actions"><button class="btn" id="again">Play again</button>${S.level < 4 ? `<button class="btn ghost" id="up">Try level ${S.level + 1}</button>` : ''}${backBtn()}</div>`);
    $('again').addEventListener('click', () => startPunnett(S.level));
    if ($('up')) $('up').addEventListener('click', () => startPunnett(S.level + 1));
    wireBack();
  }

  // ══ Pedigrees ═══════════════════════════════════════════════════
  function startPedigree(level) {
    S = { kind: 'pedigree', level, i: 0, score: 0, modes: M.shuffle(['rec', 'dom', 'rec', 'dom', Math.random() < 0.5 ? 'rec' : 'dom']) };
    showView('play');
    nextPed();
  }
  function nextPed() {
    if (S.i >= ROUNDS.pedigree) return pedDone();
    const ped = M.makePedigree(S.modes[S.i]);
    S.P = { ped, rows: M.order(ped), chosenMode: null, chosenCouple: null, proofShown: false, pick: new Set(), genotypes: {} };
    S.slip = false;
    modeStep();
  }
  function pedStage(opts) {
    const P = S.P;
    stage(`<h4>A family with a rare trait</h4>${D.pedigree(P.ped, P.rows, Object.assign({ pick: P.pick, genotypes: P.genotypes, chosenCouple: P.chosenCouple, proof: P.proofShown ? M.proofFamilies(P.ped).map(c => [c.a, c.b].sort((x, y) => x - y).join('-')) : null }, opts || {}))}
      ${D.legend()}<p class="cap">Generations are I, II and III. People are numbered left to right, such as II-3.</p>`);
  }
  function pedLine() { return stepline(`Level ${S.level} · family ${S.i + 1} of ${ROUNDS.pedigree} · right first time: ${S.score}`); }
  function modeStep() {
    const P = S.P;
    pedStage();
    card(`${pedLine()}<h2>Is the trait dominant or recessive?</h2>
      <p style="margin-top:0">Look for two parents who match each other but have a child who is different from them.</p>
      <div class="choices" id="mq"><button class="choice" data-m="dom">Dominant</button><button class="choice" data-m="rec">Recessive</button></div>
      <div class="feedback" id="fbM" hidden></div><div id="more"></div>
      <div class="actions">${backBtn()}</div>`);
    on('#mq .choice', 'click', e => {
      if ($('mq').dataset.done) return; $('mq').dataset.done = 1;
      const b = e.currentTarget; P.chosenMode = b.dataset.m;
      $('mq').querySelectorAll('.choice').forEach(x => { x.disabled = true; x.setAttribute('aria-pressed', x === b); });
      if (S.level === 1) return coupleStep();
      const ok = P.chosenMode === P.ped.mode;
      b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) { S.slip = true; P.proofShown = true; pedStage(); }
      feedback('fbM', (ok ? 'Right. ' : `Not quite: it's ${P.ped.mode === 'dom' ? 'dominant' : 'recessive'}. `) + proofText(), ok ? 'good' : 'bad');
      const nx = document.createElement('div'); nx.className = 'actions';
      nx.innerHTML = `<button class="btn" id="goOn">${S.level === 2 ? 'Next: genotypes →' : 'Next: predict →'}</button>`;
      $('more').appendChild(nx);
      $('goOn').addEventListener('click', S.level === 2 ? genotypeStep : predictStep);
    });
    wireBack();
  }
  function proofText() {
    const P = S.P, c = M.proofFamilies(P.ped)[0], people = P.ped.people;
    const kid = c.kids.map(k => people[k]).find(k => k.affected !== people[c.a].affected);
    return P.ped.mode === 'rec'
      ? `${people[c.a].label} and ${people[c.b].label} don't have the trait, but their child ${kid.label} does. The allele must have been hidden in both parents, so the trait is <b>recessive</b>.`
      : `${people[c.a].label} and ${people[c.b].label} both have the trait, but their child ${kid.label} doesn't. Both parents must carry a hidden allele for not having it, so the trait is <b>dominant</b>.`;
  }
  function coupleStep() {
    const P = S.P;
    feedback('fbM', `You chose <b>${P.chosenMode === 'dom' ? 'dominant' : 'recessive'}</b>. Now click the <b>two parents</b> in the chart whose family proves it.`, 'info');
    pedStage({ couples: true });
    wireCouples();
    const st = $('stage').getBoundingClientRect();
    if (st.top < 0) $('stage').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }
  function wireCouples() {
    $('stage').querySelectorAll('[data-couple]').forEach(el => el.addEventListener('click', () => {
      const P = S.P; if (P.coupleDone) return;
      P.chosenCouple = el.dataset.couple; P.coupleDone = true;
      const proof = M.proofFamilies(P.ped).map(c => [c.a, c.b].sort((x, y) => x - y).join('-'));
      const modeOk = P.chosenMode === P.ped.mode, coupleOk = proof.includes(P.chosenCouple);
      if (!modeOk || !coupleOk) { S.slip = true; P.proofShown = true; } else S.score++;
      pedStage();
      const [a, b] = P.chosenCouple.split('-').map(Number), people = P.ped.people;
      let msg;
      if (modeOk && coupleOk) msg = 'Right on both. ' + proofText();
      else if (!modeOk) msg = `Not quite: the trait is <b>${P.ped.mode === 'dom' ? 'dominant' : 'recessive'}</b>. ` + proofText() + ' The family that proves it is marked in blue.';
      else msg = `Right that it's ${P.ped.mode === 'dom' ? 'dominant' : 'recessive'}, but ${whyNotProof(people[a], people[b])} ` + proofText() + ' The family that proves it is marked in blue.';
      const mq = $('mq').querySelector(`[data-m="${P.chosenMode}"]`); mq.classList.add(modeOk ? 'right' : 'wrong');
      feedback('fbM', msg, modeOk && coupleOk ? 'good' : 'bad');
      $('more').innerHTML = `<div class="actions"><button class="btn" id="nextF">${S.i + 1 < ROUNDS.pedigree ? 'Next family →' : 'See my score'}</button></div>`;
      $('nextF').addEventListener('click', () => { S.i++; nextPed(); });
    }));
  }
  function whyNotProof(a, b) {
    const kids = S.P.ped.people.filter(c => c.parents && c.parents.includes(a.id));
    if (a.affected !== b.affected) return `${a.label} and ${b.label} don't prove it: one parent has the trait and one doesn't, and that can happen whether the trait is dominant or recessive.`;
    if (kids.every(k => k.affected === a.affected)) return `${a.label} and ${b.label} don't prove it: all their children match them, so nothing hidden shows up.`;
    return `${a.label} and ${b.label} don't prove it.`;
  }
  const GT_OPTS = ['AA', 'Aa', 'aa', 'AA or Aa'];
  function genotypeStep() {
    const P = S.P, ped = P.ped;
    const ask = M.askPeople(ped, 4);
    P.pick = new Set(ask); P.genotypes = {};
    pedStage();
    const trait = ped.mode === 'dom' ? '<b>A</b> = has the trait (dominant), <b>a</b> = doesn\'t' : '<b>A</b> = doesn\'t have the trait (dominant), <b>a</b> = has the trait (recessive)';
    card(`${pedLine()}<h2>Work out their genotypes</h2>
      <p style="margin-top:0">${trait}. Choose <b>AA or Aa</b> when the chart can't tell you which.</p>
      <div class="peoplelist">${ask.map(id => `<div class="personrow" data-id="${id}"><span class="nm">${ped.people[id].label}</span>${GT_OPTS.map(g => `<button class="choice" data-g="${g}" aria-pressed="false">${g}</button>`).join('')}<div class="why" hidden></div></div>`).join('')}</div>
      <div class="feedback" id="fbT" hidden></div>
      <div class="actions"><button class="btn" id="checkT">Check</button>${backBtn()}</div>`);
    const picks = {};
    on('.personrow .choice', 'click', e => {
      const b = e.currentTarget, id = +b.closest('.personrow').dataset.id;
      if ($('checkT') === null) return;
      picks[id] = b.dataset.g;
      b.parentElement.querySelectorAll('.choice').forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    $('checkT').addEventListener('click', () => {
      if (ask.some(id => !picks[id])) return feedback('fbT', 'Choose a genotype for everyone with a dashed outline first.', 'info');
      let wrong = 0;
      ask.forEach(id => {
        const p = ped.people[id], want = M.deduce(ped, p), ok = picks[id] === want;
        if (!ok) wrong++;
        const row = $('card').querySelector(`.personrow[data-id="${id}"]`);
        row.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (x.dataset.g === want) x.classList.add('right'); else if (x.dataset.g === picks[id]) x.classList.add('wrong'); });
        const w = row.querySelector('.why'); w.hidden = false; w.className = 'why ' + (ok ? 'good' : 'bad');
        w.textContent = (ok ? '' : `It's ${want}. `) + M.deduceReason(ped, p);
        P.genotypes[id] = { text: want, good: ok };
      });
      if (wrong) S.slip = true;
      if (!S.slip) S.score++;
      pedStage();
      feedback('fbT', wrong ? `${4 - wrong} of 4 right. Read the reasons, then try the next family.` : 'All four right.', wrong ? 'bad' : 'good');
      $('checkT').outerHTML = `<button class="btn" id="nextF">${S.i + 1 < ROUNDS.pedigree ? 'Next family →' : 'See my score'}</button>`;
      $('nextF').addEventListener('click', () => { S.i++; nextPed(); });
    });
    wireBack();
  }
  function predictStep() {
    const P = S.P, ped = P.ped, q = M.predictQuestion(ped), p = ped.people[q.person];
    P.pick = new Set([p.id]); P.genotypes = {};
    pedStage();
    const trait = ped.mode === 'dom' ? 'A = has the trait (dominant), a = doesn\'t' : 'A = doesn\'t have the trait (dominant), a = has the trait (recessive)';
    card(`${pedLine()}<h2>Predict the next child</h2>
      <p style="margin-top:0">${trait}.</p>
      <p><b>${p.label}</b> (dashed outline) has a child with a new partner who ${q.partner.words}.</p>
      <h3>What is the chance the child has the trait?</h3>${pctChoices('pp')}
      <p class="hintline">First work out ${p.label}'s genotype from the chart, then draw a Punnett square.</p>
      <div class="feedback" id="fbR" hidden></div>
      <div class="actions" id="rNext" hidden><button class="btn" id="nextF">${S.i + 1 < ROUNDS.pedigree ? 'Next family →' : 'See my score'}</button></div>
      <div class="actions">${backBtn()}</div>`);
    on('#pp .choice', 'click', e => {
      if ($('pp').dataset.done) return; $('pp').dataset.done = 1;
      const got = +e.currentTarget.dataset.pct, ok = got === q.pct;
      $('pp').querySelectorAll('.choice').forEach(x => { x.disabled = true; if (+x.dataset.pct === q.pct) x.classList.add('right'); });
      if (!ok) { e.currentTarget.classList.add('wrong'); S.slip = true; }
      if (!S.slip) S.score++;
      P.genotypes = { [p.id]: { text: q.g, good: true } }; pedStage();
      const s = M.crossStats(q.g, q.partner.g), n = ped.mode === 'rec' ? s.rec : s.dom;
      feedback('fbR', `${ok ? 'Right.' : `Not quite: it's ${q.pct}%.`} ${p.label} must be <b>${q.g}</b>. ${M.deduceReason(ped, p)} The partner is <b>${q.partner.g}</b>.${miniSquare(q.g, q.partner.g)}${n} of the 4 boxes give the trait, so the chance is ${q.pct}%.`, ok ? 'good' : 'bad');
      $('rNext').hidden = false;
      $('nextF').addEventListener('click', () => { S.i++; nextPed(); });
    });
    wireBack();
  }
  function pedDone() {
    const s = S.score, n = ROUNDS.pedigree;
    stage(`<h4>Level ${S.level} complete</h4>${D.legend()}`);
    card(`<h2>You got ${s} out of ${n} families right first time</h2>
      <p style="margin-top:0">${s === n ? 'Excellent detective work.' : 'Tip: look for parents who are the same as each other but have a child who is different.'}</p>
      <div class="info">Real single-gene examples: <b>recessive</b> conditions include cystic fibrosis and albinism; <b>dominant</b> ones include Huntington's disease and polydactyly (extra fingers or toes).</div>
      <div class="actions"><button class="btn" id="again">Play again</button>${S.level < 3 ? `<button class="btn ghost" id="up">Try level ${S.level + 1}</button>` : ''}${backBtn()}</div>`);
    $('again').addEventListener('click', () => startPedigree(S.level));
    if ($('up')) $('up').addEventListener('click', () => startPedigree(S.level + 1));
    wireBack();
  }

  // ══ Breeding challenges ═════════════════════════════════════════════
  function startBreed(id) {
    S = { kind: 'breed', id, ch: M.makeChallenge(id), sel: [], litters: [], over: false };
    showView('play');
    breedCard();
    renderBreed();
  }
  function animalCard(a) {
    const ch = S.ch, o = ch.org, sel = S.sel.includes(a.id);
    const showG = S.over || a.known;
    const sex = a.sex ? (a.sex === 'M' ? ' ♂' : ' ♀') : '';
    return `<button class="animal" data-a="${a.id}" aria-pressed="${sel}">${D.organism(o, M.showsDom(a.g), { size: 84 })}
      <div class="nm">${a.name}${sex}</div>${a.note ? `<div class="sub">${a.note}</div>` : ''}<div class="gtag">${showG ? a.g : a.mystery ? '??' : ''}</div></button>`;
  }
  function litterHtml(L) {
    const o = org(S.ch.org);
    const dom = L.kids.filter(k => M.showsDom(k.g)).length;
    return `<div class="litter fadein"><div class="hd">${L.title}: ${dom} ${o.dom}, ${L.kids.length - dom} ${o.rec}</div>
      <div class="kids">${L.kids.map(k => `<span title="${S.over ? k.g : ''}">${D.organism(S.ch.org, M.showsDom(k.g), { size: S.ch.org === 'pea' ? 38 : 44 })}</span>`).join('')}</div></div>`;
  }
  function renderBreed() {
    const ch = S.ch, o = org(ch.org);
    stage(`<h4>Your ${o.plural}</h4><div class="pen">${ch.animals.map(animalCard).join('')}</div>
      <h4 style="margin-top:12px">${ch.org === 'pea' ? 'Results' : 'Litters'} ${S.litters.length ? '' : '(none yet)'}</h4>
      <div class="log">${S.litters.slice().reverse().map(litterHtml).join('')}</div>`);
    $('stage').querySelectorAll('[data-a]').forEach(el => el.addEventListener('click', () => { if (!S.over) toggle(+el.dataset.a); }));
    updateBreedButtons();
  }
  function toggle(id) {
    const ch = S.ch, a = ch.animals[id];
    if (S.sel.includes(id)) S.sel = S.sel.filter(x => x !== id);
    else if (ch.org === 'pig') { S.sel = S.sel.filter(x => ch.animals[x].sex !== a.sex); S.sel.push(id); }
    else { S.sel.push(id); if (S.sel.length > 2) S.sel.shift(); }
    renderBreed();
  }
  function breedCard() {
    const ch = S.ch, C = M.CHALLENGES[S.id], o = org(ch.org);
    const how = ch.org === 'pig' ? 'Click a male (♂) and a female (♀) in the pen, then breed them. Each litter has 3 to 5 pups.'
      : 'Click one plant and <b>self-pollinate</b> it (pollen from its own flower), or click two plants and <b>cross</b> them. Each time, 10 seeds are grown. Each go takes one growing season.';
    let decide = '';
    if (S.id === 'mystery') decide = `<h3>Your decision</h3><div class="choices" id="dq"><button class="choice" data-d="BB">Midnight is BB</button><button class="choice" data-d="Bb">Midnight is Bb</button></div>`;
    if (S.id === 'pure') decide = `<h3>Your decision: sell seed from…</h3><div class="choices" id="dq">${ch.animals.map(a => `<button class="choice" data-d="${a.id}">${a.name}</button>`).join('')}</div>`;
    card(`<h2>${C.title}</h2><p style="margin-top:0">${C.goal}</p>
      <p class="hintline">${how}</p>
      <div class="actions" id="breedBtns">${ch.org === 'pig' ? '<button class="btn" id="breed">Breed the pair</button>' : '<button class="btn" id="self">Self-pollinate</button><button class="btn" id="cross">Cross the two</button>'}</div>
      <p class="score" id="used"></p>
      ${decide}
      <div class="feedback" id="fbX" hidden></div>
      <div class="actions" id="endBtns">${backBtn()}</div>`);
    if ($('breed')) $('breed').addEventListener('click', () => doBreed(S.sel[0], S.sel[1]));
    if ($('self')) $('self').addEventListener('click', () => doBreed(S.sel[0]));
    if ($('cross')) $('cross').addEventListener('click', () => doBreed(S.sel[0], S.sel[1]));
    on('#dq .choice', 'click', e => decideBreed(e.currentTarget.dataset.d, e.currentTarget));
    wireBack();
  }
  function updateBreedButtons() {
    const ch = S.ch, n = S.sel.length;
    if ($('breed')) $('breed').disabled = S.over || n !== 2;
    if ($('self')) $('self').disabled = S.over || n !== 1;
    if ($('cross')) $('cross').disabled = S.over || n !== 2;
    const u = $('used');
    if (u) u.innerHTML = ch.org === 'pea' ? `Growing seasons used: <b>${ch.used}</b>` : `Litters bred: <b>${ch.used}</b>${ch.limit ? ` of ${ch.limit}` : ''}`;
  }
  function doBreed(a, b) {
    const ch = S.ch; if (S.over) return;
    const kids = M.breed(ch, a, b);
    const names = b === undefined ? `${ch.animals[a].name}, self-pollinated` : `${ch.animals[a].name} × ${ch.animals[b].name}`;
    S.litters.push({ a, b, kids, title: names });
    renderBreed();
    if (S.id === 'white') {
      if (kids.some(k => !M.showsDom(k.g))) return finishWhite(true, a, b);
      if (ch.used >= ch.limit) return finishWhite(false);
      if (ch.used === 3) feedback('fbX', 'No white pups yet. A white pup needs a <b>b</b> from <b>both</b> parents. Do the family notes tell you anything about who carries b?', 'info');
    }
  }
  function revealAll() { S.over = true; S.sel = []; renderBreed(); }
  function endButtons(again) {
    $('endBtns').innerHTML = `<button class="btn" id="again">${again}</button>${backBtn()}`;
    $('again').addEventListener('click', () => startBreed(S.id));
    wireBack();
  }
  function decideBreed(d, btn) {
    if (S.over) return;
    const ch = S.ch;
    $('dq').querySelectorAll('.choice').forEach(x => { x.disabled = true; });
    if (S.id === 'mystery') {
      const truth = ch.animals[0].g, ok = d === truth;
      const withM = S.litters.filter(L => L.a === 0 || L.b === 0);
      const white = withM.some(L => L.kids.some(k => !M.showsDom(k.g)));
      const nSnowy = withM.filter(L => L.b === 1).reduce((s, L) => s + L.kids.length, 0);
      const nCoco = withM.filter(L => L.b === 3).reduce((s, L) => s + L.kids.length, 0);
      const nPepper = withM.filter(L => L.b === 2).reduce((s, L) => s + L.kids.length, 0);
      let msg = ok ? `Right: Midnight is <b>${truth}</b>. ` : `Not this time: Midnight is <b>${truth}</b>. `;
      if (white) msg += 'A white pup (bb) got a b from each parent, so Midnight had to be Bb. One white pup is proof.';
      else if (!withM.length) msg += 'You decided without breeding, so that was a guess. A test cross gives you evidence.';
      else {
        const chance = Math.pow(0.5, nSnowy) * Math.pow(0.75, nCoco);
        msg += `You saw no white pups. ` + (nSnowy + nCoco
          ? `If Midnight were Bb, the chance of ${nSnowy ? `${nSnowy} black pup${nSnowy > 1 ? 's' : ''} with Snowy (bb)` : ''}${nSnowy && nCoco ? ' and ' : ''}${nCoco ? `${nCoco} black pup${nCoco > 1 ? 's' : ''} with Coco (Bb)` : ''} would be <b>${(chance * 100).toPrecision(2)}%</b>. The more black pups you see, the surer you can be that Midnight is BB.`
          : '') + (nPepper ? ' Pups with Pepper (BB) can\'t help: they all get a B from Pepper, so they are always black.' : '');
      }
      msg += ' <br><br>The best plan is a <b>test cross</b>: breed the mystery animal with a recessive (bb) one. If it is Bb, about half the pups will be white.';
      btn.classList.add(ok ? 'right' : 'wrong');
      feedback('fbX', msg, ok ? 'good' : 'bad');
      revealAll(); endButtons('New mystery guinea pig');
    }
    if (S.id === 'pure') {
      const a = ch.animals[+d], ok = a.g === 'PP';
      const selfs = S.litters.filter(L => L.a === a.id && L.b === undefined);
      const n = selfs.reduce((s, L) => s + L.kids.length, 0);
      const white = S.litters.filter(L => L.a === a.id || L.b === a.id).some(L => L.kids.some(k => !M.showsDom(k.g)));
      let msg = ok ? `Right: ${a.name} is <b>PP</b>, so all its seeds grow purple. You used <b>${ch.used}</b> season${ch.used === 1 ? '' : 's'}. ` : `Not this time: ${a.name} is <b>Pp</b>. Some of its seeds would grow white. `;
      if (white) msg += `${a.name} had white offspring, which needs a p from ${a.name}, so it had to be Pp.`;
      else if (n) msg += `Self-pollinated, ${a.name} gave ${n} purple seeds. If it were Pp, the chance of that would be <b>${(Math.pow(0.75, n) * 100).toPrecision(2)}%</b>.`;
      else msg += `You didn't test ${a.name} by self-pollinating it, so that was a guess.`;
      msg += ' <br><br>Mendel tested his plants the same way: self-pollinate, and if every one of many offspring is purple, the plant is almost certainly pure-breeding.';
      btn.classList.add(ok ? 'right' : 'wrong');
      feedback('fbX', msg, ok ? 'good' : 'bad');
      revealAll(); endButtons('New set of plants');
    }
  }
  function finishWhite(won, a, b) {
    const ch = S.ch, carrierM = ch.animals.find(x => x.sex === 'M' && x.g === 'Bb');
    const msg = won
      ? `You bred a white pup from ${ch.animals[a].name} and ${ch.animals[b].name} in ${ch.used} litter${ch.used > 1 ? 's' : ''}. A white pup is bb, so both parents must be <b>carriers (Bb)</b>: black on the outside, with a hidden b.`
      : `Out of litters, and no white pup this time. Only one pair could make one.`;
    feedback('fbX', msg + ` <br><br>${carrierM.name} had a white parent, so he had to carry b. The best plan was to breed him with each female whose family was unknown. Even with the right pair, each pup has only a 1 in 4 chance of being white, so it can take a few litters.`, won ? 'good' : 'bad');
    revealAll(); endButtons('Try again with new guinea pigs');
  }

  // ── menu pictures and start-up ────────────────────────────────────────
  // ══ Punnett level 4: two traits at once ══════════════════════════════
  const CLS_BG = ['#dbe8ff', '#ffe3c2', '#e1f3d8', '#f1dcf5'];
  function pig2(g, size) { const p = M.phen2(g); return D.pig(p[0], { size, long: !p[1] }); }
  function dihyStage(extra) {
    const R = S.R;
    const one = (g, k) => `<div class="parent">${pig2(g, 120)}<div class="gt">${g}</div><div class="who">Parent ${k + 1}: ${M.phen2Name(M.phen2(g))}</div></div>`;
    stage(`<h4>Two traits at once: guinea pigs</h4><div class="parents">${one(R.p1, 0)}<div class="times">×</div>${one(R.p2, 1)}</div>
      <p class="cap">B = black, b = white. S = short hair, s = long hair. The two genes are on different chromosomes, so they are passed on independently.</p>${extra || ''}`);
  }
  function dihyStep() {
    S.R = M.dihybridRound();
    const R = S.R, opts = [null, 'BS', 'Bs', 'bS', 'bs'];
    dihyStage();
    const row = k => `<div class="gamrow" data-par="${k}"><span class="nm">Parent ${k + 1} (${k ? R.p2 : R.p1})</span>${[0, 1, 2, 3].map(i => `<button class="cell gam" data-i="${i}" aria-label="Gamete ${i + 1}, empty">?</button>`).join('')}</div>`;
    card(`${roundLine()}<h2>Step 1: each parent's gametes</h2>
      <p style="margin-top:0">Each gamete (sperm or egg) gets <b>one</b> letter for colour and <b>one</b> for hair length. List the four combinations each parent can make. Click a box to change it.</p>
      ${row(0)}${row(1)}
      <div class="feedback" id="fbD" hidden></div>
      <div class="actions"><button class="btn" id="checkD">Check gametes</button></div><div id="dihy2"></div><div class="actions">${backBtn()}</div>`);
    const got = [[null, null, null, null], [null, null, null, null]];
    on('.gam', 'click', e => {
      const b = e.currentTarget, k = +b.parentElement.dataset.par, i = +b.dataset.i;
      if (b.classList.contains('locked')) return;
      got[k][i] = opts[(opts.indexOf(got[k][i]) + 1) % opts.length];
      b.textContent = got[k][i] || '?'; b.classList.toggle('filled', !!got[k][i]); b.classList.remove('right', 'wrong');
      b.setAttribute('aria-label', `Gamete ${i + 1}, ${got[k][i] || 'empty'}`);
    });
    $('checkD').addEventListener('click', () => {
      const ok = [R.p1, R.p2].map((g, k) => got[k].every(x => x) && got[k].slice().sort().join() === M.gametes2(g).sort().join());
      ok.forEach((v, k) => $('card').querySelectorAll(`[data-par="${k}"] .gam`).forEach(b => { b.classList.toggle('right', v); b.classList.toggle('wrong', !v); }));
      if (ok[0] && ok[1]) {
        $('card').querySelectorAll('.gam').forEach(b => b.classList.add('locked'));
        feedback('fbD', 'Right. Now the square fills itself: each box joins one gamete from the top and one from the side.', 'good');
        $('checkD').outerHTML = '';
        return dihyGrid(got);
      }
      S.slip = true;
      feedback('fbD', 'Not quite. Pair each colour letter with each hair letter: first colour letter with first hair letter, first with second, second with first, second with second. A parent like BBss makes the same gamete four times.', 'bad', $('card').querySelector('.gamrow'));
    });
    wireBack();
  }
  function dihyGrid(got) {
    const R = S.R, top = got[0], side = got[1];
    const box = (t, sd) => M.norm2(t[0] + sd[0] + t[1] + sd[1]);
    const cls = g => { const p = M.phen2(g); return M.CLASSES2.findIndex(c => c[0] === p[0] && c[1] === p[1]); };
    const cells = side.map(sd => top.map(t => box(t, sd)));
    const legend = M.CLASSES2.map((c, i) => `<span class="chip" style="background:${CLS_BG[i]}">${M.phen2Name(c)}</span>`).join(' ');
    $('dihy2').innerHTML = `<h2 style="margin-top:14px">Step 2: read the square</h2>
      <div class="grid4">
        <div class="corner">P1 →<br>P2 ↓</div>${top.map(t => `<div class="cell head">${t}</div>`).join('')}
        ${side.map((sd, r) => `<div class="cell head">${sd}</div>${cells[r].map(g => `<div class="cell sm" style="background:${CLS_BG[cls(g)]}">${g}</div>`).join('')}`).join('')}
      </div><p class="hintline">${legend}</p>
      <h3>How many of the 16 boxes are <b>${R.name}</b>?</h3>
      <div class="choices" id="dq">${R.options.map(n => `<button class="choice" data-n="${n}">${n}</button>`).join('')}</div>
      <div class="feedback" id="fbQ" hidden></div><div class="actions" id="dNext" hidden><button class="btn" id="nextR">${S.i + 1 < S.n ? 'Next cross →' : 'See my score'}</button></div>`;
    on('#dq .choice', 'click', e => {
      if ($('dq').dataset.done) return; $('dq').dataset.done = 1;
      const n = +e.currentTarget.dataset.n, ok = n === R.answer;
      $('dq').querySelectorAll('.choice').forEach(x => { x.disabled = true; if (+x.dataset.n === R.answer) x.classList.add('right'); });
      if (!ok) { e.currentTarget.classList.add('wrong'); S.slip = true; }
      if (!S.slip) S.score++;
      const c = R.counts, ratio = M.CLASSES2.map((cl, i) => `${c[i]} ${M.phen2Name(cl)}`).filter(x => !x.startsWith('0 ')).join(' : ');
      feedback('fbQ', `${ok ? 'Right.' : `Not quite: it's ${R.answer}.`} The 16 boxes give <b>${ratio}</b>. ${R.p1 === 'BbSs' && R.p2 === 'BbSs' ? 'This 9 : 3 : 3 : 1 pattern is the famous ratio Mendel found with two traits.' : 'Each trait follows its own simple ratio, and the two ratios multiply together.'}`, ok ? 'good' : 'bad');
      dihyStage(`<h4 style="margin-top:12px">The 16 boxes as pups</h4><div class="brood fadein">${cells.flat().map(g => `<span title="${g}">${pig2(g, 56)}</span>`).join('')}</div>`);
      $('dNext').hidden = false;
      $('nextR').addEventListener('click', () => { S.i++; nextPunnett(); });
    });
  }

  // ══ Beyond simple dominance: snapdragons and blood groups ═════════════════════
  const BEYOND = { snap: 'Blending: snapdragon colours', blood1: 'Blood groups: fill the square', blood2: 'Blood groups: from words', blood3: 'Blood groups: who could be the parent?' };
  const NB = 5;
  function fmtB(g) { return g.split('').map(a => a === 'O' ? 'i' : `I<sup>${a}</sup>`).join(''); }
  function drop(group, label, size) {
    const s = size || 70;
    return `<svg viewBox="0 0 60 76" width="${s * 0.8}" height="${s}" role="img" aria-label="${label ? label + ': ' : ''}blood group ${group}">
      <path d="M30,4 C40,22 52,34 52,48 A22,22 0 0 1 8,48 C8,34 20,22 30,4 Z" fill="#c0283b" stroke="#7d1422" stroke-width="2"/>
      <path d="M18,44 a12,12 0 0 0 6,14" stroke="#ffffff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>
      <text x="30" y="56" text-anchor="middle" font-size="${group.length > 1 ? 15 : 19}" font-weight="800" fill="#fff">${group}</text></svg>`;
  }
  function startBeyond(level) {
    S = { kind: 'beyond', level: BEYOND[level] ? level : 'snap', i: 0, score: 0, seen: [] };
    showView('play');
    nextBeyond();
  }
  function beyondLine() { return stepline(`${BEYOND[S.level]} · ${S.i + 1} of ${NB} · right first time: ${S.score}`); }
  // Deal a round that differs from the ones already played: first try for a cross not
  // seen yet this set, then for a new question on a seen cross, never the last one again.
  function fresh(make, crossKey, fullKey) {
    const seen = S.seen, last = seen[seen.length - 1];
    const cross = new Set(seen.map(x => x.c)), full = new Set(seen.map(x => x.f));
    let r = null;
    const tries = [x => !cross.has(crossKey(x)), x => !full.has(fullKey(x)) && (!last || crossKey(x) !== last.c), x => !last || fullKey(x) !== last.f];
    for (const ok of tries) { for (let n = 0; n < 120; n++) { const c = make(); if (ok(c)) { r = c; break; } } if (r) break; }
    r = r || make();
    seen.push({ c: crossKey(r), f: fullKey(r) });
    return r;
  }
  const pairKey = r => [r.p1, r.p2].sort().join('x');
  function nextBeyond() {
    if (S.i >= NB) return beyondDone();
    S.slip = false;
    if (S.level === 'snap') return snapStep();
    if (S.level === 'blood3') return parentStep();
    bloodStep();
  }
  function nextBtn(id) { return `<button class="btn" id="${id}">${S.i + 1 < NB ? 'Next →' : 'See my score'}</button>`; }

  // A Punnett square filled from a palette: click a box, then pick from the options below.
  function paletteGrid(cfg) {
    const C = { top: [null, null], side: [null, null], box: [[null, null], [null, null]] };
    let sel = 'top:0';
    const head = (k, i) => `<button class="cell head" data-cell="${k}:${i}">?</button>`;
    const box = (r, c) => `<button class="cell" data-cell="box:${r}${c}">?</button>`;
    cfg.el.innerHTML = `<div class="grid" id="grid">
        <div class="corner">Parent 1 →<br>Parent 2 ↓</div>${head('top', 0)}${head('top', 1)}
        ${head('side', 0)}${box(0, 0)}${box(0, 1)}${head('side', 1)}${box(1, 0)}${box(1, 1)}</div>
      <div class="palette" id="pal"></div>
      <p class="hintline">Click a box, then choose what goes in it. Edges: each parent's two alleles. Inner boxes: the allele above plus the allele beside it.</p>
      <div class="feedback" id="fbG" hidden></div>
      <div class="actions"><button class="btn" id="checkG">Check my square</button></div>`;
    const ORDER = ['top:0', 'top:1', 'side:0', 'side:1', 'box:00', 'box:01', 'box:10', 'box:11'];
    const get = key => { const [k, i] = key.split(':'); return k === 'box' ? C.box[i[0]][i[1]] : C[k][i]; };
    const put = (key, v) => { const [k, i] = key.split(':'); if (k === 'box') C.box[i[0]][i[1]] = v; else C[k][i] = v; };
    function draw() {
      cfg.el.querySelectorAll('.cell[data-cell]').forEach(b => {
        const v = get(b.dataset.cell); b.innerHTML = v ? cfg.fmt(v) : '?'; b.classList.toggle('filled', !!v);
        b.classList.toggle('sel', b.dataset.cell === sel);
      });
      const isBox = sel && sel.startsWith('box');
      $('pal').innerHTML = sel ? (isBox ? cfg.boxes : cfg.heads).map(v => `<button class="choice" data-v="${v}">${cfg.fmt(v)}</button>`).join('') : '';
      $('pal').querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => {
        put(sel, b.dataset.v);
        cfg.el.querySelector(`[data-cell="${sel}"]`).classList.remove('right', 'wrong');
        const next = ORDER.slice(ORDER.indexOf(sel) + 1).concat(ORDER).find(k => !get(k));
        sel = next || null; draw();
      }));
    }
    cfg.el.querySelectorAll('.cell[data-cell]').forEach(b => b.addEventListener('click', () => { if (!b.classList.contains('locked')) { sel = b.dataset.cell; draw(); } }));
    draw();
    $('checkG').addEventListener('click', () => {
      const same = (got, g) => got.every(x => x) && got.slice().sort().join('') === g.split('').sort().join('');
      const topOk = same(C.top, cfg.p1), sideOk = same(C.side, cfg.p2);
      let wrong = 0;
      const mark = (key, ok) => { const el = cfg.el.querySelector(`[data-cell="${key}"]`); el.classList.toggle('right', ok); el.classList.toggle('wrong', !ok); if (!ok) wrong++; };
      [0, 1].forEach(i => { mark('top:' + i, topOk); mark('side:' + i, sideOk); });
      [0, 1].forEach(r => [0, 1].forEach(c => { const want = C.top[c] && C.side[r] ? cfg.norm(C.top[c] + C.side[r]) : null; mark(`box:${r}${c}`, !!want && C.box[r][c] === want); }));
      if (!wrong) {
        cfg.el.querySelectorAll('.cell').forEach(el => { el.classList.add('locked'); el.classList.remove('sel'); });
        $('pal').innerHTML = ''; $('checkG').remove();
        feedback('fbG', 'Your square is right.', 'good');
        return cfg.done();
      }
      S.slip = true;
      feedback('fbG', `${wrong} box${wrong > 1 ? 'es need' : ' needs'} another look. ` + (!topOk || !sideOk ? 'The edges hold each parent\'s two alleles.' : 'Each box takes the allele above it and the allele beside it.'), 'bad', $('grid'));
    });
  }
  function pctQuestion(el, ask, answer, explain, after) {
    const d = document.createElement('div');
    d.innerHTML = `<h3>${ask}</h3>${pctChoices('bq')}<div class="feedback" id="fbQ" hidden></div><div class="actions" id="qNext" hidden>${nextBtn('nextB')}</div>`;
    el.appendChild(d);
    on('#bq .choice', 'click', e => {
      if ($('bq').dataset.done) return; $('bq').dataset.done = 1;
      const got = +e.currentTarget.dataset.pct, ok = got === answer;
      $('bq').querySelectorAll('.choice').forEach(x => { x.disabled = true; if (+x.dataset.pct === answer) x.classList.add('right'); });
      if (!ok) { e.currentTarget.classList.add('wrong'); S.slip = true; }
      if (!S.slip) S.score++;
      feedback('fbQ', (ok ? 'Right. ' : `Not quite: it's ${answer}%. `) + explain, ok ? 'good' : 'bad');
      if (after) after();
      $('qNext').hidden = false;
      $('nextB').addEventListener('click', () => { S.i++; nextBeyond(); });
    });
  }

  function snapStage(extra) {
    const R = S.R;
    const one = (g, k) => `<div class="parent">${D.snap(M.snapColour(g), { size: 120 })}<div class="gt">${g}</div><div class="who">Parent ${k + 1}: ${M.snapColour(g)}</div></div>`;
    stage(`<h4>Snapdragon flower colour</h4><div class="parents">${one(R.p1, 0)}<div class="times">×</div>${one(R.p2, 1)}</div>
      <p class="cap">R = red allele, W = white allele. <b>Neither is dominant</b>, so RW flowers are a blend: pink. This is called <b>incomplete dominance</b>.</p>${extra || ''}`);
  }
  function snapStep() {
    S.R = fresh(() => M.snapRound(), pairKey, r => pairKey(r) + r.colour);
    const R = S.R;
    snapStage();
    card(`${beyondLine()}<h2>Fill in the Punnett square</h2>
      <p style="margin-top:0">Parent 1 (<b>${R.p1}</b>) goes across the top and parent 2 (<b>${R.p2}</b>) down the side.</p>
      <div id="pg"></div><div id="after"></div><div class="actions">${backBtn()}</div>`);
    wireBack();
    paletteGrid({ el: $('pg'), p1: R.p1, p2: R.p2, heads: ['R', 'W'], boxes: ['RR', 'RW', 'WW'], fmt: g => g, norm: M.normSnap, done: () => {
      const boxes = M.squareWith(R.p1, R.p2, M.normSnap).boxes.flat();
      const n = boxes.filter(g => M.snapColour(g) === R.colour).length;
      pctQuestion($('after'), `What percentage of the offspring are expected to have <b>${R.colour}</b> flowers?`, R.answerPct,
        `${n} of the 4 boxes are ${R.colour === 'red' ? 'RR' : R.colour === 'white' ? 'WW' : 'RW'} (${R.colour}), so ${n * 25}%.`,
        () => snapStage(`<h4 style="margin-top:12px">The four boxes as offspring</h4><div class="brood fadein">${boxes.map(g => `<div class="kid">${D.snap(M.snapColour(g), { size: 76 })}<b>${g}</b>${M.snapColour(g)}</div>`).join('')}</div>`));
    } });
  }

  function bloodStage(extra) {
    const R = S.R, known = S.known;
    const one = (g, k) => `<div class="parent">${drop(known[k] ? M.bloodGroup(g) : M.bloodGroup(g), 'Parent ' + (k + 1), 90)}<div class="gt">${known[k] ? fmtB(g) : '?'}</div><div class="who">${R.level === 2 ? cap(k ? R.d2 : R.d1) : `Parent ${k + 1}: group ${M.bloodGroup(g)}`}</div></div>`;
    stage(`<h4>ABO blood groups</h4><div class="parents">${one(R.p1, 0)}<div class="times">×</div>${one(R.p2, 1)}</div>
      <p class="cap">One gene, <b>three alleles</b>: I<sup>A</sup> and I<sup>B</sup> are <b>co-dominant</b> (both show in group AB), and i is recessive to both. Group A = I<sup>A</sup>I<sup>A</sup> or I<sup>A</sup>i, group B = I<sup>B</sup>I<sup>B</sup> or I<sup>B</sup>i, group AB = I<sup>A</sup>I<sup>B</sup>, group O = ii.</p>${extra || ''}`);
  }
  function bloodStep() {
    S.R = fresh(() => M.bloodRound(S.level === 'blood2' ? 2 : 1), pairKey, r => pairKey(r) + r.group);
    const R = S.R;
    S.known = R.level === 2 ? [false, false] : [true, true];
    bloodStage();
    if (R.level === 2) {
      card(`${beyondLine()}<h2>What are the parents' genotypes?</h2>
        ${[0, 1].map(k => `<h3>Parent ${k + 1} is ${k ? R.d2 : R.d1}.</h3><div class="choices" data-parent="${k}">${M.BLOOD_G.map(g => `<button class="choice" data-g="${g}" aria-pressed="false">${fmtB(g)}</button>`).join('')}</div><div class="feedback" id="fbP${k}" hidden></div>`).join('')}
        <div class="actions"><button class="btn" id="checkP">Check</button></div><div id="sq"></div><div class="actions">${backBtn()}</div>`);
      const picks = [null, null];
      on('[data-parent] .choice', 'click', e => {
        const b = e.currentTarget, k = +b.parentElement.dataset.parent;
        if (S.known[k]) return;
        picks[k] = b.dataset.g;
        b.parentElement.querySelectorAll('.choice').forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.remove('wrong'); });
      });
      $('checkP').addEventListener('click', () => {
        const want = [R.p1, R.p2];
        [0, 1].forEach(k => {
          if (S.known[k] || !picks[k]) return;
          const btn = $('card').querySelector(`[data-parent="${k}"] [data-g="${picks[k]}"]`);
          if (picks[k] === want[k]) { S.known[k] = true; btn.classList.add('right'); btn.parentElement.querySelectorAll('.choice').forEach(x => { x.disabled = true; }); feedback('fbP' + k, 'Right. ' + M.whyBlood(want[k]), 'good'); }
          else { S.slip = true; btn.classList.add('wrong'); feedback('fbP' + k, M.bloodGroup(picks[k]) !== M.bloodGroup(want[k]) ? `Not quite. That genotype would be group ${M.bloodGroup(picks[k])}.` : 'Not quite. That is the right blood group, but read the clue again: which alleles could their family pass on?', 'bad', btn); }
        });
        bloodStage();
        if (S.known[0] && S.known[1]) { $('checkP').remove(); bloodSquare($('sq')); }
      });
      wireBack();
      return;
    }
    card(`${beyondLine()}<h2>Fill in the Punnett square</h2>
      <p style="margin-top:0">Parent 1 (<b>${fmtB(R.p1)}</b>) goes across the top and parent 2 (<b>${fmtB(R.p2)}</b>) down the side.</p>
      <div id="sq"></div><div class="actions">${backBtn()}</div>`);
    wireBack();
    bloodSquare($('sq'));
  }
  function bloodSquare(el) {
    const R = S.R;
    const pg = document.createElement('div'), after = document.createElement('div');
    el.appendChild(pg); el.appendChild(after);
    paletteGrid({ el: pg, p1: R.p1, p2: R.p2, heads: ['A', 'B', 'O'], boxes: M.BLOOD_G, fmt: fmtB, norm: M.normBlood, done: () => {
      const boxes = M.squareWith(R.p1, R.p2, M.normBlood).boxes.flat(), n = R.stats[R.group];
      pctQuestion(after, `What percentage of their children are expected to be <b>group ${R.group}</b>?`, R.answerPct,
        `${n} of the 4 boxes ${n === 1 ? 'is' : 'are'} group ${R.group}, so ${n * 25}%. The boxes give: ${Object.keys(R.stats).filter(k => R.stats[k]).map(k => `group ${k} ${R.stats[k] * 25}%`).join(', ')}.`,
        () => bloodStage(`<h4 style="margin-top:12px">The four boxes as children</h4><div class="brood fadein">${boxes.map(g => `<div class="kid">${drop(M.bloodGroup(g), '', 62)}<b>${fmtB(g)}</b></div>`).join('')}</div>`));
    } });
  }
  function alleleList(set) { const a = [...set].map(x => fmtB(x).replace(/(I<sup>.<\/sup>)(I<sup>.<\/sup>)?/, '$1')); return a.length > 1 ? a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1] : a[0]; }
  function parentStep() {
    const P = fresh(() => M.parentPuzzle(), r => r.mother + r.child, r => r.mother + r.child + r.men.join()); S.R = P;
    stage(`<h4>Who could be the father?</h4>
      <div class="parents"><div class="parent">${drop(P.mother, 'Mother', 90)}<div class="who">Mother: group ${P.mother}</div></div>
      <div class="parent">${drop(P.child, 'Child', 76)}<div class="who">Child: group ${P.child}</div></div></div>
      <div class="parents" style="margin-top:12px">${P.men.map((m, i) => `<div class="parent">${drop(m, 'Man ' + (i + 1), 80)}<div class="who">Man ${i + 1}: group ${m}</div></div>`).join('')}</div>
      <p class="cap">Group A = I<sup>A</sup>I<sup>A</sup> or I<sup>A</sup>i, group B = I<sup>B</sup>I<sup>B</sup> or I<sup>B</sup>i, group AB = I<sup>A</sup>I<sup>B</sup>, group O = ii.</p>`);
    card(`${beyondLine()}<h2>Which man could be the father?</h2>
      <p style="margin-top:0">A child is <b>group ${P.child}</b> and their mother is <b>group ${P.mother}</b>. Only one of these men could be the father. Work out which alleles the child must have got from the father.</p>
      <div class="choices" id="mq">${P.men.map((m, i) => `<button class="choice" data-i="${i}">Man ${i + 1} (group ${m})</button>`).join('')}</div>
      <div class="feedback" id="fbF" hidden></div><div class="actions" id="fNext" hidden>${nextBtn('nextB')}</div>
      <div class="actions">${backBtn()}</div>`);
    on('#mq .choice', 'click', e => {
      if ($('mq').dataset.done) return; $('mq').dataset.done = 1;
      const i = +e.currentTarget.dataset.i, ok = i === P.answer;
      $('mq').querySelectorAll('.choice').forEach(x => { x.disabled = true; if (+x.dataset.i === P.answer) x.classList.add('right'); });
      if (!ok) e.currentTarget.classList.add('wrong'); else S.score++;
      const need = alleleList(new Set(P.need));
      const lines = P.men.map((m, k) => {
        const al = new Set(M.genotypesOf(m).join('').split(''));
        return `Man ${k + 1} (group ${m}) can pass on ${alleleList(al)}: ${k === P.answer ? '<b>could be the father</b>' : 'ruled out'}.`;
      }).join('<br>');
      feedback('fbF', `${ok ? 'Right.' : 'Not quite.'} With a group ${P.mother} mother, a group ${P.child} child must have got <b>${need}</b> from their father.<br>${lines}<br><br>Blood groups can rule a man out, but can't prove he <i>is</i> the father. Today, DNA profiling is used instead.`, ok ? 'good' : 'bad');
      $('fNext').hidden = false;
      $('nextB').addEventListener('click', () => { S.i++; nextBeyond(); });
    });
    wireBack();
  }
  function beyondDone() {
    stage(`<h4>Complete</h4><div class="parents">${D.snap('red', { size: 100 })}${D.snap('pink', { size: 100 })}${D.snap('white', { size: 100 })}${drop('AB', '', 90)}</div>`);
    const keys = Object.keys(BEYOND), k = keys.indexOf(S.level);
    card(`<h2>You got ${S.score} out of ${NB} right first time</h2>
      <div class="info">Most traits are not this simple. <b>Eye colour</b>, height and skin colour are controlled by <b>many genes</b> working together, so a single Punnett square can't predict them.</div>
      <div class="actions"><button class="btn" id="again">Play again</button>${k < keys.length - 1 ? `<button class="btn ghost" id="up">Next: ${BEYOND[keys[k + 1]]}</button>` : ''}${backBtn()}</div>`);
    $('again').addEventListener('click', () => startBeyond(S.level));
    if ($('up')) $('up').addEventListener('click', () => startBeyond(keys[k + 1]));
    wireBack();
  }

  function menuPics() {
    $('picPunnett').innerHTML = D.pea(true, { size: 84 }) + D.pea(false, { size: 84 }) + D.pig(true, { size: 96 });
    const ped = M.makePedigree('rec', M.seeded(11));
    $('picPedigree').innerHTML = D.pedigree(ped, M.order(ped), {});
    $('picBreed').innerHTML = D.pig(true, { size: 90 }) + D.pig(false, { size: 90 });
    $('picBeyond').innerHTML = D.snap('red', { size: 84 }) + D.snap('pink', { size: 84 }) + D.snap('white', { size: 84 }) + drop('AB', '', 74);
  }
  function go(kind, level) {
    if (kind === 'punnett') startPunnett(+level || 1);
    else if (kind === 'pedigree') startPedigree(+level || 1);
    else if (kind === 'breed') startBreed(M.CHALLENGES[level] ? level : 'mystery');
    else if (kind === 'beyond') startBeyond(level);
  }
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go, b.dataset.level)));
  menuPics();
  const q = new URLSearchParams(location.search);
  if (q.get('mode')) go(q.get('mode'), q.get('level'));
  window.InheritLab = { get state() { return S; } };
})();
