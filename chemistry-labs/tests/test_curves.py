"""The titration curves explorer, tested as the finished file in a real browser."""
import re
from pathlib import Path

import pytest

SITE_LINK = re.compile(r'https?://', re.I)


def url(path):
    return Path(path).resolve().as_uri()


@pytest.fixture
def page(browser, curves_file):
    context = browser.new_context(viewport={'width': 1280, 'height': 800})
    page = context.new_page()
    page.problems = []
    page.on('pageerror', lambda e: page.problems.append(str(e)))
    page.on('console', lambda m: page.problems.append(m.text) if m.type == 'error' else None)
    page.goto(url(curves_file))
    yield page
    assert page.problems == []
    context.close()


def add(page, label, times=1):
    for _ in range(times):
        page.get_by_role('button', name=label).click()


def test_file_is_self_contained_and_small(curves_file):
    text = curves_file.read_text(encoding='utf-8')
    assert curves_file.stat().st_size < 500 * 1024
    assert not re.search(r'<script[^>]+src=', text)
    assert not re.search(r'<link[^>]+href=', text)
    outside = [line for line in text.splitlines() if SITE_LINK.search(line) and 'site-link' not in line and 'xml-namespace' not in line]
    assert outside == [], outside


def test_loads_offline_with_no_requests(curves_file, browser):
    context = browser.new_context(offline=True)
    context.route(re.compile(r'^(?!file:|data:|blob:)'), lambda route: route.abort())
    page = context.new_page()
    problems, requests = [], []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.on('request', lambda r: requests.append(r.url))
    page.goto(url(curves_file))
    assert page.get_by_role('heading', name='Titration curves explorer').is_visible()
    assert 'simulation, not measured data' in page.inner_text('body').lower()
    assert page.locator('#ph-reading').inner_text() == '1.00'
    assert [r for r in requests if not r.startswith(('file:', 'data:'))] == []
    assert problems == []
    context.close()


@pytest.mark.parametrize('pair, start, equivalence', [
    ('Strong acid + strong base', '1.00', '7.00'),
    ('Weak acid + strong base', '2.88', '8.72'),
    ('Strong acid + weak base', '1.00', '5.28'),
    ('Weak acid + weak base', '2.88', '7.00'),
])
def test_each_titration_reads_the_right_ph(page, pair, start, equivalence):
    page.get_by_role('radio', name=re.compile('^' + re.escape(pair))).check()
    assert page.locator('#ph-reading').inner_text() == start
    add(page, 'Add 5.00 mL', 5)
    assert page.locator('#added').inner_text().startswith('25.00 mL')
    assert page.locator('#ph-reading').inner_text() == equivalence


def test_big_additions_overshoot_and_the_feedback_says_why(page):
    page.get_by_role('radio', name=re.compile('^Phenolphthalein')).check()
    add(page, 'Add 5.00 mL', 6)
    assert page.locator('#flask-colour').inner_text() == 'pink'
    text = page.locator('#feedback').inner_text()
    assert 'changed from colourless to pink when you had added 30.00 mL' in text
    assert 'single drop' in text and 'suitable indicator' in text


def test_methyl_orange_with_a_weak_acid_is_flagged_as_too_early(page):
    page.get_by_role('radio', name=re.compile(r'^Weak acid +\+ strong base')).check()
    page.get_by_role('radio', name=re.compile('^Methyl orange')).check()
    add(page, 'Add 1.00 mL', 2)
    text = page.locator('#feedback').inner_text()
    assert 'not a suitable indicator' in text and 'too early' in text


def test_weak_acid_weak_base_explains_why_it_is_avoided(page):
    page.get_by_role('radio', name=re.compile(r'^Weak acid +\+ weak base')).check()
    page.get_by_role('radio', name=re.compile('^Bromothymol blue')).check()
    add(page, 'Add 1.00 mL', 25)
    assert 'these titrations are avoided' in page.locator('#feedback').inner_text()


def test_changing_the_titration_starts_again(page):
    add(page, 'Add 5.00 mL', 2)
    page.get_by_role('radio', name=re.compile(r'^Strong acid +\+ weak base')).check()
    assert page.locator('#added').inner_text().startswith('0.00 mL')


def test_toggles_keep_keyboard_focus_and_draw_the_extras(page):
    box = page.get_by_role('checkbox', name='Show the equivalence point')
    box.focus()
    page.keyboard.press('Space')
    assert box.is_checked()
    assert page.evaluate("document.activeElement.type") == 'checkbox'
    assert 'equivalence point, pH 7.00' in page.locator('#ph-graph').text_content()


def test_the_burette_runs_out_at_50_ml(page):
    add(page, 'Add 5.00 mL', 10)
    assert page.get_by_role('button', name='Add 5.00 mL').is_disabled()
    assert 'burette is empty' in page.locator('#feedback').inner_text().lower() or page.locator('#flask-colour').inner_text() == 'pink'


def test_fits_a_phone_without_sideways_scrolling(browser, curves_file):
    context = browser.new_context(viewport={'width': 360, 'height': 700})
    page = context.new_page()
    page.goto(url(curves_file))
    assert page.evaluate('document.documentElement.scrollWidth') <= 360
    context.close()
