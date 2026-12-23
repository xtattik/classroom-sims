// Chem Detective walkthrough: how to think through a case, for a student doing it for the first time.
(function (root) {
  'use strict';
  const F = () => root.Lesson.Fig;
  const suspects = (g, out) => ['ethanol', 'propanone', 'propanal', 'ethanoic acid', 'ethyl ethanoate'].forEach((n, i) => {
    const y = 130 + i * 90, gone = out.includes(i);
    g.box(320, y - 32, 360, 64, 12, gone ? '#1b2a3a' : '#2f6f8f'); g.text(n, 500, y, 22, gone ? '#5b6f82' : '#fff');
    if (gone) g.line([[350, y], [650, y]], '#ff8f6b', 4);
  });
  const intro = [
    { t: 'Your job', p: '<p>You are an analytical chemist. A client hands you an <b>unknown liquid</b> and a list of suspects. You must say which one it is, and <b>prove it</b>.</p><p>Every test uses up some of your <b>money</b>, <b>time</b> or <b>sample</b>, so you cannot do them all.</p>',
      fig(g) { F().flow(g, ['Read the|case', 'Order a|test', 'Cross off|suspects', 'Sign the|report'], undefined, 250); } },
    { t: 'Two kinds of test', p: '<p><b>Bench tests</b> are quick and cheap. Each answers one yes-or-no question:</p><table class="t"><tr><th>Test</th><th>A positive result means</th></tr><tr><td>NaHCO₃ fizzes</td><td>carboxylic acid</td></tr><tr><td>Sodium bubbles</td><td>alcohol or acid</td></tr><tr><td>Dichromate turns green</td><td>primary or secondary alcohol, or aldehyde</td></tr><tr><td>Tollens’ silver mirror</td><td>aldehyde</td></tr><tr><td>Two layers with water</td><td>ester</td></tr></table><p><b>Instruments</b> (IR, mass spec, NMR) cost more and tell you much more. Each has its own lab if you need to learn to read it.</p>',
      fig(g) { F().flow(g, ['Bench test:|cheap, fast,|one clue', 'Instrument:|dear, slower,|many clues'], undefined, 250); } },
    { t: 'Worked case: the suspects', p: '<p>Five suspects. A good first test <b>splits them roughly in half</b>, so that either answer removes several.</p>', fig(g) { suspects(g, []); } },
    { t: 'First test: warm with dichromate', p: '<p>It stays <b>orange</b>. So the liquid is not something that can be oxidised: ethanol and propanal are out.</p><p>Cost so far: $10.</p>',
      fig(g) { suspects(g, [0, 2]); },
      ask: ['Three remain: propanone, ethanoic acid, ethyl ethanoate. Which cheap test would pick out the acid?', ['Tollens’ reagent', 'Add NaHCO₃', 'Dichromate again'], 1, 'Only the acid fizzes with hydrogencarbonate.'] },
    { t: 'Second test: NaHCO₃', p: '<p><b>No bubbles.</b> Not the acid. Cost so far: $18.</p><p>Two left: propanone and ethyl ethanoate.</p>', fig(g) { suspects(g, [0, 2, 3]); } },
    { t: 'Third test: mix with water', p: '<p>It <b>mixes completely</b>. An ester would leave two layers, so it is <b>propanone</b>. Total: $23.</p><p>Or you could have paid $60 for an IR spectrum. Which is right depends on the client.</p>',
      fig(g) { suspects(g, [0, 2, 3, 4]); } },
    { t: 'How sure must you be?', p: '<p><b>Business check:</b> ruling out the other suspects is enough.<br><b>Pollution report:</b> also at least one instrument result on file.<br><b>Court evidence:</b> two different instruments, and 1.0 mL of sample left for the defence to re-test.</p><p>Plan for the standard <b>before</b> you use up your sample.</p>',
      fig(g) { F().flow(g, ['Business|rule out', 'Pollution|+ 1 instrument', 'Court|+ 2 instruments|and keep sample'], undefined, 250); },
      ask: ['In a court case, you have ruled out every other suspect with bench tests alone. Is the report sound?', ['Yes', 'No'], 1, 'The court also needs two instrument results.'] },
  ];
  root.DetectiveLessons = { intro };
})(window);
