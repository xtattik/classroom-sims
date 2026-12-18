"""Learn mode: guided, with a wrong choice flagged at once."""
import re
from pathlib import Path

import pytest

from test_perform import Driver

RHYME = 'Long and thin? Rinse with what goes within. Round or fat? Water rinses that!'


class LearnDriver(Driver):
    """Learn is allowed to say 'not quite'; the Perform-only checks for hints don't apply."""

    def look(self, action=None):
        return self.page.evaluate('document.body.textContent')


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 900})
    page = context.new_page()
    page.set_default_timeout(8000)
    page.problems = []
    page.on('pageerror', lambda e: page.problems.append(str(e)))
    yield page
    context.close()


def base(titration_file):
    return Path(titration_file).resolve().as_uri()


def begin_learn(page, titration_file, keyboard=False, code='learn-test'):
    page.goto(base(titration_file))
    page.get_by_label('Lab code').fill(code)
    page.get_by_role('button', name='Learn how to titrate').click()
    d = LearnDriver(page, keyboard)
    d.click('Start the walkthrough')
    return d


def group_text(page, name):
    return page.get_by_role('group', name=name).inner_text()


PLAN = {'nAcid': '0.0025', 'nStd': '0.00125', 'c': '0.050', 'nTotal': '0.0125', 'mm': '105.99', 'mass': '1.32'}


def plan_done(page):
    """Balance the equation, give the ratio and work down to the mass, as the walkthrough asks."""
    page.get_by_label('Coefficient of HCl', exact=True).fill('2')
    page.get_by_label('Coefficient of NaCl (product)', exact=True).fill('2')
    page.get_by_label('Mole ratio: HCl part', exact=True).fill('2')
    page.get_by_label('Mole ratio: Na₂CO₃ part', exact=True).fill('1')
    for key, value in PLAN.items():
        page.locator(f'#plan-{key}').fill(value)


def standard_done(d):
    d.radio('Substance for the standard solution', 'Anhydrous sodium carbonate')
    d.radio('Dry the solid first?', 'Yes')
    plan_done(d.page)
    d.fill('Mass to weigh (g)', '1.325')
    d.click('Weigh')
    d.radio('Rinse the beaker into the flask?', 'Yes')
    d.fill_to_mark()
    d.click('Stopper and mix')
    d.click('Continue')


def glassware_done(d):
    d.radio('Rinse the burette with', 'The solution it will hold')
    d.radio('After filling the burette, remove the funnel?', 'Yes')
    d.radio('Run titrant through the nozzle to remove air?', 'Yes')
    d.radio('Rinse the pipette with', 'The solution it will deliver')
    d.radio('Rinse the conical flask with', 'Distilled water')
    d.radio('Indicator', 'Methyl orange')
    d.click('Set up the titration')


def test_a_wrong_choice_is_flagged_straight_away_and_a_right_one_moves_on(titration_file, page):
    d = begin_learn(page, titration_file)
    d.radio('Substance for the standard solution', 'Sodium hydroxide pellets')
    text = group_text(page, 'Substance for the standard solution')
    assert 'Not quite' in text and 'absorbs' in text
    assert page.get_by_role('button', name='Continue').is_disabled()
    d.radio('Substance for the standard solution', 'Anhydrous sodium carbonate')
    assert 'Good' in group_text(page, 'Substance for the standard solution')
    d.radio('Rinse the beaker into the flask?', 'No')
    assert 'Not quite' in group_text(page, 'Rinse the beaker into the flask?')
    d.radio('Rinse the beaker into the flask?', 'Yes')
    assert 'Good' in group_text(page, 'Rinse the beaker into the flask?')


def test_each_glassware_mistake_is_flagged_and_the_rhyme_is_there(titration_file, page):
    d = begin_learn(page, titration_file)
    standard_done(d)
    assert RHYME in page.inner_text('main')
    for group, option in [('Rinse the burette with', 'Distilled water'),
                          ('After filling the burette, remove the funnel?', 'No'),
                          ('Run titrant through the nozzle to remove air?', 'No'),
                          ('Rinse the pipette with', 'Distilled water'),
                          ('Rinse the conical flask with', 'The solution'),
                          ('Indicator', 'Phenolphthalein')]:
        d.radio(group, option)
        assert 'Not quite' in group_text(page, group), group
    assert page.get_by_role('button', name='Set up the titration').is_disabled()
    glassware_done(d)
    assert page.locator('#flask-colour').is_visible()


