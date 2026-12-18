"""Perform mode, driven the way a student would drive it, in a real browser."""
import re
from collections import Counter
from pathlib import Path

import pytest

FORBIDDEN_TEXT = re.compile(r'\b(warn\w*|errors?|wrong|mistakes?|careful\w*|hint|tip|oops|incorrect)\b', re.I)
FORBIDDEN_CLASS = re.compile(r'(warn|error|wrong|mistake|careful|hint|tip)', re.I)
BAD_NUMBER_WORDS = re.compile(r'NaN|Infinity|undefined|\[object|\bnull\b', re.I)

# The lab code picks the unknown acid and base, so their answer boxes are found by pattern.
ACID_BOX = re.compile(r'^Concentration of the (hydrochloric|nitric|sulfuric) acid \(mol/L\)$')
BASE_BOX = re.compile(r'^Concentration of the (sodium|potassium) hydroxide \(mol/L\)$')

SNAPSHOT = """() => {
  const clone = document.body.cloneNode(true);
  clone.querySelectorAll('[data-observed]').forEach(e => { e.textContent = '*'; });
  clone.querySelectorAll('script,style').forEach(e => e.remove());
  const classes = new Set();
  document.querySelectorAll('[class]').forEach(e => e.classList.forEach(c => classes.add(c)));
  document.querySelectorAll('svg *').forEach(e => { const c = e.getAttribute('class'); if (c) c.split(' ').forEach(x => classes.add(x)); });
  const controls = [...document.querySelectorAll('button,input,select,textarea')].map(e =>
    [e.tagName, e.getAttribute('aria-label') || (e.labels && e.labels[0] && e.labels[0].textContent) || e.textContent.trim(), e.disabled]);
  const aria = [...document.querySelectorAll('[aria-live],[aria-invalid],[aria-disabled]')].map(e =>
    [e.id, e.getAttribute('aria-live'), e.getAttribute('aria-invalid'), e.getAttribute('aria-disabled')]);
  const h2 = document.querySelector('h2');
  const phase = (h2 ? h2.textContent : '') + '|' + document.querySelectorAll('table.results tbody tr').length + '|' + document.querySelectorAll('table.results input:not(:disabled)').length;
  return {text: clone.textContent.replace(/\\s+/g, ' ').trim(), classes: [...classes].sort(), controls, aria, phase};
}"""


