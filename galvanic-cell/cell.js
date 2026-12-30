// Galvanic Cell Builder: half-cells, cell voltage, overall equations and question makers. No drawing here.
// Standard reduction potentials match the table on the Redox and Galvanic Cells page (25 °C, 1 mol/L).
(function (root) {
  'use strict';
  // ox + n e⁻ → red. Each side is a list of [count, species].
  const H = {
    mg: { name: 'magnesium', n: 2, E: -2.36, ox: [[1, 'Mg²⁺']], red: [[1, 'Mg']], metal: '#c9ced4' },
    al: { name: 'aluminium', n: 3, E: -1.68, ox: [[1, 'Al³⁺']], red: [[1, 'Al']], metal: '#d3d8dd' },
    zn: { name: 'zinc', n: 2, E: -0.76, ox: [[1, 'Zn²⁺']], red: [[1, 'Zn']], metal: '#a9b4bf' },
    fe: { name: 'iron', n: 2, E: -0.44, ox: [[1, 'Fe²⁺']], red: [[1, 'Fe']], metal: '#80868c', sol: '#a9d8b0' },
    ni: { name: 'nickel', n: 2, E: -0.24, ox: [[1, 'Ni²⁺']], red: [[1, 'Ni']], metal: '#b9b7a8', sol: '#5fcf86' },
    pb: { name: 'lead', n: 2, E: -0.13, ox: [[1, 'Pb²⁺']], red: [[1, 'Pb']], metal: '#6d7480' },
    h2: { name: 'hydrogen', n: 2, E: 0, ox: [[2, 'H⁺']], red: [[1, 'H₂']], inert: 'platinum', gas: true, metal: '#d9dde2' },
    cu: { name: 'copper', n: 2, E: 0.34, ox: [[1, 'Cu²⁺']], red: [[1, 'Cu']], metal: '#d9804a', sol: '#3f8fe8' },
    i2: { name: 'iodine', n: 2, E: 0.54, ox: [[1, 'I₂']], red: [[2, 'I⁻']], inert: 'graphite', metal: '#4c5560', sol: '#c07a35' },
    fe3: { name: 'iron(III)/iron(II)', n: 1, E: 0.77, ox: [[1, 'Fe³⁺']], red: [[1, 'Fe²⁺']], inert: 'graphite', metal: '#4c5560', sol: '#e0b04a' },
    ag: { name: 'silver', n: 1, E: 0.8, ox: [[1, 'Ag⁺']], red: [[1, 'Ag']], metal: '#eceff2' },
  };
  Object.keys(H).forEach(k => { H[k].id = k; });
  const METALS = ['mg', 'al', 'zn', 'fe', 'ni', 'pb', 'cu', 'ag'];
  const side = l => l.map(([c, s]) => (c > 1 ? c : '') + s).join(' + ');
  const e = n => (n > 1 ? n : '') + 'e⁻';
  const reduction = h => `${side(h.ox)} + ${e(h.n)} → ${side(h.red)}`;
  const oxidation = h => `${side(h.red)} → ${side(h.ox)} + ${e(h.n)}`;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), r2 = v => Math.round(v * 100) / 100;
  const times = (l, k) => l.map(([c, s]) => [c * k, s]);
  const merge = l => { const o = []; l.forEach(([c, s]) => { const m = o.find(x => x[1] === s); if (m) m[0] += c; else o.push([c, s]); }); return o; };
  // Both arguments are half-cell ids. cathode is reduced and anode is oxidised.
  function overall(cat, an) {
    const c = H[cat], a = H[an], g = c.n * a.n / gcd(c.n, a.n), kc = g / c.n, ka = g / a.n;
    const left = merge([...times(a.red, ka), ...times(c.ox, kc)]), right = merge([...times(a.ox, ka), ...times(c.red, kc)]);
    return { left, right, kc, ka, e: g, text: `${side(left)} → ${side(right)}` };
  }
  // The half-cell with the more positive E° is the cathode. Two the same give no cell.
  function pair(x, y) {
    if (H[x].E === H[y].E) return { volts: 0, cathode: null, anode: null };
    const [cathode, anode] = H[x].E > H[y].E ? [x, y] : [y, x];
    return { cathode, anode, volts: r2(H[cathode].E - H[anode].E) };
  }
  // Nernst equation for a metal in a solution of its ions, at 25 °C
  const half = (id, c) => H[id].E + 0.05916 / H[id].n * Math.log10(c);
  // What a school voltmeter shows for metal m against copper (positive when m is on the red lead). Magnesium's oxide coat costs about 0.2 V.
  const LOSS = 0.01, lab = (m, cu, c) => { const v = half(m, c || 0.1) - half('cu', cu || 0.1); return Math.sign(v) * (Math.abs(v) - LOSS - (m === 'mg' ? 0.19 : 0)); };
  const lab2 = (r, b) => { const v = half(r, 0.1) - half(b, 0.1); return Math.sign(v) * (Math.abs(v) - LOSS - (r === 'mg' || b === 'mg' ? 0.19 : 0)); };

  // ---- question makers ------------------------------------------------------------------------
  const LEVELS = { 1: ['mg', 'zn', 'fe', 'ni', 'pb', 'cu'], 2: ['mg', 'al', 'zn', 'fe', 'pb', 'cu', 'ag'], 3: ['zn', 'fe', 'pb', 'cu', 'i2', 'fe3', 'ag', 'ni'] };
  function question(level, rnd, last) {
    const ids = LEVELS[level], pick = () => ids[Math.floor(rnd() * ids.length)];
    for (;;) {
      const a = pick(), b = pick(); if (a === b || [a, b].sort().join() === last) continue;
      if (level === 2 && H[a].n === H[b].n) continue;
      if (level === 3 && [a, b].includes('fe') && [a, b].includes('fe3')) continue; // Fe²⁺ would be in both half-equations
      return { a, b, level, key: [a, b].sort().join(), ...pair(a, b) };
    }
  }
  // Four overall equations: the right one, backwards, electrons not matched (or both reduced), both reduced.
  function equations(q) {
    const o = overall(q.cathode, q.anode), c = H[q.cathode], a = H[q.anode];
    const list = [[o.text, true, ''], [`${side(o.right)} → ${side(o.left)}`, false, 'That’s backwards. The cathode reaction stays the way it is in the table. It’s the anode reaction that you flip.']];
    const raw = `${side([...a.red, ...c.ox])} → ${side([...a.ox, ...c.red])}`;
    if (raw !== o.text) list.push([raw, false, `The charges don’t balance. One gives ${a.n} electron${a.n > 1 ? 's' : ''} and the other takes ${c.n}, so multiply until they match.`]);
    list.push([`${side([...a.ox, ...c.ox])} → ${side([...a.red, ...c.red])}`, false, 'Both of these are gaining electrons. One of them has to lose electrons, so flip the anode reaction.']);
    return list;
  }
  // What went wrong with a voltage answer. '' means it is right.
  function voltHint(v, q) {
    const c = H[q.cathode].E, a = H[q.anode].E, w = (x, y) => Math.abs(x - y) < 0.006;
    if (w(v, q.volts)) return '';
    if (w(v, -q.volts)) return 'Right size, wrong sign. Do cathode minus anode, not anode minus cathode.';
    if (w(Math.abs(v), Math.abs(c + a)) ) return a < 0 || c < 0 ? 'It looks as if a minus sign got lost. Put the negative number in brackets, then remember that minus a negative is a plus.' : 'You added them. The voltage is the gap between the two, so subtract.';
    const k = overall(q.cathode, q.anode); if (w(v, c * k.kc - a * k.ka)) return 'Don’t multiply E° by the number in the equation. It’s the pull on each electron, so it stays the same.';
    return `Use E°(cathode) − E°(anode). The cathode is ${H[q.cathode].name}, so start with ${sgn(c)}.`;
  }
  const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  // Will it react? oxidant (from its ox side) with reductant (from its red side)
  const willReact = (oxid, red) => r2(H[oxid].E - H[red].E);
  const Cell = { H, METALS, side, reduction, oxidation, overall, pair, half, lab, lab2, question, equations, voltHint, willReact, sgn, r2, LEVELS };
  if (typeof module !== 'undefined') module.exports = Cell; else root.Cell = Cell;
})(typeof window !== 'undefined' ? window : globalThis);
