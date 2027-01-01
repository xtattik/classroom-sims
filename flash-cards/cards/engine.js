// COPY: edit this in teacher-tools/lesson-starter, then run flash-cards/sync-cards.js
// Lesson Starter engine: loads the question banks, picks cards and formats numbers. No page code here, so tests can run it in Node.
(function (root) {
  'use strict';
  const units = [];
  const KINDS = { recall: 'Quick recall', explain: 'Explain', calc: 'Work it out' };
  const BRANCHES = ['Biology', 'Chemistry', 'Physics', 'Earth and space'];

  // --- Writing cards (see README.md) ---
  // recall(question, ...answer lines) and explain(question, ...answer lines) are fixed cards.
  // calc(r => [question, ...answer lines]) makes new numbers each time, using r.int and r.pick.
  const fixed = kind => (q, ...a) => ({ kind, make: () => [q, ...a] });
  const recall = fixed('recall'), explain = fixed('explain'), calc = make => ({ kind: 'calc', make });

  function unit(u) {
    if (units.some(x => x.id === u.id)) throw new Error('Two units are called ' + u.id);
    u.cards.forEach((c, i) => { c.id = u.id + ':' + i; c.unit = u; });
    units.push(u);
  }

  // --- Formatting ---
  // Rounds away computer noise (0.1 + 0.2) and puts a thin gap in numbers from 10 000 up.
  function num(x) {
    const [w, d] = String(Number(Number(x).toPrecision(10))).replace('-', '−').split('.');
    return (w.replace('−', '').length > 4 ? w.replace(/\B(?=(\d{3})+$)/g, '\u202f') : w) + (d ? '.' + d : '');
  }
  const round = (x, places) => Number(Number(x).toFixed(places));
  // Significant figures, and scientific notation for very big or small numbers: sci(0.00042) gives 4.20 × 10⁻⁴.
  const sig = (x, n) => Number(Number(x).toPrecision(n)), s3 = x => sig(x, 3);
  function sci(x, n = 3) {
    if (x && (Math.abs(x) >= 1e5 || Math.abs(x) < 0.01)) { const [m, e] = Number(x).toExponential(n - 1).split('e'); return `${m.replace('-', '−')} × 10<sup>${String(+e).replace('-', '−')}</sup>`; }
    return num(sig(x, n));
  }
  // −log to 2 decimal places, for pH and pKa: lg(0.02) gives 1.70
  const lg = x => (-Math.log10(x)).toFixed(2);
  // Trigonometry in degrees
  const D = Math.PI / 180, sin = d => Math.sin(d * D), cos = d => Math.cos(d * D), tan = d => Math.tan(d * D), asin = x => Math.asin(x) / D, atan = x => Math.atan(x) / D;
  const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
  const table = (rows, cls = '') => `<table class="${cls}">` + rows.map((r, i) => '<tr>' + r.map((c, j) => i && j ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('') + '</table>';

  // --- Genetics ---
  const cross = (a, b) => [a, b].sort((x, y) => (x.toUpperCase() === x ? 0 : 1) - (y.toUpperCase() === y ? 0 : 1)).join('');
  const offspring = (p1, p2) => [...p2].map(b => [...p1].map(a => cross(a, b)));
  const punnett = (p1, p2) => table([['', ...p1], ...offspring(p1, p2).map((row, i) => [p2[i], ...row])], 'punnett');

  // --- Pictures (sized in em, so they shrink with the card's text) ---
  const svg = (w, h, em, label, body) => `<svg class="pic" viewBox="0 0 ${w} ${h}" style="width:${em}em" role="img" aria-label="${label}">${body}</svg>`;
  function graph(points, xName, yName, xStep, yStep) {
    const X = Math.ceil(points[points.length - 1][0] / xStep) * xStep, Y = Math.ceil(Math.max(...points.map(p => p[1])) / yStep) * yStep;
    const x = v => 52 + v / X * 250, y = v => 150 - v / Y * 135;
    let s = '';
    for (let v = 0; v <= X; v += xStep) s += `<path class="grid" d="M${x(v)} 15V150"/><text x="${x(v)}" y="166" text-anchor="middle">${num(v)}</text>`;
    for (let v = 0; v <= Y; v += yStep) s += `<path class="grid" d="M52 ${y(v)}H302"/><text x="46" y="${y(v) + 4}" text-anchor="end">${num(v)}</text>`;
    s += `<path class="axis" d="M52 12V150H305"/><polyline class="line" points="${points.map(p => x(p[0]) + ',' + y(p[1])).join(' ')}"/>`;
    s += `<text x="177" y="184" text-anchor="middle">${xName}</text><text transform="translate(12 82) rotate(-90)" text-anchor="middle">${yName}</text>`;
    return svg(315, 190, 15, `Graph of ${yName} against ${xName} through ${points.map(p => '(' + p.join(', ') + ')').join(', ')}`, s);
  }
  function dots(gaps) {
    let x = 14, s = '<path class="axis" d="M5 32H315"/>';
    const k = 285 / gaps.reduce((a, b) => a + b, 0);
    for (const g of [0, ...gaps]) { x += g * k; s += `<circle class="dot" cx="${x}" cy="20" r="6"/>`; }
    return svg(320, 40, 15, 'A row of dots. The gaps, left to right, are ' + gaps.join(', '), s);
  }
  // Transverse wave: amplitude in cm, wavelength in cm, on a labelled grid.
  function wave(amp, len) {
    const X = len * 2, x = v => 44 + v / X * 262, y = v => 72 - v / amp * 48;
    let s = '', d = '';
    for (const v of [amp, 0, -amp]) s += `<path class="grid" d="M44 ${y(v)}H306"/><text x="38" y="${y(v) + 4}" text-anchor="end">${num(v)}</text>`;
    for (let v = 0; v <= X; v += len / 2) s += `<path class="grid" d="M${x(v)} 20V124"/><text x="${x(v)}" y="140" text-anchor="middle">${num(v)}</text>`;
    for (let i = 0; i <= 80; i++) d += (i ? 'L' : 'M') + x(X * i / 80).toFixed(1) + ' ' + y(amp * Math.cos(Math.PI * 4 * i / 80)).toFixed(1);
    s += `<path class="line" d="${d}"/><text x="175" y="157" text-anchor="middle">distance (cm)</text><text transform="translate(10 72) rotate(-90)" text-anchor="middle">height (cm)</text>`;
    return svg(315, 162, 15, `A wave. Crests are ${amp} cm above the middle line, at 0, ${len} and ${X} cm`, s);
  }
  function forces(left, right) {
    const k = 105 / Math.max(left, right), l = left * k, r = right * k;
    return svg(320, 62, 15, `A box pulled left with ${left} N and right with ${right} N`,
      `<rect class="box" x="135" y="14" width="50" height="36" rx="4"/><path class="arrow" d="M135 32H${135 - l + 8}M185 32H${185 + r - 8}"/><path class="head" d="M${135 - l} 32l12 -7v14zM${185 + r} 32l-12 -7v14z"/><text x="${135 - l / 2}" y="20" text-anchor="middle">${num(left)} N</text><text x="${185 + r / 2}" y="20" text-anchor="middle">${num(right)} N</text>`);
  }

  // Electron shells: shells([2, 8, 1]) draws sodium. Electrons sit in pairs from the top.
  function shells(config, label = '') {
    const c = 95, R = i => 30 + i * 20;
    let s = `<circle class="dot" cx="${c}" cy="${c}" r="13"/>`;
    config.forEach((n, i) => {
      s += `<circle class="axis" cx="${c}" cy="${c}" r="${R(i)}"/>`;
      for (let k = 0; k < n; k++) {
        const side = k % 4 * 90 - 90, a = (side + (n > 4 && i ? (k < 4 ? -9 : 9) * 2 / (1 + i * 0.4) : 0)) * Math.PI / 180, b = !i && k ? Math.PI / 2 : a;
        s += `<circle class="head" cx="${(c + R(i) * Math.cos(b)).toFixed(1)}" cy="${(c + R(i) * Math.sin(b)).toFixed(1)}" r="5"/>`;
      }
    });
    return svg(190, 190, 8.5, `An atom with ${config.join(', ')} electrons in its shells`, s + (label && `<text x="${c}" y="${c + 5}" text-anchor="middle">${label}</text>`));
  }
  // Structural formula of a straight-chain alkane with n carbons.
  function alkane(n) {
    const x = i => 50 + i * 40, W = 60 + n * 40, t = (a, b, c) => `<text x="${a}" y="${b + 5}" text-anchor="middle">${c}</text>`;
    let s = `<path class="axis" d="M22 60H${x(0) - 9}M${x(n - 1) + 9} 60H${W - 22}"/>` + t(14, 60, 'H') + t(W - 14, 60, 'H');
    for (let i = 0; i < n; i++) s += `<path class="axis" d="M${x(i)} 24V50M${x(i)} 71V96${i ? `M${x(i - 1) + 9} 60H${x(i) - 9}` : ''}"/>` + t(x(i), 60, 'C') + t(x(i), 14, 'H') + t(x(i), 106, 'H');
    return svg(W, 120, Math.min(15, W / 18), `Structural formula of a chain of ${n} carbon atoms with hydrogens around it`, s);
  }
  // Absorption spectra, one strip per row: spectra([['Star', [410, 434]], ...]). Lines are wavelengths in nm.
  function spectra(rows) {
    const x = nm => 70 + (nm - 390) / 300 * 240, stops = [[0, '#6a3fd0'], [22, '#3b62f0'], [38, '#1fb8d8'], [50, '#35c04a'], [64, '#f2e035'], [76, '#ff9226'], [100, '#e02b20']];
    let s = `<defs><linearGradient id="rainbow">${stops.map(([o, c]) => `<stop offset="${o}%" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
    rows.forEach(([name, lines], i) => { const y = 4 + i * 30; s += `<text x="64" y="${y + 16}" text-anchor="end">${name}</text><rect x="70" y="${y}" width="240" height="23" fill="url(#rainbow)"/><path d="${lines.map(l => `M${x(l).toFixed(1)} ${y}v23`).join('')}" stroke="#000" stroke-width="3"/>`; });
    return svg(315, 4 + rows.length * 30, 15, 'Spectra with dark lines. ' + rows.map(([n, l]) => `${n}: ${l.join(', ')} nm`).join('. '), s);
  }
  // Nuclear symbol: nuclide(14, 6, 'C') puts 14 above 6, in front of C.
  const nuclide = (mass, z, symbol) => `<span class="nuc"><span class="nums"><span>${num(mass)}</span><span>${num(z)}</span></span>${symbol}</span>`;

  // Chemical formulas and equations: chem('SO4^2-') gives SO₄²⁻, and chem('2H2 + O2 -> 2H2O') also gives the arrow. Use <=> for ⇌.
  // Equations are marked with the eq class, and the test checks that they balance.
  function chem(s) {
    const t = s.replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>').replace(/\^(\d*[+-])/g, (_, c) => `<sup>${c.replace('-', '−')}</sup>`).replace('<=>', '⇌').replace('->', '→');
    return /[→⇌]/.test(t) ? `<span class="eq">${t}</span>` : t;
  }

  // Units sorted for a picker: [heading, units] pairs. The heading is the unit's group, or its branch if it has none.
  const groups = list => BRANCHES.flatMap(b => { const mine = list.filter(u => u.branch === b), of = u => u.group || b; return [...new Set(mine.map(of))].map(g => [g, mine.filter(u => of(u) === g)]); });

  // The course a unit belongs to, as the buttons and cards name it. Stage 6 subjects are separate courses.
  const course = u => `Stage ${u.stage}` + (u.stage === 6 ? ' ' + u.branch : '');

  // --- Picking cards ---
  function dice(rand = Math.random) {
    const r = {
      int: (lo, hi, step = 1) => round(lo + step * Math.floor(rand() * (Math.floor((hi - lo) / step + 1e-9) + 1)), 6),
      pick: list => list[Math.floor(rand() * list.length)],
      shuffle(list) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    };
    return r;
  }

  // "a 8 kg box" becomes "an 8 kg box" when the numbers are random.
  const an = s => s.replace(/\b([Aa]) (?=8|(?:11|18)(?!\d))/g, '$1n ');
  // Keeps "3.00 × 10⁸", "m s⁻¹" and "mol L⁻¹" on one line.
  const join = s => s.replace(/(\d|π) × 10<sup>/g, '$1\u00a0×\u00a010<sup>').replace(/\b(m|mol|m?g|k?J|V) (s|L|mol|g|m)<sup>/g, '$1\u00a0$2<sup>');
  const deal = (card, r) => { const [q, ...a] = card.make(r).map(s => join(an(s))); return { id: card.id, unit: card.unit, kind: card.kind, q, a }; };

  // One card from a unit. Leaves out cards on the board and takes the one shown longest ago. A unit with no cards of the chosen kinds uses all its cards.
  function drawOne(u, { kinds, used, seen, r }) {
    let pool = u.cards.filter(c => kinds.includes(c.kind)); if (!pool.length) pool = u.cards;
    const free = pool.filter(c => !used.has(c.id)); if (!free.length) return null;
    const age = c => seen.indexOf(c.id); // −1 = not shown lately; otherwise a higher place means shown more recently
    const oldest = Math.min(...free.map(age));
    return r.pick(free.filter(c => age(c) === oldest));
  }

  function drawFrom(list, n, o) {
    const out = []; let order = o.r.shuffle(list);
    while (out.length < n && order.length) {
      order = order.filter(u => {
        if (out.length >= n) return true;
        const c = drawOne(u, o); if (!c) return false;
        o.used.add(c.id); out.push(c); return true;
      });
    }
    return out;
  }

  // Shares n cards between the focus and review units. review = how many of them are review cards.
  function split(n, focus, review, wanted) {
    if (!focus.length) return { focus: 0, review: review.length ? n : 0 };
    if (!review.length) return { focus: n, review: 0 };
    const v = Math.max(1, Math.min(n - 1, wanted)); return { focus: n - v, review: v };
  }

  function starter({ n, focus, review, reviewCards, kinds, seen = [], rand }) {
    const r = dice(rand), s = split(n, focus, review, reviewCards), o = { kinds, used: new Set(), seen, r };
    const cards = [...drawFrom(focus, s.focus, o).map(c => ({ c, role: 'focus' })), ...drawFrom(review, s.review, o).map(c => ({ c, role: 'review' }))];
    return cards.map(({ c, role }) => ({ ...deal(c, r), role }));
  }

  // A different card in the same place: same unit if it has another card, or other units with the same job.
  function swap(old, onBoard, { units: list, kinds, seen = [], rand }) {
    const r = dice(rand), o = { kinds, used: new Set(onBoard.map(c => c.id)), seen, r };
    let c = drawOne(old.unit, o) || drawFrom(list, 1, o)[0];
    if (!c) c = old.unit.cards.find(x => x.id === old.id); // nothing else left: same question, new numbers
    return { ...deal(c, r), role: old.role };
  }

  const api = { units, unit, groups, course, KINDS, BRANCHES, recall, explain, calc, num, round, sig, s3, sci, lg, sin, cos, tan, asin, atan, frac, table, cross, offspring, punnett, graph, dots, wave, forces, shells, alkane, spectra, nuclide, chem, dice, deal, split, starter, swap };
  root.STARTER = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
