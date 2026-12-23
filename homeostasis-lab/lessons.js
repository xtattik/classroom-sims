// Homeostasis walkthrough and worked examples, for a student meeting the ideas for the first time.
(function (root) {
  'use strict';
  const F = () => root.Lesson.Fig, D = () => root.Stage;
  const LOOP = ['Stimulus', 'Receptor', 'Control|centre', 'Effector', 'Response'];
  const loopBack = g => { g.line([[860, 348], [860, 420], [140, 420], [140, 348]], '#ffd166', 4, [9, 8]); g.text('the response removes the stimulus, so it switches off', 500, 450, 18, '#ffd166'); };
  function band(g, t) {
    g.box(120, 260, 760, 70, 14, '#24384c'); g.box(400, 260, 200, 70, 0, '#2f7d55');
    const v = 500 + Math.sin(t * 0.9) * 90;
    g.line([[v, 246], [v, 344]], '#fff', 6);
    g.text('safe range', 500, 370, 18, '#8fe3b0'); g.text('too low', 250, 295, 18, '#9fc6ff'); g.text('too high', 750, 295, 18, '#ffb08a');
  }

  const intro = [
    { t: 'Why does your body need to stay the same?', p: '<p>Your cells are packed with <b>enzymes</b> that only work well when conditions are just right: not too hot, not too cold, not too salty, with enough glucose for energy.</p><p>Keeping those conditions steady, while everything outside changes, is called <b>homeostasis</b>.</p>',
      fig(g, t) { g.text('body temperature, blood glucose, water, carbon dioxide…', 500, 170, 22); band(g, t); g.text('each must stay near normal', 500, 480, 22); },
      ask: ['Which of these is homeostasis?', ['Growing taller', 'Sweating so you don’t overheat', 'Learning to ride a bike'], 1, 'Sweating keeps the temperature inside you steady.'] },
    { t: 'The five parts of a response', p: '<ul><li><b>Stimulus:</b> a change.</li><li><b>Receptor:</b> detects the change.</li><li><b>Control centre:</b> decides what to do (often the brain).</li><li><b>Effector:</b> a muscle or gland that acts.</li><li><b>Response:</b> what happens.</li></ul>',
      fig(g, t) { F().flow(g, LOOP, Math.floor(t / 1.6) % 5, 250); },
      ask: ['A sweat gland is which part?', ['Receptor', 'Control centre', 'Effector'], 2, 'It is a gland that does something about the change.'] },
    { t: 'Worked example: too hot', p: '<p>You run on a hot day. Follow it through:</p><ol><li><b>Stimulus:</b> body temperature rises above 37.5 °C.</li><li><b>Receptor:</b> temperature receptors in the brain and skin.</li><li><b>Control centre:</b> the hypothalamus, in the brain.</li><li><b>Effectors:</b> sweat glands and blood vessels in the skin.</li><li><b>Response:</b> sweat evaporates, skin vessels widen, heat is lost.</li></ol>',
      fig(g) { F().flow(g, ['Too hot', 'Receptors|in skin and|brain', 'Brain|(hypothalamus)', 'Sweat glands,|skin vessels', 'You cool|down'], undefined, 250); } },
    { t: 'Negative feedback: switching off', p: '<p>Once the temperature is back to normal, the receptors stop reporting “too hot” and the sweating <b>switches off</b>.</p><p>A response that <b>reverses the change</b> that started it is called <b>negative feedback</b>. Without the switch-off you would keep sweating and end up too cold.</p>',
      fig(g) { F().flow(g, LOOP, undefined, 250); loopBack(g); },
      ask: ['You have cooled back to 37 °C. What should your sweat glands do?', ['Sweat more', 'Ease off', 'Start shivering'], 1, 'The change has been reversed, so the response stops.'] },
    { t: 'Two messengers: nerves and hormones', p: '<table class="t"><tr><th></th><th>Nerves</th><th>Hormones</th></tr><tr><th>Message</th><td>electrical signal along neurons</td><td>chemical carried in the blood</td></tr><tr><th>Speed</th><td>very fast</td><td>slower</td></tr><tr><th>Lasts</th><td>stops quickly</td><td>keeps working for a while</td></tr></table><p><b>Example:</b> blood glucose rises after lunch. The pancreas releases the hormone <b>insulin</b>, and the liver and muscles take glucose out of the blood.</p>',
      fig(g, t) { g.text('nerve: straight to the target, fast', 500, 140, 20); g.line([[150, 210], [850, 210]], '#cfe3ef', 4); g.dot(150 + ((t * 700) % 700), 210, 11, '#ffd166'); g.text('hormone: around in the blood, slower', 500, 340, 20); g.box(150, 390, 700, 60, 30, '#5a2230'); for (let i = 0; i < 6; i++) g.dot(170 + ((t * 90 + i * 115) % 660), 420, 9, '#ff9aa8'); },
      ask: ['After exercise your blood glucose is low. Which hormone releases stored glucose?', ['Insulin', 'Glucagon', 'Sweat'], 1, 'Glucagon tells the liver to release glucose. Insulin does the opposite.'] },
    { t: 'Now try it', p: '<p>Next you can:</p><ul><li>do the <b>tutorial</b> and be the control centre yourself,</li><li>measure your own <b>reaction time</b>,</li><li>build a <b>reflex arc</b> and see what happens when part of it is damaged.</li></ul>',
      fig(g) { F().lines(g, [['Tutorial: be the control centre', 240, 30], ['Reaction time: how fast are you?', 320, 30], ['Reflex arc: faster than thinking', 400, 30]]); } },
  ];

  const reactionHelp = [
    { t: 'What are you measuring?', p: '<p><b>Reaction time</b> is the time from a stimulus to your response. To catch a falling ruler the message goes:</p><p>eye → sensory neurons → <b>brain</b> (notice it, decide) → motor neurons → hand muscles.</p><p>Because your brain decides, catching a ruler is <b>not</b> a reflex.</p>', fig(g, t) { F().flow(g, ['Eye|sees it', 'Sensory|neurons', 'Brain|decides', 'Motor|neurons', 'Hand|catches'], Math.floor(t / 1.2) % 5, 260); } },
    { t: 'How to catch', p: '<ol><li>Press <b>Ready</b>.</li><li>Watch the ruler. It drops after a random wait.</li><li>Click or tap the picture (or press the space bar) to close your fingers.</li></ol><p>The number at your fingers is how far it fell. Further means slower. If the whole ruler gets past, that is a miss.</p><p>When distracted, start on the sum as soon as you press Ready: you only get 3 seconds to answer after the drop.</p>', fig(g) { F().lines(g, [['wait… drop… catch!', 320, 34, '#ffd166']]); } },
    { t: 'Worked example: distance to time', p: '<p>A ruler falls <b>20 cm</b> before it is caught.</p><ol><li>time = √(2 × distance ÷ 9.8)</li><li>distance in metres: 20 cm = 0.20 m</li><li>2 × 0.20 = 0.40</li><li>0.40 ÷ 9.8 = 0.0408</li><li>√0.0408 = <b>0.20 s</b></li></ol>', fig(g) { F().lines(g, [['t = √(2d ÷ 9.8)', 230, 36], ['= √(2 × 0.20 ÷ 9.8)', 320, 30], ['= 0.20 s', 420, 44, '#ffd166']]); } },
    { t: 'Make it a fair test', p: '<p>Do <b>five</b> catches each way and compare the <b>averages</b>. Use the same hand and the same device. Change only one thing: just watching, deciding, or distracted.</p><p>A screen adds a small delay, so compare your results with each other, and try a real ruler drop in class too.</p>', fig(g) { F().lines(g, [['change: what your brain has to do', 260, 28], ['measure: distance the ruler falls', 340, 28], ['keep the same: hand, device, person', 420, 28]]); } },
  ];

  const reflexHelp = [
    { t: 'What is a reflex?', p: '<p>A <b>reflex</b> is a fast, automatic response that protects you. You don’t decide to do it.</p><p>The path it takes is the <b>reflex arc</b>. It goes through the <b>spinal cord</b> and straight back out, without waiting for the brain.</p>', fig(g, t) { F().flow(g, ['Stimulus', 'Receptor', 'Sensory|neuron', 'Spinal|cord', 'Motor|neuron', 'Effector'], Math.floor(t / 1) % 6, 260); } },
    { t: 'Worked example: a sneeze of dust in the eye', p: '<p>Order the parts by asking “what has to happen first?”</p><ol><li><b>Stimulus:</b> dust touches the eye.</li><li><b>Receptor:</b> touch receptors on the eye’s surface.</li><li><b>Sensory neuron</b> carries the message in.</li><li><b>Interneuron</b> passes it on (for the eye it is in the brain stem, not the spinal cord).</li><li><b>Motor neuron</b> carries it out.</li><li><b>Effector:</b> eyelid muscle. <b>Response:</b> you blink.</li></ol>', fig(g) { F().flow(g, ['Dust', 'Touch|receptors', 'Sensory|neuron', 'Inter-|neuron', 'Motor|neuron', 'Eyelid|muscle', 'Blink'], undefined, 260); } },
    { t: 'Which neuron is which?', p: '<ul><li><b>Sensory neuron:</b> from receptor <b>in</b> to the spinal cord.</li><li><b>Interneuron:</b> connects them inside the spinal cord.</li><li><b>Motor neuron:</b> from the spinal cord <b>out</b> to a muscle or gland.</li></ul><p>A handy check: sensory is “sensing in”, motor makes you “move”.</p>', fig(g) { F().flow(g, ['Sensory|IN', 'Interneuron|ACROSS', 'Motor|OUT'], undefined, 260); } },
  ];

  root.HomeoLessons = { intro, reactionHelp, reflexHelp };
})(window);
