"""Sample data for the virtual titration, for students who could not do the practical.

    python chemistry-labs/sample_data.py            print the Markdown
    python chemistry-labs/sample_data.py --write    put it into the Stage 6 website page, between its markers

The Stage 6 site (senior_science_website) is looked for beside this repository, or wherever STAGE6_SITE points.

The numbers come from a careful run of the lab with the lab code `sample`, so they are what the lab itself gives.
"""
import json
import math
import subprocess
import sys
from pathlib import Path

import os

LABS = Path(__file__).resolve().parent
SITE = Path(os.environ.get('STAGE6_SITE') or LABS.parent.parent / 'senior_science_website')
PAGE = SITE / 'docs' / 'chemistry' / 'year-12' / 'acid-base-reactions' / 'quantitative-analysis.md'
START, END = '<!-- sample-data:start -->', '<!-- sample-data:end -->'
CODE = 'sample'

NODE = """
for (const f of ['shared/kit.js', 'shared/chem.js', 'src/titration/model.js']) require('./' + f);
const M = globalThis.TitrationModel, code = %r;
const c = M.carefulChoices(code), s = M.standard(code, c), t = M.unknowns(code);
console.log(JSON.stringify({mass: c.standard.weighedG, assumedC: s.assumedC,
  stop2: c.steps[2].stopAtMl, stop3: c.steps[3].stopAtMl, hcl: t.hclC, naoh: t.naohC}));
""" % CODE


def compute():
    result = subprocess.run(['node', '-e', NODE], cwd=LABS, capture_output=True, text=True, encoding='utf-8', check=True)
    return json.loads(result.stdout)


def titres(stop):
    """A rough titre (added 1.00 mL at a time, so the next whole millilitre) and three concordant trials."""
    return {'Rough': float(math.ceil(stop - 1e-9)), 'Trial 1': stop, 'Trial 2': round(stop + 0.05, 2), 'Trial 3': stop}


def answers(data):
    """Worked from the numbers as they are printed on the page (0.05000, means to 2 decimal places), so a student
    who checks the working gets exactly the key."""
    t2, t3 = titres(data['stop2']), titres(data['stop3'])
    mean2 = round(sum(t2[k] for k in ('Trial 1', 'Trial 2', 'Trial 3')) / 3, 2)
    mean3 = round(sum(t3[k] for k in ('Trial 1', 'Trial 2', 'Trial 3')) / 3, 2)
    standard = float(f"{data['assumedC']:.5f}")
    hcl = float(f'{2 * standard * 0.02500 / (mean2 / 1000):.4g}')
    naoh = float(f'{hcl * (mean3 / 1000) / 0.02500:.4g}')
    return {'rough2': t2['Rough'], 'rough3': t3['Rough'], 'mean2': mean2, 'mean3': mean3, 'hcl': hcl, 'naoh': naoh, 'standard': standard}


def table(values):
    lines = ['| Titration | Initial reading (mL) | Final reading (mL) | Titre (mL) |', '|---|---|---|---|']
    for name, final in values.items():
        lines.append(f'| {name} | 0.00 | {final:.2f} | {final:.2f} |')
    return lines


def render(indent=0):
    data = compute()
    a = answers(data)
    t2, t3 = titres(data['stop2']), titres(data['stop3'])
    lines = [
        f'**Sample data** (lab code `{CODE}`), if you could not do the practical. Use it to practise the calculations and the evaluation.',
        '',
        f"**The standard solution.** {data['mass']:.3f} g of anhydrous sodium carbonate, dried, made up to 250.0 mL. "
        f"Concentration: {data['assumedC']:.5f} mol L⁻¹.",
        '',
        '**Step 2: the unknown hydrochloric acid in the burette, 25.00 mL of the standard in the flask, methyl orange.**',
        '',
        *table(t2),
        '',
        '**Step 3: the standardised hydrochloric acid in the burette, 25.00 mL of the unknown sodium hydroxide in the flask, phenolphthalein.**',
        '',
        *table(t3),
        '',
        '??? success "Check your calculations"',
        f"    The rough titres are not averaged. The three trials agree within 0.10 mL; their mean titres are {a['mean2']:.2f} mL and {a['mean3']:.2f} mL.",
        '',
        f"    \\(C(\\ce{{HCl}}) = \\dfrac{{2 \\times {a['standard']:.5f} \\times 0.02500}}{{{a['mean2'] / 1000:.5f}}} = {a['hcl']:.4g}\\ \\text{{mol L}}^{{-1}}\\)",
        '',
        f"    \\(C(\\ce{{NaOH}}) = \\dfrac{{{a['hcl']:.4g} \\times {a['mean3'] / 1000:.5f}}}{{0.02500}} = {a['naoh']:.4g}\\ \\text{{mol L}}^{{-1}}\\)",
        '',
        f"    The unknown solutions were really {data['hcl']} mol L⁻¹ (HCl) and {data['naoh']} mol L⁻¹ (NaOH). "
        'Compare your answers with these, and find the percentage difference.',
    ]
    pad = ' ' * indent
    return '\n'.join((pad + line) if line else '' for line in lines) + '\n'


def write_into_page():
    text = PAGE.read_text(encoding='utf-8')
    head, rest = text.split(START, 1)
    _, tail = rest.split(END, 1)
    PAGE.write_text(f'{head}{START}\n{render(indent=4)}    {END}{tail}', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if '--write' in sys.argv:
        write_into_page()
        print('written to', PAGE)
    else:
        print(render())