class Driver:
    def __init__(self, page, keyboard=False):
        self.page, self.keyboard = page, keyboard
        self.boundaries = {}
        self.trail = {}                 # (action, nth time it was done) -> what the page looked like just after
        self.counts = Counter()

    # ---- the controls, by their accessible names -----------------------------------------------
    def radio(self, group, option):
        control = self.page.get_by_role('group', name=group).get_by_label(option, exact=True)
        if self.keyboard:
            control.focus()
            self.page.keyboard.press('Space')
        else:
            control.check()
        self.look(group)               # keyed by the question, not the answer, so two runs line up

    def click(self, name):
        button = self.page.get_by_role('button', name=name, exact=True)
        if self.keyboard:
            button.focus()
            self.page.keyboard.press('Enter')
        else:
            button.click()
        self.look(name)

    def fill(self, label, text):
        box = self.page.get_by_label(label, exact=True)
        box.focus()
        if self.keyboard:
            self.page.keyboard.press('Control+A')
            self.page.keyboard.type(text)
        else:
            box.fill(text)
        self.look('fill ' + getattr(label, 'pattern', label))

    def look(self, action=None):
        """After every action: nothing in the page may hint at a mistake, and no number may be broken."""
        snap = self.page.evaluate(SNAPSHOT)
        if action is not None:
            here = (action, snap['phase'])      # the same action in the same phase of the lab
            self.counts[here] += 1
            self.trail[(here, self.counts[here])] = snap
        assert not FORBIDDEN_TEXT.search(snap['text']), FORBIDDEN_TEXT.search(snap['text']).group(0)
        assert not [c for c in snap['classes'] if FORBIDDEN_CLASS.search(c)]
        assert not BAD_NUMBER_WORDS.search(snap['text'])
        return snap

    def fill_to_mark(self, key='level', over_ml=0):
        """Add water the way a careful student does: big pours, then 1 mL, 0.2 mL and drops as the mark gets near.
        The flask starts at a different level for each lab code, so the saved state says how far there is to go."""
        read = lambda: self.page.evaluate("""key => {
          for (const k of Object.keys(localStorage)) {
            if (!k.endsWith(':state')) continue;
            const s = JSON.parse(localStorage.getItem(k));
            if (s && typeof s[key] === 'number') return s[key];
          }
          return null;
        }""", key)
        level = read()
        if level is None:                                   # nothing saved yet: starting the flask saves the state
            self.click('Start the flask again')
            level = read()
        assert level is not None
        left = round((250 + over_ml - level) * 100)          # in hundredths of a millilitre
        for step, name in ((500, 'Add 5 mL'), (100, 'Add 1 mL'), (20, 'Add 0.2 mL'), (5, 'Add 1 drop')):
            while left >= step:
                self.click(name)
                left -= step

    def boundary(self, name):
        self.boundaries[name] = self.look()

    def reading(self):
        return float(re.search(r'[\d.]+', self.page.locator('#burette-reading').inner_text())[0])

    def colour(self):
        return self.page.locator('#flask-colour').get_attribute('data-colour')

    def at_end(self, start):
        """A student stops when the colour has changed for good: past the start colour, and not just a fading pink."""
        return self.colour() not in (start, 'faint pink')

    # ---- the stages ------------------------------------------------------------------------------
    def make_standard(self, substance, dry, mass, rinse, extra_ml):
        self.radio('Substance for the standard solution', substance)
        self.radio('Dry the solid first?', dry)
        self.fill('Mass to weigh (g)', mass)
        self.click('Weigh')
        self.radio('Rinse the beaker into the flask?', rinse)
        self.fill_to_mark(over_ml=extra_ml)
        self.click('Stopper and mix')
        self.click('Continue')
        self.boundary('glassware 2')

    def glassware(self, burette, funnel, air, pipette, flask, indicator, name):
        self.radio('Rinse the burette with', burette)
        self.radio('After filling the burette, remove the funnel?', funnel)
        self.radio('Run titrant through the nozzle to remove air?', air)
        self.radio('Rinse the pipette with', pipette)
        self.radio('Rinse the conical flask with', flask)
        self.radio('Indicator', indicator)
        self.click('Set up the titration')
        self.boundary(name)

    def run_titration(self, row, target=None):
        steps = 0
        start = self.colour()
        if target is None:
            while not self.at_end(start) and steps < 80:
                self.click('Add 1.00 mL')
                steps += 1
        else:
            while self.reading() < target - 2.0 and steps < 80:
                self.click('Add 1.00 mL')
                steps += 1
            while self.reading() < target - 0.35 and not self.at_end(start) and steps < 120:
                self.click('Add 0.10 mL')
                steps += 1
            while not self.at_end(start) and steps < 160:
                self.click('Add 1 drop (0.05 mL)')
                steps += 1
        assert self.at_end(start), 'the indicator never reached its end colour'
        final = self.reading()
        self.click('Finish this titration')
        self.fill(f'{row} initial reading (mL)', '0.00')
        self.fill(f'{row} final reading (mL)', f'{final:.2f}')
        return final

    def titrations(self, name):
        rough = self.run_titration('Rough')
        self.click('Start another titration')
        self.run_titration('Trial 1', target=rough)
        self.click('Continue')
        self.boundary(name)

    def answers(self, standard, hcl, naoh):
        self.fill('Concentration of your standard solution (mol/L)', standard)
        self.fill(ACID_BOX, hcl)
        self.fill(BASE_BOX, naoh)
        self.boundary('answers')


def begin(page, url):
    page.goto(url.split('#')[0])      # the start screen, as a student first sees it
    page.get_by_label('Lab code').fill('perform-test')
    page.get_by_role('button', name='Perform a titration').click()


CAREFUL = dict(substance='Anhydrous sodium carbonate', dry='Yes', mass='1.325', rinse='Yes', extra_ml=0)
MISTAKES = dict(substance='Anhydrous sodium carbonate', dry='Yes', mass='1.325', rinse='Yes', extra_ml=1)


