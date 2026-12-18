"""The combustion lab, driven in a real browser."""
import re

import pytest

WEB = re.compile(r'https?://', re.I)
SOURCES = ['Bunsen burner', 'Gas cooktop', 'Camping stove', 'Spirit burner', 'Candle', 'Wood fire']


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 900})
    page = context.new_page()
    page.set_default_timeout(8000)
    page.problems = []
    page.on('pageerror', lambda e: page.problems.append(str(e)))
    page.on('console', lambda m: page.problems.append(m.text) if m.type == 'error' else None)
    yield page
    assert not page.problems, page.problems
    context.close()


def test_self_contained_small_and_offline(combustion_file, browser):
    text = combustion_file.read_text(encoding='utf-8')
    assert combustion_file.stat().st_size < 500 * 1024
    assert all('site-link' in line or 'xml-namespace' in line for line in text.splitlines() if WEB.search(line))
    context = browser.new_context(offline=True)
    page = context.new_page()
    requests = []
    page.on('request', lambda r: requests.append(r.url) if not r.url.startswith(('file:', 'data:')) else None)
    page.goto(combustion_file.resolve().as_uri())
    assert page.get_by_role('heading', name='Virtual combustion lab').is_visible()
    assert not requests
    context.close()


def test_every_flame_and_every_test_fills_the_table(combustion_file, page):
    page.goto(combustion_file.resolve().as_uri() + '#incomplete')
    for name in SOURCES:
        page.get_by_label(name, exact=True).check()
        assert page.get_by_role('heading', name=re.compile('^' + name)).is_visible()
        for test in ('tile', 'beaker', 'limewater', 'co'):
            page.click(f'#test-{test}')
        assert page.locator('#seen').inner_text().startswith('The carbon monoxide meter')
    assert page.locator('#results tbody tr').count() == 6
    text = page.locator('#results').inner_text()
    assert 'Wood fire' in text and 'thick black layer' in text and 'No black mark' in text
    assert not re.search(r'NaN|undefined|\[object', page.locator('main').inner_text())


def test_air_hole_changes_the_flame_and_the_products(combustion_file, page):
    page.goto(combustion_file.resolve().as_uri() + '#incomplete')
    page.locator('#air').fill('0'); page.locator('#air').dispatch_event('change')
    closed = page.locator('#energy').inner_text()
    assert 'yellow' in page.locator('#flame-words').inner_text()
    page.locator('#air').fill('100'); page.locator('#air').dispatch_event('change')
    assert 'roaring blue' in page.locator('#flame-words').inner_text()
    assert page.locator('#air-words').inner_text() == 'fully open'
    percent = lambda t: int(re.search(r'(\d+)% of what', t).group(1))
    assert percent(page.locator('#energy').inner_text()) > percent(closed)
    page.click('#test-tile')
    assert page.locator('#seen').inner_text().startswith('No black mark')


def test_balance_them_yourself(combustion_file, page):
    page.goto(combustion_file.resolve().as_uri() + '#incomplete')
    for i, v in enumerate(['1', '2', '1', '2']):
        page.fill(f'#methane-complete-{i}', v)
    page.locator('li[data-kind="complete"]').get_by_role('button', name='Check my attempt').click()
    assert page.locator('#methane-complete-check').get_attribute('data-result') == 'ok'
    for i, v in enumerate(['1', '1', '1', '2']):
        page.fill(f'#methane-partial-{i}', v)
    page.locator('li[data-kind="partial"]').get_by_role('button', name='Check my attempt').click()
    assert page.locator('#methane-partial-check').get_attribute('data-result') == 'unbalanced'
    page.reload()                                                      # typed coefficients are kept
    assert page.locator('#methane-complete-1').input_value() == '2'


def test_reduced_motion_draws_a_still_flame(combustion_file, browser):
    context = browser.new_context(reduced_motion='reduce')
    page = context.new_page()
    page.goto(combustion_file.resolve().as_uri() + '#incomplete')
    canvas = "document.querySelector('.flame-stage canvas').toDataURL()"
    page.wait_for_timeout(100)
    first = page.evaluate(canvas)
    page.wait_for_timeout(300)
    assert page.evaluate(canvas) == first
    assert page.locator('#pause').count() == 0
    context.close()


def test_dragging_the_air_hole_then_testing_uses_the_new_flame(combustion_file, page):
    # Dragging fires only input events until the slider is let go; a test clicked then must use the flame on screen.
    page.goto(combustion_file.resolve().as_uri() + '#incomplete')
    page.locator('#air').fill('0'); page.locator('#air').dispatch_event('change')
    page.locator('#air').evaluate("a => { a.value = '100'; a.dispatchEvent(new Event('input', { bubbles: true })); }")
    assert 'roaring blue' in page.locator('#flame-words').inner_text()
    page.click('#test-tile')
    assert page.locator('#seen').inner_text().startswith('No black mark')
    assert 'fully open' in page.locator('#results').inner_text()


