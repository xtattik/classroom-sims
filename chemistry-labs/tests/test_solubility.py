"""The solubility lab (spotting-tile grids and the unknown), driven the way a student would, in a real browser."""
import re

import pytest

from test_perform import BAD_NUMBER_WORDS, FORBIDDEN_CLASS, FORBIDDEN_TEXT, SNAPSHOT

WEB = re.compile(r'https?://', re.I)


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    page = context.new_page()
    page.set_default_timeout(8000)
    page.problems = []
    page.on('pageerror', lambda e: page.problems.append(str(e)))
    page.on('console', lambda m: page.problems.append(m.text) if m.type == 'error' else None)
    yield page
    assert not page.problems, page.problems
    context.close()


def url(path, fragment=''):
    return path.resolve().as_uri() + fragment


def clean(page):
    assert not BAD_NUMBER_WORDS.search(page.evaluate(SNAPSHOT)['text'])


def test_self_contained_small_and_offline(solubility_file, browser):
    text = solubility_file.read_text(encoding='utf-8')
    assert solubility_file.stat().st_size < 500 * 1024
    assert all('site-link' in line or 'xml-namespace' in line for line in text.splitlines() if WEB.search(line))
    context = browser.new_context(offline=True)
    page = context.new_page()
    requests = []
    page.on('request', lambda r: requests.append(r.url) if not r.url.startswith(('file:', 'data:')) else None)
    page.goto(url(solubility_file))
    assert page.get_by_role('button', name='Start predicting').is_visible()
    assert not requests
    context.close()


def test_year_11_predict_lock_mix_and_compare(solubility_file, page):
    page.goto(url(solubility_file, '#predict'))
    assert page.get_by_role('button', name='Lock in my predictions').is_disabled()
    assert page.locator('button.mix').count() == 0              # the tile appears only once predictions are locked
    for sel in page.locator('select').all():                        # predict from the rules: P for everything except
        label = sel.get_attribute('aria-label')                    # chlorides, barium hydroxide and two soluble sulfates
        soluble = label.endswith('sodium chloride') and 'Silver' not in label
        soluble |= label.startswith('Prediction for Barium nitrate with sodium hydroxide')
        soluble |= label.endswith('sodium sulfate') and ('Copper' in label or 'Iron' in label)
        sel.select_option('N' if soluble else 'P')
    page.get_by_role('button', name='Lock in my predictions').click()
    page.get_by_role('button', name='Mix silver nitrate with sodium chloride').click()
    assert page.locator('#last-mix').inner_text() == 'Silver nitrate + sodium chloride: A white precipitate forms.'
    assert page.locator('[data-cell="ag-cl"]').get_attribute('data-kind') == 'solid'
    page.get_by_role('button', name='Mix all the rest').click()
    assert page.locator('#match-count').inner_text().startswith('20 of 20 predictions matched')
    clean(page)


def test_year_12_grid_rules_and_comparison(solubility_file, page):
    page.goto(url(solubility_file, '#rules'))
    assert page.locator('td.mixed').count() == 0
    page.get_by_role('button', name='Mix all the rest').click()
    assert page.locator('td.mixed').count() == 48
    assert page.locator('[data-cell="fe3-i"]').inner_text().strip() == 'turns brown'
    page.get_by_label('Chloride (from sodium chloride)').fill('Chlorides are soluble except silver.')
    page.get_by_role('button', name="Compare with the site's rules").click()
    assert page.locator('.rule-answer').count() == 8
    assert page.get_by_label('Chloride (from sodium chloride)').input_value() == 'Chlorides are soluble except silver.'
    assert 'slightly soluble' in page.locator('main').inner_text()
    clean(page)


def unknown_for(page, solubility_file, code):
    page.goto(url(solubility_file, '#teacher'))
    page.get_by_label('Lab code').fill(code)
    return page.locator('[data-key="unknown"]').inner_text()


@pytest.mark.parametrize('code', ['class 1', 'class 2', 'class 5', 'demo'])
def test_unknown_no_hints_then_review(solubility_file, page, code):
    truth = unknown_for(page, solubility_file, code)               # e.g. "barium and chloride"
    cation, anion = truth.split(' and ')
    page.goto(url(solubility_file))
    page.get_by_label('Lab code').fill(code)
    page.get_by_role('button', name='Start the unknown').click()

    def look():
        snap = page.evaluate(SNAPSHOT)
        assert not FORBIDDEN_TEXT.search(snap['text']), FORBIDDEN_TEXT.search(snap['text']).group(0)
        assert not [c for c in snap['classes'] if FORBIDDEN_CLASS.search(c)]
        assert not BAD_NUMBER_WORDS.search(snap['text'])
        assert '✓' not in snap['text'] and '✗' not in snap['text']

    for steps in (['Add dilute hydrochloric acid'], ['Add sodium hydroxide'], ['Add dilute nitric acid', 'Add silver nitrate'],
                  ['Add dilute nitric acid', 'Warm gently and waft']):
        for step in steps:
            page.get_by_role('button', name=step).click()
            look()
        page.get_by_role('button', name='Take a fresh sample').click()
    page.get_by_role('button', name='Flame test (a fresh sample)').click()
    look()
    assert page.locator('#log tbody tr').count() == 7
    for field, name in (('#answer-cation', cation), ('#answer-anion', anion)):
        value = page.evaluate('([f, n]) => [...document.querySelector(f).options].find(o => o.text.startsWith(n + " (")).value', [field, name])
        page.select_option(field, value)
    page.get_by_role('button', name='Submit my answer').click()
    assert page.locator('#verdict tr[data-right="true"]').count() == 2
    assert 'You used 5 samples of the unknown.' in page.locator('main').inner_text()


def test_same_code_same_unknown_and_progress_is_kept(solubility_file, page):
    assert unknown_for(page, solubility_file, 'Class 7') == unknown_for(page, solubility_file, ' class 7 ')
    page.goto(url(solubility_file))
    page.get_by_label('Lab code').fill('keep me')
    page.get_by_role('button', name='Start the unknown').click()
    page.get_by_role('button', name='Add universal indicator').click()
    page.reload()
    assert page.locator('#log tbody tr').count() == 1
    assert page.locator('#log').inner_text().count('Add universal indicator') == 1


def test_no_sideways_scrolling_on_a_phone(solubility_file, browser):
    context = browser.new_context(viewport={'width': 375, 'height': 800})
    page = context.new_page()
    for fragment in ('', '#predict', '#rules', '#unknown'):
        page.goto(url(solubility_file, fragment))
        page.reload()
        assert page.evaluate('document.documentElement.scrollWidth') <= 375, fragment
    context.close()
