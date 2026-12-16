"""The back titration lab (calcium carbonate in eggshell), driven the way a student would, in a real browser."""
import csv
import io
import re
from pathlib import Path

import pytest

from test_perform import BAD_NUMBER_WORDS, FORBIDDEN_CLASS, FORBIDDEN_TEXT, SNAPSHOT

SITE_LINK = re.compile(r'https?://', re.I)
CODE = 'back-test'
STATE = "JSON.parse(localStorage.getItem('virtuallab:back-titration:perform:state'))"
CAREFUL = dict(pipette='The hydrochloric acid', flask='Distilled water', warm='Yes', cool='Yes',
               burette='The solution it will hold', funnel='Yes', air='Yes', indicator='Phenolphthalein')


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    page = context.new_page()
    page.set_default_timeout(8000)
    page.problems = []
    page.on('pageerror', lambda e: page.problems.append(str(e)))
    page.on('console', lambda m: page.problems.append(m.text) if m.type == 'error' else None)
    yield page
    context.close()


class Student:
    def __init__(self, page):
        self.page = page

    def look(self):
        """Perform screens never hint at a mistake, and no number is ever broken."""
        snap = self.page.evaluate(SNAPSHOT)
        assert not FORBIDDEN_TEXT.search(snap['text']), FORBIDDEN_TEXT.search(snap['text']).group(0)
        assert not [c for c in snap['classes'] if FORBIDDEN_CLASS.search(c)]
        assert not BAD_NUMBER_WORDS.search(snap['text'])

    def radio(self, group, option):
        self.page.get_by_role('group', name=group, exact=True).get_by_label(option, exact=True).check()
        self.look()

    def click(self, name):
        self.page.get_by_role('button', name=name, exact=True).click()
        self.look()

    def fill(self, label, text):
        self.page.get_by_label(label, exact=True).fill(text)
        self.look()

    def colour(self):
        return self.page.locator('#flask-colour').get_attribute('data-colour')

    def reading(self):
        return float(re.search(r'[\d.]+', self.page.locator('#burette-reading').inner_text())[0])

    def set_up(self, **picks):
        p = {**CAREFUL, **picks}
        self.radio('Rinse the pipette for the HCl with', p['pipette'])
        self.radio('Rinse the conical flasks with', p['flask'])
        self.radio('Warm the flask gently until the fizzing stops?', p['warm'])
        self.radio('Cool the flask to room temperature before titrating?', p['cool'])
        self.radio('Rinse the burette with', p['burette'])
        self.radio('After filling the burette, remove the funnel?', p['funnel'])
        self.radio('Run titrant through the nozzle to remove air?', p['air'])
        self.radio('Indicator', p['indicator'])
        self.click('Go to the bench')

    def do_sample(self, number, mass):
        self.fill('Mass of eggshell to weigh (g)', mass)
        self.click('Weigh')
        self.click('Add the HCl')
        start = self.colour()
        steps = 0
        while self.colour() == start and steps < 60:
            self.click('Add 1.00 mL')
            steps += 1
        if self.reading() > 0:                       # back up and approach the end point drop by drop
            target = self.reading() - 1.0
            self.click('Refill the burette')
            while self.reading() < target - 0.2:
                self.click('Add 1.00 mL') if self.reading() < target - 1.2 else self.click('Add 0.10 mL')
            while self.colour() == start:
                self.click('Add 1 drop (0.05 mL)')
        final = self.reading()
        self.click('Finish this titration')
        self.fill(f'Sample {number} initial reading (mL)', '0.00')
        self.fill(f'Sample {number} final reading (mL)', f'{final:.2f}')
        return final


def begin(page, back_file):
    page.goto(Path(back_file).resolve().as_uri())
    page.get_by_label('Lab code').fill(CODE)
    page.get_by_role('button', name='Start the back titration').click()


def full_run(page, back_file, masses=('0.400', '0.400', '0.400'), **picks):
    s = Student(page)
    begin(page, back_file)
    s.set_up(**picks)
    for i, mass in enumerate(masses, start=1):
        if i > 1:
            s.click('Weigh another sample')
        s.do_sample(i, mass)
    s.click('Continue')
    answer = page.evaluate(f"BackModel.studentAnswer({STATE}.code, BackLab.buildChoices({STATE})).mean")
    s.fill('Calcium carbonate in the eggshell (% by mass)', f'{answer:.1f}')
    page.get_by_label('Working', exact=True).fill('n(HCl) added - n(NaOH) = n(HCl) reacted')
    return s, answer


def test_the_file_is_self_contained_small_and_opens_offline(back_file, browser):
    text = back_file.read_text(encoding='utf-8')
    assert back_file.stat().st_size < 500 * 1024
    outside = [line for line in text.splitlines() if SITE_LINK.search(line) and 'site-link' not in line and 'xml-namespace' not in line]
    assert outside == []
    context = browser.new_context(offline=True)
    context.route(re.compile(r'^(?!file:|data:|blob:)'), lambda route: route.abort())
    page = context.new_page()
    problems = []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.goto(Path(back_file).resolve().as_uri())
    assert page.get_by_role('button', name='Start the back titration').is_visible()
    assert problems == []
    context.close()


