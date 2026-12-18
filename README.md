# Classroom Sims

Smaller classroom simulations and games, one folder each, deployed together as one Cloudflare Worker (`classroom-sims.xtattik.workers.dev`). They are listed on the Learning Simulations and Entertainment hub, and linked from the science sites (those links open in a new tab).

| Folder | What it is | Came from |
| --- | --- | --- |
| `battleship/` | Battleship on a Cartesian Plane (Maths, Stage 4) | `BattleShip/battleship_V14.html` |
| `generator-lab/` | Generator Lab 3D (Physics, Stage 5/6): build a generator to hit a target voltage on a budget | `Generator-Sim/generator-3d.html` |
| `disease-spread/` | Disease Spread Simulator (Biology, Stage 5) | `DiseaseSIM/DiseaseSIM1.HTML` |
| `plant-life/` | Plant Needs Explorer (Biology, Stage 4): light, water, soil and temperature; fair tests with up to 3 pots | `Plant SImulator/PlantSIM3.html` |
| `homeostasis-lab/` | Homeostasis Lab (Biology, Stage 5, coordination and homeostasis): the student is the body's control centre. Tutorial, then three harder days (beach: temperature; school: + blood glucose with insulin/glucagon; race: + water and carbon dioxide, linked side effects). "Watch your body do it" replays a day under the body's own negative feedback. Model in `model.js`, tests: `node homeostasis-lab/tests/model.test.js` | new (18 Dec 2026) |
| `incline-lab/` | Inclined Plane Lab (Physics, Stage 6, Year 11 mechanics): static and kinetic friction for 12 object/surface pairs, slip angle (tan θ = μs), resolving mg, measured a against sin θ. `?lab` hides μ values (student lab mode, small run-to-run spread); 3 mystery surfaces are always hidden (answers on the Stage 6 page). Model in `model.js`, tests: `node incline-lab/tests/model.test.js` | new (16 Dec 2026) |
| `chemistry-labs/` | Five Year 11-12 Chemistry virtual labs: titration, titration curves, back titration, solubility, combustion (see below) | moved from senior_science_website `labs/` (16 Dec 2026) |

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
