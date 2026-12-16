"""The finished lab file, tested in a real browser."""
import re
from pathlib import Path

import pytest

import build

SITE_LINK = re.compile(r'https?://', re.I)


def url(path, fragment=''):
    return Path(path).resolve().as_uri() + fragment


@pytest.fixture
def page(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 800}, accept_downloads=True)
    page = context.new_page()
    page.problems, page.requests = [], []
    page.on('pageerror', lambda e: page.problems.append(str(e)))
    page.on('console', lambda m: page.problems.append(m.text) if m.type == 'error' else None)
    page.on('request', lambda r: page.requests.append(r.url))
    yield page
    context.close()


def test_file_is_self_contained_and_small(titration_file):
    text = titration_file.read_text(encoding='utf-8')
    assert titration_file.stat().st_size < 500 * 1024
    assert not re.search(r'<script[^>]+src=', text)
    assert not re.search(r'<link[^>]+href=', text)
    assert '@import' not in text
    assert not re.search(r'url\(\s*[\'"]?(?!data:|#)', text)
    outside = [line for line in text.splitlines() if SITE_LINK.search(line) and 'site-link' not in line and 'xml-namespace' not in line]
    assert outside == [], outside


def test_loads_offline_with_no_requests_and_shows_both_choices(titration_file, browser):
    context = browser.new_context(offline=True)
    context.route(re.compile(r'^(?!file:|data:|blob:)'), lambda route: route.abort())   # block anything outside the file
    page = context.new_page()
    problems, requests = [], []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.on('console', lambda m: problems.append(m.text) if m.type == 'error' else None)
    page.on('request', lambda r: requests.append(r.url))
    page.goto(url(titration_file))
    assert page.get_by_role('button', name='Learn how to titrate').is_visible()
    assert page.get_by_role('button', name='Perform a titration').is_visible()
    assert 'simulation, not measured data' in page.inner_text('body').lower()
    assert [r for r in requests if not r.startswith(('file:', 'data:'))] == []
    assert problems == []
    context.close()


@pytest.mark.parametrize('fragment, mode', [('#learn', 'learn'), ('#perform', 'perform')])
def test_fragments_open_a_mode(titration_file, page, fragment, mode):
    page.goto(url(titration_file, fragment))
    assert page.evaluate('document.body.dataset.mode') == mode


def test_choosing_a_mode_from_the_keyboard(titration_file, page):
    page.goto(url(titration_file))
    page.get_by_role('button', name='Learn how to titrate').focus()
    page.keyboard.press('Enter')
    assert page.evaluate('document.body.dataset.mode') == 'learn'
    assert page.get_by_role('button', name='Back to start').is_visible()


def test_works_when_storage_is_blocked(titration_file, browser):
    context = browser.new_context()
    context.add_init_script("Object.defineProperty(window, 'localStorage', {get() { throw new Error('blocked'); }});")
    page = context.new_page()
    problems = []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.goto(url(titration_file))
    page.get_by_label('Lab code').fill('abc')
    page.get_by_role('button', name='Perform a titration').click()
    assert page.evaluate('document.body.dataset.mode') == 'perform'
    assert problems == []
    context.close()


def test_lab_code_is_remembered_separately_per_mode(titration_file, page):
    page.goto(url(titration_file))
    page.get_by_label('Lab code').fill('Hello')
    page.get_by_role('button', name='Perform a titration').click()
    assert page.evaluate('Object.keys(localStorage).filter(k => k.includes("perform")).length') >= 1
    assert page.evaluate('Object.keys(localStorage).filter(k => k.includes("learn")).length') == 0


def test_no_sideways_scrolling_on_a_phone(titration_file, browser):
    context = browser.new_context(viewport={'width': 360, 'height': 700})
    page = context.new_page()
    page.goto(url(titration_file))
    assert page.evaluate('document.documentElement.scrollWidth') <= 360
    context.close()


def make_demo(root, js):
    (root / 'shared').mkdir(parents=True, exist_ok=True)
    (root / 'src' / 'demo').mkdir(parents=True, exist_ok=True)
    (root / 'shared' / 'kit.js').write_text('globalThis.LabKit = {};', encoding='utf-8')
    (root / 'shared' / 'lab.css').write_text('body{}', encoding='utf-8')
    (root / 'src' / 'demo' / 'template.html').write_text('<style>{{CSS}}</style><script>{{JS}}</script>', encoding='utf-8')
    (root / 'src' / 'demo' / 'bad.js').write_text(js, encoding='utf-8')


@pytest.mark.parametrize('js', ["fetch('https://example.com/x');", "var a = '</script>';", "@import 'x.css';"])
def test_build_refuses_outside_references_and_names_the_file(tmp_path, js):
    make_demo(tmp_path, js)
    with pytest.raises(build.BuildError, match='bad.js'):
        build.build_lab('demo', tmp_path)


def test_build_allows_the_one_marked_site_link(tmp_path):
    make_demo(tmp_path, "var link = 'https://x.org'; // site-link")
    assert build.build_lab('demo', tmp_path).is_file()


def test_the_lab_code_note_says_it_is_for_coming_back(titration_file, page):
    page.goto(url(titration_file))
    note = page.locator('.field .aside').inner_text()
    assert 'any code word' in note.lower()
    assert 'interrupted' in note and 'carry on' in note
    assert 'special' in note