def whole_run(page, url, mistakes, keyboard):
    d = Driver(page, keyboard)
    begin(page, url)
    d.make_standard(**(MISTAKES if mistakes else CAREFUL))
    if mistakes:
        d.glassware('Distilled water', 'No', 'Yes', 'The solution it will deliver', 'Distilled water', 'Phenolphthalein', 'bench 2')
    else:
        d.glassware('The solution it will hold', 'Yes', 'Yes', 'The solution it will deliver', 'Distilled water', 'Methyl orange', 'bench 2')
    d.titrations('glassware 3')
    d.glassware('The solution it will hold', 'Yes', 'Yes', 'The solution it will deliver', 'Distilled water', 'Phenolphthalein', 'bench 3')
    d.titrations('answers screen')
    d.answers('0.05000', '0,1068', '0.1 mol/L')
    return d


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 800})
    page = context.new_page()
    page.set_default_timeout(8000)
    page.problems = []
    page.on('pageerror', lambda e: page.problems.append(str(e)))
    yield page
    context.close()


def url_of(titration_file):
    return Path(titration_file).resolve().as_uri() + '#perform'


def test_a_whole_careful_run_works_from_the_keyboard(titration_file, page):
    d = whole_run(page, url_of(titration_file), mistakes=False, keyboard=True)
    assert page.get_by_role('button', name='Submit my answers').is_enabled()
    assert page.problems == []
    assert set(d.boundaries) == {'glassware 2', 'bench 2', 'glassware 3', 'bench 3', 'answers screen', 'answers'}


def test_the_page_looks_the_same_whatever_the_student_chose(titration_file, browser):
    """Review Focus 1: nothing but the student's own choices and observations differs between runs."""
    runs = []
    for mistakes in (False, True):
        context = browser.new_context(viewport={'width': 1280, 'height': 800})
        page = context.new_page()
        page.set_default_timeout(8000)
        d = whole_run(page, url_of(titration_file), mistakes=mistakes, keyboard=not mistakes)
        runs.append((d.boundaries, d.trail))
        context.close()
    (careful, careful_trail), (flawed, flawed_trail) = runs
    for name in careful:
        assert careful[name]['text'] == flawed[name]['text'], name
        assert careful[name]['classes'] == flawed[name]['classes'], name
        assert careful[name]['controls'] == flawed[name]['controls'], name
        assert careful[name]['aria'] == flawed[name]['aria'], name
    shared = set(careful_trail) & set(flawed_trail)
    assert len(shared) > 60, len(shared)          # the comparison must not be empty
    for key in sorted(shared):
        for part in ('text', 'classes', 'controls', 'aria'):
            assert careful_trail[key][part] == flawed_trail[key][part], (key, part)


def test_a_whole_run_fits_a_phone(titration_file, browser):
    context = browser.new_context(viewport={'width': 360, 'height': 700})
    page = context.new_page()
    page.set_default_timeout(8000)
    d = Driver(page)
    begin(page, url_of(titration_file))
    widths = []
    original = d.boundary
    d.boundary = lambda name: (widths.append(page.evaluate('document.documentElement.scrollWidth')), original(name))
    d.make_standard(**CAREFUL)
    d.glassware('The solution it will hold', 'Yes', 'Yes', 'The solution it will deliver', 'Distilled water', 'Methyl orange', 'bench 2')
    d.titrations('glassware 3')
    d.glassware('The solution it will hold', 'Yes', 'Yes', 'The solution it will deliver', 'Distilled water', 'Phenolphthalein', 'bench 3')
    d.titrations('answers screen')
    assert max(widths) <= 360, widths
    context.close()


def test_every_control_can_be_reached_with_the_tab_key(titration_file, page):
    begin(page, url_of(titration_file))
    names = set()
    for _ in range(60):
        page.keyboard.press('Tab')
        names.add(page.evaluate("document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim() || document.activeElement.id"))
    assert 'Weigh' in names and 'Add 5 mL' in names and 'Stopper and mix' in names


