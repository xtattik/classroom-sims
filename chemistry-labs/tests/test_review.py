"""The review screen, the downloads and the teacher view, in a real browser."""
import csv
import io
import re
from pathlib import Path

import pytest

from test_perform import Driver, begin, whole_run


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    page = context.new_page()
    page.set_default_timeout(8000)
    page.problems = []
    page.on('pageerror', lambda e: page.problems.append(str(e)))
    yield page
    context.close()


def base(titration_file):
    return Path(titration_file).resolve().as_uri()


def submitted_run(titration_file, page, mistakes=True):
    d = whole_run(page, base(titration_file) + '#perform', mistakes=mistakes, keyboard=False)
    page.get_by_role('button', name='Submit my answers').click()
    return d


def test_the_review_marks_each_decision_that_affected_the_result(titration_file, page):
    submitted_run(titration_file, page)
    assert page.get_by_role('heading', name='Your review').is_visible()
    text = page.inner_text('body')
    assert 'simulation, not measured data' in text.lower()
    for decision in ['Rinsing the burette', 'Removing the funnel', 'Making up to the mark', 'Choosing the indicator']:
        item = page.locator('li.decision', has_text=decision).first
        assert item.is_visible(), decision
        assert 'Affected your result' in item.inner_text(), decision
        assert re.search(r'\d+\.\d% (high|low)', item.inner_text()), (decision, item.inner_text())
    flask = page.locator('li.decision', has_text='Rinsing the conical flask').first
    assert 'No effect' in flask.inner_text()
    pipette = page.locator('li.decision', has_text='Rinsing the pipette').first
    assert 'Done properly' in pipette.inner_text()
    link = page.locator('li.decision', has_text='Rinsing the burette').first.get_by_role('link', name='Read more on the site')
    assert link.get_attribute('href').endswith('quantitative-analysis/#doing-a-titration-accurately')
    assert page.problems == []


def test_the_summary_compares_answers_with_the_true_values(titration_file, page):
    submitted_run(titration_file, page)
    rows = page.locator('table.summary tbody tr')
    assert rows.count() == 2
    first = rows.nth(0).inner_text()
    assert 'hydrochloric acid' in first and '0.1068' in first
    assert re.search(r'-?\d+\.\d%', first)
    truth = page.evaluate("TitrationModel.unknowns('perform-test').hclC")
    assert str(truth) in first


def test_a_careful_run_shows_nothing_that_affected_the_result(titration_file, page):
    submitted_run(titration_file, page, mistakes=False)
    assert page.locator('li.decision', has_text='Affected your result').count() == 0


def test_try_again_keeps_the_same_unknowns(titration_file, page):
    submitted_run(titration_file, page)
    page.get_by_role('button', name='Try again with the same unknowns').click()
    assert 'Lab code: perform-test' in page.inner_text('body')
    assert page.get_by_role('heading', name='Step 1: Make the standard solution').is_visible()
    carbonate = page.get_by_role('group', name='Substance for the standard solution').get_by_label('Anhydrous sodium carbonate', exact=True)
    assert not carbonate.is_checked()


def test_new_unknowns_gives_a_new_lab_code(titration_file, page):
    submitted_run(titration_file, page)
    page.get_by_role('button', name='New unknowns').click()
    text = page.inner_text('body')
    assert 'Lab code: perform-test' not in text and 'Lab code:' in text
    assert page.get_by_role('heading', name='Step 1: Make the standard solution').is_visible()


def test_results_download_as_a_spreadsheet(titration_file, page):
    submitted_run(titration_file, page)
    with page.expect_download() as download:
        page.get_by_role('button', name='Download results (CSV)').click()
    saved = download.value
    assert saved.suggested_filename == 'titration-results-perform-test.csv'
    text = Path(saved.path()).read_text(encoding='utf-8-sig')
    rows = list(csv.reader(io.StringIO(text, newline='')))
    assert ['Lab code', 'perform-test'] in rows
    assert any('simulation, not measured data' in ' '.join(r).lower() for r in rows)
    assert any(any('Rinsing the burette' in cell for cell in row) for row in rows)


def test_the_report_can_be_printed_and_hides_the_buttons(titration_file, page):
    submitted_run(titration_file, page)
    assert page.evaluate("typeof window.print") == 'function'
    assert page.get_by_role('button', name='Print or save as PDF').is_visible()
    page.emulate_media(media='print')
    assert 'simulation, not measured data' in page.inner_text('main').lower()
    assert not page.locator('.topbar').is_visible()
    assert not page.get_by_role('button', name='Print or save as PDF').is_visible()


