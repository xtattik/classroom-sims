// Statistics and data makers for the Data Lab and the Statistics Lab. No drawing here.
(function (root) {
  'use strict';
  const sum = a => a.reduce((s, v) => s + v, 0);
  const mean = a => sum(a) / a.length;
  const sorted = a => [...a].sort((x, y) => x - y);
  const median = a => { const s = sorted(a), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const range = a => Math.max(...a) - Math.min(...a);
  const modes = a => { const c = {}; a.forEach(v => { c[v] = (c[v] || 0) + 1; }); const top = Math.max(...Object.values(c)); return Object.keys(c).filter(k => c[k] === top).map(Number); };
  const sd = a => { const m = mean(a); return Math.sqrt(sum(a.map(v => (v - m) ** 2)) / (a.length - 1)); };
  const se = a => sd(a) / Math.sqrt(a.length);
  const round = (v, dp) => Number(Math.round(Number(v.toFixed(9) + 'e' + (dp || 0))) + 'e-' + (dp || 0));
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const pickOne = (a, r) => a[Math.floor(r() * a.length)];
  function mix(a, r) { const b = [...a]; for (let j = b.length - 1; j > 0; j--) { const k = Math.floor(r() * (j + 1)); [b[j], b[k]] = [b[k], b[j]]; } return b; }

  // ---- the crowd: 2000 people, 1200 of them (60%) like ZingPop ------------------------------
  // The 600 people in the last 24 columns are standing at the ZingPop stall, and 510 of those like it.
  const COLS = 80, ROWS = 25, STALL = 56, CLAIM = 80, TRUTH = 60;
  function crowd(seed) {
    const r = rng(seed || 7), likes = new Array(COLS * ROWS).fill(false), stall = [], rest = [];
    for (let i = 0; i < likes.length; i++) (i % COLS >= STALL ? stall : rest).push(i);
    mix(stall, r).slice(0, 510).forEach(i => { likes[i] = true; });
    mix(rest, r).slice(0, 690).forEach(i => { likes[i] = true; });
    return { likes, stall, rest, all: likes.map((_, i) => i) };
  }
  function survey(c, n, where, r) { const ids = mix(where === 'stall' ? c.stall : c.all, r).slice(0, n), yes = ids.filter(i => c.likes[i]).length; return { ids, yes, n, pc: 100 * yes / n }; }

  // ---- the lolly barrel: colours are mixed unevenly, with more blue near the top and more brown at the bottom ----
  const LOLLIES = [['brown', 0.15, 0.5], ['blue', 0.45, -0.4], ['orange', 0.2, 0], ['green', 0.2, -0.1]];
  function barrel(seed) {
    const r = rng(seed || 11), out = [];
    for (let j = 0; j < 29; j++) for (let i = 0; i < 25; i++) {
      const y = j / 28, x = (i + (j % 2 ? 0.5 : 0)) / 24.5, half = 0.4 + 0.1 * Math.sin(Math.PI * y); if (Math.abs(x - 0.5) > half) continue;
      let k = r(), c = 0; while (c < 3 && k > LOLLIES[c][1] + LOLLIES[c][2] * y) { k -= LOLLIES[c][1] + LOLLIES[c][2] * y; c++; }
      out.push({ x, y, c });
    }
    return out;
  }
  const count = (list, ids) => LOLLIES.map((_, c) => ids.filter(i => list[i].c === c).length);
  // The n lollies closest to a place in the barrel that haven't been taken yet.
  const handful = (list, x, y, n, taken) => list.map((l, i) => [i, (l.x - x) ** 2 + ((l.y - y) * 1.2) ** 2]).filter(([i]) => !taken.has(i)).sort((a, b) => a[1] - b[1]).slice(0, n).map(a => a[0]);

  // ---- fun-size packs and a family pack: every game has its own mix of colours ----
  const PACK = ['brown', 'blue', 'orange', 'green', 'red', 'yellow'], BIG = 400;
  function packGame(r) {
    const w = PACK.map(() => 0.6 + r()), t = sum(w), share = w.map(v => v / t), lolly = () => { let k = r(), c = 0; while (c < 5 && k > share[c]) k -= share[c++]; return c; };
    return { share, packs: Array.from({ length: 25 }, () => Array.from({ length: 12 + Math.floor(r() * 5) }, lolly)), big: Array.from({ length: BIG }, lolly) };
  }
  const packCount = (lists, c) => sum(lists.map(l => l.filter(x => x === c).length));
  // Guess for the big pack, and how far out luck alone usually puts it (about 95% of the time).
  function packGuess(found, counted, big) { const p = found / counted; return { p, guess: p * big, luck: 2 * Math.sqrt(p * (1 - p) * big * (1 + big / counted)) }; }

  // The class prac: mean, SD and standard error of one colour in 25 packs, scaled up to the family pack.
  function packRange(packs, c, big) { const n = packs.map(p => p.filter(x => x === c).length), k = big / mean(packs.map(p => p.length)), m = mean(n), e = se(n); return { n, k, m, sd: sd(n), se: e, guess: m * k, lo: (m - 2 * e) * k, hi: (m + 2 * e) * k }; }

  // ---- Statistics Lab: chance of k or more right out of n by guessing between two things
  function guessing(n, k) { let c = 1, t = 0; for (let i = 0; i <= n; i++) { if (i >= k) t += c; c = c * (n - i) / (i + 1); } return t / 2 ** n; }
  // n evenly spread results with exactly this mean and standard deviation, for comparing groups without any luck in the picture.
  function tidy(n, m, s) { const z = Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, t = Math.sqrt(-2 * Math.log(Math.min(u, 1 - u))); return (u < 0.5 ? -1 : 1) * (t - (2.30753 + 0.27061 * t) / (1 + 0.99229 * t + 0.04481 * t * t)); }), q = sd(z); return z.map(v => m + s * v / q); }

  // ---- could it be luck? ---------------------------------------------------------------------
  // One shuffle: put all the results in one pile and deal them back into two groups at random.
  function shuffle(a, b, r) { const p = mix([...a, ...b], r), x = p.slice(0, a.length), y = p.slice(a.length); return { a: x, b: y, diff: mean(y) - mean(x) }; }
  const asBig = (d, obs) => Math.abs(d) >= Math.abs(obs) - 1e-9;
  function shuffleTest(a, b, n, r) { const obs = mean(b) - mean(a), diffs = []; for (let i = 0; i < n; i++) diffs.push(shuffle(a, b, r).diff); const k = diffs.filter(d => asBig(d, obs)).length; return { obs, diffs, k, p: k / n }; }

  function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + 0.5) * Math.log(t); c.forEach(v => { s += v / ++y; }); return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) {
    let c = 1, d = 1 / (1 - (a + b) * x / (a + 1)), h = d;
    for (let m = 1; m < 300; m++) {
      let k = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / (1 + k * d); c = 1 + k / c; h *= d * c;
      k = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / (1 + k * d); c = 1 + k / c; h *= d * c;
      if (Math.abs(d * c - 1) < 1e-12) break;
    }
    return h;
  }
  function ibeta(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; const f = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? f * betacf(a, b, x) / a : 1 - f * betacf(b, a, 1 - x) / b; }
  // Two-sided t-test for two groups with different spreads: =T.TEST(first, second, 2, 3) in a spreadsheet.
  function tTest(a, b) { const u = se(a) ** 2, v = se(b) ** 2, t = (mean(b) - mean(a)) / Math.sqrt(u + v), df = (u + v) ** 2 / (u * u / (a.length - 1) + v * v / (b.length - 1)); return { t, df, p: ibeta(df / 2, 0.5, df / (df + t * t)) }; }

  // ---- Data Lab: an investigation with two groups --------------------------------------------
  // up: how the second group compares if there is a real effect. why/what: a trial that went wrong, and an odd one that didn't.
  const TESTS = [
    { id: 'heli', title: 'Paper helicopters', q: 'Do longer wings make a paper helicopter fall more slowly?', a: 'Short wings', b: 'Long wings', what: 'fall time', unit: 's', dp: 2, base: 1.6, spread: 0.09, effect: 0.7, bad: -0.85, why: 'hit a chair', axis: 0.2, more: 'long wings took longer to fall' },
    { id: 'cata', title: 'Rubber band catapult', q: 'Does a thicker rubber band throw a paper ball further?', a: 'Thin band', b: 'Thick band', what: 'distance', unit: 'cm', dp: 0, base: 210, spread: 11, effect: 90, bad: -110, why: 'clipped the desk', axis: 25, more: 'the thick band threw the ball further' },
    { id: 'cool', title: 'Keeping a drink hot', q: 'Does a lid slow down the cooling of a cup of water?', a: 'No lid', b: 'Lid', what: 'temperature after 10 min', unit: '°C', dp: 1, base: 58, spread: 1.1, effect: 9, bad: -12, why: 'some water spilled', axis: 5, more: 'the water with a lid stayed hotter' },
    { id: 'car', title: 'Toy car on a ramp', q: 'Does carpet at the end of a ramp make a toy car stop sooner?', a: 'Carpet', b: 'Lino', what: 'distance rolled', unit: 'cm', dp: 0, base: 95, spread: 7, effect: 60, bad: -58, why: 'a wheel came off', axis: 20, more: 'the car rolled further on lino' },
  ];
  // The results that go into the mean: the odd one is left out only when something went wrong.
  const used = d => ({ a: d.a.filter((_, i) => !(d.odd.g === 'a' && d.odd.i === i && d.odd.real)), b: d.b.filter((_, i) => !(d.odd.g === 'b' && d.odd.i === i && d.odd.real)) });
  function overlap(a, b) {
    const inside = (v, s) => v > Math.min(...s) && v < Math.max(...s);
    if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return 'clear';
    return inside(mean(a), b) && inside(mean(b), a) ? 'unclear' : 'between';
  }
  // Keeps trying until the odd result stands out and the picture is clearly one thing or the other.
  function investigation(t, n, r, want) {
    for (;;) {
      const real0 = want === 'clear' || (!want && r() < 0.55), eff = real0 ? t.effect * (0.8 + 0.4 * r()) : t.spread * 0.4 * normal(r), make = m => Array.from({ length: n }, () => round(m + t.spread * normal(r), t.dp));
      const a = make(t.base), b = make(t.base + eff), g = r() < 0.5 ? 'a' : 'b', i = Math.floor(r() * n), real = want === 'clear' || r() < 0.6, d = { t, n, a, b, odd: { g, i, real } };
      const arr = d[g], others = arr.filter((_, k) => k !== i); arr[i] = round(mean(others) + t.bad, t.dp);
      if (range(others) < t.spread * 1.2 || Math.min(...others) - arr[i] < range(others) * 1.5) continue;
      const u = used(d), v = overlap(u.a, u.b); if (v === 'between' || (want && v !== want) || (v === 'clear' && !real0)) continue;
      if ([mean(u.a), mean(u.b)].some(m => Math.abs(m * 10 ** (t.dp + 1) % 1 - 0.5) < 1e-6)) continue;
      d.verdict = v; d.used = u; return d;
    }
  }

  // ---- Statistics Lab: standard deviations that come out as whole numbers ---------------------
  const DEV = [[-3, 2, 1, 1, -1], [-5, 3, 1, 1, 0], [4, -3, -3, 1, 1], [-2, -2, 0, 2, 2], [3, -2, -1, -1, 1], [-4, 3, 3, -1, -1]];
  function neatSet(r, not) { const d = mix(pickOne(DEV, r), r), k = pickOne([1, 1, 2], r), m = 20 + Math.floor(r() * 30), a = d.map(v => m + v * k); return not && not.some(s => String(sorted(s)) === String(sorted(a))) ? neatSet(r, not) : a; }

  const STUDIES = [
    { id: 'plant', title: 'Plant food', q: 'Do bean plants grow taller with plant food?', a: 'Water only', b: 'Plant food', what: 'height', unit: 'cm', dp: 1, base: 22, spread: 2.4, effect: 4.4, more: 'taller' },
    { id: 'react', title: 'Phone in the room', q: 'Does a phone buzzing nearby slow people’s reactions?', a: 'Phone away', b: 'Phone buzzing', what: 'reaction time', unit: 'ms', dp: 0, base: 265, spread: 24, effect: 46, more: 'slower' },
    { id: 'bread', title: 'Mould on bread', q: 'Does bread kept in the dark grow more mould?', a: 'Light', b: 'Dark', what: 'mould area', unit: 'cm²', dp: 1, base: 14, spread: 2.8, effect: 5.2, more: 'more mould' },
    { id: 'jump', title: 'Warm-up and jumping', q: 'Do people jump higher after a warm-up?', a: 'No warm-up', b: 'Warm-up', what: 'jump height', unit: 'cm', dp: 1, base: 34, spread: 3.6, effect: 6.8, more: 'higher' },
    { id: 'snail', title: 'Snails and temperature', q: 'Do snails move further in a minute when it is warmer?', a: '15 °C', b: '25 °C', what: 'distance', unit: 'mm', dp: 0, base: 52, spread: 9, effect: 17, more: 'further' },
  ];
  // Keeps trying until the t-test is well clear of p = 0.05, so a shuffle test always gives the same answer.
  function study(t, n, r, want) {
    for (;;) {
      const real = want ? want === 'yes' : r() < 0.5, eff = real ? t.effect * (0.8 + 0.5 * r()) : t.spread * 0.3 * normal(r), make = m => Array.from({ length: n }, () => round(m + t.spread * normal(r), t.dp));
      const a = make(t.base), b = make(t.base + eff), p = tTest(a, b).p;
      if (real ? p < 0.015 && mean(b) > mean(a) : p > 0.15 && Math.abs(mean(b) - mean(a)) > t.spread * 0.1) return { t, n, a, b, p, sig: real };
    }
  }

  // ---- Statistics Lab toolkit: paired t-test, correlation, chi-squared --------------------------
  const tP = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t));
  // Finds where a falling p-value reaches 0.05 (or another cut-off).
  function crossing(f, cut) { let a = 0, b = 1; while (f(b) > cut) b *= 2; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) > cut) a = m; else b = m; } return (a + b) / 2; }
  const tCrit = (df, cut) => crossing(t => tP(t, df), cut || 0.05);
  function pairedT(a, b) { const d = a.map((v, i) => b[i] - v), t = mean(d) / se(d), df = d.length - 1; return { d, t, df, p: tP(t, df) }; }
  function pearson(x, y) { const mx = mean(x), my = mean(y), xy = sum(x.map((v, i) => (v - mx) * (y[i] - my))), xx = sum(x.map(v => (v - mx) ** 2)), yy = sum(y.map(v => (v - my) ** 2)); return xx && yy ? xy / Math.sqrt(xx * yy) : 0; }
  const corrP = (r, n) => (Math.abs(r) > 1 - 1e-12 ? 0 : tP(r * Math.sqrt((n - 2) / (1 - r * r)), n - 2));
  const rCrit = n => { const t = tCrit(n - 2); return t / Math.sqrt(n - 2 + t * t); };
  function fitLine(x, y) { const mx = mean(x), my = mean(y), xx = sum(x.map(v => (v - mx) ** 2)), b = xx ? sum(x.map((v, i) => (v - mx) * (y[i] - my))) / xx : 0; return { b, a: my - b * mx }; }
  // How much of the up and down in y a curve (a quadratic) explains, from 0 to 1.
  function curveFit(x, y) {
    const mx = mean(x), my = mean(y), u = x.map(v => v - mx), w = u.map(v => v * v), mw = mean(w), su = sum(u.map(v => v * v)); if (!su) return 0;
    const k = sum(u.map((v, i) => v * w[i])) / su, q = w.map((v, i) => v - mw - k * u[i]), qq = sum(q.map(v => v * v)), yy = sum(y.map(v => (v - my) ** 2)); if (!yy) return 0;
    return (sum(u.map((v, i) => v * (y[i] - my))) ** 2 / su + (qq > 1e-9 ? sum(q.map((v, i) => v * (y[i] - my))) ** 2 / qq : 0)) / yy;
  }
  // n points with exactly this correlation.
  function cloud(rr, n, r) {
    const z = a => { const m = mean(a), s = sd(a); return a.map(v => (v - m) / s); }, x = z(Array.from({ length: n }, () => normal(r))), e0 = Array.from({ length: n }, () => normal(r)), f = fitLine(x, e0), e = z(e0.map((v, i) => v - f.a - f.b * x[i]));
    return { x, y: x.map((v, i) => rr * v + Math.sqrt(1 - rr * rr) * e[i]) };
  }
  // Chance that chi-squared is at least this big when only luck is at work.
  function chiP(x, df) {
    if (x <= 0) return 1; const a = df / 2, h = x / 2, k = Math.exp(-h + a * Math.log(h) - lgamma(a));
    if (h < a + 1) { let t = 1 / a, s = t; for (let i = 1; i < 500; i++) { t *= h / (a + i); s += t; if (t < s * 1e-13) break; } return 1 - s * k; }
    let b = h + 1 - a, c = 1e300, d = 1 / b, f = d; for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = 1 / (an * d + b); c = b + an / c; f *= d * c; if (Math.abs(d * c - 1) < 1e-13) break; } return f * k;
  }
  const chiCrit = (df, cut) => crossing(x => chiP(x, df), cut || 0.05);
  const chi2 = (o, e) => sum(o.map((v, i) => (v - e[i]) ** 2 / e[i]));
  function tally(share, n, r) { const t = sum(share), out = share.map(() => 0); for (let i = 0; i < n; i++) { let k = r() * t, c = 0; while (c < share.length - 1 && k > share[c]) k -= share[c++]; out[c]++; } return out; }

  // up: +1 or -1 for the direction of a real change. between: how different the things are from each other.
  const PAIRS = [
    { id: 'pulse', title: 'Slow breathing', q: 'Does two minutes of slow breathing change your pulse?', a: 'Before', b: 'After', each: 'person', many: 'people', what: 'pulse', unit: 'bpm', dp: 0, base: 74, between: 9, spread: 3, effect: -7 },
    { id: 'creek', title: 'Upstream and downstream', q: 'Is creek water cloudier below a building site than above it?', a: 'Upstream', b: 'Downstream', each: 'creek', many: 'creeks', what: 'cloudiness', unit: 'NTU', dp: 0, base: 40, between: 11, spread: 4, effect: 9 },
    { id: 'juice', title: 'Vitamin C in open juice', q: 'Does orange juice lose vitamin C after a week in the fridge?', a: 'Fresh', b: 'A week later', each: 'carton', many: 'cartons', what: 'vitamin C', unit: 'mg', dp: 0, base: 82, between: 10, spread: 3, effect: -8 },
    { id: 'solar', title: 'Dusty solar panels', q: 'Does cleaning a solar panel change its power?', a: 'Dusty', b: 'Clean', each: 'panel', many: 'panels', what: 'power', unit: 'W', dp: 0, base: 245, between: 22, spread: 6, effect: 15 },
  ];
  const GROUPS = [
    { id: 'leaf', title: 'Sun leaves and shade leaves', q: 'Do leaves in the shade grow wider than leaves in the sun?', a: 'Sun', b: 'Shade', what: 'leaf width', unit: 'mm', dp: 0, base: 38, spread: 5, effect: 11 },
    { id: 'tablet', title: 'Whole or crushed', q: 'Does crushing a tablet change how long it takes to dissolve?', a: 'Whole', b: 'Crushed', what: 'dissolving time', unit: 's', dp: 0, base: 96, spread: 8, effect: -18 },
    { id: 'squash', title: 'Warm and cold squash balls', q: 'Does a warm squash ball bounce higher than a cold one?', a: 'Cold', b: 'Warm', what: 'bounce height', unit: 'cm', dp: 0, base: 27, spread: 4, effect: 9 },
    { id: 'soil', title: 'Soil on and off the track', q: 'Does water soak into a walking track more slowly than into bush soil?', a: 'Bush soil', b: 'Track', what: 'water soaked in per minute', unit: 'mL', dp: 0, base: 120, spread: 13, effect: -30 },
    { id: 'words', title: 'Music and memory', q: 'Do people remember more words in silence than with music on?', a: 'Music', b: 'Silence', what: 'memory score', unit: 'words', dp: 0, base: 13, spread: 2.2, effect: 5 },
    { id: 'magnet', title: 'Magnets and seedlings', q: 'Do bean seedlings grow taller next to a magnet?', a: 'No magnet', b: 'Magnet', what: 'height', unit: 'mm', dp: 0, base: 85, spread: 9, effect: 25, nil: true },
  ];
  // Two separate groups, well clear of the cut-off both ways. nil: there is no real effect to find.
  function twoGroups(t, n, r, want) {
    for (;;) {
      const real = want ? want === 'yes' : !t.nil && r() < 0.55, eff = real ? t.effect * (0.85 + 0.4 * r()) : t.spread * 0.35 * normal(r), make = m => Array.from({ length: n }, () => round(m + t.spread * normal(r), t.dp)), a = make(t.base), b = make(t.base + eff), q = tTest(a, b);
      if (Math.min(...a, ...b) <= 0 || !range(a) || !range(b)) continue;
      if (real ? q.p < 0.015 && q.t * t.effect > 0 : q.p > 0.15 && Math.abs(q.t) > 0.25) return { t, n, a, b, p: q.p, sig: real };
    }
  }
  function pairs(t, n, r, want) {
    for (;;) {
      const real = want ? want === 'yes' : r() < 0.55, a = Array.from({ length: n }, () => round(t.base + t.between * normal(r), t.dp)), eff = real ? t.effect * (0.85 + 0.4 * r()) : 0, b = a.map(v => round(v + eff + t.spread * normal(r), t.dp)), q = pairedT(a, b);
      if (Math.min(...a, ...b) <= 0 || !range(q.d) || range(a) < 1.5 * t.between) continue;
      if (real ? q.p < 0.015 && q.t * t.effect > 0 : q.p > 0.15 && Math.abs(q.t) > 0.25) return { t, n, a, b, p: q.p, sig: real, paired: true };
    }
  }
  // set: you chose the x values in an experiment, so other things could be kept the same.
  const LINKS = [
    { id: 'bounce', title: 'Drop height and bounce', q: 'Does a ball bounce higher when you drop it from higher up?', x: 'drop height (cm)', y: 'bounce height (cm)', x0: 20, x1: 200, a: 4, b: 0.55, noise: 12, real: true, set: true },
    { id: 'conc', title: 'Concentration and rate', q: 'Do more concentrated acids make gas faster?', x: 'concentration (g/L)', y: 'gas per minute (mL)', x0: 10, x1: 100, a: 6, b: 0.5, noise: 6, real: true, set: true },
    { id: 'heat', title: 'Hot cities', q: 'Are nights cooler further from the city centre?', x: 'distance from the city centre (km)', y: 'night temperature (°C)', x0: 0, x1: 40, a: 24, b: -0.15, noise: 1, dp: 1, real: true, set: false },
    { id: 'sleep', title: 'Sleep and reactions', q: 'Do people who sleep longer react faster?', x: 'sleep last night (h)', y: 'reaction time (ms)', x0: 5, x1: 10, xdp: 1, a: 390, b: -14, noise: 12, real: true, set: false },
    { id: 'tree', title: 'Tree trunks and height', q: 'Do trees with thicker trunks tend to be taller?', x: 'distance around the trunk (cm)', y: 'height (m)', x0: 30, x1: 180, a: 4, b: 0.1, noise: 2, dp: 1, real: true, set: false },
    { id: 'hand', title: 'Hand span and memory', q: 'Is hand span linked to memory?', x: 'hand span (cm)', y: 'words remembered', x0: 16, x1: 24, xdp: 1, a: 14, b: 0, noise: 3, real: false, set: false },
    { id: 'mass', title: 'Pendulum mass', q: 'Does a heavier pendulum bob change the time of a swing?', x: 'mass (g)', y: 'time for 10 swings (s)', x0: 20, x1: 200, a: 14.2, b: 0, noise: 0.25, dp: 2, real: false, set: true },
    { id: 'rock', title: 'Rock size and density', q: 'Are bigger pieces of the same rock denser?', x: 'mass (g)', y: 'density (g/cm³)', x0: 20, x1: 300, a: 2.7, b: 0, noise: 0.08, dp: 2, real: false, set: false },
  ];
  function linked(t, n, r) {
    for (;;) {
      const x = Array.from({ length: n }, (_, i) => round(t.set ? t.x0 + (t.x1 - t.x0) * i / (n - 1) : t.x0 + (t.x1 - t.x0) * r(), t.xdp || 0)), y = x.map(v => round(t.a + t.b * v + t.noise * normal(r), t.dp || 0)), k = pearson(x, y), p = corrP(k, n);
      if (Math.min(...y) <= 0 || new Set(x).size < n) continue;
      if (t.real ? p < 0.01 && k * t.b > 0 && Math.abs(k) < 0.985 : p > 0.2 && Math.abs(k) > 0.05) return { t, n, x, y, r: k, p, sig: t.real };
    }
  }
  // Five points whose r works out to one decimal place: x is 1 to 5, y is any order of five evenly spaced values.
  function neatPairs(r, lo, hi) { for (;;) { const p = mix([-2, -1, 0, 1, 2], r), k = sum(p.map((v, i) => v * (i - 2))) / 10; if (k < lo || k > hi) continue; const s = pickOne([1, 2], r), m = 10 + Math.floor(r() * 20); return { x: [1, 2, 3, 4, 5], y: p.map(v => m + s * v), r: k }; } }

  // share: the prediction being tested. alt: what really happens when the prediction is wrong.
  const COUNTS = [
    { id: 'pea', title: 'Crossing pea plants', q: 'Two purple-flowered pea plants both carry the white allele. Do their offspring fit the predicted <b>3 : 1</b> ratio?', say: 'a 3 : 1 ratio', cats: ['Purple', 'White'], share: [3, 1], n: 80, alt: [0.55, 0.45], thing: 'plants' },
    { id: 'rock', title: 'Where did the pebbles come from?', q: 'Rock from a cliff upstream is <b>50% granite, 30% basalt and 20% sandstone</b>. Do the pebbles in the creek have the same mix?', say: 'the mix in the cliff', cats: ['Granite', 'Basalt', 'Sandstone'], share: [5, 3, 2], n: 100, alt: [0.33, 0.27, 0.4], thing: 'pebbles' },
    { id: 'ray', title: 'Four particle detectors', q: 'Four identical detectors sit side by side and count cosmic rays. Do they all count <b>equally</b>?', say: 'equal counts', cats: ['Detector A', 'Detector B', 'Detector C', 'Detector D'], share: [1, 1, 1, 1], n: 120, alt: [0.21, 0.21, 0.37, 0.21], thing: 'particles' },
    { id: 'snail', title: 'Snails on a wall', q: 'A brick post has four sides. Do snails settle <b>equally</b> on every side?', say: 'equal numbers on every side', cats: ['North', 'East', 'South', 'West'], share: [1, 1, 1, 1], n: 80, alt: [0.18, 0.2, 0.42, 0.2], thing: 'snails' },
    { id: 'cup', title: 'Which cup do you take?', q: 'Three identical cups of water are in a row. Do people choose them <b>equally</b>?', say: 'equal choices', cats: ['Left', 'Middle', 'Right'], share: [1, 1, 1], n: 90, alt: [0.23, 0.52, 0.25], thing: 'people' },
  ];
  const TABLES = [
    { id: 'smoke', title: 'Smoke and wattle seeds', q: 'Many Australian plants sprout after bushfires. Does smoky water help wattle seeds to sprout?', rows: ['Smoky water', 'Plain water'], cols: ['Sprouted', 'Didn’t sprout'], n: 40, alt: [0.75, 0.4], same: 0.55, thing: 'seeds' },
    { id: 'crystal', title: 'Growing crystals', q: 'Does adding a seed crystal help a solution to form large crystals?', rows: ['Seed crystal', 'No seed crystal'], cols: ['Large crystals', 'None'], n: 30, alt: [0.8, 0.37], same: 0.55, thing: 'beakers' },
    { id: 'frog', title: 'Frogs and creeks', q: 'Are you more likely to hear frogs at a clear creek than at a muddy one?', rows: ['Clear creek', 'Muddy creek'], cols: ['Frogs heard', 'No frogs'], n: 30, alt: [0.77, 0.36], same: 0.5, thing: 'creeks' },
    { id: 'bridge', title: 'Glue on paper bridges', q: 'Does letting the glue dry overnight stop paper bridges from breaking under a load?', rows: ['Dried overnight', 'Dried 1 hour'], cols: ['Held', 'Broke'], n: 30, alt: [0.8, 0.4], same: 0.6, thing: 'bridges' },
  ];
  const clearOf = (p, want) => (want ? p < 0.015 : p > 0.15);
  function counts(t, r, want) {
    const tot = sum(t.share), e = t.share.map(v => v * t.n / tot);
    for (;;) { const real = want ? want === 'yes' : r() < 0.55, o = tally(real ? t.alt : t.share, t.n, r), x = chi2(o, e), df = o.length - 1, p = chiP(x, df); if (x > 0.2 && clearOf(p, real)) return { t, o, e, x, df, p, sig: real }; }
  }
  // o and e are in the order: first row, then second row.
  function table2(t, r, want) {
    for (;;) {
      const real = want ? want === 'yes' : r() < 0.55, k = (real ? t.alt : [t.same, t.same]).map(q => tally([q, 1 - q], t.n, r)[0]), c = k[0] + k[1]; if (c % 2) continue;
      const o = [k[0], t.n - k[0], k[1], t.n - k[1]], e = [c / 2, t.n - c / 2, c / 2, t.n - c / 2], x = chi2(o, e), p = chiP(x, 1); if (Math.min(...e) >= 5 && x > 0.2 && k[0] !== k[1] && clearOf(p, real) && (!real || k[0] > k[1])) return { t, o, e, x, df: 1, p, sig: real, table: true };
    }
  }

  const api = { sum, mean, sorted, median, range, modes, sd, se, round, rng, normal, mix, pickOne, COLS, ROWS, STALL, CLAIM, TRUTH, crowd, survey, LOLLIES, PACK, BIG, packGame, packCount, packGuess, packRange, guessing, tidy, barrel, count, handful, shuffle, asBig, shuffleTest, tTest, TESTS, used, overlap, investigation, DEV, neatSet, STUDIES, study, tP, tCrit, pairedT, pearson, corrP, rCrit, fitLine, curveFit, cloud, chiP, chiCrit, chi2, tally, PAIRS, GROUPS, twoGroups, pairs, LINKS, linked, neatPairs, COUNTS, TABLES, counts, table2 };
  if (typeof module !== 'undefined') module.exports = api; else root.DataModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
