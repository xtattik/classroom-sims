// Immune Response Lab: the page. Start here, fight an infection, give a vaccine, compare, test ideas, blood tests, real diseases.
(function () {
  'use strict';
  const M = window.ImmuneModel, D = window.ImmuneDraw, G = window.Stage, L = window.ImmuneLessons, F = window.ImmuneFacts, C = D.COL;
  const { text, line, box, dot } = G;
  const chips = (name, value, list, stack) => `<div class="chips${stack ? ' stack' : ''}">${list.map(([v, label, off]) => `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${String(v) === String(value)}" ${off ? 'disabled' : ''}>${label}</button>`).join('')}</div>`;
  const fb = (kind, t) => `<div class="fb ${kind}">${t}</div>`;
  const next = (attr, label) => `<div class="row"><button type="button" class="btn" ${attr}>${label}</button></div>`;
  const steps = (i, n) => `<p class="small muted">Step ${i + 1} of ${n}</p>`;
  const title = t => text(t, 500, 32, 25, '#fff', 'center', 800);
  const extra = t => (G.on('cells') ? fb('info', `<b>Extension.</b> ${t}`) : '');
  const days = n => `${n} day${n === 1 ? '' : 's'}`;
  const tcells = () => ({ tcells: G.on('cells') });
  // Moves o.day towards o.to, at `rate` days a second, and redraws the panel when it arrives.
  function play(o, dt, rate) { if (o.day < o.to) { o.day = Math.min(o.to, o.day + dt * rate); if (o.day >= o.to) G.render(); } }
  const moving = o => o.day < o.to;

  const INFECTION = M.run([{ day: 0, what: 'germ', kind: 'flu' }], { days: 28 });
  const NO_GUARDS = M.run([{ day: 0, what: 'germ', kind: 'flu' }], { days: 28, phagocytes: false });
  const VACCINE = M.run([{ day: 0, what: 'vaccine', kind: 'flu' }], { days: 28 });
  const LATER = { had: M.meet('had', 'flu', 180), one: M.meet('one', 'flu', 180) };
  const BILL = { flu: M.bill(INFECTION), vax: M.bill(VACCINE), had: M.bill(LATER.had.run, LATER.had.meet), one: M.bill(LATER.one.run, LATER.one.meet) };

  const BEFORE = { vaccine: 0, arm: 0, temp: 36.8 }; // the arm before the injection

  const levels = (s, numbers) => [
    ['virus', s.germs, C.germ, numbers ? `${Math.round(s.germs * 100)}%` : undefined], ['cells damaged', s.damage, '#d98aa3', numbers ? `${Math.round(s.damage * 100)}%` : undefined],
    ['temperature', (s.temp - 36.3) / 3.4, C.temp, numbers ? `${s.temp.toFixed(1)} °C` : undefined], ['lymphocytes', s.lymph, C.lymph], ['antibodies', s.anti / 2.2, C.anti], ['memory cells', s.memory * 1.6, C.memory]];
  const billTable = (heads, rows) => `<table class="t"><tr><th></th>${heads.map(h => `<th class="n">${h}</th>`).join('')}</tr>${rows.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(v => `<td class="n">${v}</td>`).join('')}</tr>`).join('')}</table>`;

  // ---- 1. fight an infection: the student makes each decision ------------------------------------------
  const PICK = ['round', 'sq', 'zig', 'trap', 'tri', 'sq', 'round', 'zig'], pickAt = i => [150 + (i % 4) * 235, 330 + Math.floor(i / 4) * 165];
  const ft = {}, air = D.Scene(20, 60, 700, 440, 'airway', 'tri');
  function fightNew() { Object.assign(ft, { step: 0, day: 0, to: 0, a: {}, div: 0, wrong: 0 }); air.reset(); }
  fightNew();
  const FSTEPS = 7;
  function lookPicker() {
    title('Which lymphocyte fits this antigen?');
    D.germ(G, 500, 155, 62, 'tri', G.clock * 0.1);
    PICK.forEach((s, i) => {
      const [x, y] = pickAt(i), sel = ft.a.pick === i;
      if (sel) { box(x - 78, y - 74, 156, 148, 16, s === 'tri' ? '#1f5c46' : '#5a3540'); }
      D.lymphocyte(G, x, y, 38, s); text(i + 1, x, y + 1, 24, '#fff', 'center', 800);
    });
  }
  const fight = {
    draw(dt) {
      if (ft.step === 2) return lookPicker();
      play(ft, dt, ft.step >= 4 ? 1.2 : 1.6);
      const tr = ft.step === 1 && ft.a.first === 'wait' ? NO_GUARDS : INFECTION, s = { ...M.at(tr, ft.day) };
      if (ft.step === 0) { s.germs = 0; }
      if (ft.step === 1 && ft.a.first !== 'phago') s.phago = 0;
      if (ft.step === 3) s.lymphCount = Math.min(28, Math.pow(2, ft.div));
      if (ft.step >= 4) s.lymphCount = Math.round(28 * Math.min(1, s.lymph * 1.3));
      if (ft.step === 5 && ft.a.keep === 'none') { s.lymphCount = 0; s.memory = 0; }
      if (ft.step === 5 && ft.a.keep === 'all') s.lymphCount = 28;
      if (ft.step < 5) s.memory = 0;
      air.update(dt, s); air.draw(G, s, tcells());
      if (ft.step === 0) {
        const c = G.ctx; c.fillStyle = 'rgba(170,230,190,.3)'; c.fillRect(20, 368, 700, 38);
        for (let i = 0; i < 8; i++) { const x = 20 + ((i * 96 + G.clock * 16) % 680); D.germ(G, x + 10, 386 + Math.sin(i * 2) * 6, 10, 'tri', i); }
        if (G.on('labels')) text('sticky mucus, moved along by tiny hairs (cilia)', 370, 338, 18, '#dff5e6');
      }
      title(ft.step === 0 ? 'The lining of your airway' : `Inside your airway: day ${Math.floor(ft.day + 0.01)}`);
      if (G.on('labels')) D.key(G, air, 26, 524, 690, tcells());
      D.person(G, 860, 60, 230, s, G.clock); text(s.sick > 0.6 ? 'very sick' : s.sick > M.SICK ? 'sick' : ft.step > 3 && s.day < 14 ? 'getting better' : 'feels fine', 860, 290, 20, s.sick > M.SICK ? '#ff9a8f' : '#7fe0a8', 'center', 700);
      if (G.on('graph') && ft.step) D.graph(G, 775, 380, 190, 180, [{ run: tr, meet: 0, names: ['germs', 'anti'], upTo: ft.day }], { span: 14, names: false, title: 'virus and antibodies' });
      else if (ft.step) D.bars(G, 722, 330, 258, levels(s, G.on('numbers')), 44);
    },
    side() {
      let h = '<h2>You are the immune system</h2>' + steps(Math.min(ft.step, FSTEPS - 1), FSTEPS); const a = ft.a;
      if (ft.step === 0) {
        h += `<p>You breathe in air from someone who has the flu. Look at the picture.</p><h3>Which barrier is stopping most of the virus?</h3>${chips('wall', a.wall, [['skin', 'Skin'], ['mucus', 'Mucus and cilia'], ['acid', 'Stomach acid']])}`;
        if (a.wall === 'mucus') h += fb('good', 'Yes. Mucus traps it and cilia sweep it away. But a few viruses get through and enter the <b>cells</b> of the airway. Inside, they make copies of themselves.') + next('data-go="1"', 'They got in. Next');
        else if (a.wall) h += fb('bad', a.wall === 'skin' ? 'Skin protects the outside. This is the inside of your airway.' : 'Stomach acid protects you from germs in food. This virus came in with air.');
      }
      if (ft.step === 1) {
        h += `<p>By <b>day 2</b>, the virus is copying itself and cells are being damaged.</p><h3>What can you send right now?</h3>${chips('first', a.first, [['anti', 'Antibodies that fit it', moving(ft)], ['phago', 'Phagocytes', moving(ft)], ['wait', 'Nothing yet: wait and see', moving(ft)]], true)}`;
        if (a.first === 'anti') h += fb('bad', 'You have never met this virus, so you have no antibodies for it yet. What is ready for <b>any</b> germ?');
        if (a.first === 'wait' && !moving(ft)) h += fb('bad', 'By day 4 the virus is everywhere. You can’t afford to wait. Try again.');
        if (a.first === 'phago' && !moving(ft)) h += fb('good', '<b>Phagocytes</b> arrive quickly and eat any germ they meet. More blood flows in, so the area gets red and swollen (<b>inflammation</b>), and your temperature rises (<b>fever</b>).<br>They slow the virus down. But look at the virus level: they can’t stop it alone.') + next('data-go="1"', 'You need experts. Next');
      }
      if (ft.step === 2) {
        h += `<p>Each lymphocyte fits <b>one</b> antigen shape. Find the one that fits this virus. Click it in the picture, or choose its number.</p>${chips('pick', a.pick, PICK.map((_, i) => [i, i + 1]))}`;
        if (a.pick !== undefined) h += PICK[a.pick] === 'tri' ? fb('good', `<b>That fits.</b> ${ft.wrong ? '' : 'First try! '}In your body, only a few lymphocytes fit any one antigen, so finding them takes time.`) + next('data-go="1"', 'Next: make more of it') : fb('bad', 'The notch is the wrong shape. Look at the points on the virus.');
        h += extra('There are two main kinds of lymphocyte. <b>B cells</b> make antibodies. <b>T cells</b> are found in the same way, by a matching shape.');
      }
      if (ft.step === 3) {
        h += `<p>One lymphocyte isn’t enough. Make it divide. Each division takes about half a day or more.</p><p>Matching lymphocytes: <b>${Math.pow(2, ft.div)}</b></p>`;
        if (ft.div < 6) h += next(`data-div="1" ${moving(ft) ? 'disabled' : ''}`, 'Divide');
        else {
          h += fb('info', 'In your body, this goes on until there are many <b>thousands</b>.') + `<h3>Why were you sick for days before you started to get better?</h3>${chips('why', a.why, [['asleep', 'The phagocytes were asleep'], ['copy', 'It takes days to copy enough of the right lymphocytes'], ['none', 'Nothing in your body fitted the virus']], true)}`;
          if (a.why === 'copy') h += fb('good', 'Yes. This delay is the most dangerous part of a <b>first</b> infection.') + next('data-go="1"', 'Next: make antibodies');
          else if (a.why) h += fb('bad', a.why === 'asleep' ? 'The phagocytes were working from day 2. Think about what you just clicked again and again.' : 'One lymphocyte fitted. What did you have to do with it?');
        }
      }
      if (ft.step === 4) {
        h += `<p>By <b>day 7</b>, your army of lymphocytes is ready to make <b>antibodies</b>.</p><h3>How will antibodies help?</h3>${chips('anti', a.anti, [['eat', 'They eat the virus', a.anti === 'stick'], ['stick', 'They stick to its antigens', a.anti === 'stick'], ['all', 'They kill everything nearby', a.anti === 'stick']], true)}`;
        if (a.anti && a.anti !== 'stick') h += fb('bad', a.anti === 'eat' ? 'Eating is the phagocytes’ job. Antibodies are small Y-shaped proteins.' : 'Antibodies fit one antigen only. They leave everything else alone.');
        if (a.anti === 'stick') h += moving(ft) ? fb('info', 'Watch the yellow antibodies…') : fb('good', 'The antibodies stuck to the virus and clumped it together. The clumps can’t enter cells, and phagocytes eat them easily. The virus level has crashed.') + next('data-go="1"', 'Next: after the fight');
        h += extra('Antibodies can’t get inside your cells, but viruses hide there. <b>Killer T cells</b> find infected cells and destroy them, so the virus inside can’t make more copies.');
      }
      if (ft.step === 5) {
        h += `<p>It is <b>day 12</b>. The virus is gone, but you still have lots of lymphocytes.</p><h3>What should you keep?</h3>${chips('keep', a.keep, [['all', 'All of them, just in case'], ['some', 'A few memory cells'], ['none', 'None: the job is done']], true)}`;
        if (a.keep === 'all') h += fb('bad', 'Your body meets many germs every week. It can’t feed a whole army for each one.');
        if (a.keep === 'none') h += fb('bad', 'Then the next time you meet this flu, you would start from zero and be just as sick.');
        if (a.keep === 'some') h += fb('good', 'A few <b>memory cells</b> stay for years. Next time, they can start straight away.') + next('data-go="1"', 'See what it cost');
      }
      if (ft.step === 6) {
        const b = BILL.flu;
        h += `<h3>What this infection did to the body</h3>${billTable(['Result'], [['Days feeling sick', b.sickDays], ['Highest temperature', `${b.peakTemp.toFixed(1)} °C`], ['Days you could infect others', b.spreadDays], ['Airway cells damaged at the worst point', `${Math.round(b.peakDamage * 100)}%`], ['Memory cells made', 'Yes']])}` + G.finished('you beat the flu', 'You are now immune to this flu virus, but you had to be sick to get there. Is there a safer way to make memory cells?') + next('data-mode="vaccine"', '2. Give a vaccine');
      }
      return h;
    },
    click(d) {
      const a = ft.a;
      if (d.again) return fightNew();
      if (d.wall) a.wall = d.wall;
      if (d.first) { a.first = d.first; ft.day = 2; ft.to = { anti: 2, phago: 3, wait: 4 }[d.first]; }
      if (d.pick !== undefined) fight.choose(+d.pick);
      if (d.div && !moving(ft)) { ft.div++; ft.to = 3 + ft.div * 4 / 6; }
      if (d.why) a.why = d.why;
      if (d.anti) { a.anti = d.anti; if (d.anti === 'stick') ft.to = 11; }
      if (d.keep) a.keep = d.keep;
      if (d.go) { ft.step++; if (ft.step === 1) ft.day = ft.to = 2; if (ft.step === 3) { ft.day = ft.to = 3; } if (ft.step === 4) ft.day = ft.to = 7; if (ft.step === 5) ft.day = ft.to = 12; if (ft.step === 6) { ft.day = 12; ft.to = 21; } }
    },
    choose(i) { if (ft.a.pick !== undefined && PICK[ft.a.pick] === 'tri') return; ft.a.pick = i; if (PICK[i] !== 'tri') ft.wrong++; },
    press(x, y) { if (ft.step === 2) PICK.forEach((_, i) => { const [px, py] = pickAt(i); if (Math.hypot(x - px, y - py) < 70) fight.choose(i); }); },
  };

  // ---- 2. give a vaccine -------------------------------------------------------------------------------
  const VIALS = {
    full: { name: 'Full-strength virus', ok: false, why: 'This would teach your lymphocytes, but it would also give you the flu. That is an infection, not a vaccine.' },
    weak: { name: 'Weakened virus', ok: true, why: 'It can copy itself only a little, so it can’t make a healthy person really ill. It has all the antigens. Used for <b>measles</b> and <b>chickenpox</b>. It isn’t given to people with a very weak immune system.' },
    bits: { name: 'Killed virus, or pieces of it', ok: true, why: 'It can’t copy itself at all, but the antigens are still there. Used for <b>flu</b> (the jabs used in Australia), <b>whooping cough</b> and <b>polio</b>.' },
    mrna: { name: 'mRNA instructions', ok: true, why: 'No virus at all. Your own cells read the instructions, make the antigen for a short time, then break the mRNA down. It never changes your DNA. Used for some <b>COVID-19</b> vaccines.' },
  };
  const EFFECTS = [
    ['copy', 'The virus copies itself and damages airway cells', false], ['arm', 'A sore arm for a day or two (in some people)', true], ['match', 'Matching lymphocytes copy themselves', true],
    ['anti', 'Antibodies are made', true], ['mem', 'Memory cells are made', true], ['spread', 'You can pass the flu on to others', false]];
  const vx = {}, armS = D.Scene(20, 60, 700, 440, 'arm', 'tri'), air2 = D.Scene(20, 60, 700, 440, 'airway', 'tri');
  function vaxNew() { Object.assign(vx, { step: 0, day: 0, to: 0, vial: null, guess: new Set(), given: false, guess2: null, met: false }); armS.reset(); air2.reset(); }
  vaxNew();
  function drawVials() {
    title('What should go in the vaccine?');
    Object.entries(VIALS).forEach(([k, v], i) => {
      const x = 30 + i * 242, sel = vx.vial === k; box(x, 90, 218, 440, 18, sel ? (v.ok ? '#1f5c46' : '#5a3540') : '#1b3044');
      box(x + 69, 116, 80, 34, 6, '#9fb4c6'); box(x + 34, 146, 150, 268, 22, 'rgba(200,230,245,.2)'); G.ctx.strokeStyle = '#cfe3ef'; G.ctx.lineWidth = 3; G.ctx.stroke();
      for (let j = 0; j < 5; j++) {
        const px = x + 76 + (j % 2) * 64, py = 205 + j * 38, sway = Math.sin(G.clock + i + j) * 4;
        if (k === 'full') D.germ(G, px, py + sway, 15, 'tri', G.clock * 0.5 + j);
        if (k === 'weak') { D.germ(G, px, py + sway, 13, 'tri', j, '#8f8a99'); D.antigen(G, px, py - 12 + sway, 10, 'tri', -Math.PI / 2, C.vaccine); }
        if (k === 'bits') D.antigen(G, px, py + 8 + sway, 24, 'tri', j * 1.3, C.vaccine);
        if (k === 'mrna') { const pts = []; for (let q = 0; q <= 20; q++) pts.push([px - 30 + q * 3, py + sway + Math.sin(q * 0.9) * 7]); line(pts, '#7fd6e0', 3); }
      }
      const w = v.name.split(' '), mid = Math.ceil(w.length / 2); text(w.slice(0, mid).join(' '), x + 109, 450, 19, '#fff', 'center', 700); text(w.slice(mid).join(' '), x + 109, 476, 19, '#fff', 'center', 700);
    });
  }
  const vaccine = {
    draw(dt) {
      if (vx.step === 0) return drawVials();
      play(vx, dt, 1.7);
      const second = vx.step === 3, sc = second ? air2 : armS, s = second ? M.at(LATER.one.run, LATER.one.meet + vx.day) : { ...M.at(VACCINE, vx.day) };
      if (!second && !vx.given) Object.assign(s, BEFORE);
      sc.update(dt, s); sc.draw(G, s, tcells());
      title(second ? (vx.met ? `Six months later, the real flu gets in: day ${Math.floor(vx.day + 0.01)}` : 'Six months later') : vx.given ? `Inside the arm muscle: day ${Math.floor(vx.day + 0.01)}` : 'Inside the arm muscle');
      if (!vx.given && vx.step === 1) { box(330, 62, 80, 78, 6, 'rgba(210,235,250,.75)'); box(342, 84, 56, 52, 3, C.vaccine); line([[370, 140], [370, 250]], '#dfe9ef', 5); if (G.on('labels')) text('ready to inject', 520, 104, 19, '#fff'); }
      if (G.on('labels')) D.key(G, sc, 26, 524, 690, tcells());
      D.person(G, 860, 60, 230, s, G.clock); text(s.sick > 0.6 ? 'very sick' : s.sick > M.SICK ? 'a bit sick' : s.arm > 0.3 ? 'sore arm' : 'feels fine', 860, 290, 20, s.sick > M.SICK || s.arm > 0.3 ? '#ffd166' : '#7fe0a8', 'center', 700);
      if (G.on('graph')) D.graph(G, 775, 380, 190, 180, [second ? { run: LATER.one.run, meet: LATER.one.meet, names: ['germs', 'anti'], upTo: vx.met ? vx.day : 0 } : { run: VACCINE, meet: 0, names: ['germs', 'anti'], upTo: vx.day }], { span: second ? 14 : 21, names: false, title: 'virus and antibodies' });
      else D.bars(G, 722, 330, 258, levels(s, G.on('numbers')), 44);
    },
    side() {
      let h = '<h2>Give a vaccine</h2>' + steps(vx.step, 4);
      if (vx.step === 0) {
        h += `<p>You want lymphocytes to meet the <b>antigen</b>, without the person getting the disease.</p><h3>Which could you use? Try each one.</h3>${chips('vial', vx.vial, Object.entries(VIALS).map(([k, v]) => [k, v.name]), true)}`;
        if (vx.vial) { const v = VIALS[vx.vial]; h += fb(v.ok ? 'good' : 'bad', (v.ok ? '<b>This works.</b> ' : '') + v.why); if (v.ok) h += '<p class="small">All three safe choices do the same job: they show the antigen. We will follow the flu vaccine.</p>' + next('data-go="1"', 'Next: the injection'); }
      }
      if (vx.step === 1) {
        h += vx.given ? '' : `<p>The vaccine goes into the muscle of the arm.</p><h3>What will it do? Choose everything you expect.</h3><div class="chips stack">${EFFECTS.map(([k, t]) => `<button type="button" class="chip" data-guess="${k}" aria-pressed="${vx.guess.has(k)}">${t}</button>`).join('')}</div>` + next(`data-give="1" ${vx.guess.size ? '' : 'disabled'}`, 'Give the vaccine');
        if (vx.given && moving(vx)) h += fb('info', 'Watch the picture. What is the same as the infection? What is missing?');
        if (vx.given && !moving(vx)) {
          const right = EFFECTS.filter(([k, , yes]) => vx.guess.has(k) === yes).length;
          h += `<h3>What happened</h3>${EFFECTS.map(([k, t, yes]) => `<div class="sortrow ${vx.guess.has(k) === yes ? 'yes' : 'no'}"><b>${yes ? 'Yes' : 'No'}:</b> ${t} <span class="small muted">(you said ${vx.guess.has(k) ? 'yes' : 'no'})</span></div>`).join('')}<p>You got <b>${right} of 6</b>.</p>` + next('data-go="1"', 'Next: what it cost');
        }
      }
      if (vx.step === 2) {
        const f = BILL.flu, v = BILL.vax;
        h += `<h3>What each one did to the body</h3>${billTable(['Flu', 'Vaccine'], [['Days feeling sick', f.sickDays, v.sickDays], ['Sore arm', 'No', 'Maybe, for 1 to 2 days'], ['Highest temperature', `${f.peakTemp.toFixed(1)} °C`, `${v.peakTemp.toFixed(1)} °C`], ['Days you could infect others', f.spreadDays, v.spreadDays], ['Airway cells damaged', `${Math.round(f.peakDamage * 100)}%`, '0%'], ['Antibodies', 'Yes', 'Yes'], ['Memory cells', 'Yes', 'Yes']])}<p>Fewer than 1 in 10 people feel tired, achy or feverish after a flu vaccine, usually for 1 to 2 days. That is the immune system <b>practising</b>, not the flu.</p><p class="small">Protection isn’t instant. Look at how long the antibodies took: about two weeks.</p>` + next('data-go="1"', 'Next: does it work?')
          + extra('Your own body made this protection, so it is called <b>active immunity</b>. If you are given ready-made antibodies (as a baby is, before birth), that is <b>passive immunity</b>. It works at once, but fades in months because no memory cells are made.');
      }
      if (vx.step === 3) {
        h += `<p>Six months have passed. Now the <b>real</b> flu virus gets into the vaccinated person’s airway.</p><h3>What do you predict?</h3>${chips('guess2', vx.guess2, [['same', '8 days of sickness again', vx.met], ['less', 'A short, mild illness or none', vx.met], ['worse', 'A worse illness than before', vx.met]], true)}`;
        if (!vx.met) h += next(`data-meet="1" ${vx.guess2 ? '' : 'disabled'}`, 'Let the virus in');
        else if (moving(vx)) h += fb('info', 'Watch for the memory cells (green, marked M).');
        else h += fb(vx.guess2 === 'less' ? 'good' : 'info', `${vx.guess2 === 'less' ? 'Yes.' : 'Here is what happened.'} The memory cells were already there, so antibodies rose after about <b>${Math.round(BILL.one.riseDay)} days</b> instead of ${Math.round(BILL.flu.riseDay)}. The person was slightly sick for ${days(BILL.one.sickDays)} instead of ${BILL.flu.sickDays}.`) + G.finished('the vaccine did its job', 'It didn’t build a wall around the body. It trained memory cells, so the response was fast. Now put the two side by side.') + next('data-mode="compare"', '3. Compare them');
      }
      return h;
    },
    click(d) {
      if (d.again) return vaxNew();
      if (d.vial) vx.vial = d.vial;
      if (d.guess) vx.guess.has(d.guess) ? vx.guess.delete(d.guess) : vx.guess.add(d.guess);
      if (d.give) { vx.given = true; vx.day = 0; vx.to = 21; }
      if (d.guess2) vx.guess2 = d.guess2;
      if (d.meet) { vx.met = true; vx.day = 0; vx.to = 14; }
      if (d.go) { vx.step++; if (vx.step === 3) { vx.day = vx.to = 0; } }
    },
    press(x, y) { if (vx.step === 0 && y > 90 && y < 530) { const k = Object.keys(VIALS)[Math.floor((x - 30) / 242)]; if (k) vx.vial = k; } },
  };

  // ---- 3. compare: two people, side by side -----------------------------------------------------------
  const SORT = [
    ['Lymphocytes that fit the antigen copy themselves', 'both', 'Both show the same antigen, so the same lymphocytes respond.'],
    ['The virus takes over cells and copies itself freely', 'inf', 'Only a working virus can do that.'],
    ['Antibodies are made', 'both', 'Same antigen, same antibodies.'],
    ['Airway cells are damaged', 'inf', 'The vaccine never touches the airway.'],
    ['Memory cells stay behind', 'both', 'This is what makes both people immune.'],
    ['You can pass the disease on', 'inf', 'There is no working virus to pass on after a flu vaccine.'],
    ['The body meets a small, chosen dose', 'vac', 'In an infection, the virus decides how much of it there is.'],
    ['Sore, warm muscle where the antigen went in', 'vac', 'White blood cells gather where the vaccine was given.'],
  ];
  const cp = {}, left = D.Scene(10, 60, 485, 250, 'airway', 'tri'), right = D.Scene(505, 60, 485, 250, 'arm', 'tri'), right2 = D.Scene(505, 60, 485, 250, 'airway', 'tri');
  function compNew() { Object.assign(cp, { step: 0, ran: false, day: 0, to: 0, guess: null, sort: {}, checked: false, guess2: null }); [left, right, right2].forEach(s => s.reset()); }
  compNew();
  const compare = {
    draw(dt) {
      play(cp, dt, 1.3);
      const two = cp.step >= 2, a = two ? M.at(LATER.had.run, LATER.had.meet + (cp.step === 2 && !cp.ran ? 0 : cp.day)) : M.at(INFECTION, cp.day), b = two ? M.at(LATER.one.run, LATER.one.meet + (cp.step === 2 && !cp.ran ? 0 : cp.day)) : { ...M.at(VACCINE, cp.day) };
      if (!two && !cp.ran) Object.assign(b, BEFORE);
      const R = two ? right2 : right, day = Math.floor(cp.day + 0.01);
      left.update(dt, a); left.draw(G, a, tcells()); R.update(dt, b); R.draw(G, b, tcells());
      text(two ? 'Mia: had the flu 6 months ago' : 'Mia: catches the flu', 250, 32, 21, '#fff', 'center', 800); text(two ? 'Sam: had the vaccine 6 months ago' : 'Sam: has the flu vaccine', 750, 32, 21, '#fff', 'center', 800);
      box(440, 44, 120, 34, 17, '#ffd166'); text(`day ${day}`, 500, 62, 19, '#10202e', 'center', 800);
      if (G.on('labels')) { D.key(G, left, 18, 334, 480, tcells()); D.key(G, R, 513, 334, 480, tcells()); }
      if (G.on('graph')) { const s = two ? 14 : 21, up = two && !cp.ran ? 0 : cp.day; [[left, two ? LATER.had : { run: INFECTION, meet: 0 }, 60], [R, two ? LATER.one : { run: VACCINE, meet: 0 }, 555]].forEach(([, r, x]) => D.graph(G, x, 432, 410, 150, [{ ...r, names: ['germs', 'anti'], upTo: up }], { span: s })); return; }
      [[a, 0], [b, 495]].forEach(([s, x]) => { D.person(G, x + 75, 415, 190, s, G.clock); D.bars(G, x + 122, 404, 360, levels(s, G.on('numbers')), 34); });
    },
    side() {
      let h = '<h2>Same or different?</h2>' + steps(cp.step, 4);
      const slider = max => `<div class="field"><label for="day">Go to day</label><input id="day" type="range" min="0" max="${max}" step="0.5" value="${cp.day}"></div><div class="row"><button type="button" class="btn ghost" data-replay="1">Play again</button></div>`;
      if (cp.step === 0) {
        h += `<p>Mia and Sam have never met this flu. On the same day, Mia <b>catches</b> it and Sam has the <b>vaccine</b>.</p><h3>Who will have memory cells after three weeks?</h3>${chips('guess', cp.guess, [['mia', 'Only Mia', cp.ran], ['sam', 'Only Sam', cp.ran], ['both', 'Both', cp.ran], ['no', 'Neither', cp.ran]])}`;
        if (!cp.ran) h += next(`data-run="21" ${cp.guess ? '' : 'disabled'}`, 'Run three weeks');
        else if (moving(cp)) h += fb('info', 'Compare the two sides while it runs.');
        else h += fb(cp.guess === 'both' ? 'good' : 'info', `<b>Both</b> have memory cells and antibodies. But Mia was sick for ${BILL.flu.sickDays} days, and Sam had a sore arm.`) + slider(21) + next('data-go="1"', 'Next: sort the effects');
      }
      if (cp.step === 1) {
        const opts = [['inf', 'Infection'], ['both', 'Both'], ['vac', 'Vaccine']], done = SORT.every((_, i) => cp.sort[i]), good = SORT.filter((r, i) => cp.sort[i] === r[1]).length;
        h += `<p>Does each one happen with an <b>infection</b>, with a <b>flu vaccine</b>, or with <b>both</b>? Use the slider to look again.</p>${slider(21)}${SORT.map((r, i) => `<div class="sortrow ${cp.checked ? (cp.sort[i] === r[1] ? 'yes' : 'no') : ''}">${r[0]}<br><span class="seg">${opts.map(([k, t]) => `<button type="button" data-row="${i}" data-put="${k}" aria-pressed="${cp.sort[i] === k}">${t}</button>`).join('')}</span>${cp.checked && cp.sort[i] === r[1] ? `<br><span class="small">${r[2]}</span>` : ''}</div>`).join('')}`;
        if (cp.checked) h += good === SORT.length ? fb('good', 'All correct. The <b>training</b> is the same. The <b>damage</b> is not.') + next('data-go="1"', 'Next: six months later') : fb('bad', `${good} of ${SORT.length} are right. Change the orange ones and check again.`);
        if (good < SORT.length || !cp.checked) h += next(`data-check="1" ${done ? '' : 'disabled'}`, 'Check');
      }
      if (cp.step === 2) {
        h += `<p>Six months later, the same flu gets into <b>both</b> Mia and Sam.</p><h3>Who will respond faster than the first time?</h3>${chips('guess2', cp.guess2, [['mia', 'Only Mia', cp.ran], ['sam', 'Only Sam', cp.ran], ['both', 'Both', cp.ran]])}`;
        if (!cp.ran) h += next(`data-run="14" ${cp.guess2 ? '' : 'disabled'}`, 'Let the virus in');
        else if (moving(cp)) h += fb('info', 'Watch the antibodies.');
        else h += fb(cp.guess2 === 'both' ? 'good' : 'info', '<b>Both.</b> Memory cells act in the same way, however they were made.') + slider(14) + next('data-go="1"', 'See the summary');
      }
      if (cp.step === 3) {
        const f = BILL.flu, v = BILL.vax;
        h += billTable(['Mia (infection)', 'Sam (vaccine)'], [['First time: days sick', f.sickDays, v.sickDays], ['First time: days infectious', f.spreadDays, v.spreadDays], ['Memory cells', 'Yes', 'Yes'], ['Real flu later: days sick', BILL.had.sickDays, BILL.one.sickDays], ['Real flu later: antibodies rise', `day ${Math.round(BILL.had.riseDay)}`, `day ${Math.round(BILL.one.riseDay)}`]])
          + '<p><b>In one sentence:</b> both train the immune system with the same antigen, but only the infection makes you ill, damages cells and spreads.</p><p class="small"><b>A fair point:</b> an infection shows your body <b>every</b> antigen on the virus, so for some diseases it gives strong, long protection. The price is having the disease, which can be deadly. Vaccines have small risks too. You can compare the real numbers in <b>6. Real diseases</b>.</p>'
          + G.finished('you can explain the difference', 'Try writing your own answer: “How is having a vaccine similar to, and different from, catching the disease?”') + next('data-mode="explore"', '4. Test your ideas');
      }
      return h;
    },
    click(d) {
      if (d.again) return compNew();
      if (d.guess) cp.guess = d.guess;
      if (d.guess2) cp.guess2 = d.guess2;
      if (d.run) { cp.ran = true; cp.day = 0; cp.to = +d.run; }
      if (d.replay) { cp.day = 0; cp.to = cp.step === 2 ? 14 : 21; }
      if (d.row !== undefined) { cp.sort[+d.row] = d.put; cp.checked = false; }
      if (d.check) cp.checked = true;
      if (d.go) { cp.step++; if (cp.step === 2) { cp.ran = false; cp.day = cp.to = 0; left.reset(); } }
    },
    input(el) { if (el.id === 'day') { cp.day = cp.to = +el.value; } },
  };

  // ---- 4. test your ideas ------------------------------------------------------------------------------
  const GAPS = [[30, '1 month'], [180, '6 months'], [365, '1 year']];
  const ASK = [
    { need: ['none-flu', 'two-flu'], q: 'Does vaccination protect against flu?', how: 'Compare “Never met it” with “Two vaccine doses”, both with <b>Flu</b>.', opts: ['No difference', 'Fewer days sick', 'More days sick'], right: 1, why: 'The vaccinated person already had memory cells for this antigen.' },
    { need: ['one-flu', 'two-flu'], q: 'Why give a second dose?', how: 'Compare one dose with two doses, both with <b>Flu</b> after <b>1 year</b>.', year: true, opts: ['It adds more memory cells and antibodies', 'The first dose never works', 'It makes the vaccine painless'], right: 0, why: 'The second dose meets memory cells, so the response is bigger. This is why some vaccines need a booster.' },
    { need: ['two-flu', 'two-newflu'], q: 'Why is there a new flu vaccine every year?', how: 'Use “Two vaccine doses”. Compare <b>Flu</b> with <b>Changed flu</b>.', opts: ['The body forgets everything in a year', 'The antigens on flu change shape', 'Old vaccines turn into flu'], right: 1, why: 'Flu mutates. Old antibodies fit the changed antigen badly, so they help only a little. The vaccine is updated to match.' },
    { need: ['two-other'], q: 'Does the flu vaccine protect you from every virus?', how: 'Use “Two vaccine doses” with <b>A different virus</b>.', opts: ['Yes', 'No'], right: 1, why: 'Antibodies and memory cells fit one antigen only. This person was as sick as someone with no vaccine.' },
  ];
  const ex = {}, exS = D.Scene(20, 56, 560, 290, 'airway', 'tri');
  function expNew() { Object.assign(ex, { hist: 'none', germ: 'flu', gap: 180, cur: null, last: null, day: 0, to: 0, log: [], task: 0, ans: {} }); exS.reset(); }
  expNew();
  const keyOf = r => `${r.hist}-${r.germ}`;
  const ready = t => t.need.every(k => ex.log.some(r => keyOf(r) === k && (!t.year || r.gap === 365)));
  const exploreBase = {
    draw(dt) {
      play(ex, dt, 1.7);
      const r = ex.cur, shape = M.GERMS[r ? r.germ : ex.germ].shape; exS.shape(shape);
      const s = r ? { ...M.at(r.run, r.meet + ex.day) } : { germs: 0, vaccine: 0, sick: 0, damage: 0, arm: 0, temp: 36.8, phago: 0, lymph: 0, anti: 0, memory: 0 };
      exS.update(dt, s); exS.draw(G, s, tcells()); title(r ? `${M.HISTORY[r.hist].name}, meets ${M.GERMS[r.germ].name.toLowerCase()}: day ${Math.floor(ex.day + 0.01)}` : 'Choose a person and a germ');
      D.person(G, 680, 60, 230, s, G.clock); text(!r ? '' : s.sick > 0.6 ? 'very sick' : s.sick > M.SICK ? 'sick' : 'feels fine', 680, 290, 20, s.sick > M.SICK ? '#ff9a8f' : '#7fe0a8', 'center', 700);
      box(790, 60, 190, 230, 14, '#1b3044'); text('This germ’s antigen', 885, 88, 17, '#fff', 'center', 700); D.germ(G, 885, 155, 34, shape, 0.2); text('Memory made for', 885, 224, 16, '#cfe3ef');
      if ((r || ex).hist === 'none') text('nothing yet', 885, 256, 18, '#fff', 'center', 700); else D.antibody(G, 885, 264, 20, -Math.PI / 2, 'tri');
      if (G.on('labels')) D.key(G, exS, 26, 366, 940, tcells());
      const runs = []; if (ex.last) runs.push({ run: ex.last.run, meet: ex.last.meet, names: ['germs', 'anti'], dash: true }); if (r) runs.push({ run: r.run, meet: r.meet, names: ['germs', 'anti'], upTo: ex.day });
      D.graph(G, 70, 432, 880, 150, runs.length ? runs : [{ run: [], meet: 0, names: ['germs', 'anti'] }], { span: 14, xname: 'days after the germ gets in' }); if (ex.last) text('dashed: the run before', 850, 418, 15, '#cfe3ef');
    },
    side() {
      const run = moving(ex), t = ASK[ex.task]; let h = '<h2>Test your ideas</h2>';
      if (t) {
        h += `<p class="small muted">Question ${ex.task + 1} of ${ASK.length}</p><h3>${t.q}</h3><p class="small">${t.how}</p>`;
        if (ready(t) && !run) { const a = ex.ans[ex.task]; h += chips('ans', a, t.opts.map((o, i) => [i, o]), true); if (a !== undefined) h += a === t.right ? fb('good', t.why) + next('data-task="1"', ex.task < ASK.length - 1 ? 'Next question' : 'Finish') : fb('bad', 'Look at the days sick in your table, and at the antigen shapes.'); }
      } else h += G.finished('you answered all four questions with evidence', 'Keep testing if you like. What happens to a person who had the flu and then meets the changed flu?');
      h += `<h3>The person</h3>${chips('hist', ex.hist, Object.entries(M.HISTORY).map(([k, v]) => [k, v.name, run]))}`;
      if (ex.hist !== 'none') h += `<h3>How long ago?</h3>${chips('gap', ex.gap, GAPS.map(([k, v]) => [k, v, run]))}`;
      h += `<h3>The germ</h3>${chips('germ', ex.germ, Object.entries(M.GERMS).map(([k, v]) => [k, v.name, run]))}` + next(`data-meet="1" ${run ? 'disabled' : ''}`, 'Let the germ in');
      if (ex.log.length) h += `<h3>Your results</h3>${`<table class="t"><tr><th>Person</th><th>Germ</th><th class="n">Days sick</th><th class="n">Days infectious</th></tr>${ex.log.map((r, i) => `<tr><td>${M.HISTORY[r.hist].name}${r.hist === 'none' ? '' : `, ${GAPS.find(g => g[0] === r.gap)[1]}`}</td><td>${M.GERMS[r.germ].name}</td>${i === ex.log.length - 1 && run ? '<td class="n">…</td><td class="n">…</td>' : `<td class="n">${r.bill.sickDays}</td><td class="n">${r.bill.spreadDays}</td>`}</tr>`).join('')}</table>`}`;
      return h;
    },
    click(d) {
      if (d.again) return expNew();
      if (d.hist) ex.hist = d.hist; if (d.gap) ex.gap = +d.gap; if (d.germ) ex.germ = d.germ;
      if (d.ans !== undefined) ex.ans[ex.task] = +d.ans;
      if (d.task) ex.task++;
      if (d.meet) {
        const m = M.meet(ex.hist, ex.germ, ex.gap), r = { ...m, hist: ex.hist, germ: ex.germ, gap: ex.gap, bill: M.bill(m.run, m.meet) };
        ex.last = ex.cur; ex.cur = r; ex.log = ex.log.filter(q => !(q.hist === r.hist && q.germ === r.germ && (r.hist === 'none' || q.gap === r.gap))); ex.log.push(r); ex.log = ex.log.slice(-8); ex.day = 0; ex.to = 14; exS.reset();
      }
    },
  };

  // ---- 5. blood tests ----------------------------------------------------------------------------------
  const PEOPLE = [
    ['Kai', 'Kai is starting a job at a hospital and can’t remember any illness or vaccine.', 'vax'], ['Lena', 'Lena feels hot and tired today. Lena has never had this vaccine.', 'sick'],
    ['Omar', 'Omar was very ill last year, but nobody tested him.', 'had'], ['Zoe', 'Zoe has just moved here. Her health records were lost.', 'never'], ['Tran', 'Tran’s brother is sick at home. Tran feels fine.', 'vaxsick']];
  const CLUE = { never: 'There are no antibodies at all, so this immune system has never met the antigen.', sick: 'The virus is there, but there are no antibodies yet. This is a first infection, in the days before antibodies are made.', had: 'Antibodies for the inner antigen come only from the real virus.', vax: 'There are antibodies for the outer antigen only. That is all the vaccine contains.', vaxsick: 'The virus has just got in, but antibodies for the outer antigen were already there. No square antibodies yet, so this is the first time the real virus has got in.' };
  const HINT = [t => (t.virus ? 'The virus is in the blood sample right now. Which answers say that?' : 'There is no virus in the sample now, so the person isn’t infected today.'), t => (t.outer === 'none' ? 'There are no antibodies. Has this immune system met the antigen before?' : 'There are triangle antibodies, so this person has met the antigen somehow.'), t => (t.inner === 'none' ? 'There are no square antibodies. The vaccine contains only the triangle.' : 'Square antibodies are made only after the real virus gets in.')];
  window.ImmuneTestCard = (g, t, name) => {
    g.text(`Blood test: ${name}`, 500, 60, 28, '#fff', 'center', 800);
    [['Virus in the sample now?', t.virus, 'virus'], ['Antibodies for the outer antigen', t.outer !== 'none', 'tri'], ['Antibodies for the inner antigen', t.inner !== 'none', 'sq']].forEach(([label, yes, k], i) => {
      const y = 110 + i * 160; box(90, y, 820, 136, 16, '#1b3044'); if (k === 'virus') D.germ(G, 170, y + 68, 30, 'tri', 0.2); else D.antibody(G, 170, y + 74, 44, -Math.PI / 2, k, k === 'sq' ? '#8fd3f4' : C.anti);
      g.text(label, 260, y + 68, 23, '#fff', 'left', 700); box(700, y + 36, 170, 64, 32, yes ? '#2c8557' : '#4a5a69'); g.text(yes ? 'YES' : 'none', 785, y + 69, 25, '#fff', 'center', 800);
    });
  };
  const bl = {};
  function bloodNew() { Object.assign(bl, { order: G.shuffle(PEOPLE.map((_, i) => i)), n: 0, pick: null, slips: 0, tries: 0 }); }
  bloodNew();
  const bloodBase = {
    draw() { const p = PEOPLE[bl.order[Math.min(bl.n, PEOPLE.length - 1)]]; window.ImmuneTestCard(G, M.TESTS[p[2]], p[0]); if (G.on('labels')) text('Vaccine for this disease: outer (triangle) antigen only', 500, 610, 19, '#ffd166'); },
    side() {
      let h = '<h2>Whose blood is this?</h2>';
      if (bl.n >= PEOPLE.length) return h + G.finished('you solved all five cases', `${bl.slips ? `Wrong turns: ${bl.slips}.` : 'No wrong turns.'} Doctors really do this. For <b>hepatitis B</b>, the vaccine contains only the surface antigen. People who were infected also have antibodies for the core inside the virus, so a blood test can tell the two apart.`) + next('data-mode="real"', '6. Real diseases');
      const p = PEOPLE[bl.order[bl.n]], key = p[2], t = M.TESTS[key], ok = bl.pick === key;
      h += `<p class="small muted">Case ${bl.n + 1} of ${PEOPLE.length}</p><p>${p[1]}</p><p class="small">The real virus has an outer (triangle) antigen and an inner (square) one. The vaccine contains the <b>triangle only</b>.</p><h3>What is ${p[0]}’s history?</h3>${chips('who', bl.pick, Object.entries(M.TESTS).map(([k, v]) => [k, v.name, ok]), true)}`;
      if (ok) h += fb('good', CLUE[key]) + next('data-nextcase="1"', bl.n < PEOPLE.length - 1 ? 'Next case' : 'Finish');
      else if (bl.pick) h += fb('bad', HINT[Math.min(2, bl.tries - 1)](t));
      return h;
    },
    click(d) {
      if (d.again) return bloodNew();
      if (d.who) { bl.pick = d.who; if (d.who !== PEOPLE[bl.order[bl.n]][2]) { bl.slips++; bl.tries++; } }
      if (d.nextcase) { bl.n++; bl.pick = null; bl.tries = 0; }
    },
  };

  // ---- 6. real diseases: 1000 dots each ---------------------------------------------------------------
  const re = { k: 'measles', ans: {}, t: 0 };
  function thousand(x, name, sub, base, groups) {
    text(name, x + 225, 34, 20, '#fff', 'center', 800); text(sub, x + 225, 62, 17, '#cfe3ef');
    const flat = []; groups.forEach(([n, , col]) => { for (let i = 0; i < n; i++) flat.push(col); });
    for (let i = 0; i < 1000; i++) { const c = i % 40, r = Math.floor(i / 40); dot(x + 10 + c * 11, 92 + r * 14, flat[i] ? 5 : 4, flat[i] || base); }
  }
  const real = {
    draw() {
      const r = F.REAL[re.k], shown = r.ask && re.ans[re.k] === r.ask[2];
      if (!shown) { title(r.name); text('Make your prediction first', 500, 300, 26, '#ffd166'); for (let i = 0; i < 40; i++) dot(110 + i * 20, 350, 6, '#3c5468'); return; }
      thousand(30, `1000 ${r.who} with the disease`, `${r.name}: every one is ill`, '#a9604f', r.disease); thousand(520, '1000 people who have the vaccine', r.vaccine, '#3f7f68', r.jab);
      const row = (x, items) => items.forEach(([col, t], i) => { dot(x + 14, 470 + i * 34, 8, col); text(t, x + 32, 471 + i * 34, 17, '#fff', 'left', 600); });
      row(30, [...r.disease.map(([n, t, c]) => [c, `${n} ${n === 1 ? 'has' : t === 'die' ? '' : 'have'} ${t}`.replace('  ', ' ')]), ['#a9604f', `everyone else: ${r.base}`]]); row(520, [...r.jab.map(([n, t, c]) => [c, `about ${n}: ${t}`]), ['#3f7f68', 'everyone else']]);
    },
    side() {
      const r = F.REAL[re.k], [q, opts, right, why] = r.ask, a = re.ans[re.k], ok = a === right, all = Object.keys(F.REAL).every(k => re.ans[k] === F.REAL[k].ask[2]);
      let h = `<h2>Real diseases, real numbers</h2>${chips('dis', re.k, Object.entries(F.REAL).map(([k, v]) => [k, v.name + (re.ans[k] === v.ask[2] ? ' ✓' : '')]))}<h3>${q}</h3>${chips('est', a, opts.map(o => [o, o, ok]))}`;
      if (a !== undefined && !ok) h += fb('bad', 'Not that one. Try another.');
      if (ok) h += fb('good', why) + `<p>Each dot is one person. Compare the two sides.</p><p class="small">${r.note}</p>`;
      if (all) h += G.finished('you compared all four', 'No medicine has zero risk. A severe allergic reaction happens after fewer than about 1 in a million flu vaccine doses, and it can be treated. That is why you wait for 15 minutes afterwards. The fair question is always: <b>how does the risk of the vaccine compare with the risk of the disease?</b>');
      return h + `<p class="small muted">Source: <a href="${F.SOURCE}" target="_blank" rel="noopener">Australian Immunisation Handbook</a>. Numbers are rounded, and some side effects can happen to the same person.</p>`;
    },
    click(d) {
      if (d.again) { re.ans = {}; re.k = 'measles'; }
      if (d.dis) re.k = d.dis;
      if (d.est !== undefined) { const o = F.REAL[re.k].ask[1].find(v => String(v) === d.est); re.ans[re.k] = o; }
    },
  };

  const LS = window.Lesson;
  G.start({ modes: { start: LS.tab(L.intro, ['1. Fight an infection', 'data-mode="fight"']), fight, vaccine, compare, explore: LS.withHelp(exploreBase, L.exploreHelp), blood: LS.withHelp(bloodBase, L.bloodHelp), real } });
})();
