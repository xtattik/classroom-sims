import sys
from pathlib import Path

import pytest

LABS = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(LABS))

import build  # noqa: E402


@pytest.fixture(scope='session')
def titration_file():
    return build.build_lab('titration', LABS)


@pytest.fixture(scope='session')
def curves_file():
    return build.build_lab('titration-curves', LABS)


@pytest.fixture(scope='session')
def back_file():
    return build.build_lab('back-titration', LABS)


@pytest.fixture(scope='session')
def browser():
    from playwright.sync_api import Error, sync_playwright
    with sync_playwright() as p:
        problems = []
        for channel in ('chrome', 'msedge'):
            try:
                b = p.chromium.launch(channel=channel)
                break
            except Error as error:
                problems.append(str(error).splitlines()[0])
        else:
            try:  # Playwright's own Chromium (python -m playwright install chromium)
                b = p.chromium.launch()
            except Error as error:
                raise RuntimeError('no browser: ' + '; '.join(problems + [str(error).splitlines()[0]]))
        yield b
        b.close()


@pytest.fixture(scope='session')
def solubility_file():
    return build.build_lab('solubility', LABS)


@pytest.fixture(scope='session')
def combustion_file():
    return build.build_lab('combustion', LABS)
