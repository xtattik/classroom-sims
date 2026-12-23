// Chem Detective: the case file, the test bench, the results and the final report.
(function () {
  'use strict';
  const M = window.CaseModel, IR = window.IRModel, NMR = window.NMRModel, S = window.Stage;
  const { text, line, box, sub, on } = S;
  const q = new URLSearchParams(location.search);
  let firstSeed = parseInt(q.get('case'), 10);
  if (!(firstSeed > 0)) firstSeed = 1 + Math.floor(Math.random() * 9000);
  // a shared case link goes straight to the case
  if (q.has('case') && !q.has('mode')) history.replaceState(null, '', '?mode=business&case=' + firstSeed);

  function wrap(t, x, y, width, size, colour, weight) {
    const ctx = S.ctx; ctx.font = `${weight || 500} ${size}px system-ui, sans-serif`;
    let row = '';
    t.split(' ').forEach(w => {
      if (ctx.measureText(row + w).width > width) { text(row.trim(), x, y, size, colour, 'left', weight || 500); y += size * 1.45; row = ''; }
      row += w + ' ';
    });
    text(row.trim(), x, y, size, colour, 'left', weight || 500);
    return y + size * 1.45;
  }
  // a chart on paper: returns x and y mappings
  function paper(title, lo, hi, step, reverse, ymax) {
    const r = { x: 40, y: 70, w: 920, h: 550 }, X = v => reverse ? r.x + 40 + (hi - v) / (hi - lo) * (r.w - 60) : r.x + 40 + (v - lo) / (hi - lo) * (r.w - 60);
    const base = r.y + r.h - 50, Y = h => base - h / ymax * (r.h - 100);
    box(r.x, r.y, r.w, r.h, 12, '#f4efe2'); line([[X(lo), base], [X(hi), base]], '#40382a', 1.5);
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) { line([[X(v), base], [X(v), base + 5]], '#40382a', 1); text(String(v), X(v), base + 17, 12, '#40382a'); }
    text(title, r.x + 14, r.y + 18, 14, '#40382a', 'left', 700);
    return { X, Y, base, r };
  }
  const shade = (p, rows) => { if (!on('regions')) return; rows.forEach(([n, a, b], i) => { const x1 = p.X(a), x2 = p.X(b); S.ctx.fillStyle = i % 2 ? 'rgba(120,150,220,.15)' : 'rgba(230,150,90,.15)'; S.ctx.fillRect(Math.min(x1, x2), p.r.y + 30, Math.abs(x2 - x1), p.base - p.r.y - 30); text(n, (x1 + x2) / 2, p.base - 10 - (i % 3) * 14, 11, '#4a4234'); }); };

  const DRAW = {
    ir(k) {
      const p = paper('infrared: transmittance (%) against wavenumber (cm⁻¹)', 500, 4000, 500, true, 100);
      shade(p, [['O–H, N–H, C–H', 2700, 3550], ['C=O', 1670, 1750], ['fingerprint', 500, 1500]]);
      const at = w => M.bandsOf(k).reduce((t, [c, d, s]) => t * (1 - d * Math.exp(-(((w - c) / s) ** 2))), 97);
      const pts = []; for (let w = 4000; w >= 500; w -= 4) pts.push([p.X(w), p.Y(at(w))]);
      line(pts, '#1f2a33', 2.2);
      if (on('numbers')) M.bandsOf(k).filter(b => b[1] >= 0.45).forEach(([c], i) => text(String(c), p.X(c), p.Y(at(c)) + 14 + (i % 2) * 13, 11, '#1f2a33'));
    },
    ms(k) {
      const peaks = M.peaksOf(k), hi = Math.ceil((M.C[k].mass + 10) / 10) * 10;
      const p = paper('mass spectrum: relative abundance against m/z', 10, hi, 10, false, 108);
      peaks.forEach(([mz, h]) => { line([[p.X(mz), p.base], [p.X(mz), p.Y(h)]], '#1f2a33', 5); if (on('numbers')) text(String(mz), p.X(mz), p.Y(h) - 10, 13, '#1f2a33', 'center', 750); });
    },
    c13(k) {
      const p = paper('carbon-13 NMR: chemical shift (ppm)', 0, 220, 20, true, 100);
      shade(p, NMR.C_TABLE);
      const m = M.nmrOf(k);
      Object.entries(m.c).forEach(([env, d]) => { const same = m.atoms.filter(a => a[3] === env); const h = same.every(a => a[0] === 'C') ? 40 : same.length > 1 ? 90 : 70; line([[p.X(d), p.base], [p.X(d), p.Y(h)]], '#1f2a33', 4); if (on('numbers')) text(String(d), p.X(d), p.Y(h) - 10, 12, '#1f2a33', 'center', 750); });
    },
    h1(k) {
      const p = paper('proton NMR: chemical shift (ppm)', 0, 12.5, 1, true, 100);
      shade(p, NMR.H_TABLE.filter(t => !t[0].startsWith('O–H')).map(([n, a, b]) => [n, a, Math.min(b, 12.5)]));
      const h = Object.values(M.nmrOf(k).h), most = Math.max(...h.map(v => v[1]));
      h.forEach(([d, n, nb]) => {
        const rows = NMR.pascal(nb), tall = Math.max(...rows), top = 30 + 55 * (n / most) * (tall / rows.reduce((a, b) => a + b, 0)) ** 0.35;
        rows.forEach((v, i) => { const x = p.X(d) + (i - nb / 2) * 6; line([[x, p.base], [x, p.Y(top * v / tall)]], '#1f2a33', 2.8); });
        if (on('numbers')) text(String(d), p.X(d), p.Y(top) - 10, 12, '#1f2a33', 'center', 750);
        if (on('integration')) text(n + 'H', p.X(d), p.Y(top) - 26, 13, '#7a2e8a', 'center', 800);
      });
    },
  };

  const COLOURS = { bicarb: 'rgba(190,220,255,.4)', sodium: 'rgba(190,220,255,.4)', dichromate: '#e8821e', tollens: 'rgba(210,220,230,.35)', solubility: 'rgba(150,200,255,.45)', bp: 'rgba(190,220,255,.4)' };
  // picture of a quick test and what was seen
  function bench(t, c) {
    const out = M.TESTS[t].key ? M.TESTS[t].key(c.answer) : false;
    box(400, 150, 200, 340, 40, 'rgba(200,230,255,.16)');
    let col = COLOURS[t];
    if (t === 'dichromate' && out) col = '#3d8f5a';
    if (t === 'tollens' && out) col = '#c9d1da';
    box(414, 290, 172, 186, 28, col);
    if (t === 'solubility' && out) box(414, 290, 172, 60, 8, 'rgba(255,215,120,.75)');
    if ((t === 'bicarb' || t === 'sodium') && out) for (let i = 0; i < 18; i++) S.dot(430 + (i * 53) % 140, 460 - ((i * 37 + S.clock * 45) % 165), 4 + i % 3, 'rgba(255,255,255,.8)');
    if (t === 'bp') { line([[540, 110], [500, 400]], '#f4f4f4', 8); S.dot(500, 404, 10, '#e2553a'); text(`${M.C[c.answer].bp} °C`, 660, 200, 34, '#ffd166', 'left', 800); }
    text(M.TESTS[t].name, 500, 100, 24, '#fff', 'center', 750);
    text(M.TESTS[t].say(c.answer), 500, 540, 21, '#ffd166', 'center', 700);
  }

  function makeMode(context) {
    let st = null;
    const fresh = seed => { st = { c: M.newCase(context, seed), seed, done: [], view: null, crossed: {}, named: null, report: null }; };
    fresh(firstSeed);
    const money = () => M.spent(st.done);
    return {
      draw() {
        const c = st.c, x = M.CONTEXTS[context];
        if (!st.view) {
          box(90, 60, 820, 520, 16, '#f4efe2');
          text(`Case ${st.seed}: ${x.name}`, 130, 110, 28, '#1f2a33', 'left', 800);
          let y = wrap(c.story, 130, 165, 740, 20, '#1f2a33');
          if (c.claim) y = wrap(`The label says: ${M.nameOf(c.claim)}. Is it right?`, 130, y + 8, 740, 20, '#7a2e8a', 750);
          y = wrap(`Budget $${c.budget}. Report due in ${c.hours} hours. You have ${c.ml.toFixed(1)} mL of sample.`, 130, y + 14, 740, 19, '#1f2a33', 700);
          y = wrap('Standard of proof: ' + x.standard, 130, y + 14, 740, 19, '#8a2b12', 650);
          if (c.broken) wrap(`Out of service today: ${M.TESTS[c.broken].name}.`, 130, y + 14, 740, 18, '#8a2b12', 750);
          return;
        }
        if (M.TESTS[st.view].kind === 'instrument') { text(M.TESTS[st.view].name + ' of the unknown', 40, 40, 22, '#fff', 'left', 750); DRAW[st.view](c.answer); }
        else bench(st.view, c);
      },
      side() {
        const c = st.c, s = money(), left = +(c.ml - s.ml).toFixed(1);
        const meter = (label, value, limit, unit, pre) => `<div class="field" style="justify-content:space-between"><span>${label}</span><b>${pre || ''}${value}${unit} left</b></div><div style="height:7px;background:#e3ecee;border-radius:4px"><div style="height:7px;border-radius:4px;width:${Math.max(0, value / limit * 100)}%;background:#0f6b75"></div></div>`;
        let h = `<h2>Case ${st.seed}</h2>${meter('Money', c.budget - s.cost, c.budget, '', '$')}${meter('Hours', +(c.hours - s.hours).toFixed(1), c.hours, ' h')}${meter('Sample', left, c.ml, ' mL')}`;
        h += `<div class="chips"><button type="button" class="chip" data-view="file" aria-pressed="${!st.view}">Case file</button>${st.done.map(t => `<button type="button" class="chip" data-view="${t}" aria-pressed="${st.view === t}">${M.TESTS[t].name}</button>`).join('')}</div>`;
        if (!st.report) {
          ['quick', 'instrument'].forEach(kind => {
            h += `<h3>${kind === 'quick' ? 'Bench tests' : 'Instruments'}</h3><table class="t">` + Object.entries(M.TESTS).filter(([, v]) => v.kind === kind).map(([k, v]) => {
              const why = M.blocked(c, st.done, k);
              return `<tr><td>${v.name}<div class="small muted">$${v.cost} · ${v.hours} h · ${v.ml ? v.ml + ' mL' : 'sample returned'}</div></td><td style="text-align:right">${why ? `<span class="small muted">${why}</span>` : `<button type="button" class="btn ghost" data-test="${k}">Order</button>`}</td></tr>`;
            }).join('') + '</table>';
          });
          h += `<h3>Suspects</h3><p class="small muted">Click to cross off as you rule them out, then pick your answer.</p>` + c.suspects.map(k => `<div class="field" style="justify-content:space-between"><button type="button" class="chip" data-cross="${k}" style="${st.crossed[k] ? 'text-decoration:line-through;opacity:.45' : ''}">${M.nameOf(k)}</button><button type="button" class="btn ${st.named === k ? '' : 'ghost'}" data-name="${k}">${st.named === k ? 'Chosen' : 'Choose'}</button></div>`).join('');
          h += `<div class="row"><button type="button" class="btn" data-report="1" ${st.named ? '' : 'disabled'}>Sign the report</button></div>`;
          h += `<details class="small"><summary>Data tables</summary><table class="t">${Object.entries(IR.TABLE).map(([b, v]) => `<tr><td>IR ${b}</td><td>${v}</td></tr>`).join('')}${NMR.C_TABLE.map(([n, a, b]) => `<tr><td>¹³C ${n}</td><td>${a}–${b}</td></tr>`).join('')}${NMR.H_TABLE.map(([n, a, b]) => `<tr><td>¹H ${n}</td><td>${a}–${b}</td></tr>`).join('')}<tr><th>Boiling points</th><th>°C</th></tr>${c.suspects.map(k => `<tr><td>${M.nameOf(k)}</td><td>${M.C[k].bp}</td></tr>`).join('')}</table></details>`;
        } else {
          const r = st.report, best = M.cheapest(c);
          h += `<div class="fb ${r.correct && r.sound ? 'good' : 'bad'}"><b>${r.correct ? (r.sound ? 'Case closed.' : 'Right name, but not proven.') : 'Wrong identification.'}</b> The liquid was <b>${M.nameOf(c.answer)}</b>.${c.claim ? (c.claim === c.answer ? ' The label was right.' : ' The label was wrong.') : ''}</div>`;
          if (r.problems.length) h += `<ul class="small">${r.problems.map(p => `<li>${p}</li>`).join('')}</ul>`;
          h += `<p class="small">You spent <b>$${s.cost}</b> and ${s.hours} h. One sound route for $${best.cost}: ${best.tests.map(t => M.TESTS[t].name).join(', ')}. That route assumes every result is read perfectly: could you have known to choose it?</p>`;
        }
        h += `<div class="row"><button type="button" class="btn ghost" data-new="1">New case</button><button type="button" class="btn ghost" data-retry="1">Restart this case</button></div>`;
        return h;
      },
      click(d) {
        if (d.test && !M.blocked(st.c, st.done, d.test)) { st.done.push(d.test); st.view = d.test; }
        if (d.view) st.view = d.view === 'file' ? null : d.view;
        if (d.cross) st.crossed[d.cross] = !st.crossed[d.cross];
        if (d.name) st.named = d.name;
        if (d.report) st.report = M.judge(st.c, st.done, st.named);
        if (d.new) fresh(st.seed + 1);
        if (d.retry) fresh(st.seed);
      },
    };
  }

  S.start({ modes: { start: window.Lesson.tab(window.DetectiveLessons.intro, ['Take a business case', 'data-mode="business"']), business: makeMode('business'), environment: makeMode('environment'), legal: makeMode('legal') } });
})();