def test_weighing_nothing_gets_a_plain_message(titration_file, page):
    begin(page, url_of(titration_file))
    d = Driver(page)
    for text in ['0', '-1', 'abc', '', '1e999']:
        d.fill('Mass to weigh (g)', text)
        d.click('Weigh')
        assert page.locator('[data-for="mass"]').inner_text().strip() != ''
        assert page.get_by_role('button', name='Continue').is_disabled()


def test_answers_and_readings_accept_commas_and_units_and_refuse_nonsense(titration_file, page):
    d = whole_run(page, url_of(titration_file), mistakes=False, keyboard=False)
    box = ACID_BOX
    for text, ok in [('0,1068', True), ('0.1068 mol/L', True), ('0.1068', True), ('', False), ('abc', False),
                     ('-5', False), ('1e999', False), ('0', False)]:
        d.fill(box, text)
        message = page.locator('[data-for="hcl"]').inner_text().strip()
        if ok:
            assert message == '', (text, message)
        elif text:
            assert 'Enter a number such as 0.1068' in message, (text, message)
        assert not BAD_NUMBER_WORDS.search(page.inner_text('body')), text
    d.fill(box, '0.1068')
    assert page.get_by_role('button', name='Submit my answers').is_enabled()
    d.fill(box, 'abc')
    assert page.get_by_role('button', name='Submit my answers').is_disabled()


def test_a_reading_box_refuses_nonsense_too(titration_file, page):
    begin(page, url_of(titration_file))
    d = Driver(page)
    d.make_standard(**CAREFUL)
    d.glassware('The solution it will hold', 'Yes', 'Yes', 'The solution it will deliver', 'Distilled water', 'Methyl orange', 'bench 2')
    d.click('Add 1.00 mL')
    d.click('Finish this titration')
    d.fill('Rough final reading (mL)', 'abc')
    assert 'Enter a number such as 12.35' in page.locator('[data-for="Rough final reading (mL)"]').inner_text()
    assert page.get_by_role('button', name='Continue').is_disabled()


def test_running_out_of_titrant_says_so_and_offers_a_refill(titration_file, page):
    begin(page, url_of(titration_file))
    d = Driver(page)
    d.make_standard(**CAREFUL)
    d.glassware('The solution it will hold', 'Yes', 'Yes', 'The solution it will deliver', 'Distilled water', 'Bromothymol blue', 'bench 2')
    for _ in range(52):
        page.get_by_role('button', name='Add 1.00 mL', exact=True).click()
    assert 'Burette ran out' in page.inner_text('body')
    assert d.reading() <= 50.0
    page.get_by_role('button', name='Refill the burette', exact=True).click()
    assert d.reading() == 0.0
    assert 'Burette ran out' not in page.inner_text('body')


def test_colours_are_given_in_words(titration_file, page):
    begin(page, url_of(titration_file))
    d = Driver(page)
    d.make_standard(**CAREFUL)
    d.glassware('The solution it will hold', 'Yes', 'Yes', 'The solution it will deliver', 'Distilled water', 'Methyl orange', 'bench 2')
    live = page.locator('#flask-colour')
    assert live.get_attribute('aria-live') == 'polite'
    assert 'yellow' in live.inner_text()


def test_progress_survives_a_reload_and_a_new_code_starts_again(titration_file, page):
    begin(page, url_of(titration_file))
    d = Driver(page)
    d.radio('Substance for the standard solution', 'Sodium hydroxide pellets')
    page.reload()
    assert page.get_by_role('group', name='Substance for the standard solution').get_by_label('Sodium hydroxide pellets', exact=True).is_checked()
    page.get_by_role('button', name='Start again').click()
    assert not page.get_by_role('group', name='Substance for the standard solution').get_by_label('Sodium hydroxide pellets', exact=True).is_checked()


SEEDS = {
    'wrong stage': {'code': 'seed', 'stage': 9},
    'picks gone': {'code': 'seed', 'stage': 2, 'picks': None},
    'no runs': {'code': 'seed', 'stage': 2, 'glassDone': {'2': True, '3': False}},
    'just a number': 7,
    'an array': [1, 2, 3],
}


