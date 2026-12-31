// Black Box Circuits: the pictures, as SVG text. draw.circuit() draws any circuit, for the open box, the suspect cards and the builder.
(function (root) {
  'use strict';
  const M = root.BoxModel, INK = '#22303f';
  // Where the terminals (and the hidden joint) sit, in a 600 x 440 picture.
  const SPOTS = { 2: [[84, 220], [516, 220]], 3: [[300, 72], [508, 338], [92, 338], [300, 250]], 4: [[120, 100], [480, 100], [480, 340], [120, 340], [300, 220]] };
  const line = (d, w, col, extra) => `<path d="${d}" fill="none" stroke="${col || INK}" stroke-width="${w || 5}" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>`;
  const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], f = x => Math.round(x * 10) / 10, P = p => `${f(p[0])} ${f(p[1])}`;

  // Works out every piece of wire (with the parts whose current it carries) and the place of every part.
  function plan(c) {
    const wires = [], bodies = [], dots = [];
    if (c.tree) {
      let id = 0; const [A, B] = SPOTS[2], wide = t => (typeof t === 'number' || t[0] === 'gap' ? 1 : t[0] === 's' ? t.slice(1).reduce((n, x) => n + wide(x), 0) : Math.max(...t.slice(1).map(wide)) + 0.35), tall = t => (typeof t === 'number' || t[0] === 'gap' ? 1 : t[0] === 'p' ? t.slice(1).reduce((n, x) => n + tall(x), 0) : Math.max(...t.slice(1).map(tall)));
      const H = Math.min(96, 330 / tall(c.tree));
      const go = (t, x0, x1, y) => { // returns the parts that carry this piece's whole current
        const m = (x0 + x1) / 2;
        if (typeof t === 'number') { const i = id++; wires.push({ d: `M${f(x0)} ${f(y)}H${f(x1)}`, on: [i] }); bodies.push({ i, x: m, y, a: 0 }); return [i]; }
        if (t[0] === 'gap') { wires.push({ d: `M${x0} ${y}H${m - 26}`, on: [] }, { d: `M${m + 26} ${y}H${x1}`, on: [] }, { d: `M${m - 26} ${y}L${m - 10} ${y - 16}M${m + 26} ${y}L${m + 10} ${y + 16}`, on: [] }); return []; }
        if (t[0] === 's') { const total = wide(t); let x = x0, first; t.slice(1).forEach((k, i) => { const w = (x1 - x0) * wide(k) / total, on = go(k, x, x + w, y); if (!i) first = on; x += w; }); return first; }
        const pad = Math.min(26, (x1 - x0) * 0.13), l = x0 + pad, r = x1 - pad, all = []; let top = y - tall(t) * H / 2;
        t.slice(1).forEach(k => { const yy = top + tall(k) * H / 2; top += tall(k) * H; const on = go(k, l, r, yy); all.push(...on); wires.push({ d: `M${f(l)} ${f(y)}V${f(yy)}`, on }, { d: `M${f(r)} ${f(yy)}V${f(y)}`, on }); });
        wires.push({ d: `M${f(x0)} ${f(y)}H${f(l)}`, on: all }, { d: `M${f(r)} ${f(y)}H${f(x1)}`, on: all }); dots.push([l, y], [r, y]); return all;
      };
      go(c.tree, A[0], B[0], A[1]); return { wires, bodies, dots };
    }
    const S = SPOTS[c.n], L = M.lines(c.n, c.kind || 'joint'), mid = S[c.n];
    L.forEach(([a, b], k) => {
      const here = c.parts.map((p, i) => i).filter(i => { const p = c.parts[i]; return (p.a === a && p.b === b) || (p.a === b && p.b === a); });
      here.forEach((i, j) => {
        const p = c.parts[i], g = track(c.n, c.kind, k, j), rev = p.a !== a;
        if (p.k === 'w') { const [u, v] = [S[a], S[b]], hop = c.kind === 'cross' && k === 5; wires.push({ d: hop ? `M${P(u)}L${P(at(u, v, 0.46))}A20 20 0 0 1 ${P(at(u, v, 0.54))}L${P(v)}` : `M${P(u)}L${P(v)}`, on: [i], rev }); return; }
        wires.push({ d: g.d, on: [i], rev }); bodies.push({ i, x: g.x, y: g.y, a: g.a, rev });
      });
    });
    if (c.parts.some(p => p.a === c.n || p.b === c.n)) dots.push(mid);
    return { wires, bodies, dots };
  }
  // The path of the j-th part on line k. Extra parts on the same line swing out to one side.
  function track(n, kind, k, j) {
    const S = SPOTS[n], [a, b] = M.lines(n, kind || 'joint')[k], u = S[a], v = S[b], L = Math.hypot(v[0] - u[0], v[1] - u[1]), mid = S[n];
    let nx = -(v[1] - u[1]) / L, ny = (v[0] - u[0]) / L; const m = at(u, v, 0.5), diagonal = kind === 'cross' && k > 3;
    const inward = (mid[0] - m[0]) * nx + (mid[1] - m[1]) * ny > 0; if (!diagonal && b !== n && inward) { nx = -nx; ny = -ny; }
    if (b === n && n === 3 && ny < 0) { nx = -nx; ny = -ny; }
    const o = j * (n === 4 && b === n ? 52 : 60), t = diagonal ? 0.27 : 0.5, s = diagonal ? [0.1, 0.44] : [0.16, 0.84], q = x => { const z = at(u, v, x); return [z[0] + nx * o, z[1] + ny * o]; };
    const hop = diagonal && k === 5 && !j ? `L${P(at(u, v, 0.46))}A20 20 0 0 1 ${P(at(u, v, 0.54))}` : '';
    const c = q(t); let ang = Math.atan2(v[1] - u[1], v[0] - u[0]) * 180 / Math.PI;
    return { d: o ? `M${P(u)}L${P(at(u, v, s[0]))}L${P(q(s[0]))}L${P(q(s[1]))}L${P(at(u, v, s[1]))}${diagonal && k === 5 ? `L${P(at(u, v, 0.46))}A20 20 0 0 1 ${P(at(u, v, 0.54))}` : ''}L${P(v)}` : `M${P(u)}${hop}L${P(v)}`, x: c[0], y: c[1], a: ang, bare: `M${P(u)}L${P(v)}` };
  }
  function body(p, b, big, cls) {
    let a = b.a; const up = Math.abs(Math.abs(a) - 90) < 1;
    if (p.k === 'd') { const turn = b.rev ? a + 180 : a; return `<g transform="translate(${f(b.x)} ${f(b.y)}) rotate(${f(turn)})" class="${cls || ''}"><rect x="-26" y="-24" width="52" height="48" fill="#fff" opacity=".001"/><path d="M-20 -22V22L18 0Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M20 -23V23" stroke="${INK}" stroke-width="6"/></g>`; }
    if (a > 90) a -= 180; if (a <= -90) a += 180; if (up) a = 0;
    const w = up ? 54 : 88, h = up ? 88 : 46;
    return `<g transform="translate(${f(b.x)} ${f(b.y)}) rotate(${f(a)})" class="${cls || ''}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="5"/><text y="${big ? 13 : 12}" text-anchor="middle" font-size="${big ? 37 : 34}" font-weight="750" fill="${INK}">${p.r}</text></g>`;
  }
  // o.I: the current in each part, to draw moving charge. o.big: larger numbers for small cards.
  function circuit(c, o) {
    o = o || {}; const g = plan(c), flow = o.I ? g.wires.map(w => { const I = w.on.reduce((t, i) => t + o.I[i], 0) * (w.rev ? -1 : 1); return Math.abs(I) < 1e-4 ? '' : line(w.d, 9, '#ff9d2e', `class="flow${I < 0 ? ' back' : ''}" style="--t:${f(Math.max(0.35, Math.min(4, 0.9 / Math.abs(I))))}s"`); }).join('') : '';
    return g.wires.map(w => line(w.d, 5)).join('') + flow + g.dots.map(d => `<circle cx="${f(d[0])}" cy="${f(d[1])}" r="8" fill="${INK}"/>`).join('') + g.bodies.map(b => body(c.parts[b.i], b, o.big)).join('');
  }
  const post = (i, n, small) => { const [x, y] = SPOTS[n][i]; return `<circle cx="${x}" cy="${y}" r="${small ? 25 : 30}" fill="${small ? '#f1c65b' : 'url(#brass)'}" stroke="#6d4c10" stroke-width="3"/><text x="${x}" y="${y + 11}" text-anchor="middle" font-size="32" font-weight="800" fill="#2b1d00">${M.NAMES[i]}</text>`; };
  const posts = (n, small) => Array.from({ length: n }, (_, i) => post(i, n, small)).join('');
  const words = c => { const J = x => (x < c.n ? M.NAMES[x] : 'a joint'); return c.tree ? tree(c.tree) : c.parts.length ? c.parts.map(p => `${p.k === 'r' ? p.r + ' ohms' : p.k === 'd' ? 'diode' : 'wire'} from ${J(p.a)} to ${J(p.b)}`).join(', ') : 'nothing joined'; };
  const tree = t => (typeof t === 'number' ? `${t}` : t[0] === 'gap' ? 'a broken wire' : `(${t.slice(1).map(tree).join(t[0] === 's' ? ' in series with ' : ' in parallel with ')})`);
  const card = c => `<svg viewBox="34 22 532 404" aria-hidden="true">${circuit(c, { big: true })}${posts(c.n, true)}</svg>`;

  // The box on the bench. o: { open, opening, red, black, I, label }
  function bench(c, o) {
    const S = SPOTS[c.n], lead = (i, x, col) => { if (i === null) return ''; const [a, b] = S[i], side = a < 300 || (a === 300 && x < 300) ? -1 : 1, ex = side < 0 ? 11 : 589; // leads leave by the nearest edge, so they never cover the circuit
      const d = b > 300 ? `M${a} ${b}V430C${a} 480 ${x} 470 ${x} 520` : `M${a} ${b}H${ex - side * 22}Q${ex} ${b} ${ex} ${b + 24}V430C${ex} 482 ${x} 462 ${x} 520`;
      return `<path d="${d}" fill="none" stroke="#0a1018" stroke-width="15" opacity=".35"/><path d="${d}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`; };
    const ring = (i, col) => (i === null ? '' : `<circle cx="${S[i][0]}" cy="${S[i][1]}" r="37" fill="none" stroke="${col}" stroke-width="8"/>`);
    const screw = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#8e99a8" stroke="#3b4553" stroke-width="2"/><path d="M${x - 5} ${y - 4}L${x + 5} ${y + 4}" stroke="#3b4553" stroke-width="3"/>`;
    return `<svg class="bench" viewBox="0 0 600 520" role="group" aria-label="A sealed box with ${c.n} terminals">
      <defs><radialGradient id="brass" cx=".35" cy=".3"><stop offset="0" stop-color="#ffeeb0"/><stop offset=".55" stop-color="#e2b13c"/><stop offset="1" stop-color="#9a6d14"/></radialGradient><linearGradient id="lid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#39434f"/><stop offset=".5" stop-color="#262e38"/><stop offset="1" stop-color="#171c23"/></linearGradient><clipPath id="inside"><rect x="30" y="16" width="540" height="410" rx="22"/></clipPath></defs>
      <rect x="18" y="4" width="564" height="434" rx="30" fill="#0c1015"/><rect x="24" y="8" width="552" height="426" rx="27" fill="#5b4630"/>
      <rect x="30" y="16" width="540" height="410" rx="22" fill="#f6f1e4"/>${o.open || o.opening ? circuit(c, { I: o.I }) : ''}
      ${o.open && !o.opening ? '' : `<g clip-path="url(#inside)"><g class="lid ${o.opening ? 'opening' : ''}"><rect x="30" y="16" width="540" height="410" rx="22" fill="url(#lid)" stroke="#10151b" stroke-width="4"/>${[[56, 220], [544, 220], [200, 40], [400, 40], [200, 402], [400, 402]].filter(() => c.n !== 2).map(z => screw(...z)).join('')}${c.n === 2 ? [[60, 46], [540, 46], [60, 396], [540, 396]].map(z => screw(...z)).join('') : ''}<text x="300" y="${c.n === 3 ? 268 : 250}" text-anchor="middle" font-size="120" font-weight="800" fill="#5d6b7c">?</text><text x="300" y="${c.n === 3 ? 316 : 302}" text-anchor="middle" font-size="25" font-weight="700" fill="#aab7c6">${o.label || ''}</text></g></g>`}
      ${lead(o.black, 190, '#39404a')}${lead(o.red, 410, '#d93a34')}
      ${Array.from({ length: c.n }, (_, i) => `<g class="post" role="button" tabindex="0" data-post="${i}" aria-label="Terminal ${M.NAMES[i]}${o.red === i ? ', red lead here' : o.black === i ? ', black lead here' : ''}"><circle cx="${S[i][0]}" cy="${S[i][1]}" r="48" fill="#fff" opacity=".001"/>${post(i, c.n)}</g>`).join('')}${ring(o.red, '#ff5a52')}${ring(o.black, '#11161d')}</svg>`;
  }

  // The builder: every line a part can sit on, with the parts placed so far. placed: [{ line, flip } or null for each part]
  function builder(n, kind, set, placed, sel) {
    const L = M.lines(n, kind), S = SPOTS[n], parts = M.placedParts(n, kind, set, placed), used = {};
    let on = '', free = '';
    L.forEach(([a, b], k) => { const t = track(n, kind, k, 0); free += line(t.d, 4, '#a9b6c4', 'stroke-dasharray="3 12"'); });
    let marks = ''; const names = x => (x < n ? M.NAMES[x] : 'the joint');
    placed.forEach((z, i) => { if (!z) return; const j = used[z.line] = (used[z.line] || 0) + 1, g = track(n, kind, z.line, j - 1), p = parts[i]; on += line(g.d, 5); marks += `<g class="placed" role="button" tabindex="0" data-take="${i}" aria-label="${p.k === 'd' ? 'Diode' : p.r + ' ohms'} from ${names(p.a)} to ${names(p.b)}. Press to take it off">${body(p, { x: g.x, y: g.y, a: g.a, rev: z.flip }, true)}</g>`; });
    const hits = L.map(([a, b], k) => { const j = used[k] || 0, g = track(n, kind, k, j), far = j > 1; return `<g class="slot" role="button" tabindex="0" data-line="${k}" aria-label="Line from ${names(a)} to ${names(b)}${j ? `, ${j} on it` : ''}"><path d="${g.bare}" stroke="#fff" stroke-width="44" opacity=".001"/>${far ? '' : `<circle cx="${f(g.x)}" cy="${f(g.y)}" r="${j ? 17 : 24}" class="plus ${j ? 'more' : ''}"/><path d="M${f(g.x) - 8} ${f(g.y)}h16M${f(g.x)} ${f(g.y) - 8}v16" class="cross"/>`}</g>`; }).join('');
    const joint = kind === 'joint' ? `<circle cx="${S[n][0]}" cy="${S[n][1]}" r="${placed.some(z => z && L[z.line][1] === n) ? 11 : 9}" fill="${placed.some(z => z && L[z.line][1] === n) ? INK : '#a9b6c4'}"/>` : '';
    return `<svg class="builder ${sel === null ? '' : 'choosing'}" viewBox="20 16 560 408" role="group" aria-label="Your drawing of the circuit">${free}${on}${joint}${sel === null ? hits + marks : marks + hits}${posts(n, true)}</svg>`;
  }

  // Clock-style digits, tall and thick.
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', O: 'abcdef', L: 'fed', H: 'fbgec', I: 'bc', '-': 'g' };
  const BAR = { a: 'M12 8H40L34 18H18Z', b: 'M44 11V46L39 50L34 45V20Z', c: 'M44 92V57L39 53L34 58V82Z', d: 'M12 95H40L34 85H18Z', e: 'M8 92V57L13 53L18 58V82Z', f: 'M8 11V46L13 50L18 45V20Z', g: 'M14 51.5L19 46H33L38 51.5L33 57H19Z' };
  function digits(s) {
    let x = 0, out = ''; [...s].forEach(ch => { if (ch === '.') { out += `<circle cx="${x + 2}" cy="90" r="6"/>`; x += 10; return; } out += `<g transform="translate(${x} 0)">${(SEG[ch] ? [...SEG[ch]] : []).map(k => `<path d="${BAR[k]}"/>`).join('')}</g>`; x += 54; });
    return `<svg class="digits" viewBox="-6 0 ${Math.max(230, x + 4)} 104" role="img" aria-label="${s === '---' ? 'No reading yet' : s === 'OL' ? 'O L, no path' : s === 'HI' ? 'Too much current' : s}"><g fill="#ff5548">${out}</g></svg>`;
  }
  const lamp = on => `<svg class="lampy" viewBox="0 0 230 104" role="img" aria-label="${on === null ? 'Test lamp, not used yet' : on ? 'The lamp is on' : 'The lamp is off'}"><defs><radialGradient id="shine"><stop offset="0" stop-color="#fff3b8"/><stop offset=".4" stop-color="#ffd047" stop-opacity=".75"/><stop offset="1" stop-color="#ffb400" stop-opacity="0"/></radialGradient></defs>${on ? '<circle cx="115" cy="46" r="60" fill="url(#shine)"/>' : ''}<circle cx="115" cy="44" r="32" fill="${on ? '#ffe98f' : '#33404d'}" stroke="#c9d3dd" stroke-width="4"/><path d="M103 60V44L109 34L115 44L121 34L127 44V60" fill="none" stroke="${on ? '#ff9500' : '#8996a5'}" stroke-width="4" stroke-linejoin="round"/><rect x="101" y="75" width="28" height="22" rx="4" fill="#9aa6b3"/></svg>`;

  root.BoxDraw = { circuit, card, bench, builder, digits, lamp, words };
})(typeof window !== 'undefined' ? window : globalThis);
