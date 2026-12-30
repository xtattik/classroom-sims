// Solubility product model. Ksp values are the 25 °C data-sheet values used on the site.
(function (root) {
  'use strict';
  // p and q: how many positive and negative ions in the formula
  const S = (id, name, f, cat, an, p, q, K, MM, col, from) => ({ id, name, f, cat, an, p, q, K, MM, col, from });
  const LIST = [
    S('agcl', 'silver chloride', 'AgCl', 'Ag⁺', 'Cl⁻', 1, 1, 1.77e-10, 143.4, '#f4f7fa', ['silver nitrate', 'sodium chloride']),
    S('agbr', 'silver bromide', 'AgBr', 'Ag⁺', 'Br⁻', 1, 1, 5.35e-13, 187.8, '#f3ecd2', ['silver nitrate', 'sodium bromide']),
    S('agi', 'silver iodide', 'AgI', 'Ag⁺', 'I⁻', 1, 1, 8.52e-17, 234.8, '#f0e8a0', ['silver nitrate', 'sodium iodide']),
    S('baso4', 'barium sulfate', 'BaSO₄', 'Ba²⁺', 'SO₄²⁻', 1, 1, 1.08e-10, 233.4, '#f4f7fa', ['barium nitrate', 'sodium sulfate']),
    S('caco3', 'calcium carbonate', 'CaCO₃', 'Ca²⁺', 'CO₃²⁻', 1, 1, 3.36e-9, 100.1, '#f4f7fa', ['calcium nitrate', 'sodium carbonate']),
    S('caso4', 'calcium sulfate', 'CaSO₄', 'Ca²⁺', 'SO₄²⁻', 1, 1, 4.93e-5, 136.2, '#f4f7fa', ['calcium nitrate', 'sodium sulfate']),
    S('pbso4', 'lead(II) sulfate', 'PbSO₄', 'Pb²⁺', 'SO₄²⁻', 1, 1, 2.53e-8, 303.3, '#f4f7fa', ['lead(II) nitrate', 'sodium sulfate']),
    S('pbi2', 'lead(II) iodide', 'PbI₂', 'Pb²⁺', 'I⁻', 1, 2, 9.8e-9, 461.0, '#ffd21f', ['lead(II) nitrate', 'potassium iodide']),
    S('pbcl2', 'lead(II) chloride', 'PbCl₂', 'Pb²⁺', 'Cl⁻', 1, 2, 1.70e-5, 278.1, '#f4f7fa', ['lead(II) nitrate', 'sodium chloride']),
    S('pbbr2', 'lead(II) bromide', 'PbBr₂', 'Pb²⁺', 'Br⁻', 1, 2, 6.60e-6, 367.0, '#f4f7fa', ['lead(II) nitrate', 'sodium bromide']),
    S('mgoh2', 'magnesium hydroxide', 'Mg(OH)₂', 'Mg²⁺', 'OH⁻', 1, 2, 5.61e-12, 58.33, '#f4f7fa', ['magnesium nitrate', 'sodium hydroxide']),
    S('caoh2', 'calcium hydroxide', 'Ca(OH)₂', 'Ca²⁺', 'OH⁻', 1, 2, 5.02e-6, 74.10, '#f4f7fa', ['calcium nitrate', 'sodium hydroxide']),
    S('ag2so4', 'silver sulfate', 'Ag₂SO₄', 'Ag⁺', 'SO₄²⁻', 2, 1, 1.20e-5, 311.9, '#f4f7fa', ['silver nitrate', 'sodium sulfate']),
  ];
  const SALT = {}; LIST.forEach(s => { SALT[s.id] = s; });
  const Q = (s, c, a) => Math.pow(c, s.p) * Math.pow(a, s.q);
  const solubility = s => Math.pow(s.K / (Math.pow(s.p, s.p) * Math.pow(s.q, s.q)), 1 / (s.p + s.q));
  // concentrations just after mixing; volumes in mL
  const mix = (cA, vA, cB, vB) => [cA * vA / (vA + vB), cB * vB / (vA + vB)];
  // lets c and a (mol/L) and any solid (mol per litre) settle; x is how much solid is there at the end
  function settle(s, c, a, solid) {
    const lo0 = -(solid || 0), hi0 = Math.min(c / s.p, a / s.q); let lo = lo0, hi = hi0; const left = x => [c - s.p * x, a - s.q * x];
    if (Q(s, ...left(lo0)) <= s.K) return { x: 0, c: left(lo0)[0], a: left(lo0)[1] };
    for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (Q(s, ...left(m)) > s.K) lo = m; else hi = m; }
    return { x: hi - lo0, c: left(hi)[0], a: left(hi)[1] };
  }
  const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map(d => UP[d]).join('');
  // 0.0133 as itself, small numbers as 1.33 × 10⁻⁵
  function sci(v, sf) {
    if (!v) return '0'; const n = sf || 2, e = +v.toExponential(n - 1).split('e')[1];
    return e >= -3 && e < 4 ? (+v.toPrecision(n)).toFixed(Math.max(0, n - 1 - e)) : `${v.toExponential(n - 1).split('e')[0]} × 10${sup(e)}`;
  }
  // reads 1.33e-5, 1.33x10^-5, 1.33 × 10⁻⁵, 10^-5 and 0.0000133
  function parse(t) {
    if (t === undefined || t === null) return null;
    let s = String(t).trim().toLowerCase().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => UP.indexOf(d)).replace(/[−–—⁻]/g, '-').replace(/,/g, '').replace(/\s+/g, '').replace(/mol.*$|g\/?l.*$/, '');
    s = s.replace(/[x×*·]?10\^?\(?(-\d+)\)?$/, 'e$1').replace(/^e/, '1e').replace(/[x×*·]10\^(\d+)$/, 'e$1');
    return /^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/.test(s) ? +s : null;
  }
  const kText = s => sci(s.K, s.K === 9.8e-9 ? 2 : 3);
  const near = (v, w, tol) => v !== null && Math.abs(v - w) <= Math.abs(w) * (tol || 0.05);
  const steps125 = (lo, hi) => { const o = []; for (let e = -12; e < 2; e++) [1, 2, 5].forEach(m => { const v = +`${m}e${e}`; if (v >= lo * 0.999 && v <= hi * 1.001) o.push(v); }); return o; };

  // ---- questions for the step-by-step trainer ---------------------------------------------------------
  const ONE = LIST.filter(s => s.p + s.q === 2), TWO = LIST.filter(s => s.p + s.q === 3);
  const VOLS = [[50, 50], [25, 75], [75, 25], [20, 80], [100, 100], [60, 40]];
  function question(kind, level, rnd, last) {
    const all = level === 1 ? ONE : TWO, r = rnd || Math.random, pool = all.filter(s => s.id !== last), s = pool[Math.floor(r() * pool.length)], sol = solubility(s);
    if (kind === 'sol') return { kind, s, sol, g: sol * s.MM, c: s.p * sol, a: s.q * sol };
    if (kind === 'ksp') { const g = +(sol * s.MM).toPrecision(3), m = g / s.MM; return { kind, s, g, sol: m, c: s.p * m, a: s.q * m, K: Q(s, s.p * m, s.q * m) }; }
    const wantYes = r() < 0.5;
    for (let k = 0; k < 4000; k++) {
      const [vA, vB] = VOLS[Math.floor(r() * VOLS.length)], A = steps125(sol * s.p * 0.2, sol * s.p * 25), B = steps125(sol * s.q * 0.2, sol * s.q * 25), cA = A[Math.floor(r() * A.length)], cB = B[Math.floor(r() * B.length)];
      const [c, a] = mix(cA, vA, cB, vB), q = Q(s, c, a), R = q / s.K; if (R > 0.4 && R < 2.5 || (R > 1) !== wantYes) continue;
      return { kind, s, sol, cA, vA, cB, vB, c, a, Q: q, yes: R > 1 };
    }
  }
  const link = q => `?mode=mix&salt=${q.s.id}&a=${q.cA}&va=${q.vA}&b=${q.cB}&vb=${q.vB}&go=1`;
  // Hints for wrong numbers. Returns '' when right.
  function check(q, step, v) {
    const s = q.s, three = s.p + s.q === 3, two = s.q === 2 ? s.an : s.cat;
    if (v.some(x => x === null)) return 'Type a number in every box. Small numbers can be written like 1.3e-5 or 1.3 x 10^-5.';
    const slip = (a, w) => near(a / w, 10, 0.03) || near(a / w, 0.1, 0.03) || near(a / w, 100, 0.03) || near(a / w, 0.01, 0.03) || near(a / w, 1000, 0.03) || near(a / w, 0.001, 0.03) ? 'The digits are right, but the power of ten isn’t. Check how you typed it into your calculator.' : '';
    if (step === 's') {
      const w = q.sol, a = v[0]; if (near(a, w)) return '';
      if (near(a, s.K / 2) || near(a, s.K / 3)) return `s${three ? '³' : '²'} means s times itself, so undo it with a ${three ? 'cube' : 'square'} root, not by dividing.`;
      if (three && near(a, Math.cbrt(s.K))) return 'Divide by 4 first, then take the cube root.'; if (three && near(a, Math.cbrt(s.K / 2))) return '(2s)² is 4s², so divide by 4, not 2.';
      if (three && near(a, Math.sqrt(s.K / 4))) return 'It’s s³, so use a cube root, not a square root.'; return slip(a, w) || (three ? `Divide ${sci(s.K, 3)} by 4, then take the cube root.` : `Take the square root of ${sci(s.K, 3)}.`);
    }
    if (step === 'g') { const w = q.g, a = v[0]; if (near(a, w)) return ''; if (near(a, q.sol / s.MM)) return 'You divided. Each mole has a mass of ' + s.MM + ' g, so multiply.'; return slip(a, w) || `Mass = moles × molar mass: ${sci(q.sol, 3)} × ${s.MM}.`; }
    if (step === 'mol') { const w = q.sol, a = v[0]; if (near(a, w)) return ''; if (near(a, q.g * s.MM)) return 'You multiplied. Moles = mass ÷ molar mass.'; return slip(a, w) || `Moles = mass ÷ molar mass: ${q.g} ÷ ${s.MM}.`; }
    if (step === 'ions') { if (near(v[0], q.c) && near(v[1], q.a)) return ''; if (three && near(v[0], q.sol) && near(v[1], q.sol)) return `Look at the equation again. Each ${s.f} gives two ${two}.`; return `If ${sci(q.sol, 3)} mol of ${s.f} dissolves in a litre, how many moles of each ion does that make? Use the numbers in the equation.`; }
    if (step === 'K') { const w = q.K, a = v[0]; if (near(a, w, 0.05)) return ''; if (three && near(a, q.c * q.a, 0.05)) return `You left out the power. ${two} is squared.`; if (three && near(a, q.sol ** 3, 0.05)) return `Use the concentrations from the last step: ${two} is twice as concentrated.`; if (three && near(a, 2 * q.sol ** 3, 0.05)) return 'Square the whole concentration, including the 2.'; return slip(a, w) || 'Put the two ion concentrations into the expression.'; }
    if (step === 'mix') {
      if (near(v[0], q.c) && near(v[1], q.a)) return ''; if (near(v[0], q.cA) || near(v[1], q.cB)) return `That’s the concentration in the bottle. After mixing, the same ions are spread through ${q.vA + q.vB} mL.`;
      const bad = near(v[0], q.c) ? 1 : 0, c = bad ? q.cB : q.cA, vol = bad ? q.vB : q.vA; if (near(v[bad], c * (q.vA + q.vB) / vol)) return 'It’s upside down. Mixing makes each ion less concentrated, not more.'; return slip(v[bad], bad ? q.a : q.c) || `For ${bad ? s.an : s.cat}: ${sci(c, 2)} × ${vol} ÷ ${q.vA + q.vB}.`;
    }
    if (step === 'Q') {
      const w = q.Q, a = v[0]; if (near(a, w, 0.05)) return ''; if (three && near(a, q.c * q.a, 0.05)) return `You left out the power. ${two} is squared.`;
      if (near(a, Q(s, q.cA, q.cB), 0.05)) return 'Use the concentrations after mixing, not the ones on the bottles.'; if (three && near(a, w * 4, 0.05)) return `Don’t double it. ${sci(s.q === 2 ? q.a : q.c, 2)} is already how much ${two} is there. You only write 2s when both ions come from the solid dissolving.`; if (near(a, q.c + q.a, 0.05)) return 'Multiply the concentrations, don’t add them.'; return slip(a, w) || 'Put the concentrations after mixing into the expression.';
    }
    return '';
  }
  const Ksp = { LIST, kText, SALT, Q, solubility, mix, settle, sci, sup, parse, near, steps125, question, check, link };
  if (typeof module !== 'undefined') module.exports = Ksp; else root.Ksp = Ksp;
})(typeof window !== 'undefined' ? window : globalThis);