def test_flask_rinsing_is_fine_either_way_and_the_flask_made_to_the_mark(titration_file, page):
    d = begin_learn(page, titration_file)
    d.radio('Substance for the standard solution', 'Anhydrous sodium carbonate')
    d.fill('Mass to weigh (g)', '1.325')
    d.click('Weigh')
    d.fill_to_mark(over_ml=1)
    assert 'over' in page.locator('.coach[data-for="fill"]').inner_text().lower()
    d.click('Start the flask again')
    assert 'over' not in page.locator('.coach[data-for="fill"]').inner_text().lower()


def test_the_curve_marks_the_equivalence_point_and_the_indicators_end_point(titration_file, page):
    d = begin_learn(page, titration_file)
    standard_done(d)
    glassware_done(d)
    equivalence = page.locator('#eq-point').inner_text()
    methyl_orange = page.locator('#end-point').inner_text()
    d.radio('Try another indicator', 'Phenolphthalein')
    phenolphthalein = page.locator('#end-point').inner_text()
    assert phenolphthalein != methyl_orange
    assert page.locator('#eq-point').inner_text() == equivalence
    assert re.search(r'\d+\.\d mL', equivalence) and re.search(r'\d+\.\d mL', methyl_orange)
    d.radio('Try another indicator', 'Methyl orange')
    assert page.locator('#end-point').inner_text() == methyl_orange


def test_learn_and_perform_keep_their_own_saved_results(titration_file, page):
    d = begin_learn(page, titration_file)
    d.radio('Substance for the standard solution', 'Sodium hydroxide pellets')
    keys = page.evaluate('Object.keys(localStorage)')
    assert any('learn' in k for k in keys)
    assert not any('perform' in k for k in keys)
    page.get_by_role('button', name='Back to start').click()
    page.get_by_role('button', name='Perform a titration').click()
    assert not page.get_by_role('group', name='Substance for the standard solution').get_by_label('Sodium hydroxide pellets', exact=True).is_checked()


def test_the_calculation_follows_the_students_own_readings(titration_file, page):
    d = begin_learn(page, titration_file)
    standard_done(d)
    glassware_done(d)
    d.titrations('calculation')
    assert page.get_by_role('heading', name=re.compile('Calculate')).is_visible()
    shown = float(re.search(r'[\d.]+', page.locator('#calc-result').inner_text())[0])
    assert 0.07 < shown < 0.13
    d.fill('Concentration of the hydrochloric acid (mol/L)', '0.5')
    assert 'check' in page.locator('.coach[data-for="answer"]').inner_text().lower()
    d.fill('Concentration of the hydrochloric acid (mol/L)', f'{shown:.4f}')
    assert 'matches' in page.locator('.coach[data-for="answer"]').inner_text().lower()
    assert page.problems == []


def test_the_whole_walkthrough_works_by_keyboard_on_a_phone(titration_file, browser):
    context = browser.new_context(viewport={'width': 360, 'height': 700})
    page = context.new_page()
    page.set_default_timeout(8000)
    d = begin_learn(page, titration_file, keyboard=True)
    widths = [page.evaluate('document.documentElement.scrollWidth')]
    standard_done(d)
    widths.append(page.evaluate('document.documentElement.scrollWidth'))
    glassware_done(d)
    widths.append(page.evaluate('document.documentElement.scrollWidth'))
    d.titrations('calculation')
    widths.append(page.evaluate('document.documentElement.scrollWidth'))
    assert max(widths) <= 360, widths
    context.close()


def test_continue_waits_until_every_choice_is_right(titration_file, page):
    d = begin_learn(page, titration_file)
    d.radio('Substance for the standard solution', 'Anhydrous sodium carbonate')
    d.radio('Dry the solid first?', 'Yes')
    plan_done(page)
    d.fill('Mass to weigh (g)', '1.325')
    d.click('Weigh')
    d.radio('Rinse the beaker into the flask?', 'No')              # the one wrong choice
    d.fill_to_mark()
    d.click('Stopper and mix')
    assert page.get_by_role('button', name='Continue').is_disabled()
    d.radio('Rinse the beaker into the flask?', 'Yes')
    assert page.get_by_role('button', name='Continue').is_enabled()
    d.click('Continue')
    d.radio('Rinse the burette with', 'The solution it will hold')
    d.radio('After filling the burette, remove the funnel?', 'Yes')
    d.radio('Run titrant through the nozzle to remove air?', 'Yes')
    d.radio('Rinse the pipette with', 'Distilled water')           # the one wrong choice
    d.radio('Rinse the conical flask with', 'Nothing')
    d.radio('Indicator', 'Methyl orange')
    assert page.get_by_role('button', name='Set up the titration').is_disabled()
    d.radio('Rinse the pipette with', 'The solution it will deliver')
    assert page.get_by_role('button', name='Set up the titration').is_enabled()