def test_the_teacher_view_shows_the_true_values_for_a_code(titration_file, page):
    page.goto(base(titration_file) + '#teacher')
    page.get_by_label('Lab code').fill('Class 12A')
    expected = page.evaluate("""() => { const r = TitrationModel.pickReagents('Class 12A');
      const u = TitrationModel.unknowns('Class 12A', r);
      const s = TitrationModel.standard('Class 12A', TitrationModel.carefulChoices('Class 12A', r));
      return {hcl: u.hclC, naoh: u.naohC, assumed: s.assumedC.toPrecision(4), acid: TitrationModel.reagentsOf(r).acid.name}; }""")
    assert page.locator('output[data-key="hclC"]').inner_text().strip() == str(expected['hcl'])
    assert page.locator('output[data-key="naohC"]').inner_text().strip() == str(expected['naoh'])
    assert page.locator('output[data-key="assumedC"]').inner_text().strip() == expected['assumed']
    assert page.locator('output[data-key="acid"]').inner_text().startswith(expected['acid'])
    assert 'not secret' in page.inner_text('body').lower()
    page.get_by_label('Lab code').fill(' class 12a ')
    assert page.locator('output[data-key="hclC"]').inner_text().strip() == str(expected['hcl'])


def test_the_spreadsheet_carries_the_readings_the_working_and_the_name(titration_file, page):
    d = whole_run(page, base(titration_file) + '#perform', mistakes=False, keyboard=False)
    page.get_by_label('Working', exact=True).fill('n = C x V, ratio 1:2, "quoted"')
    page.get_by_role('button', name='Submit my answers').click()
    page.get_by_label('Your name (optional)').fill('Zoë "Z", Year 12')
    with page.expect_download() as download:
        page.get_by_role('button', name='Download results (CSV)').click()
    saved = download.value
    assert saved.suggested_filename == 'titration-results-zoe-z-year-12.csv'
    rows = list(csv.reader(io.StringIO(Path(saved.path()).read_text(encoding='utf-8-sig'), newline='')))
    assert ['Name', 'Zoë "Z", Year 12'] in rows
    assert ['Lab code', 'perform-test'] in rows
    assert any(r[:2] == ['2', 'Rough'] and r[2] == '0.00' for r in rows), 'the readings are there'
    assert any(r[:2] == ['3', 'Trial 1'] for r in rows)
    assert any('0.05000' in cell for r in rows for cell in r), 'the standard concentration'
    assert ['n = C x V, ratio 1:2, "quoted"'] in rows, 'the working'


def test_the_review_screen_shows_the_readings_and_the_working_for_printing(titration_file, page):
    whole_run(page, base(titration_file) + '#perform', mistakes=False, keyboard=False)
    page.get_by_label('Working', exact=True).fill('my working')
    page.get_by_role('button', name='Submit my answers').click()
    assert page.locator('table.readings').count() == 2
    assert 'my working' in page.locator('.working').inner_text()
    page.get_by_label('Your name (optional)').fill('Sam')
    assert 'Name: Sam' in page.locator('#report-id').inner_text() and 'perform-test' in page.locator('#report-id').inner_text()


def test_check_your_working_appears_only_after_submitting(titration_file, page):
    whole_run(page, base(titration_file) + '#perform', mistakes=False, keyboard=False)
    assert 'Check your working' not in page.inner_text('body')
    page.get_by_role('button', name='Submit my answers').click()
    check = page.locator('details.working-check')
    assert check.count() == 1
    assert check.get_attribute('open') is None          # folded away until the student opens it
    check.locator('summary').click()
    values = [float(re.search(r'([\d.]+) mol/L', t).group(1)) for t in check.locator('strong').all_inner_texts() if 'mol/L' in t]
    assert len(values) == 2                              # hydrochloric acid, then sodium hydroxide
    truth = page.evaluate("TitrationModel.unknowns('perform-test')")     # a careful run's readings land close to it
    assert abs(values[0] - truth['hclC']) / truth['hclC'] < 0.02, (values, truth)
    assert abs(values[1] - truth['naohC']) / truth['naohC'] < 0.03, (values, truth)
    assert page.problems == []