def test_the_set_up_screen_gives_the_concentrations_and_the_planning_task(back_file, page):
    begin(page, back_file)
    plan = page.locator('p.plan').inner_text()
    given = page.evaluate(f"BackModel.givens('{CODE}')")
    assert f"{given['hclC']:.4f}" in plan and f"{given['naohC']:.4f}" in plan
    assert '15 and 35 mL' in plan and 'excess' in plan
    assert page.get_by_role('button', name='Go to the bench').is_disabled()


def test_a_careful_run_comes_close_and_the_review_finds_nothing_that_affected_it(back_file, page):
    s, answer = full_run(page, back_file)
    truth = page.evaluate(f"BackModel.givens('{CODE}').percent")
    assert abs(answer - truth) < 0.6
    s.click('Submit my answer')
    assert page.locator('table.summary').inner_text().count(f'{truth:.1f}') >= 1
    assert page.locator('li.decision', has_text='Affected your result').count() == 0
    assert page.locator('table.readings tbody tr').count() == 3
    assert page.problems == []


def test_too_much_eggshell_and_no_warming_are_explained_in_the_review(back_file, page):
    s, _ = full_run(page, back_file, masses=('0.600', '0.400'), warm='No')
    assert 'white solid' not in page.inner_text('body')        # the answer screen: observations were on the bench
    s.click('Submit my answer')
    excess = page.locator('li.decision', has_text='was the HCl in excess')
    assert 'Affected your result' in excess.inner_text() and 'limiting reagent' in excess.inner_text()
    warmed = page.locator('li.decision', has_text='Warming until the fizzing stopped')
    assert 'Affected your result' in warmed.inner_text() and re.search(r'\d+\.\d percentage points low', warmed.inner_text())
    assert page.problems == []


def test_the_flask_shows_leftover_solid_when_the_acid_runs_out(back_file, page):
    s = Student(page)
    begin(page, back_file)
    s.set_up()
    s.fill('Mass of eggshell to weigh (g)', '0.700')
    s.click('Weigh')
    s.click('Add the HCl')
    assert 'white solid is still in the flask' in page.locator('[data-observed="flask-contents"]').inner_text()


def test_the_balance_varies_and_weighing_nothing_gets_a_plain_message(back_file, page):
    s = Student(page)
    begin(page, back_file)
    s.set_up()
    seen = set()
    for _ in range(3):
        s.fill('Mass of eggshell to weigh (g)', '0.400')
        s.click('Weigh')
        grams = float(page.locator('output.balance').inner_text().split()[0])
        assert 0.384 <= grams <= 0.416
        seen.add(grams)
    assert len(seen) > 1
    s.fill('Mass of eggshell to weigh (g)', 'abc')
    s.click('Weigh')
    assert 'Enter a mass above zero' in page.locator('[data-for="mass"]').inner_text()
    assert page.get_by_role('button', name='Add the HCl').is_disabled()


def test_the_spreadsheet_has_the_samples_and_the_decisions(back_file, page):
    s, _ = full_run(page, back_file, masses=('0.400',))
    s.click('Submit my answer')
    with page.expect_download() as info:
        page.get_by_role('button', name='Download results (CSV)').click()
    rows = list(csv.reader(io.StringIO(Path(info.value.path()).read_text(encoding='utf-8-sig'))))
    assert ['Lab code', CODE] in rows
    assert any(r[:1] == ['1'] and len(r) == 5 for r in rows)
    assert any(r and r[0] == 'Warming until the fizzing stopped' for r in rows)


def test_progress_survives_a_reload(back_file, page):
    s = Student(page)
    begin(page, back_file)
    s.radio('Indicator', 'Phenolphthalein')
    page.reload()
    assert page.get_by_role('group', name='Indicator').get_by_label('Phenolphthalein').is_checked()


def test_the_teacher_view_shows_the_true_values(back_file, page):
    page.goto(Path(back_file).resolve().as_uri() + '#teacher')
    page.get_by_label('Lab code').fill(CODE)
    given = page.evaluate(f"BackModel.givens('{CODE}')")
    assert page.locator('output[data-key="percent"]').inner_text() == f"{given['percent']:.1f}"
    careful = float(page.locator('output[data-key="careful"]').inner_text())
    assert abs(careful - given['percent']) < 0.3


def test_no_sideways_scrolling_on_a_phone(back_file, browser):
    context = browser.new_context(viewport={'width': 360, 'height': 700})
    page = context.new_page()
    page.goto(Path(back_file).resolve().as_uri())
    page.get_by_label('Lab code').fill(CODE)
    page.get_by_role('button', name='Start the back titration').click()
    assert page.evaluate('document.documentElement.scrollWidth') <= 360
    context.close()


def test_check_your_working_appears_only_after_submitting(back_file, page):
    s, answer = full_run(page, back_file)
    assert 'Check your working' not in page.inner_text('body')
    s.click('Submit my answer')
    check = page.locator('details.working-check')
    assert check.count() == 1
    assert check.get_attribute('open') is None
    check.locator('summary').click()
    assert check.locator('h4').count() == 3
    average = float(re.search(r'Average of your samples: ([\d.]+)%', check.inner_text()).group(1))
    assert abs(average - answer) < 0.15, (average, answer)
    assert page.problems == []