def test_a_mass_that_would_give_a_poor_titre_is_flagged_and_blocks_continue(titration_file, page):
    d = begin_learn(page, titration_file)
    d.radio('Substance for the standard solution', 'Anhydrous sodium carbonate')
    d.radio('Dry the solid first?', 'Yes')
    d.radio('Rinse the beaker into the flask?', 'Yes')
    d.fill('Mass to weigh (g)', '0.2')
    d.click('Weigh')
    d.fill_to_mark()
    d.click('Stopper and mix')
    assert 'Not quite' in page.locator('.coach[data-for="mass"]').inner_text()
    assert page.get_by_role('button', name='Continue').is_disabled()


def test_no_learn_screen_ever_shows_null_or_undefined(titration_file, page):
    bad = re.compile(r'\bnull\b|undefined|NaN|Infinity|\[object', re.I)
    d = begin_learn(page, titration_file)
    assert not bad.search(page.inner_text('body'))
    standard_done(d)
    assert not bad.search(page.inner_text('body'))
    glassware_done(d)
    assert not bad.search(page.inner_text('body'))
    d.titrations('calculation')
    assert page.get_by_role('heading', name=re.compile('Calculate')).is_visible()
    assert not bad.search(page.inner_text('body'))
    d.fill('Concentration of the hydrochloric acid (mol/L)', 'abc')
    assert not bad.search(page.inner_text('body'))


def test_the_check_quotes_the_same_number_as_the_working(titration_file, page):
    d = begin_learn(page, titration_file, code='demo run')      # a code whose answer starts 0.0..., where 4 decimals and 4 figures differ
    standard_done(d)
    glassware_done(d)
    d.titrations('calculation')
    shown = re.search(r'[\d.]+', page.locator('#calc-result').inner_text())[0]
    d.fill('Concentration of the hydrochloric acid (mol/L)', shown)
    assert shown in page.locator('.coach[data-for="answer"]').inner_text()


def test_the_plan_is_checked_line_by_line_and_must_be_right_to_continue(titration_file, page):
    d = begin_learn(page, titration_file)
    assert page.locator('.plan-calc').count() == 0                  # nothing to plan until the right standard is chosen
    d.radio('Substance for the standard solution', 'Anhydrous sodium carbonate')
    d.radio('Dry the solid first?', 'Yes')
    d.radio('Rinse the beaker into the flask?', 'Yes')
    assert not page.locator('.ratio-callout').is_visible()
    page.get_by_label('Coefficient of HCl', exact=True).fill('2')
    assert 'Not quite' in page.locator('[data-for="plan-equation"]').inner_text()
    page.get_by_label('Coefficient of NaCl (product)', exact=True).fill('2')
    assert 'Good' in page.locator('[data-for="plan-equation"]').inner_text()
    assert page.locator('.ratio-callout').is_visible()
    assert 'n(Na₂CO₃) = n(HCl) ÷ 2' in page.locator('.ratio-callout').inner_text()
    page.locator('#plan-nStd').fill('0.0025')                       # forgot to halve
    assert 'divide' in page.locator('[data-for="plan-nStd"]').inner_text()
    plan_done(page)
    for key in ('ratio', 'nAcid', 'nStd', 'c', 'nTotal', 'mm', 'mass'):
        assert page.locator(f'[data-for="plan-{key}"]').inner_text().startswith('Good'), key
    assert page.locator('#mass').input_value() == '1.32'             # the planned mass is ready on the balance
    d.click('Weigh')
    d.fill_to_mark()
    d.click('Stopper and mix')
    assert page.get_by_role('button', name='Continue').is_enabled()
    page.locator('#plan-mm').fill('106.0')                           # rounding is fine
    assert page.get_by_role('button', name='Continue').is_enabled()
    page.locator('#plan-mm').fill('83.0')
    assert page.get_by_role('button', name='Continue').is_disabled()
