// Elements, Compounds and Mixtures Lab: the everyday predict, observe, explain rounds.
(function (root) {
  'use strict';
  const D = root.ElementsDraw, S = root.Stage, { ease, chip } = D, pics = {}, TAU = Math.PI * 2;
  const back = () => { D.begin(); D.bench(540); };
  // a moving picture that is made once
  const pic = (id, p, x, y, w, h, k, st) => { const b = pics[id] || (pics[id] = D.moving(p, w, h, k)), dt = Math.min(0.05, Math.max(0, st.clock - (b.at || st.clock))); b.at = st.clock; D.picture(b, x, y, dt); };
  const reveal = st => (st.over ? 1 : ease(st.p * 1.6));
  // Sugar is drawn as one tight cluster: 9 of its 45 atoms, still joined.
  const SUGAR = { atoms: [['C', 0, 0], ['C', 30, 6], ['C', 15, -26], ['O', -28, 8], ['O', 58, -4], ['O', 12, 34], ['H', -20, -24], ['H', 44, 32], ['H', 34, -48]], joins: [[0, 1], [0, 2], [0, 3], [1, 4], [0, 5], [2, 6], [1, 7], [2, 8]] };

  root.ElementsRounds = [
    { title: 'Is it pure?', intro: 'The label on a carton of juice says <b>100% pure orange juice</b>.', ask: 'would a scientist call it pure?', secs: 5, go: 'Look inside',
      options: [['yes', 'Yes. Nothing was added to it'], ['no', 'No. It has more than one substance in it'], ['clean', 'Yes, if it is clean and safe']], right: 'no',
      draw(g, st) {
        back(); const c = S.ctx, k = reveal(st); S.box(170, 200, 220, 344, 8, D.grad(170, 0, 390, 0, '#ff9c2e', '#ffb95c', '#f08410')); c.beginPath(); c.moveTo(170, 200); c.lineTo(205, 130); c.lineTo(355, 130); c.lineTo(390, 200); c.closePath(); c.fillStyle = '#ffd49a'; c.fill(); S.box(205, 112, 150, 22, 3, '#ffe6c4'); S.dot(280, 420, 62, '#ff8a10'); S.dot(262, 402, 14, 'rgba(255,255,255,.35)'); S.text('100% PURE', 280, 250, 30, '#7a3200', 'center', 800); S.text('orange juice', 280, 288, 24, '#7a3200');
        [['water', '#5ab4f0'], ['sugars', '#f7f2e6'], ['citric acid', '#d7f08a'], ['vitamin C', '#ffe066'], ['bits of orange', '#ff9c2e']].forEach(([t, col], i) => { const v = Math.max(0, Math.min(1, k * 5 - i)); if (!v) return; c.globalAlpha = v; const y = 170 + i * 78; S.line([[392, 360], [560, y]], 'rgba(255,255,255,.35)', 2); S.dot(590, y, 26, col); S.text(t, 634, y, 26, '#fff', 'left', 700); c.globalAlpha = 1; });
      },
      saw: 'The juice has water, sugars, citric acid, vitamin C and more. That is a <b>mixture</b>.', whyRight: 'one', because: 'In science, <b>pure</b> means only <b>one substance</b>. On a label, it means that nothing extra was added. Tap water is a mixture too, because it has tiny amounts of other substances dissolved in it.',
      why: [['one', 'In science, pure means only one substance'], ['bad', 'Orange juice isn’t good for you', 'Pure has nothing to do with being healthy. Pure cyanide is still pure.'], ['nat', 'Only natural things are pure', 'Orange juice is natural, but it is still a mixture.']] },

    { title: 'Salt on your chips', intro: '<b>Sodium</b> is a metal that explodes in water. <b>Chlorine</b> is a poisonous green gas. Table salt is made from both of them.', ask: 'why doesn’t salt explode or poison you?', secs: 6, go: 'Join them',
      options: [['tiny', 'There is only a tiny bit of each one'], ['cancel', 'They cancel each other out'], ['new', 'Joining made a new substance']], right: 'new',
      draw(g, st) {
        back(); const k = reveal(st); if (k < 0.5) { D.frame(110, 130, 340, 300); D.slots(20, 130, 150, 300, 260, 3, 5).forEach((q, i) => D.atom('Na', 170 + (i % 5) * 52, 180 + Math.floor(i / 5) * 62, 1.4)); pic('cl', { sp: ['Cl2'], state: 'gas' }, 550, 130, 340, 300, 0.95, st); chip('sodium: a soft metal', 280, 470, { size: 20 }); chip('chlorine: a poisonous gas', 720, 470, { size: 20 }); }
        else { pic('salt', { solid: 'NaCl', state: 'solid' }, 330, 110, 380, 270, 1, st); chip('sodium chloride: table salt', 520, 414, { size: 20 }); for (let i = 0; i < 70; i++) S.box(430 + D.rnd(i) * 180, 520 - D.rnd(i + 60) * 40 * (1 - Math.abs(D.rnd(i) - 0.5) * 2), 7, 7, 1, '#fff'); }
      },
      saw: 'The sodium and chlorine atoms are still there, but now they are joined in one big pattern. It is a <b>compound</b>, and it is safe to eat.', whyRight: 'joined', because: 'A compound has its <b>own</b> properties. They are nothing like the properties of its elements, because the atoms are joined in a new way. In a mixture, each part would keep acting like itself.',
      why: [['joined', 'The atoms are joined in a new way'], ['gone', 'The sodium and chlorine atoms are gone', 'Look at the picture again. Both kinds of atom are still there.'], ['mix', 'It is a mixture, so each part gets weaker', 'In a mixture, each part keeps its own properties. A mixture of sodium and chlorine would still be dangerous.']] },

    { title: 'Crush it', intro: 'You crush sugar with a hammer until it is the finest powder you can make.', ask: 'what have you got now?', secs: 6, go: 'Crush it',
      options: [['el', 'Pieces so small that they are elements'], ['sugar', 'Smaller bits of sugar'], ['mix', 'A mixture of carbon, hydrogen and oxygen']], right: 'sugar',
      draw(g, st) {
        back(); const k = reveal(st), hit = st.on ? Math.abs(Math.sin(st.p * 16)) : 1, n = 16 + Math.round(200 * k), s = 40 * (1 - 0.86 * k) + 1; for (let i = 0; i < n; i++) S.box(130 + D.rnd(i) * (250 - s), 540 - s - D.rnd(i + 300) * (58 - 30 * k), s, s, s * 0.12, i % 3 ? '#fff' : '#dfe9f0');
        if (st.p || st.over) { const y = 250 + 190 * (1 - hit) * (st.over ? 0 : 1); S.box(240, y - 150, 22, 160, 6, '#a06a3c'); S.box(190, y, 122, 60, 8, '#8995a3'); }
        D.frame(520, 110, 400, 330); [[620, 200], [800, 220], [640, 350], [820, 350]].forEach(([x, y], i) => D.particle(SUGAR, x + Math.sin(st.clock * 2 + i) * 3, y, 0.5 * i + Math.sin(st.clock + i) * 0.1, 0.95)); S.line([[260, 520], [520, 300]], 'rgba(255,255,255,.4)', 2); chip('inside one tiny bit', 720, 472, { size: 19 });
      },
      saw: 'The bits got smaller, but every one is still sugar. The atoms are still joined in the same way.', whyRight: 'size', because: 'One tiny speck of powder still has more than a billion billion atoms in it. A hammer moves bits of sugar apart. It doesn’t break the joins between the atoms. That takes a <b>chemical reaction</b>, such as burning.',
      why: [['size', 'Crushing breaks up lumps, not the joins between atoms'], ['hard', 'I didn’t hit it hard enough', 'Even a huge machine that crushes sugar just makes finer sugar.'], ['el', 'Sugar is already an element', 'Look inside. There are three kinds of atom joined together.']] },

    { title: 'What is air?', intro: 'Air has <b>carbon dioxide</b> in it, and carbon dioxide is a compound.', ask: 'so what is air?', secs: 5, go: 'Look at some air',
      options: [['el', 'An element'], ['co', 'A compound'], ['mi', 'A mixture']], right: 'mi',
      draw(g, st) { back(); const k = reveal(st); if (k < 0.3) { S.text('?', 500, 300, 120, 'rgba(255,255,255,.4)', 'center', 800); return; } pic('air', { sp: ['N2', 'O2', 'Ar', 'CO2'], state: 'gas' }, 180, 80, 640, 400, 0.92, st); chip('nitrogen, oxygen, argon and carbon dioxide', 500, 512, { size: 20 }); chip('Real air has only about 4 carbon dioxide particles in every 10,000', 500, 574, { size: 17 }); },
      saw: 'There are four different substances, and they aren’t joined to each other. Air is a <b>mixture</b>.', whyRight: 'kinds', because: 'A mixture can have elements <b>and</b> compounds in it. Ask the first question first: is there more than one substance? If the answer is yes, it is a mixture, whatever its parts are.',
      why: [['kinds', 'There is more than one substance'], ['gas', 'All gases are mixtures', 'Pure oxygen is a gas, but it is an element.'], ['joined', 'The nitrogen is joined to the oxygen', 'Look again. They bump into each other and move apart.']] },
  ];
})(window);
