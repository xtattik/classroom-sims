// The teacher view: the true values behind a lab code. Open the file with #teacher after its address.
(function () {
  const { el, safeStore } = LabKit;

  // The advanced option: always hydrochloric acid and sodium hydroxide, then vinegar.
  function vinegarRows(code, row) {
    const careful = TitrationModel.carefulChoices(code, { vinegar: true });
    const truth = TitrationModel.unknowns(code);
    const answer = TitrationModel.studentAnswer(code, careful, 4);
    return [
      ...row('advHcl', 'Advanced (vinegar): hydrochloric acid, true concentration (mol/L)', String(truth.hclC)),
      ...row('advNaoh', 'Advanced (vinegar): sodium hydroxide, true concentration (mol/L)', String(truth.naohC)),
      ...row('vinegarC', 'Advanced (vinegar): ethanoic acid in the vinegar, true concentration (mol/L)',
        `${TitrationModel.vinegarC(code).toFixed(3)} (${(TitrationModel.vinegarC(code) * 60.05 / 10).toFixed(2)} g per 100 mL)`),
      ...row('careful4', 'Advanced (vinegar): a careful run gives for the vinegar (mol/L)', answer === null ? '' : answer.toPrecision(3)),
    ];
  }

  function teacherScreen(app) {
    const input = el('input', { id: 'teacher-code', type: 'text', value: LabApp.store('perform').get('code') || '', autocomplete: 'off' });
    const values = el('dl', { class: 'teacher-values' });

    function show() {
      const code = input.value;
      const reagents = TitrationModel.pickReagents(code);
      const r = TitrationModel.reagentsOf(reagents);
      const truth = TitrationModel.unknowns(code, reagents);
      const careful = TitrationModel.carefulChoices(code, reagents);
      const standard = TitrationModel.standard(code, careful);
      const answer2 = TitrationModel.studentAnswer(code, careful, 2);
      const answer3 = TitrationModel.studentAnswer(code, careful, 3);
      const row = (key, label, value) => [el('dt', {}, label), el('dd', {}, el('output', { 'data-key': key }, value))];
      values.replaceChildren(
        ...row('acid', 'Unknown acid', `${r.acid.name} (${r.acid.formula})`),
        ...row('base', 'Unknown base', `${r.base.name} (${r.base.formula})`),
        ...row('hclC', `Unknown ${r.acid.name}: true concentration (mol/L)`, String(truth.hclC)),
        ...row('naohC', `Unknown ${r.base.name}: true concentration (mol/L)`, String(truth.naohC)),
        ...row('assumedC', `Standard from ${careful.standard.weighedG.toFixed(3)} g of anhydrous sodium carbonate, as a student calculates it (mol/L)`, standard.assumedC.toPrecision(4)),
        ...row('trueC', 'The concentration really in that flask (mol/L)', standard.trueC.toPrecision(4)),
        ...row('careful2', `A careful run gives for the ${r.acid.name} (mol/L)`, answer2 === null ? '' : answer2.toPrecision(3)),
        ...row('careful3', `A careful run gives for the ${r.base.name} (mol/L)`, answer3 === null ? '' : answer3.toPrecision(3)),
        ...vinegarRows(code, row),
        el('dt', {}, 'Note'), el('dd', {}, 'The balance in Perform shows a little more or less than the mass a student types (up to 4% either way), so each student’s standard differs.'));
    }
    input.addEventListener('input', show);

    app.append(
      el('button', { type: 'button', onclick: () => LabApp.show('start') }, 'Back to start'),
      el('h1', {}, 'Teacher view'),
      el('p', { class: 'notice' }, 'This is not secret: a student who looks inside the file can find it. These labs are for learning and review, not for graded assessment.'),
      el('div', { class: 'field' }, el('label', { for: 'teacher-code' }, 'Lab code'), input),
      values);
    show();
  }

  LabApp.register('teacher', teacherScreen);
})();