@pytest.mark.parametrize('mode', ['perform', 'learn'])
@pytest.mark.parametrize('name', sorted(SEEDS))
def test_saved_state_of_the_wrong_shape_never_blanks_the_lab(titration_file, browser, mode, name):
    import json as _json
    context = browser.new_context(viewport={'width': 1000, 'height': 800})
    context.add_init_script(
        "try { if (!localStorage.getItem('seeded')) {"
        f"localStorage.setItem('virtuallab:titration:{mode}:code', JSON.stringify('seed'));"
        f"localStorage.setItem('virtuallab:titration:{mode}:state', {_json.dumps(_json.dumps(SEEDS[name]))});"
        "localStorage.setItem('seeded', '1'); } } catch (e) {}")
    page = context.new_page()
    page.set_default_timeout(8000)
    problems = []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.goto(url_of(titration_file).split('#')[0] + '#' + mode)
    page.get_by_role('button', name='Back to start').wait_for()
    page.get_by_role('button', name='Start again').wait_for()
    assert page.get_by_role('heading', level=2).first.is_visible()
    assert problems == []
    context.close()


def test_saved_keys_belong_to_this_lab(titration_file, page):
    begin(page, url_of(titration_file))
    Driver(page).radio('Substance for the standard solution', 'Sodium hydroxide pellets')
    keys = page.evaluate('Object.keys(localStorage)')
    assert keys and all(k.startswith('virtuallab:titration:') for k in keys), keys


def test_the_balance_shows_close_to_the_mass_aimed_for_and_the_plan_names_the_acid(titration_file, page):
    begin(page, url_of(titration_file))
    plan = page.locator('p.plan').inner_text()
    assert 'about 0.1 mol' in plan and '20 and 30 mL' in plan and '25.00 mL' in plan
    d = Driver(page)
    shown = set()
    for _ in range(4):
        d.fill('Mass to weigh (g)', '1.300')
        d.click('Weigh')
        grams = float(page.locator('output.balance').inner_text().split()[0])
        assert 1.248 <= grams <= 1.352, grams
        shown.add(grams)
    assert len(shown) > 1, 'weighing again should not give exactly the same reading'


@pytest.mark.parametrize('code, acid, base', [('a', 'sulfuric acid', 'sodium hydroxide'), ('d', 'nitric acid', 'potassium hydroxide')])
def test_the_lab_code_picks_the_unknown_acid_and_base(titration_file, page, code, acid, base):
    page.goto(url_of(titration_file).split('#')[0])
    page.get_by_label('Lab code').fill(code)
    page.get_by_role('button', name='Perform a titration').click()
    assert acid in page.locator('p.plan').inner_text()
    progress = page.locator('ol.progress').inner_text()
    assert f'Standardise the {acid}' in progress and f'concentration of the {base}' in progress


def test_the_volumetric_flask_has_a_zoomed_neck_and_is_stoppered_when_mixed(titration_file, page):
    begin(page, url_of(titration_file))
    flask = page.locator('svg.volumetric')
    assert 'Zoomed in' in flask.text_content()
    assert 'stoppered' not in flask.get_attribute('aria-label')
    d = Driver(page)
    d.fill_to_mark()
    d.click('Stopper and mix')
    assert 'stoppered' in page.locator('svg.volumetric').get_attribute('aria-label')
    d.click('Start the flask again')
    assert 'stoppered' not in page.locator('svg.volumetric').get_attribute('aria-label')


def test_the_stage_pictures_draw_and_the_room_light_is_remembered(titration_file, page):
    begin(page, url_of(titration_file))
    d = Driver(page)
    d.make_standard(**CAREFUL)
    assert page.locator('.glass-stage canvas').count() == 1
    assert 'An empty burette' in page.locator('.glass-stage').get_attribute('aria-label')
    d.radio('Rinse the burette with', 'Distilled water')
    assert 'streaks' in page.locator('.glass-stage').get_attribute('aria-label')
    page.get_by_role('button', name='Replay the set-up').click()
    page.get_by_role('button', name='Room light: Dim').click()
    assert 'light' in page.locator('.glass-stage').get_attribute('class').split()
    page.reload()
    assert 'light' in page.locator('.glass-stage').get_attribute('class').split()
    assert all(k.startswith('virtuallab:titration:') for k in page.evaluate('Object.keys(localStorage)'))
    assert page.problems == []