def test_room_light_and_labels_toggle(combustion_file, page):
    page.goto(combustion_file.resolve().as_uri() + '#complete')
    assert 'light' not in page.locator('.flame-stage').get_attribute('class').split()
    page.click('#light-toggle')
    assert 'light' in page.locator('.flame-stage').get_attribute('class').split()
    assert page.locator('#light-toggle').get_attribute('aria-pressed') == 'true'
    page.click('#labels-toggle')
    assert page.locator('#labels-toggle').get_attribute('aria-pressed') == 'true'
    assert page.problems == []


def test_printing_uses_the_light_stage(combustion_file, page):
    page.goto(combustion_file.resolve().as_uri() + '#metals')
    page.evaluate("dispatchEvent(new Event('beforeprint'))")
    assert 'light' in page.locator('.flame-stage').get_attribute('class').split()
    page.evaluate("dispatchEvent(new Event('afterprint'))")
    assert 'light' not in page.locator('.flame-stage').get_attribute('class').split()


def test_no_sideways_scrolling_on_a_phone(combustion_file, browser):
    context = browser.new_context(viewport={'width': 375, 'height': 800})
    page = context.new_page()
    page.goto(combustion_file.resolve().as_uri() + '#incomplete')
    for name in SOURCES:
        page.get_by_label(name, exact=True).check()
        assert page.evaluate('document.documentElement.scrollWidth') <= 375, name
    context.close()


def test_start_screen_has_three_parts(combustion_file, page):
    page.goto(combustion_file.resolve().as_uri())
    for name in ('Start with metals', 'Start with fuels', 'Start comparing flames'):
        assert page.get_by_role('button', name=name).is_visible()
    page.get_by_role('button', name='Start with fuels').click()
    page.get_by_role('heading', name='Complete combustion of fuels').wait_for()
    page.get_by_role('button', name='Back to start').click()
    page.get_by_role('heading', name='Virtual combustion lab').wait_for()


def test_metals_burn_weigh_and_indicator(combustion_file, page):
    page.goto(combustion_file.resolve().as_uri() + '#metals')
    assert page.locator('#test-mass').is_disabled()                 # nothing to weigh until it has burned
    page.click('#heat')
    page.wait_for_function("!document.querySelector('#test-mass').disabled", timeout=6000)
    page.click('#test-mass')
    assert page.locator('#seen').inner_text() == '1.00 g of magnesium before; 1.66 g after.'
    page.click('#test-water')
    assert 'blue (about pH 10)' in page.locator('#seen').inner_text()
    page.get_by_label('copper', exact=True).check()
    page.click('#heat')
    page.wait_for_function("!document.querySelector('#test-mass').disabled", timeout=6000)
    page.click('#test-water')
    assert 'green (about pH 7)' in page.locator('#seen').inner_text()
    page.get_by_label('sodium', exact=True).check()
    assert page.locator('.badge.demo').inner_text() == 'Teacher demonstration only'
    for i, v in enumerate(['4', '1', '2']):
        page.fill(f'#metal-sodium-{i}', v)
    page.get_by_role('button', name='Check my attempt').click()
    assert page.locator('#metal-sodium-check').get_attribute('data-result') == 'ok'
    assert page.locator('#results tbody tr').count() == 2


def test_complete_fuels_products_and_energy(combustion_file, page):
    page.goto(combustion_file.resolve().as_uri() + '#complete')
    page.locator('input[name=fuel][value=hydrogen]').check()
    page.click('#test-limewater')
    assert 'stays clear' in page.locator('#seen').inner_text()
    page.locator('input[name=fuel][value=octane]').check()
    page.click('#reveal')
    assert ' '.join(page.locator('#complete-eq').inner_text().split()) == '2 C8H18 + 25 O2 → 16 CO2 + 18 H2O'
    page.click('#reveal')
    page.click('#test-heat')
    assert '22.9 °C' in page.locator('#seen').inner_text()
    assert '47.9 kJ/g' in page.locator('#energy-table').inner_text()
    for i, v in enumerate(['2', '25', '16', '18']):
        page.fill(f'#complete-octane-{i}', v)
    page.get_by_role('button', name='Check my attempt').click()
    assert page.locator('#complete-octane-check').get_attribute('data-result') == 'ok'


def test_leaving_metals_while_burning_doesnt_redraw_another_part(combustion_file, page):
    page.goto(combustion_file.resolve().as_uri() + '#metals')
    page.click('#heat')
    page.get_by_role('button', name='Back to start').click()
    page.wait_for_timeout(2600)
    assert page.get_by_role('heading', name='Virtual combustion lab').is_visible()


def test_equations_start_as_practice_and_the_answer_is_one_click_away(combustion_file, page):
    for part, eq_id in (('#complete', '#complete-eq'), ('#metals', '#metal-eq')):
        page.goto(combustion_file.resolve().as_uri() + part)
        assert page.locator(eq_id).count() == 0                  # nothing given away before they try
        assert page.locator('input.coef').count() > 0
        assert page.locator('#reveal').inner_text() == 'Show the correct equation'
        page.click('#reveal')
        assert page.locator(eq_id).count() == 1
        assert page.locator('#reveal').get_attribute('aria-pressed') == 'true'
    page.goto(combustion_file.resolve().as_uri() + '#incomplete')
    assert page.locator('li.equation input.coef').count() == 12
