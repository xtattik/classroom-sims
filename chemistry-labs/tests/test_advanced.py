"""The advanced option: standardise HCl, then NaOH, then dilute vinegar and titrate it. Driven in a real browser."""
import re
from pathlib import Path

import pytest

from test_perform import Driver, ACID_BOX, BASE_BOX

CODE = 'vinegar-test'
VINEGAR_BOX = 'Concentration of ethanoic acid in the vinegar, before dilution (mol/L)'
STATE = "JSON.parse(localStorage.getItem('virtuallab:titration:advanced:state'))"


class VinegarDriver(Driver):
    def at_end(self, start):
        """With a weak acid in the flask the end point is the first lasting faint pink, so stop at any change."""
        return self.colour() != start if self.step == 4 else super().at_end(start)


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    page = context.new_page()
    page.set_default_timeout(8000)
    page.problems = []
    page.on('pageerror', lambda e: page.problems.append(str(e)))
    yield page
    context.close()


def start(page, titration_file):
    page.goto(Path(titration_file).resolve().as_uri())
    page.get_by_label('Lab code').fill(CODE)
    page.get_by_role('button', name='Advanced: vinegar').click()


GOOD_GLASS = ('The solution it will hold', 'Yes', 'Yes', 'The solution it will deliver', 'Distilled water')


def advanced_run(page, titration_file, vinegar_indicator='Phenolphthalein', volumetric='Distilled water'):
    d = VinegarDriver(page)
    d.step = 2
    start(page, titration_file)
    d.make_standard(substance='Anhydrous sodium carbonate', dry='Yes', mass='1.325', rinse='Yes', extra_ml=0)
    d.glassware(*GOOD_GLASS, 'Methyl orange', 'bench 2')
    d.titrations('glassware 3')
    d.step = 3
    d.glassware(*GOOD_GLASS, 'Phenolphthalein', 'bench 3')
    d.titrations('glassware 4')
    d.step = 4
    assert page.get_by_role('button', name='Set up the titration').is_disabled()
    d.radio('Rinse the pipette for the vinegar with', 'Vinegar')
    d.radio('Rinse the volumetric flask with', volumetric)
    for _ in range(3):
        d.click('Add 5 mL')
    d.click('Stopper and mix')
    d.glassware(*GOOD_GLASS, vinegar_indicator, 'bench 4')
    d.titrations('answers screen')
    return d


def fill_answers_from_model(page, d):
    """Type the answers a student's own readings give, as the model works them out."""
    answers = page.evaluate(f"""() => {{ const s = {STATE}; const c = LabPerform.buildChoices(s);
      return [TitrationModel.standard(s.code, c).assumedC, ...[2, 3, 4].map(n => TitrationModel.studentAnswer(s.code, c, n))]; }}""")
    d.fill('Concentration of your standard solution (mol/L)', f'{answers[0]:.5f}')
    d.fill(ACID_BOX, f'{answers[1]:.4f}')
    d.fill(BASE_BOX, f'{answers[2]:.4f}')
    d.fill(VINEGAR_BOX, f'{answers[3]:.3f}')
    return answers


def test_the_start_screen_offers_the_advanced_option(titration_file, page):
    start(page, titration_file)
    assert page.get_by_role('heading', level=1).inner_text() == 'Advanced: the ethanoic acid in vinegar'
    progress = page.locator('ol.progress').inner_text()
    assert 'Standardise the sodium hydroxide' in progress and 'Dilute the vinegar' in progress


def test_a_whole_careful_vinegar_run_comes_close_to_the_true_value(titration_file, page):
    d = advanced_run(page, titration_file)
    answers = fill_answers_from_model(page, d)
    truth = page.evaluate(f"TitrationModel.vinegarC('{CODE}')")
    assert abs(answers[3] - truth) / truth < 0.01
    page.get_by_role('button', name='Submit my answers').click()
    rows = page.locator('table.summary tbody tr')
    assert rows.count() == 3
    assert 'ethanoic acid in the vinegar' in rows.nth(2).inner_text()
    # The driver stops step 2 by eye and can land a drop or two past; step 4 must come out clean.
    step4 = page.locator('section.review-step', has_text='Step 4')
    assert step4.locator('li.decision', has_text='Affected your result').count() == 0
    readings = page.locator('table.readings caption').all_inner_texts()
    assert readings == ['Your readings, step 2', 'Your readings, step 3', 'Your readings, step 4']
    assert page.problems == []


def test_methyl_orange_for_the_vinegar_changes_far_too_early_and_the_review_says_why(titration_file, page):
    d = advanced_run(page, titration_file, vinegar_indicator='Methyl orange', volumetric='Vinegar')
    fill_answers_from_model(page, d)
    page.get_by_role('button', name='Submit my answers').click()
    step4 = page.locator('section.review-step', has_text='Step 4')
    indicator = step4.locator('li.decision', has_text='Choosing the indicator')
    assert 'Affected your result' in indicator.inner_text()
    assert 'Phenolphthalein (pH 8.3 to 10.0) suits it' in indicator.inner_text()
    flask = step4.locator('li.decision', has_text='Rinsing the volumetric flask')
    assert 'Affected your result' in flask.inner_text()
    assert page.problems == []


def test_the_advanced_option_keeps_its_own_progress(titration_file, page):
    start(page, titration_file)
    Driver(page).radio('Substance for the standard solution', 'Anhydrous sodium carbonate')
    page.reload()
    assert page.get_by_role('group', name='Substance for the standard solution').get_by_label('Anhydrous sodium carbonate').is_checked()
    page.goto(Path(titration_file).resolve().as_uri() + '#perform')
    assert page.get_by_role('heading', level=1).inner_text() == 'Perform a titration'
    assert not page.get_by_role('group', name='Substance for the standard solution').get_by_label('Anhydrous sodium carbonate').is_checked()


def test_the_teacher_view_shows_the_vinegar(titration_file, page):
    page.goto(Path(titration_file).resolve().as_uri() + '#teacher')
    page.get_by_label('Lab code').fill(CODE)
    truth = page.evaluate(f"TitrationModel.vinegarC('{CODE}')")
    assert page.locator('output[data-key="vinegarC"]').inner_text().startswith(f'{truth:.3f}')
    assert re.match(r'0\.\d{3}$', page.locator('output[data-key="careful4"]').inner_text().strip())
