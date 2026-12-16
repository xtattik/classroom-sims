"""The Stage 6 website page that links to the lab, and the sample data on it.

These need the Stage 6 site (senior_science_website) beside this repository, or STAGE6_SITE pointing at it;
they are skipped without it."""
import json
import re
import subprocess
import sys
from pathlib import Path

import pytest

import sample_data

LABS = Path(__file__).resolve().parent.parent
ROOT = sample_data.SITE
PAGE = sample_data.PAGE
LAB_URL = 'https://classroom-sims.xtattik.workers.dev/chemistry-labs/'

pytestmark = pytest.mark.skipif(not PAGE.is_file(), reason='the Stage 6 site is not beside this repository')
RHYME = 'Long and thin? Rinse with what goes within. Round or fat? Water rinses that!'


def page_text():
    return PAGE.read_text(encoding='utf-8')


def test_the_practical_offers_a_lab_and_a_virtual_version_with_working_links():
    text = page_text()
    assert '=== "In the lab"' in text and '=== "Virtual"' in text
    for target in ('titration/)', 'titration/#learn)', 'titration/#perform)', 'titration/?download)'):
        assert f'({LAB_URL}{target}' in text, target
    assert 'Download (works offline)' in text and 'Open in your browser' in text
    assert re.search(r'no at-home version', text, re.I)


def test_the_page_says_where_the_carbonate_constants_come_from():
    text = page_text()
    assert '6.35' in text and '10.33' in text and 'not on the data sheet' in text


def test_the_rhyme_is_on_the_page_and_in_the_lab():
    assert RHYME in page_text()
    assert RHYME in (LABS / 'src' / 'titration' / 'ui-learn.js').read_text(encoding='utf-8')


def test_the_sample_data_on_the_page_is_what_the_model_gives():
    text = page_text()
    block = text.split('<!-- sample-data:start -->')[1].split('<!-- sample-data:end -->')[0]
    assert block.strip() == sample_data.render(indent=4).strip()
    data = sample_data.compute()
    assert f"{data['stop2']:.2f}" in block and f"{data['stop3']:.2f}" in block
    assert f"{data['assumedC']:.5f}" in block


def test_sample_data_is_a_sensible_careful_run():
    data = sample_data.compute()
    assert data['mass'] == 1.325 and abs(data['assumedC'] - 0.05000) < 1e-5
    answers = sample_data.answers(data)
    assert abs(answers['hcl'] - data['hcl']) / data['hcl'] < 0.008
    assert abs(answers['naoh'] - data['naoh']) / data['naoh'] < 0.012
    for key in ('rough2', 'rough3'):
        assert answers[key] >= data['stop' + key[-1]]


def test_the_site_builds_strictly_and_its_lab_links_open_the_one_copy_in_a_new_tab(tmp_path):
    result = subprocess.run([sys.executable, '-m', 'mkdocs', 'build', '--strict', '-d', str(tmp_path)], cwd=ROOT,
                            capture_output=True, text=True, encoding='utf-8', errors='replace')
    assert result.returncode == 0, result.stdout[-2000:] + result.stderr[-2000:]
    assert not (tmp_path / 'labs').exists(), 'the site should not carry its own copy of the labs any more'
    html = (tmp_path / 'chemistry' / 'year-12' / 'acid-base-reactions' / 'quantitative-analysis' / 'index.html').read_text(encoding='utf-8')
    links = re.findall(r'<a [^>]*href="' + re.escape(LAB_URL) + r'titration/[^"]*"[^>]*>', html)
    assert len(links) >= 4, links
    for link in links:
        assert 'target="_blank"' in link and 'noopener' in link, link


def test_the_sample_answers_follow_from_the_numbers_printed_beside_them():
    block = sample_data.render(indent=0)
    hcl = re.search(r'\\dfrac\{2 \\times ([\d.]+) \\times ([\d.]+)\}\{([\d.]+)\} = ([\d.]+)', block)
    naoh = re.search(r'\\dfrac\{([\d.]+) \\times ([\d.]+)\}\{([\d.]+)\} = ([\d.]+)', block.split('C(\\ce{NaOH})')[1])
    assert hcl and naoh
    for found, factor in ((hcl, 2), (naoh, 1)):
        a, b, c, shown = (float(x) for x in found.groups())
        assert abs(factor * a * b / c - shown) / shown < 0.0005, (found.group(0), factor * a * b / c)
