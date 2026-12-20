// DNA Face Builder: the (very simplified) gene model.
//
// Ten features. Each option has a three-base code read along the top strand of the DNA.
// This is a model for the idea "the order of bases is a code that controls features".
// Real features are controlled by many genes, and a real gene is thousands of bases long.
//
// Plain JavaScript, no build. Works in the browser (window.DnaModel) and in node (require).
(function (root) {
  'use strict';

  const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
  const BASES = ['A', 'T', 'C', 'G'];

  // Mutation effects. kind: 'harmless' | 'harmful'. Shown on the face by face.js.
  const MUTATIONS = {
    cleft:     { name: 'Cleft chin', kind: 'harmless', text: 'A small dimple or line in the chin. Harmless.' },
    hetero:    { name: 'Two different eye colours (heterochromia)', kind: 'harmless', text: 'One eye is a different colour from the other. Usually harmless.' },
    cataract:  { name: 'Cloudy lens (cataract from birth)', kind: 'harmful', text: 'The lens in each eye is cloudy, so vision is blurred. Harmful: it needs surgery to fix.' },
    unibrow:   { name: 'Joined eyebrows', kind: 'harmless', text: 'The eyebrows meet in the middle. Harmless.' },
    bump:      { name: 'Bump on the nose', kind: 'harmless', text: 'A bump on the bridge of the nose. Harmless.' },
    upturned:  { name: 'Turned-up nose tip', kind: 'harmless', text: 'The tip of the nose points up a little. Harmless.' },
    earpit:    { name: 'Ear pit', kind: 'harmless', text: 'A tiny hole just in front of the ear. Usually harmless.' },
    albinism:  { name: 'Very little pigment (albinism)', kind: 'harmful', text: 'Hair, eyes and skin make very little melanin pigment. Harmful: poorer eyesight and a much higher risk of sunburn and skin cancer.' },
    forelock:  { name: 'White streak of hair', kind: 'harmless', text: 'A patch of hair with no pigment at the front. Harmless.' },
    brittle:   { name: 'Brittle hair', kind: 'harmful', text: 'Weak hair that snaps off short. Mildly harmful.' },
    birthmark: { name: 'Birthmark', kind: 'harmless', text: 'A patch of darker skin on the cheek. Harmless.' }
  };

  // Features in build order. mut: [effect if base 1 changes, effect if base 2 changes].
  // A change to base 3 is "silent" here (it doesn't change the feature), a little like
  // real codons, where the third base often doesn't change the amino acid.
  const FEATURES = [
    { id: 'chin', name: 'Chin', ask: 'Choose your chin shape', options: [
      { id: 'narrow', name: 'Narrow chin', code: 'GAT' }, { id: 'wide', name: 'Wide chin', code: 'GCT' }, { id: 'round', name: 'Round chin', code: 'GGT' }], mut: ['cleft', 'cleft'] },
    { id: 'eyeColour', name: 'Eye colour', ask: 'Choose your eye colour', options: [
      { id: 'brown', name: 'Brown', code: 'CAA' }, { id: 'blue', name: 'Blue', code: 'CCA' }, { id: 'green', name: 'Green', code: 'CTA' }, { id: 'hazel', name: 'Hazel', code: 'CGA' }], mut: ['hetero', 'hetero'] },
    { id: 'eyeShape', name: 'Eye shape', ask: 'Choose your eye shape', options: [
      { id: 'round', name: 'Round eyes', code: 'TAC' }, { id: 'almond', name: 'Almond eyes', code: 'TGC' }], mut: ['cataract', 'cataract'] },
    { id: 'eyebrows', name: 'Eyebrows', ask: 'Choose your eyebrows', options: [
      { id: 'thin', name: 'Thin eyebrows', code: 'AAT' }, { id: 'thick', name: 'Thick eyebrows', code: 'ACT' }], mut: ['unibrow', 'unibrow'] },
    { id: 'noseWidth', name: 'Nose width', ask: 'Choose your nose width', options: [
      { id: 'narrow', name: 'Narrow nose', code: 'CTT' }, { id: 'wide', name: 'Wide nose', code: 'CCT' }], mut: ['bump', 'bump'] },
    { id: 'noseLength', name: 'Nose length', ask: 'Choose your nose length', options: [
      { id: 'short', name: 'Short nose', code: 'GTA' }, { id: 'long', name: 'Long nose', code: 'GCA' }], mut: ['upturned', 'upturned'] },
    { id: 'earlobes', name: 'Earlobes', ask: 'Choose your earlobes', options: [
      { id: 'free', name: 'Free (hanging) earlobes', code: 'TTG' }, { id: 'attached', name: 'Attached earlobes', code: 'TCG' }], mut: ['earpit', 'earpit'] },
    { id: 'hairColour', name: 'Hair colour', ask: 'Choose your hair colour', options: [
      { id: 'black', name: 'Black', code: 'ATC' }, { id: 'brown', name: 'Brown', code: 'AGC' }, { id: 'blonde', name: 'Blonde', code: 'ACC' }, { id: 'red', name: 'Red', code: 'AAC' }], mut: ['albinism', 'albinism'] },
    { id: 'hairType', name: 'Hair type', ask: 'Choose your hair type', options: [
      { id: 'straight', name: 'Straight', code: 'GAG' }, { id: 'wavy', name: 'Wavy', code: 'GTG' }, { id: 'curly', name: 'Curly', code: 'GCG' }], mut: ['brittle', 'forelock'] },
    { id: 'cheeks', name: 'Cheeks', ask: 'Choose your cheeks', options: [
      { id: 'plain', name: 'Plain cheeks', code: 'TAT' }, { id: 'dimples', name: 'Dimples', code: 'TCT' }, { id: 'freckles', name: 'Freckles', code: 'TGT' }], mut: ['birthmark', 'birthmark'] }
  ];

  const SKIN = [
    { id: 's1', name: 'Very light', fill: '#f6dccb' }, { id: 's2', name: 'Light', fill: '#eac3a4' }, { id: 's3', name: 'Medium', fill: '#d3a07a' },
    { id: 's4', name: 'Tan', fill: '#b67c56' }, { id: 's5', name: 'Brown', fill: '#8d5a3b' }, { id: 's6', name: 'Dark brown', fill: '#5e3a27' }
  ];

  function feature(id) { return FEATURES.find(f => f.id === id); }
  function complement(seq) { return seq.split('').map(b => PAIR[b]).join(''); }
  function pick(arr, rnd) { return arr[Math.floor((rnd || Math.random)() * arr.length)]; }

  // traits: { chin: 'narrow', eyeColour: 'blue', ... } -> top strand "GATCAG..."
  function encode(traits) { return FEATURES.map(f => f.options.find(o => o.id === traits[f.id]).code).join(''); }

  // Read a strand back into a face. Returns { traits, mutations: {featureId: effectId}, notes: [...] }.
  //   intended (optional): the traits the student meant to build, so a change can be named
  //   ("unwanted" = a different option, "silent" = no change, or a mutation effect).
  function decode(strand, intended) {
    const traits = {}, mutations = {}, notes = [];
    FEATURES.forEach((f, i) => {
      const code = strand.substr(i * 3, 3);
      const hit = f.options.find(o => o.code === code);
      const want = intended ? f.options.find(o => o.id === intended[f.id]) : null;
      if (hit && (!want || hit === want)) { traits[f.id] = hit.id; return; }
      if (hit) { traits[f.id] = hit.id; notes.push({ feature: f.id, type: 'unwanted', code, want: want.code, got: hit.name, wanted: want.name }); return; }
      // Not a known option: compare with what was meant (or the nearest option).
      const base = want || nearest(f, code);
      traits[f.id] = base.id;
      const diff = [0, 1, 2].filter(k => code[k] !== base.code[k]);
      if (diff.length === 1 && diff[0] === 2) { notes.push({ feature: f.id, type: 'silent', code, want: base.code }); return; }
      const effect = f.mut[diff[0] === 1 ? 1 : 0];
      mutations[f.id] = effect;
      notes.push({ feature: f.id, type: 'mutation', effect, code, want: base.code });
    });
    return { traits, mutations, notes };
  }
  function nearest(f, code) {
    let best = f.options[0], bd = 9;
    f.options.forEach(o => { const d = [0, 1, 2].filter(k => o.code[k] !== code[k]).length; if (d < bd) { bd = d; best = o; } });
    return best;
  }

  function randomTraits(rnd) {
    const t = {};
    FEATURES.forEach(f => { t[f.id] = pick(f.options, rnd).id; });
    return t;
  }

  // Check one base pair a student adds. top/bottom are bases; need = the base the code needs.
  //   'ok' | 'wrongBase' (top isn't the next base of the code) | 'mismatch' (bottom isn't top's partner)
  function checkPair(top, bottom, need) {
    if (PAIR[top] !== bottom) return 'mismatch';
    if (need && top !== need) return 'wrongBase';
    return 'ok';
  }

  // The pieces offered in the tray: the four real pairs, plus two mismatches to spot.
  const REAL_PAIRS = [['A', 'T'], ['T', 'A'], ['C', 'G'], ['G', 'C']];
  const MISMATCHES = [['A', 'C'], ['A', 'G'], ['T', 'C'], ['T', 'G'], ['C', 'A'], ['C', 'T'], ['G', 'A'], ['G', 'T']];
  function tray(rnd) {
    rnd = rnd || Math.random;
    const mm = shuffle(MISMATCHES, rnd).slice(0, 2);
    return REAL_PAIRS.concat(mm);
  }

  // Mutation mode: what happens to a pair the student added in a rush.
  //   A mismatch (A-C etc.) is spotted by proofreading enzymes and repaired to the base the
  //   template strand had.  A properly paired WRONG base can't be spotted, so it stays.
  function settlePair(top, bottom, need) {
    if (PAIR[top] !== bottom) return { top: need, repaired: true };
    return { top, repaired: false };
  }
  // When the timer runs out, the rest of a triplet is copied in a rush: each base is right
  // most of the time, but not always.
  function rushedBase(need, rnd) {
    rnd = rnd || Math.random;
    if (rnd() < 0.6) return need;
    return pick(BASES.filter(b => b !== need), rnd);
  }

  // Match the DNA: a face and three strands, one of which is right. Wrong strands differ in
  // two or three features, so students must read them carefully.
  function shuffle(arr, rnd) {   // Fisher-Yates: every order equally likely
    rnd = rnd || Math.random;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // Where the right strand goes in each round: every letter is used, none more than
  // ceil(rounds / choices) times, so "always pick B" can't work.
  function answerSlots(rounds, choices, rnd) {
    const bag = [];
    for (let i = 0; bag.length < rounds; i++) bag.push(i % choices);
    return shuffle(bag, rnd);
  }

  // Match the DNA: a face and three strands, one of which is right. Wrong strands differ in
  // two or three features, so students must read them carefully. answerAt (optional) = slot 0-2.
  function matchRound(rnd, answerAt) {
    rnd = rnd || Math.random;
    const traits = randomTraits(rnd);
    const right = encode(traits);
    const wrong = [];
    while (wrong.length < 2) {
      const t = Object.assign({}, traits);
      const changes = 2 + Math.floor(rnd() * 2);
      const ids = shuffle(FEATURES.map(f => f.id), rnd).slice(0, changes);
      ids.forEach(id => { const f = feature(id); t[id] = pick(f.options.filter(o => o.id !== traits[id]), rnd).id; });
      const s = encode(t);
      if (s !== right && !wrong.includes(s)) wrong.push(s);
    }
    const answer = answerAt === undefined || answerAt === null ? Math.floor(rnd() * 3) : answerAt;
    const strands = shuffle(wrong, rnd);
    strands.splice(answer, 0, right);
    return { traits, strands, answer };
  }

  const api = { FEATURES, MUTATIONS, SKIN, PAIR, BASES, feature, complement, encode, decode, randomTraits, checkPair, tray, settlePair, rushedBase, matchRound, answerSlots, shuffle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DnaModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