def test_the_flask_never_reaches_the_mark_with_big_pours_alone(titration_file, page):
    """The start level depends on the lab code, and 5 mL pours always stop short of the mark or overshoot it."""
    begin(page, url_of(titration_file))
    d = Driver(page)
    level = lambda: page.evaluate("JSON.parse(localStorage.getItem('virtuallab:titration:perform:state')).level")
    d.click('Start the flask again')                        # saves the fresh state
    start = level()
    assert 235.3 < start < 238.6 and (250 - start) % 5 > 0.04
    d.click('Add 5 mL'); d.click('Add 5 mL')
    assert level() < 249.9
    d.click('Start the flask again')
    assert abs(level() - start) < 1e-9


def test_the_plan_is_built_from_the_students_own_choices_and_never_checked(titration_file, page):
    begin(page, url_of(titration_file))
    acid = page.locator('.plan[data-plan]').get_attribute('data-plan')
    formula = {'hcl': 'HCl', 'hno3': 'HNO₃', 'h2so4': 'H₂SO₄'}[acid]
    page.get_by_role('group', name='Substance for the standard solution').get_by_label('Sodium hydroxide pellets', exact=True).check()
    text = page.locator('.plan-calc').inner_text()
    assert f'n({formula}) : n(NaOH)' in text and 'MM(NaOH)' in text
    assert page.get_by_label(f'Coefficient of {formula}', exact=True).is_visible()
    page.locator('#plan-mass').fill('2.5')
    assert page.locator('#mass').input_value() == '2.5'
    assert page.locator('.coach').count() == 0                        # nothing is marked before submitting
    page.get_by_role('group', name='Substance for the standard solution').get_by_label('Concentrated hydrochloric acid', exact=True).check()
    assert page.locator('.plan-calc .equation').inner_text().endswith('?')
    page.get_by_label('Values only: just the key numbers, no steps (advanced)').check()
    assert page.locator('.plan-calc input').count() == 2
    assert page.locator('#plan-c').is_visible() and page.locator('#plan-mass').input_value() == '2.5'
    pad = page.locator('details.scratch-pad')
    pad.locator('summary').click()
    page.locator('#scratch').fill('n = CV = 0.1 x 0.025')
    page.reload()
    assert page.locator('#scratch').input_value() == 'n = CV = 0.1 x 0.025'
    assert 'spreadsheet' in pad.inner_text()
    assert page.problems == []


def test_the_review_compares_the_plan_with_the_right_one_for_the_students_choices(titration_file, page):
    begin(page, url_of(titration_file))
    acid = page.locator('.plan[data-plan]').get_attribute('data-plan')
    page.get_by_role('group', name='Substance for the standard solution').get_by_label('Anhydrous sodium carbonate', exact=True).check()
    right_mass = {'hcl': 1.32, 'hno3': 1.32, 'h2so4': 2.65}[acid]
    page.locator('#plan-nAcid').fill('0.0025')
    page.locator('#plan-mm').fill('105.99')
    page.locator('#plan-mass').fill(str(right_mass))
    page.locator('#scratch').fill('my working') if page.locator('#scratch').is_visible() else None
    state_key = page.evaluate("Object.keys(localStorage).find(k => k.endsWith(':state'))")
    page.evaluate("""key => { const s = JSON.parse(localStorage.getItem(key)); s.submitted = true; s.stage = 4; localStorage.setItem(key, JSON.stringify(s)); }""", state_key)
    page.reload()
    section = page.locator('.plan-review')
    text = section.inner_text()
    assert 'Your plan for the standard solution' in text
    assert ('Na₂CO₃ + H₂SO₄ → Na₂SO₄ + H₂O + CO₂' if acid == 'h2so4' else 'Na₂CO₃ + 2') in text
    rows = section.locator('tbody tr')
    assert rows.count() == 6
    assert 'matches' in rows.nth(0).inner_text() and 'matches' in rows.nth(5).inner_text()
    assert 'left blank' in rows.nth(1).inner_text()
    assert 'mL of 0.1 mol/L acid' in text
    assert page.problems == []
