# Classroom Sims

Smaller classroom simulations and games, one folder each, deployed together as one Cloudflare Worker (`classroom-sims.xtattik.workers.dev`). They are listed on the Learning Simulations and Entertainment hub, and linked from the science sites (those links open in a new tab).

| Folder | What it is | Came from |
| --- | --- | --- |
| `battleship/` | Battleship on a Cartesian Plane (Maths, Stage 4) | `BattleShip/battleship_V14.html` |
| `generator-lab/` | Generator Lab 3D (Physics, Stage 5/6): build a generator to hit a target voltage on a budget | `Generator-Sim/generator-3d.html` |
| `disease-spread/` | Disease Spread Simulator (Biology, Stage 5) | `DiseaseSIM/DiseaseSIM1.HTML` |
| `plant-life/` | Plant Needs Explorer (Biology, Stage 4): light, water, soil and temperature; fair tests with up to 3 pots | `Plant SImulator/PlantSIM3.html` |
| `homeostasis-lab/` | Homeostasis Lab (Biology, Stage 5, coordination and homeostasis): the student is the body's control centre. Tutorial, then three harder days (beach: temperature; school: + blood glucose with insulin/glucagon; race: + water and carbon dioxide, linked side effects). "Watch your body do it" replays a day under the body's own negative feedback. Model in `model.js`, tests: `node homeostasis-lab/tests/model.test.js` | new (18 Dec 2026) |
| `reading-scales/` | Reading Scales Lab (Working scientifically, Stage 4, using equipment): read measuring cylinders, thermometers, rulers, tape measures, spring balances, dials, gauges and meters from a picture of the scale. Four levels of 8 questions (digital displays; simple scales; work out what a small mark is worth; multi-range meters and ×1000, mA, kg and minutes conversions) plus endless practice on one tool. Attempt first: a nudge after a wrong answer, worked steps once the question is finished. Teacher links: `?level=3`, `?tool=cyl10`. Questions in `model.js`, pictures in `draw.js`, tests: `node reading-scales/tests/model.test.js` | new (20 Dec 2026) |
| `dna-face/` | DNA Face Builder (Stage 5 Biology, DNA and genes): a very simplified model where each face feature has a three-base code. Build mode (choose each feature, add the base pairs, mismatches rejected), unzip and copy the DNA, then a cell-division cut scene grows the face. Advanced: write the code for a given face from the chart, match one of three strands to a face, and a timed mutation challenge where errors stay in and become harmless or harmful mutations, followed by how often mutations happen and how the body repairs them. Teacher links: `?mode=build`, `write`, `match`, `mutate`. Codes in `model.js`, face in `face.js`, DNA pictures in `dna.js`, tests: `node dna-face/tests/model.test.js` | new (20 Dec 2026) |
| `pcr-gel/` | PCR and Gel Lab (Stage 6 Biology, Year 12 Biotechnology / Heredity): design two primers by base pairing on either side of a repeat region, set the thermal cycler (denature, anneal, extend, cycles) and watch the copies double, load and run an agarose gel (leads, voltage, run time, stain under blue light), then read bands against a ladder. Two cases: forensic (two regions; the culprit's brother also matches at Region 1) and paternity (sometimes neither man). **Guided walkthrough** = fixed case, ready-made primers, an explanation box at every station and a settings check before the PCR. **Do it yourself** = students design primers and each case gets new random results (seeded, shown as "Case 1234"). Mistakes show up as consequences on the gel, with a "help me check it" list afterwards. Layers: labels, numbers, graphs (amplification curve, ladder size chart), maths. Teacher links: `?case=forensic` or `?case=paternity`, then `&guided`, `&seed=1234` (same random case for a whole class) or `&ready` (skip primer design). Model in `model.js`, pictures in `draw.js`, tests: `node pcr-gel/tests/model.test.js` | new (20 Dec 2026) |
| `incline-lab/` | Inclined Plane Lab (Physics, Stage 6, Year 11 mechanics): static and kinetic friction for 12 object/surface pairs, slip angle (tan θ = μs), resolving mg, measured a against sin θ. `?lab` hides μ values (student lab mode, small run-to-run spread); 3 mystery surfaces are always hidden (answers on the Stage 6 page). Model in `model.js`, tests: `node incline-lab/tests/model.test.js` | new (16 Dec 2026) |
| `chemistry-labs/` | Five Year 11-12 Chemistry virtual labs: titration, titration curves, back titration, solubility, combustion (see below) | moved from senior_science_website `labs/` (16 Dec 2026) |
| `inheritance-lab/` | Inheritance Lab (Stage 5 Biology, inheritance): one gene, two alleles. Punnett squares (fill the square; work out parents' genotypes from words; work backwards from offspring counts), pedigree detective (dominant or recessive and the family that proves it; genotypes including "can't tell"; predict a child's chance), and breeding challenges (test cross a mystery guinea pig, find hidden carriers to breed a white pup, self-pollinate peas to find a pure-breeding plant). Challenge levels: two traits at once (16-box square from the students' own gametes), snapdragon colours (incomplete dominance), ABO blood groups (co-dominance, three alleles, "who could be the father?"). Attempt first throughout. Teacher links: `?mode=punnett&level=1-3`, `?mode=pedigree&level=1-3`, `?mode=breed&level=mystery|white|pure`, `?mode=punnett&level=4`, `?mode=beyond&level=snap|blood1|blood2|blood3`. Model in `model.js`, pictures in `draw.js`, tests: `node inheritance-lab/tests/model.test.js` | new (21 Dec 2026) |

Each game is the `index.html` in its folder, so its address is `https://<site>/<folder>/`.

`disease-spread/` has its own copy of Chart.js (`chart.umd.min.js`, v4.6.3, MIT licence), so it works offline and doesn't depend on a CDN.

The first four came from the old JavaScript_Projects scratchpad. This repo is now their only home.

## Chemistry virtual labs

`chemistry-labs/` is the one copy of the Stage 6 chemistry labs; the Stage 6 site and the hub link here. Each lab is built from source into one self-contained file, `chemistry-labs/<lab>/index.html`, served at `https://classroom-sims.xtattik.workers.dev/chemistry-labs/<lab>/`. Mode links still work after the address, e.g. `titration/#learn`, and `?download` shows a banner to save an offline copy.

- Design and decisions: `chemistry-labs/DESIGN.md`.
- Rebuild after editing `src/` or `shared/`: `python chemistry-labs/build.py all` (commit the built files).
- Tests (need `pip install pytest playwright`, Node.js, and a Chromium): `python -m pytest chemistry-labs/tests -q`. The tests that check the Stage 6 page and its sample data look for `senior_science_website` beside this folder (or `STAGE6_SITE`) and are skipped without it.
- Only the built pages are published: `.assetsignore` keeps the source, tests and notes off the site.

## Deploy

Cloudflare Worker `classroom-sims` (`wrangler.jsonc`, static assets, no build step), connected to this repo.
