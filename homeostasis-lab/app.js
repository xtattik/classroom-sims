/*
 * Homeostasis Lab: the page. Tutorial, three stages, controls, gauges, the feedback loop strip,
 * the graph, and "Watch your body do it" (the same day run by the body's own negative feedback).
 */
(function () {
  'use strict';
  var M = window.HomeostasisModel, C = M.CONDITIONS;
  var body = new window.HomeostasisBody.Body(document.getElementById('body'));
  function $(id) { return document.getElementById(id); }
  function fmt(x, dp) { return Number(x).toLocaleString('en-AU', { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }

  var CONTROL_INFO = {
    sweat:    { label: 'Sweat glands', icon: '💧', nerve: true },
    shiver:   { label: 'Shiver', icon: '〰️', nerve: true },
    insulin:  { label: 'Release insulin', hormone: 'insulin' },
    glucagon: { label: 'Release glucagon', hormone: 'glucagon' }
  };
  var SEGMENTS = {
    vessels: { label: 'Skin blood vessels', options: [[-1, 'Narrow'], [0, 'Normal'], [1, 'Wide']], nerve: true },
    kidneys: { label: 'Kidneys (the hormone ADH tells them what to do)', options: [[-1, 'Save water'], [0, 'Normal'], [1, 'Remove extra water']] },
    breath:  { label: 'Breathing and heart rate', options: [[0, 'Normal'], [1, 'Faster'], [2, 'Fastest']], nerve: true }
  };
  var BLOCK_CONTROLS = {
    temp: ['sweat', 'shiver', 'vessels'],
    glucose: ['insulin', 'glucagon'],
    water: ['drink', 'kidneys'],
    co2: ['breath']
  };
  var WORDS = {
    temp: ['Too cold', 'Normal', 'Too hot'], glucose: ['Too low', 'Normal', 'Too high'],
    water: ['Losing water', 'Normal', 'Too much water'], co2: ['Too low', 'Normal', 'Too high']
  };
  var SYMPTOMS = {
    temp: { '1': ['Feeling hot and sweaty', 'Dizzy, headache, feeling sick'], '-1': ['Feeling cold, goosebumps', 'Clumsy and confused'] },
    glucose: { '1': ['Feeling thirsty and tired', 'Very tired, blurry vision'], '-1': ['Feeling shaky and hungry', 'Confused, about to faint'] },
    water: { '-1': ['Feeling thirsty', 'Headache, feeling confused'], '1': ['Feeling bloated', 'Headache: cells are swelling'] },
    co2: { '1': ['Out of breath', 'Gasping and muddled, muscles burning'], '-1': ['Light-headed', 'Dizzy, tingling fingers and lips'] }
  };
  var MALFUNCTION = {
    temp: {
      '1': ['Heat exhaustion', 'Your body overheated: dizziness, headache and feeling sick. If body temperature keeps rising past about 40 °C it becomes heatstroke, which can be deadly.'],
      '-1': ['Hypothermia', 'Your body got too cold: you became clumsy and confused, and your enzymes slowed down.']
    },
    glucose: {
      '1': ['High blood glucose (hyperglycaemia)', 'Glucose stayed too high: thirst and tiredness, and over months or years it damages blood vessels, eyes and kidneys. This is what happens in untreated diabetes.'],
      '-1': ['Low blood glucose (hypoglycaemia)', 'Your brain ran short of glucose: you felt shaky and confused, and you could faint.']
    },
    water: {
      '-1': ['Dehydration', 'Your body lost too much water: headache, tiredness and confusion. Your blood got thicker and your cells shrank.'],
      '1': ['Too much water', 'Your blood got too dilute and your cells swelled. This is rare, but it can happen when people drink a huge amount very quickly.']
    },
    co2: {
      '1': ['Carbon dioxide build-up', 'Carbon dioxide built up and your blood became too acidic: you were gasping, muddled, and your muscles stopped working well.'],
      '-1': ['Over-breathing', 'Breathing too fast removed too much carbon dioxide: you felt dizzy, with tingling fingers and lips.']
    }
  };
  var LOOP = {
    temp: {
      '1': ['Body warming up', 'Heat receptors in the skin and brain', 'Brain (hypothalamus)', 'Sweat glands and skin blood vessels', 'Sweat evaporates and wide skin blood vessels lose heat'],
      '-1': ['Body cooling down', 'Cold receptors in the skin and brain', 'Brain (hypothalamus)', 'Muscles (shivering) and skin blood vessels', 'Shivering makes heat; narrow blood vessels keep it in'],
      via: 'Messages travel by <b>nerves</b>: fast, and they stop as soon as the signal stops.'
    },
    glucose: {
      '1': ['Blood glucose rising (food)', 'Cells in the pancreas', 'Pancreas', 'Liver and muscle cells, told by insulin', 'Glucose taken out of the blood and stored'],
      '-1': ['Blood glucose falling (exercise, shivering)', 'Cells in the pancreas', 'Pancreas', 'Liver, told by glucagon', 'Stored glucose released into the blood'],
      via: 'Messages travel by <b>hormones in the blood</b> (insulin, glucagon): slower to build up, and they keep working for a while after release stops.'
    },
    water: {
      '-1': ['Body losing water (sweat, salt, breathing)', 'Receptors in the brain (hypothalamus)', 'Brain: thirst, and the pituitary gland releases ADH', 'Kidneys, and you (thirst makes you drink)', 'Less urine and a drink: water goes back up'],
      '1': ['Too much water in the blood', 'Receptors in the brain (hypothalamus)', 'Brain: the pituitary gland releases less ADH', 'Kidneys', 'More urine: the extra water is removed'],
      via: 'Nerves and hormones <b>work together</b>: nerves make you feel thirsty, and the hormone ADH tells the kidneys how much water to keep.'
    },
    co2: {
      '1': ['Carbon dioxide building up (working muscles)', 'Chemical receptors in the brain and blood vessels', 'Brain (breathing centre)', 'Breathing muscles and heart', 'Faster, deeper breathing removes carbon dioxide'],
      '-1': ['Carbon dioxide too low', 'Chemical receptors in the brain and blood vessels', 'Brain (breathing centre)', 'Breathing muscles', 'Slower breathing lets carbon dioxide build back up'],
      via: 'Messages travel by <b>nerves</b>: fast.'
    }
  };
  // Which controls push each condition up (+1) or down (-1).
  function effectorsOn(key, dir, c) {
    if (key === 'temp') return dir > 0 ? (c.sweat || c.vessels > 0) && !c.shiver : (c.shiver || c.vessels < 0) && !c.sweat;
    if (key === 'glucose') return dir > 0 ? (app.s.insulin > 0.3) : (app.s.glucagon > 0.3);
    if (key === 'water') return dir < 0 ? (c.kidneys < 0 || app.s.drinkLeft > 0) : c.kidneys > 0;
    if (key === 'co2') return dir > 0 ? c.breath > 0 : c.breath === 0;
    return false;
  }

  var app = {
    mode: 'tutorial', stage: null, s: null, c: null, phase: 'ready', auto: false, mem: {},
    history: [], lastSample: -1, tut: 0, tutEnv: null, overshoot: false, firedEvents: {}
  };

  // ------------------------------------------------------------------ best results (this browser only)
  function best(id, stars) {
    try {
      var key = 'homeostasis-lab-best';
      var all = JSON.parse(localStorage.getItem(key) || '{}');
      if (stars !== undefined && (!all[id] || stars > all[id])) { all[id] = stars; localStorage.setItem(key, JSON.stringify(all)); }
      return all[id] || 0;
    } catch (e) { return 0; }
  }
  function markTabs() {
    document.querySelectorAll('nav.tabs a').forEach(function (a) {
      var m = a.dataset.mode;
      a.setAttribute('aria-current', m === app.mode ? 'page' : 'false');
      if (m === app.mode) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      var b = m === 'tutorial' ? 0 : best(m);
      var base = a.textContent.replace(/ ★+$/, '');
      a.textContent = base + (b ? ' ' + '★'.repeat(b) : '');
    });
  }

  // ------------------------------------------------------------------ building the condition blocks
  function buildConds() {
    var box = $('conds');
    box.innerHTML = '';
    app.stage.conditions.forEach(function (k) {
      var cd = C[k];
      var div = document.createElement('div');
      div.className = 'cond'; div.id = 'cond-' + k;
      var range = cd.max - cd.min;
      var left = (cd.lo - cd.min) / range * 100, width = (cd.hi - cd.lo) / range * 100;
      div.innerHTML =
        '<div class="top"><span class="name">' + cd.name + '</span><span><span class="val" data-layer="numbers" id="v-' + k + '"></span> <span class="state ok" id="st-' + k + '">Normal</span></span></div>' +
        '<div class="gauge" role="meter" aria-label="' + cd.name + '" aria-valuemin="' + cd.min + '" aria-valuemax="' + cd.max + '" id="g-' + k + '">' +
          '<div class="band" style="left:' + left + '%;width:' + width + '%"></div><div class="mark" id="m-' + k + '"></div></div>' +
        '<div class="gscale" data-layer="numbers"><span>' + fmt(cd.min, cd.dp) + '</span><span>safe ' + fmt(cd.lo, cd.dp) + ' to ' + fmt(cd.hi, cd.dp) + ' ' + cd.short + '</span><span>' + fmt(cd.max, cd.dp) + '</span></div>' +
        '<div class="gscale"><span>' + WORDS[k][0].toLowerCase() + '</span><span>' + WORDS[k][2].toLowerCase() + '</span></div>' +
        '<div class="strain" title="Fills while this condition is outside the safe range"><span>Strain</span><span class="bar"><i id="s-' + k + '"></i></span></div>' +
        '<div class="ctrls" id="ctl-' + k + '"></div>';
      box.appendChild(div);
      var ctl = div.querySelector('.ctrls');
      BLOCK_CONTROLS[k].forEach(function (name) {
        if (app.stage.controls.indexOf(name) < 0) return;
        if (CONTROL_INFO[name]) {
          var inf = CONTROL_INFO[name];
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'tog'; b.id = 'c-' + name; b.setAttribute('aria-pressed', 'false');
          b.innerHTML = (inf.icon ? '<span aria-hidden="true">' + inf.icon + '</span>' : '') + inf.label +
            (inf.hormone ? ' <span class="lvl" title="Amount in the blood"><i id="lvl-' + name + '"></i></span>' : '');
          b.addEventListener('click', function () { setControl(name, !app.c[name]); });
          ctl.appendChild(b);
        } else if (SEGMENTS[name]) {
          var sg = SEGMENTS[name];
          var lab = document.createElement('div'); lab.className = 'seglabel'; lab.textContent = sg.label; ctl.appendChild(lab);
          var seg = document.createElement('div'); seg.className = 'seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', sg.label);
          sg.options.forEach(function (o) {
            var bt = document.createElement('button');
            bt.type = 'button'; bt.textContent = o[1]; bt.dataset.ctl = name; bt.dataset.val = o[0];
            bt.addEventListener('click', function () { setControl(name, o[0]); });
            seg.appendChild(bt);
          });
          ctl.appendChild(seg);
        } else if (name === 'drink') {
          var d = document.createElement('button');
          d.type = 'button'; d.className = 'tog'; d.id = 'c-drink';
          d.innerHTML = '<span aria-hidden="true">🥤</span>Drink a glass of water';
          d.addEventListener('click', function () {
            if (!canAct()) return;
            M.drink(app.s); app.s.decisions++; body.swallow('water');
          });
          ctl.appendChild(d);
        }
      });
      if (k === 'glucose') ctl.insertAdjacentHTML('beforeend', '<div class="extra">The bar on each button shows how much of the hormone is in your blood.</div>');
      if (k === 'co2') ctl.insertAdjacentHTML('beforeend', '<div class="extra" data-layer="numbers" id="heartInfo"></div>');
      if (k === 'water') ctl.insertAdjacentHTML('beforeend', '<div class="extra" id="drinkInfo"></div>');
    });
    if (window.Layers) window.Layers.refresh();
  }

  function canAct() { return app.phase === 'running' && !app.auto; }

  function setControl(name, value) {
    if (!canAct()) return;
    if (app.c[name] === value) return;
    app.c[name] = value;
    app.s.decisions++;
    var nerve = (CONTROL_INFO[name] && CONTROL_INFO[name].nerve) || (SEGMENTS[name] && SEGMENTS[name].nerve);
    if (nerve) body.signal(name);
    syncControls();
  }

  function syncControls() {
    var c = app.c, locked = !canAct();
    Object.keys(CONTROL_INFO).forEach(function (n) {
      var b = $('c-' + n);
      if (b) { b.setAttribute('aria-pressed', c[n] ? 'true' : 'false'); b.disabled = locked; }
    });
    document.querySelectorAll('.seg button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.val) === c[b.dataset.ctl]));
      b.disabled = locked;
    });
    var d = $('c-drink'); if (d) d.disabled = locked;
  }

  // ------------------------------------------------------------------ timeline
  function buildTimeline() {
    var tl = $('timeline');
    tl.innerHTML = '';
    if (!isFinite(app.stage.length)) { tl.hidden = true; return; }
    tl.hidden = false;
    app.stage.events.forEach(function (ev) {
      if (ev.quiet) return;
      var e = document.createElement('div');
      e.className = 'ev ' + ev.kind;
      e.style.left = (ev.at / app.stage.length * 100) + '%';
      e.style.width = (ev.dur / app.stage.length * 100) + '%';
      e.textContent = ev.label;
      e.title = ev.label;
      tl.appendChild(e);
    });
    var h = document.createElement('div'); h.className = 'head'; h.id = 'playhead'; tl.appendChild(h);
  }

  function clockText(t) {
    var st = app.stage;
    if (!isFinite(st.length)) return 'Tutorial';
    var mins = Math.round(st.startClock + t * st.minutesPerSecond);
    var h = Math.floor(mins / 60) % 24, m = mins % 60;
    var ap = h >= 12 ? 'pm' : 'am', h12 = h % 12 || 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }

  // ------------------------------------------------------------------ modes
  function setMode(mode) {
    if (!M.STAGES[mode]) mode = 'tutorial';
    app.mode = mode;
    app.stage = M.STAGES[mode];
    reset(false);
    markTabs();
  }

  function reset(auto) {
    app.s = M.newState(app.stage);
    app.c = M.defaultControls();
    app.auto = !!auto;
    app.mem = {};
    app.history = []; app.lastSample = -1;
    app.firedEvents = {};
    app.tut = 0; app.tutEnv = { heat: 0, activity: 0, salt: 0, meal: 0, drink: 0, events: [] };
    app.overshoot = false;
    app.phase = 'ready';
    buildConds(); buildTimeline(); syncControls();
    $('coach').hidden = true; $('autobadge').hidden = !app.auto; $('symptom').hidden = true;
    $('pause').disabled = true; $('pause').textContent = '❚❚ Pause';
    if (app.auto) start(); else showStart();
    render(0);
  }

  function start() {
    app.phase = 'running';
    $('overlay').hidden = true;
    $('pause').disabled = false;
    if (app.mode === 'tutorial') { tutorialEnter(1); }
    syncControls();
  }

  function showStart() {
    var st = app.stage, html;
    if (app.mode === 'tutorial') {
      html = '<h2>Tutorial: be the control centre</h2>' +
        '<p>Your body keeps the conditions inside it steady, even when the outside world changes. This is called <b>homeostasis</b>.</p>' +
        '<p>In this lab <b>you</b> are the body\'s control centre, the brain. You\'ll learn to keep your body temperature in the safe range (the green band) by switching effectors on and off.</p>' +
        '<p class="hint">Nothing can go wrong in the tutorial. Take your time.</p>' +
        '<button type="button" class="btn big" id="go">▶ Start the tutorial</button>';
    } else {
      html = '<h2>' + esc(st.title) + '</h2><p>' + esc(st.intro) + '</p><p><b>New in this stage:</b></p><ul>' +
        st.newThings.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '<p class="hint">Look at the timeline above to see what\'s coming. About ' + Math.round(st.length / 60 * 10) / 10 + ' minutes.</p>' +
        '<button type="button" class="btn big" id="go">▶ Start the day</button>';
    }
    $('panel').innerHTML = html;
    $('overlay').hidden = false;
    $('go').addEventListener('click', start);
  }

  // ------------------------------------------------------------------ tutorial
  var TUT = [
    null,
    { heat: 0.055, text: '<span class="step">Step 1 of 6 · Stimulus</span><p><b>The sun comes out.</b> Watch your body temperature gauge on the right: it starts to rise.</p><p>Receptors in your skin and brain detect the change and send a message to the control centre: <b>you</b>.</p>',
      done: function () { return app.s.temp > 37.45; } },
    { heat: 0.055, text: '<span class="step">Step 2 of 6 · Effectors</span><p><b>You\'re getting too hot!</b> Switch on an effector to cool down: try <b>Sweat glands</b>, or set the <b>Skin blood vessels</b> to <b>Wide</b>.</p><p>Watch the nerve signal race from your brain, and see what happens on your skin.</p>',
      highlight: ['c-sweat'], done: function () { return (app.c.sweat || app.c.vessels > 0) && app.s.temp < 37.15; } },
    { heat: 0, text: '<span class="step">Step 3 of 6 · Switch off</span><p><b>Back to normal, and the sun has gone behind a cloud.</b></p><p>In <b>negative feedback</b>, the response switches <b>off</b> once the condition is back to normal. Switch your cooling off (sweat glands off, blood vessels back to Normal).</p>',
      done: function () { return !app.c.sweat && app.c.vessels <= 0; } },
    { heat: -0.055, text: '<span class="step">Step 4 of 6 · A new stimulus</span><p><b>A cold wind starts to blow.</b> Your temperature begins to fall. Wait and watch.</p>',
      done: function () { return app.s.temp < 36.55; } },
    { heat: -0.055, text: '<span class="step">Step 5 of 6 · Warm up</span><p><b>Too cold!</b> Which effectors warm you up? Try <b>Shiver</b>, or set the <b>Skin blood vessels</b> to <b>Narrow</b> to keep warm blood deep inside you.</p>',
      highlight: ['c-shiver'], done: function () { return (app.c.shiver || app.c.vessels < 0) && app.s.temp > 36.85; } },
    { heat: 0, text: '<span class="step">Step 6 of 6 · Switch off again</span><p><b>The wind has dropped.</b> You\'re back to normal, so switch the warming responses off.</p>',
      done: function () { return !app.c.shiver && app.c.vessels >= 0; } },
    { heat: 0, end: true }
  ];

  function tutorialEnter(i) {
    app.tut = i;
    var step = TUT[i];
    app.tutEnv.heat = step.heat || 0;
    app.overshoot = false;
    document.querySelectorAll('.tog.flashy').forEach(function (b) { b.classList.remove('flashy'); });
    if (step.end) {
      app.phase = 'ended';
      $('coach').hidden = true;
      $('pause').disabled = true;
      syncControls();
      $('panel').innerHTML = '<h2>Tutorial complete!</h2>' +
        '<p>You just ran a <b>negative feedback loop</b>, twice:</p>' +
        '<p><b>stimulus → receptor → control centre → effector → response</b>, and then the response switches off when the condition is back to normal.</p>' +
        '<div class="wonder">Your real body runs loops like this all day and night, for temperature, blood glucose, water, carbon dioxide and much more, all at the same time, without you ever thinking about it. In the challenges, see if you can keep up.</div>' +
        '<button type="button" class="btn big" id="go1">Go to Stage 1: Beach day →</button> <button type="button" class="btn ghost" id="again">Do the tutorial again</button>';
      $('overlay').hidden = false;
      $('go1').addEventListener('click', function () { location.hash = '#stage1'; });
      $('again').addEventListener('click', function () { reset(false); });
      return;
    }
    (step.highlight || []).forEach(function (id) { var b = $(id); if (b) b.classList.add('flashy'); });
    $('coach').innerHTML = step.text + '<p class="warn" id="coachWarn" hidden></p>';
    $('coach').hidden = false;
  }

  function tutorialTick() {
    var step = TUT[app.tut];
    if (!step || step.end) return;
    // keep the tutorial gentle: nothing extreme
    app.s.temp = Math.min(38.2, Math.max(35.8, app.s.temp));
    var warn = $('coachWarn');
    if (warn) {
      var msg = '';
      if ((app.tut === 3 || app.tut === 4) && app.s.temp < 36.5 && (app.c.sweat || app.c.vessels > 0)) msg = 'You\'re overshooting: your cooling is still on, so now you\'re too cold!';
      if ((app.tut === 6) && app.s.temp > 37.5 && (app.c.shiver || app.c.vessels < 0)) msg = 'Overshoot! Your warming is still on, so now you\'re too hot.';
      if (app.tut === 2 && app.c.shiver) msg = 'Shivering makes heat. That will make you hotter!';
      if (app.tut === 5 && app.c.sweat) msg = 'Sweating cools you down. That will make you colder!';
      warn.textContent = msg; warn.hidden = !msg;
    }
    if (step.done()) tutorialEnter(app.tut + 1);
  }

  // ------------------------------------------------------------------ the main loop
  var lastFrame = null;
  function frame(now) {
    var realDt = lastFrame === null ? 0 : Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    if (app.phase === 'running') {
      var gameDt = realDt * ($('relaxed').checked ? 0.6 : 1);
      var steps = Math.max(1, Math.round(gameDt / 0.05)), h = gameDt / steps;
      for (var i = 0; i < steps && app.phase === 'running'; i++) {
        if (app.auto) autoStep();
        fireEvents();
        M.step(app.stage, app.s, app.c, h, app.mode === 'tutorial' ? app.tutEnv : null);
        if (app.mode === 'tutorial') tutorialTick();
        sample();
        if (app.s.failed || app.s.done) { finish(); break; }
      }
    }
    render(realDt);
    requestAnimationFrame(frame);
  }

  function autoStep() {
    var before = JSON.stringify(app.c), drinkBefore = app.s.drinkLeft;
    var n = M.autopilot(app.stage, app.s, app.c, app.mem);
    if (n) {
      app.s.decisions += n;
      var was = JSON.parse(before);
      ['sweat', 'shiver', 'vessels', 'breath'].forEach(function (k) { if (was[k] !== app.c[k]) body.signal(k); });
      if (app.s.drinkLeft > drinkBefore) body.swallow('water');
      syncControls();
    }
  }

  function fireEvents() {
    app.stage.events.forEach(function (ev, i) {
      if (app.firedEvents[i] || app.s.t < ev.at) return;
      app.firedEvents[i] = true;
      if (ev.salt) body.swallow('salt');
      if (ev.meal) body.swallow('food');
      if (ev.drink) body.swallow('water');
    });
  }

  function sample() {
    if (app.s.t - app.lastSample < 0.25) return;
    app.lastSample = app.s.t;
    var row = { t: app.s.t };
    app.stage.conditions.forEach(function (k) { row[k] = app.s[k]; });
    app.history.push(row);
    if (app.mode === 'tutorial' && app.history.length > 480) app.history.shift();
  }

  // ------------------------------------------------------------------ end of a stage
  function finish() {
    app.phase = 'ended';
    $('pause').disabled = true;
    syncControls();
    var st = app.stage, s = app.s;
    var share = M.zoneShare(st, s);
    var stars = s.failed ? 0 : share >= 0.9 ? 3 : share >= 0.75 ? 2 : 1;
    if (!app.auto && stars) best(st.id, stars);
    markTabs();
    var rows = st.conditions.map(function (k) {
      return '<tr><td>' + C[k].name + '</td><td>' + Math.round(s.inZone[k] / Math.max(s.t, 0.01) * 100) + '% of the time in the safe range</td></tr>';
    }).join('');
    var html;
    var nextId = { stage1: 'stage2', stage2: 'stage3' }[st.id];
    if (app.auto) {
      html = '<h2>Your body\'s autopilot</h2>' +
        '<p>That was the same day, run by <b>negative feedback</b> alone: each time a condition drifted from normal, a response switched on, then switched off again once it was back.</p>' +
        '<table>' + rows + '<tr><td>Adjustments made</td><td>' + s.decisions + '</td></tr></table>' +
        wonder(st, s.decisions);
    } else if (s.failed) {
      var mf = MALFUNCTION[s.failed.key][String(s.failed.dir)];
      html = '<h2 class="bad">Body malfunction: ' + mf[0] + '</h2><p>At ' + clockText(s.t) + '. ' + mf[1] + '</p>' +
        '<table>' + rows + '<tr><td>Decisions you made</td><td>' + s.decisions + '</td></tr></table>' +
        '<p class="hint">Tip: ' + tip(s.failed) + '</p>';
    } else {
      html = '<h2>You made it through the day!</h2><div class="stars" aria-label="' + stars + ' out of 3 stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>' +
        '<table>' + rows + '<tr><td>Decisions you made</td><td>' + s.decisions + '</td></tr></table>' +
        (stars < 3 ? '<p class="hint">For 3 stars, keep every condition in the safe range at least 90% of the time.</p>' : '') +
        (st.id === 'stage3' ? wonder(st, s.decisions) : '');
    }
    if (!app.auto && st.reflect) html += '<p><b>Think about it:</b> ' + esc(st.reflect) + '</p>';
    html += '<div class="runbar">' +
      '<button type="button" class="btn ghost" id="endAgain">↺ Try again</button>' +
      '<button type="button" class="btn ghost" id="endAuto">Watch your body do it</button>' +
      (nextId && (!s.failed || app.auto) ? '<button type="button" class="btn" id="endNext">Next stage →</button>' : '') + '</div>';
    $('panel').innerHTML = html;
    $('overlay').hidden = false;
    $('endAgain').addEventListener('click', function () { reset(false); });
    $('endAuto').addEventListener('click', function () { reset(true); });
    if ($('endNext')) $('endNext').addEventListener('click', function () { location.hash = '#' + nextId; });
  }

  function wonder(st, n) {
    return '<div class="wonder"><b>Now think about your real body.</b> Here it took ' + n + ' adjustments to look after ' +
      st.conditions.length + (st.conditions.length === 1 ? ' condition' : ' conditions') + ' for one made-up day. ' +
      'Your body does this continuously, every second of your life, for temperature, glucose, water and carbon dioxide, and also blood pressure, salt, pH, calcium, oxygen and more, all at the same time. ' +
      'It looks after about 30 trillion cells, and you never have to think about it, not even while you sleep.</div>';
  }

  function tip(f) {
    var k = f.key, d = f.dir;
    if (k === 'temp') return d > 0 ? 'switch on cooling as soon as the temperature starts rising, and use both sweat glands and wide skin blood vessels when it\'s very hot.' : 'when it gets cold, shiver and narrow the skin blood vessels. Remember to switch cooling off once you\'re back to normal.';
    if (k === 'glucose') return d > 0 ? 'insulin is slow to build up. Start releasing it when a meal begins, not when glucose is already too high.' : 'insulin keeps working after you stop releasing it, so switch it off early. Use glucagon before exercise drains your glucose.';
    if (k === 'water') return d < 0 ? 'you lose water all the time, and faster when sweating. Drink regularly and tell your kidneys to save water.' : 'don\'t drink too much at once. Tell your kidneys to remove the extra water.';
    return d > 0 ? 'breathe faster as soon as hard exercise starts, and fastest during the race.' : 'slow your breathing back down once the exercise stops.';
  }

  // ------------------------------------------------------------------ drawing the page each frame
  function render(realDt) {
    var st = app.stage, s = app.s, c = app.c;
    var env = app.mode === 'tutorial' ? app.tutEnv : M.environment(st, s.t);
    body.draw({ stage: st, s: s, c: c, env: env, running: app.phase === 'running', labels: Layers.isOn('labels'), numbers: Layers.isOn('numbers'), tutorialEnv: app.mode === 'tutorial' ? app.tutEnv : null }, realDt);

    // event bar
    $('clock').textContent = clockText(s.t);
    var evs = env.events.filter(function (e) { return !e.quiet; });
    var what;
    if (app.mode === 'tutorial') what = app.tutEnv.heat > 0 ? '<b>Sunshine.</b> The sun is warming you up.' : app.tutEnv.heat < 0 ? '<b>Cold wind.</b> The wind is cooling you down.' : 'Calm. Nothing is pushing your body right now.';
    else if (evs.length) what = evs.map(function (e) { return '<b>' + esc(e.label) + (/[!?]$/.test(e.label) ? '' : '.') + '</b> ' + esc(e.text); }).join(' ');
    else what = app.phase === 'ready' ? esc(st.title) : 'Calm. Nothing is pushing your body right now.';
    if ($('what').dataset.last !== what) { $('what').innerHTML = what; $('what').dataset.last = what; }
    var upcoming = st.events.filter(function (e) { return !e.quiet && e.at > s.t; })[0];
    $('next').textContent = upcoming && app.mode !== 'tutorial' ? 'Next: ' + upcoming.label + ' in ' + Math.ceil(upcoming.at - s.t) + ' s' : '';
    var ph = $('playhead'); if (ph) ph.style.left = (Math.min(1, s.t / st.length) * 100) + '%';

    // gauges
    var worst = null;
    st.conditions.forEach(function (k) {
      var cd = C[k], v = s[k];
      var pos = (Math.min(cd.max, Math.max(cd.min, v)) - cd.min) / (cd.max - cd.min) * 100;
      $('m-' + k).style.left = pos + '%';
      $('g-' + k).setAttribute('aria-valuenow', fmt(v, cd.dp));
      var dir = v < cd.lo ? -1 : v > cd.hi ? 1 : 0;
      var stEl = $('st-' + k);
      stEl.textContent = WORDS[k][dir + 1];
      stEl.className = 'state ' + (dir > 0 ? 'high' : dir < 0 ? 'low' : 'ok');
      $('v-' + k).textContent = fmt(v, cd.dp) + ' ' + cd.short + ' ·';
      var sv = s.strain[k] || 0, bar = $('s-' + k);
      bar.style.width = (sv * 100) + '%';
      bar.style.background = sv > 0.6 ? '#d9480f' : '#e8a33d';
      var dev = (v - cd.normal) / ((cd.hi - cd.lo) / 2);
      if (!worst || Math.abs(dev) > Math.abs(worst.dev)) worst = { key: k, dev: dev, dir: dir, strain: sv };
    });
    ['insulin', 'glucagon'].forEach(function (h) { var e = $('lvl-' + h); if (e) e.style.width = Math.round(s[h] * 100) + '%'; });
    var hi = $('heartInfo');
    if (hi) hi.textContent = 'Heart: about ' + Math.round(M.HEART_BPM[c.breath] + 25 * env.activity) + ' beats a minute · breathing ' + Math.round(M.BREATHS_PER_MIN[c.breath] + 6 * env.activity) + ' breaths a minute';
    var di = $('drinkInfo');
    if (di) di.textContent = s.drinkLeft > 0.05 ? 'Absorbing water from your drink…' : 'You lose a little water all the time: in your breath, sweat and urine.';

    // symptoms (calm text, no flashing)
    var sym = $('symptom'), symText = '';
    if (app.phase === 'running' || app.phase === 'paused') {
      var bad = null;
      st.conditions.forEach(function (k) { if (s.outside[k] && (!bad || s.strain[k] > s.strain[bad])) bad = k; });
      if (bad) symText = SYMPTOMS[bad][String(s.outside[bad])][s.strain[bad] > 0.5 ? 1 : 0];
    }
    sym.hidden = !symText; if (symText && sym.textContent !== symText) sym.textContent = symText;

    if (Layers.isOn('loop')) renderLoop(worst);
    if (Layers.isOn('graph')) renderGraph();
  }

  function renderLoop(worst) {
    var ids = ['lpStim', 'lpRec', 'lpCon', 'lpEff', 'lpRes'];
    var set = function (texts, cls) {
      ids.forEach(function (id, i) {
        var el = $(id);
        el.querySelector('span').textContent = texts[i];
        el.className = cls[i] || '';
      });
    };
    if (!worst || Math.abs(worst.dev) < 0.35) {
      set(['No big change right now', '—', 'Brain: you', '—', 'Conditions stay normal'], ['', '', '', '', 'ok']);
      $('loopVia').textContent = 'When a condition starts to move away from normal, the loop for it appears here.';
      return;
    }
    var dir = worst.dev > 0 ? 1 : -1, L = LOOP[worst.key][String(dir)];
    if (!L) { L = LOOP[worst.key][String(-dir)]; }
    var con = L[2] + (worst.key === 'glucose' ? '' : ' (you)');
    if (worst.key === 'glucose') con = L[2] + ' (you decide for it)';
    var on = effectorsOn(worst.key, dir, app.c);
    set([L[0], L[1], con, L[3], L[4]], ['lit', 'lit', 'lit', on ? 'ok' : '', on ? 'ok' : '']);
    $('loopVia').innerHTML = LOOP[worst.key].via + (on ? '' : ' <b>The effector isn\'t switched on yet.</b>');
  }

  var graph = $('graph'), gctx = graph.getContext('2d');
  function renderGraph() {
    var st = app.stage, ks = st.conditions;
    var W = 760, laneH = 70, H = laneH * ks.length + 34;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (graph.width !== W * dpr || graph.height !== H * dpr) { graph.width = W * dpr; graph.height = H * dpr; }
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gctx.clearRect(0, 0, W, H);
    var x0 = 150, x1 = W - 10;
    var tMax = isFinite(st.length) ? st.length : Math.max(30, app.s.t), tMin = isFinite(st.length) ? 0 : Math.max(0, app.s.t - 120);
    if (!isFinite(st.length)) tMax = Math.max(tMin + 30, app.s.t);
    var X = function (t) { return x0 + (t - tMin) / (tMax - tMin) * (x1 - x0); };
    gctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
    ks.forEach(function (k, i) {
      var cd = C[k], top = i * laneH + 6, h = laneH - 12;
      var Y = function (v) { return top + h - (Math.min(cd.max, Math.max(cd.min, v)) - cd.min) / (cd.max - cd.min) * h; };
      gctx.fillStyle = '#f7faf8'; gctx.fillRect(x0, top, x1 - x0, h);
      gctx.fillStyle = 'rgba(45, 106, 79, 0.18)'; gctx.fillRect(x0, Y(cd.hi), x1 - x0, Y(cd.lo) - Y(cd.hi));
      gctx.strokeStyle = 'rgba(45, 106, 79, 0.5)'; gctx.setLineDash([4, 4]);
      gctx.beginPath(); gctx.moveTo(x0, Y(cd.normal)); gctx.lineTo(x1, Y(cd.normal)); gctx.stroke(); gctx.setLineDash([]);
      gctx.fillStyle = '#1d2b24'; gctx.fillText(cd.name.replace(' (sugar)', ''), 6, top + h / 2 - 2);
      gctx.fillStyle = '#5b6b63'; gctx.fillText(cd.unit, 6, top + h / 2 + 13);
      gctx.strokeStyle = ['#d9480f', '#b07d00', '#1971c2', '#6f42c1'][i]; gctx.lineWidth = 2;
      gctx.beginPath();
      var started = false;
      app.history.forEach(function (r) {
        if (r.t < tMin) return;
        if (!started) { gctx.moveTo(X(r.t), Y(r[k])); started = true; } else gctx.lineTo(X(r.t), Y(r[k]));
      });
      gctx.stroke(); gctx.lineWidth = 1;
    });
    // event shading
    gctx.fillStyle = '#5b6b63';
    if (isFinite(st.length)) {
      var n = 0;
      st.events.forEach(function (ev) {
        if (ev.quiet) return;
        gctx.fillStyle = 'rgba(29, 43, 36, 0.05)';
        gctx.fillRect(X(ev.at), 0, X(ev.at + ev.dur) - X(ev.at), H - 30);
        gctx.fillStyle = '#5b6b63';
        gctx.fillText(ev.label, X(ev.at), n++ % 2 ? H - 2 : H - 16);
      });
    } else gctx.fillText('time →', x1 - 44, H - 6);
  }

  // ------------------------------------------------------------------ wiring
  $('pause').addEventListener('click', function () {
    if (app.phase === 'running') { app.phase = 'paused'; $('pause').textContent = '▶ Resume'; }
    else if (app.phase === 'paused') { app.phase = 'running'; $('pause').textContent = '❚❚ Pause'; }
    syncControls();
  });
  $('restart').addEventListener('click', function () { reset(false); });
  window.addEventListener('hashchange', function () { setMode(location.hash.slice(1)); });
  window.addEventListener('layerchange', function () { render(0); });
  setMode(location.hash.slice(1) || 'tutorial');
  requestAnimationFrame(frame);
})();
