"""Served from the web, every lab offers a copy of itself that works offline."""
import functools
import http.server
import threading

import pytest

import build

LABS_DIR = build.LABS
NAMES = ['titration', 'titration-curves', 'back-titration', 'solubility', 'combustion']


@pytest.fixture(scope='module')
def server():
    for name in NAMES:
        build.build_lab(name)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(LABS_DIR.parent))
    handler.log_message = lambda *args: None
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    yield f'http://127.0.0.1:{httpd.server_port}/{LABS_DIR.name}/'
    httpd.shutdown()


@pytest.mark.parametrize('name', NAMES)
def test_download_button_saves_the_lab_file(server, browser, tmp_path, name):
    context = browser.new_context(accept_downloads=True)
    page = context.new_page()
    problems = []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.goto(server + name + '/?download')
    banner = page.locator('.offline-banner button.offline-copy')
    assert banner.count() == 1
    assert page.locator('.offline-footer button.offline-copy').count() == 1
    with page.expect_download() as info:
        banner.click()
    saved = tmp_path / info.value.suggested_filename
    info.value.save_as(saved)
    assert saved.name == build.LABS.joinpath(name).name + ('.html' if name == 'titration-curves' else '-lab.html')
    assert saved.read_bytes().decode('utf-8') == (LABS_DIR / name / 'index.html').read_text(encoding='utf-8')
    assert problems == []
    context.close()


def test_no_banner_without_the_query_and_no_button_from_a_saved_file(server, browser):
    context = browser.new_context()
    page = context.new_page()
    page.goto(server + 'titration/')
    assert page.locator('.offline-banner').count() == 0
    assert page.locator('.offline-footer').count() == 1
    page.goto((LABS_DIR / 'titration' / 'index.html').resolve().as_uri() + '?download')
    assert page.locator('.offline-copy').count() == 0
    context.close()
