"""Join one lab's source into a single HTML file that needs nothing from outside.

    python chemistry-labs/build.py titration

Reads shared/kit.js, shared/chem.js, bench.js and calc.js (if present), shared/fx.js (if the lab uses LabFX), src/<lab>/*.js (in name order), shared/lab.css,
src/<lab>/*.css and src/<lab>/template.html (all inside chemistry-labs/), and writes chemistry-labs/<lab>/index.html,
which the classroom-sims site serves at /chemistry-labs/<lab>/.

A lab must work with the network off, so the build refuses any source that points outside the file:
a web address (except a line marked `site-link` or `xml-namespace`), an @import, a url() that isn't inline data, or a closing
script/style tag inside code.
"""
import re
import sys
from pathlib import Path

LABS = Path(__file__).resolve().parent
WEB_ADDRESS = re.compile(r'https?://', re.I)
CSS_OUTSIDE = re.compile(r'url\(\s*[\'"]?(?!data:|#)')


class BuildError(Exception):
    pass


def _check(path, text, kind):
    for number, line in enumerate(text.splitlines(), start=1):
        if WEB_ADDRESS.search(line) and 'site-link' not in line and 'xml-namespace' not in line:
            raise BuildError(f'{path.name} line {number}: a web address. A lab must not load or call anything '
                             f'from outside the file. (A single link back to the site may be marked "site-link", and the SVG namespace "xml-namespace".)')
        if '@import' in line:
            raise BuildError(f'{path.name} line {number}: @import loads another file.')
        if kind == 'css' and CSS_OUTSIDE.search(line):
            raise BuildError(f'{path.name} line {number}: url() must be inline data, not a file or address.')
        closer = '</script' if kind == 'js' else '</style' if kind == 'css' else None
        if closer and closer in line.lower():
            raise BuildError(f'{path.name} line {number}: "{closer}>" would end the page\'s code early.')


def build_lab(name, root=None):
    root = Path(root) if root else LABS
    shared, source = root / 'shared', root / 'src' / name
    template_path = source / 'template.html'
    if not template_path.is_file():
        raise BuildError(f'no lab called "{name}": {template_path} is missing')

    own_js = sorted(source.glob('*.js'))
    uses_fx = any('LabFX' in p.read_text(encoding='utf-8') for p in own_js)   # the shared lab stage, only where it's used
    js = ([shared / 'kit.js'] + [p for p in (shared / 'chem.js', shared / 'bench.js', shared / 'calc.js') if p.is_file()]
          + ([shared / 'fx.js'] if uses_fx else []) + own_js)
    css = [shared / 'lab.css'] + sorted(source.glob('*.css'))
    parts = {'js': [], 'css': []}
    for kind, files in (('js', js), ('css', css)):
        for path in files:
            text = path.read_text(encoding='utf-8')
            _check(path, text, kind)
            parts[kind].append(f'/* {path.name} */\n{text.rstrip()}\n')
    template = template_path.read_text(encoding='utf-8')
    _check(template_path, template, 'html')

    page = template.replace('{{CSS}}', '\n'.join(parts['css'])).replace('{{JS}}', '\n'.join(parts['js']))
    target = root / name / 'index.html'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(page, encoding='utf-8', newline='\n')
    return target


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if len(sys.argv) != 2:
        sys.exit('Usage: python chemistry-labs/build.py <lab name>  (or: all)')
    names = sorted(p.name for p in (LABS / 'src').iterdir() if p.is_dir()) if sys.argv[1] == 'all' else [sys.argv[1]]
    try:
        for name in names:
            print(build_lab(name))
    except BuildError as error:
        sys.exit(f'Not built.\n{error}')
