# Virtual titration lab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One downloadable HTML file, `docs/labs/titration.html`, containing a "Learn how to titrate" mode and a "Perform a titration" mode for Year 12 Acid–Base Part A, linked from the website's titration practical.

**Architecture:** The chemistry is a set of pure JavaScript functions (curves, indicators, a hidden-state apparatus model that is a pure function of the lab code and the student's recorded choices, and a review that finds each fault's effect by replaying the run with that choice corrected). Screens sit on top. A small Python build script joins plain-script source files, CSS and a template into one file with nothing external. Model tests run with Node's built-in test runner; built-file tests run in a real browser with Playwright. One command runs both.

**Tech Stack:** plain JavaScript and inline SVG (no framework, no bundler); Node 24 `node --test`; Python 3.14 with pytest and Playwright (already in the repo `venv`); MkDocs.

**Spec:** `labs/DESIGN.md` (approved 2 December 2026). Site facts it relies on: `docs/chemistry/year-12/acid-base-reactions/quantitative-analysis.md`.

## Global Constraints

- One HTML file per lab; it loads and runs with the network off and makes **no request of any kind** (no fonts, icons, scripts, analytics). Size under 500 KB.
- Works opened straight from the downloaded file (`file://`), in current Chrome, Edge, Firefox and Safari, on a Chromebook, and on a phone held upright (360 px wide).
- Everything can be done from the keyboard. Colour is never the only signal: every indicator colour is also written in words. Site colour-blind-safe palette (`DIAGRAM-STYLE.md`) elsewhere.
- Privacy: nothing leaves the device. Results are kept in the browser's storage, **separately for Learn and Perform**, and the lab works when storage is blocked.
- Notation, constants and answers agree with the site: relative atomic masses Na 22.99, C 12.01, O 16.00, H 1.008, Cl 35.45; \(K_w = 1.0\times10^{-14}\); indicator ranges methyl orange 3.1–4.4 (red→yellow), bromothymol blue 6.0–7.6 (yellow→blue), phenolphthalein 8.3–10.0 (colourless→pink); concordant means within 0.10 mL; burette read to ±0.05 mL; 50.00 mL burette, 25.00 mL pipette, 250.0 mL volumetric flask. Carbonate \(pK_{a1}=6.35\), \(pK_{a2}=10.33\) (typical literature values; not on the data sheet, so Task 7 adds a note to the site page).
- Every screen says it is a **simulation, not measured data**; the saved report says so too.
- Lab code: trimmed and lower-cased, so `" Ab1 "` and `"ab1"` give the same unknowns. `#learn` and `#perform` after the file's address open that mode; `#teacher` shows true values.
- Work on `main`, commit locally, **never push without asking**.
- Test command (all tasks): `venv/Scripts/python.exe -m pytest labs/tests -q`

## Review Focus

1. In Perform mode nothing warns the student about a mistake before they submit: no text, colour, icon or enabled/disabled state differs between a careful run and a mistake-laden run. (Tasks 4, 5)
2. The built file works offline from `file://`, makes zero network requests, and still works with `localStorage` throwing. (Tasks 1, 8)
3. The same lab code always gives the same unknowns; odd codes (blank, spaces, capitals, accents, emoji, 500 characters) never crash. (Task 3)
4. Bad numbers never produce `NaN`, `Infinity` or a stack trace on screen: negative or huge volumes, a titre over 50 mL, weighing nothing, `0,1068` with a comma, units typed into an answer box, blank boxes. (Tasks 3, 4, 5)
5. A full run in both modes works by keyboard alone and at 360 px wide; the saved CSV and report are correct, including a name or note with commas, quotes and accents. (Tasks 1, 4, 8)

## File Structure

```
labs/
  DESIGN.md
  plans/2026-12-02-virtual-titration.md
  build.py                       joins one lab into one HTML file
  shared/kit.js                  global LabKit: seededRandom, safeStore, toCSV, download, normaliseCode
  shared/chem.js                 global Chem: molarMass, indicators, titrationCurve, endPointMl
  shared/lab.css                 look shared by all labs
  src/titration/model.js         global TitrationModel (hidden-state apparatus)
  src/titration/review.js        global TitrationReview
  src/titration/ui-*.js          start screen, bench, calculator, learn coach, review screen
  src/titration/template.html    page skeleton with placeholders for CSS and JS
  tests/model/*.test.js          node:test unit tests of kit, chem, model, review
  tests/test_model.py            runs `node --test labs/tests/model` and fails with its output
  tests/test_built.py            Playwright tests on docs/labs/titration.html
docs/labs/titration.html         the finished file (committed)
```

Source files are plain scripts: each defines one global object (for example `globalThis.Chem = {...}`) and uses no `import`/`export`, so Node tests load them with `require` and the build script just concatenates them.

---

### Task 1: Build script, page shell, offline guarantee

**Files:**
- Create: `labs/build.py`, `labs/shared/kit.js`, `labs/shared/lab.css`, `labs/src/titration/template.html`, `labs/src/titration/ui-start.js`, `labs/tests/test_model.py`, `labs/tests/model/kit.test.js`, `labs/tests/test_built.py`

**Interfaces:**
- Produces: `build.build_lab(name: str, root: Path) -> Path` (writes `docs/labs/<name>.html`; CLI `venv/Scripts/python.exe labs/build.py titration`). Source order: `shared/kit.js`, `shared/chem.js`, then `src/<name>/*.js` sorted by name. Fails with a message naming the file if a source contains `http://`, `https://` (other than the single site link constant in `ui-start.js`), `@import` or `url(` pointing outside the file.
- `LabKit.normaliseCode(code: string): string` (trim, lower-case, collapse inner spaces; `null`/`undefined` → `''`).
- `LabKit.seededRandom(code: string): () => number` (deterministic, uniform in [0,1)).
- `LabKit.safeStore(namespace: string): {get(key), set(key, value), remove(key)}` (JSON; never throws; falls back to memory when storage throws).
- `LabKit.toCSV(rows: Array<Array<string|number>>): string` (RFC 4180 quoting, CRLF line ends, UTF-8 BOM added by `LabKit.download`).
- `LabKit.download(filename: string, text: string, mime: string): void`.

- [ ] **Step 1: Write failing tests.** `kit.test.js`: same code → same sequence; different codes differ; `normaliseCode(' Ab  1 ') === 'ab 1'`; `toCSV([['a,b','say "hi"','é']])` quotes correctly; `safeStore` works when `globalThis.localStorage` is a getter that throws, and namespaces don't collide. `test_model.py`: runs `node --test labs/tests/model`. `test_built.py` (`titration.html` built by a session fixture): no `src=`, `href=` (except `href="#..."` and the one site link), `@import` or `url(` pointing outside; size < 500 KB; with Playwright `route('**/*', abort)` and `context.set_offline(True)` the file at `file://` loads, shows two choices ("Learn how to titrate", "Perform a titration"), records **zero** non-file requests, and has no console errors; `#learn` and `#perform` select the mode; with `localStorage` replaced by a throwing getter via `add_init_script` the page still loads.
- [ ] **Step 2: Run the tests; expect FAIL** (nothing exists).
- [ ] **Step 3: Implement** `kit.js`, `build.py` (template placeholders `{{CSS}}` and `{{JS}}`), the start screen (two large cards, "new to this? Learn first" link in the Perform card, lab-code box, "simulation, not measured data" line, link back to the website page), and `lab.css` (system fonts only, 16 px minimum, visible focus outlines, mobile-first).
- [ ] **Step 4: Run the tests; expect PASS.**
- [ ] **Step 5: Commit** `git add labs && git commit -m "Labs: build script, page shell, offline checks"`.

---

### Task 2: Chemistry core

**Files:** Create `labs/shared/chem.js`, `labs/tests/model/chem.test.js`.

**Interfaces:**
- Produces:
  - `Chem.molarMass(formula: string): number` (element counts and a hydrate dot, e.g. `"Na2CO3.10H2O"`; unknown element throws `Error('Unknown element X')`).
  - `Chem.INDICATORS: {methylOrange, bromothymolBlue, phenolphthalein}`, each `{label, low, high, acidWords, baseWords}`.
  - `Chem.indicatorColour(name: string, pH: number): {css: string, words: string, baseFraction: number}` (words include intermediate shades such as "orange").
  - `Chem.titrationCurve(spec): (addedMl: number) => number` where `spec = {flask: {kind: 'strongBase'|'strongAcid'|'carbonate', concentration, volumeMl}, burette: {kind: 'strongAcid'|'strongBase', concentration}}`. Solved from the charge balance by bisection on pH. Carbonate stays dissolved as H₂CO₃ (no CO₂ loss).
  - `Chem.endPointMl(curve, indicatorName: string, options?: {maxMl?: number, stepMl?: number}): number | null` (first volume at which the flask shows the indicator's end-point colour, `endWords`: methyl orange's first orange, bromothymol blue's green, phenolphthalein's pink gone; scanning in `stepMl` steps, default 60 mL and 0.005 mL; refine by bisection).

- [ ] **Step 1: Write failing tests** (`node:test`): `molarMass('Na2CO3')` is 105.99 (to 2 dp), `HCl` 36.46, `NaOH` 40.00, `Na2CO3.10H2O` 286.15; `molarMass('Xx')` throws. Strong/strong, 25.00 mL of 0.1000 mol L⁻¹ NaOH titrated with 0.1000 mol L⁻¹ HCl: pH 13.00 at 0 mL, 11.31 at 24.00 mL, 7.00 at 25.00 mL, 2.71 at 26.00 mL (each ±0.02). Carbonate, 25.00 mL of 0.05000 mol L⁻¹ with 0.1068 mol L⁻¹ HCl (the site's worked example, equivalence at 23.40 mL): pH within ±0.15 of 8.34 at 11.70 mL; between 3.8 and 4.3 at 23.40 mL; curve is non-increasing in `addedMl`. `endPointMl`: methyl orange on the carbonate titration within 1% of 23.40; phenolphthalein on the same titration between 0.40 and 0.50 of 23.40 (it changes before the first equivalence point); all three indicators on the strong/strong titration within 0.15 mL of 25.00. `indicatorColour('phenolphthalein', 7).words` is `'colourless'`; at pH 11 it is `'pink'`; `NaN` pH throws.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Implement** `chem.js` with the constants from Global Constraints.
- [ ] **Step 4: Run; expect PASS.**
- [ ] **Step 5: Commit** `"Labs: chemistry core with curves and indicators"`.

---

### Task 3: The apparatus model (hidden truth, recorded choices)

**Files:** Create `labs/src/titration/model.js`, `labs/tests/model/model.test.js`.

**Interfaces:**
- Consumes: `LabKit.seededRandom`, `LabKit.normaliseCode`, `Chem.*`.
- Produces `TitrationModel`, a **pure function of the lab code and a `choices` record** (nothing is stored inside it):
  - `TitrationModel.unknowns(code): {hclC: number, naohC: number}` true concentrations in mol L⁻¹, three significant figures, each in [0.080, 0.120].
  - `choices = {standard: {substance: 'na2co3'|'naoh'|'na2co3-10h2o'|'hcl', weighedG: number, dried: boolean, beakerRinsedIn: boolean, fill: 'mark'|{overMl: number}|{underMl: number}}, steps: {2: STEP, 3: STEP}}` where `STEP = {indicator, stopAtMl: number, readError: number, burette: {rinsedWith: 'titrant'|'water'|'nothing', bubbleRemoved: boolean, funnelLeftIn: boolean}, pipette: {rinsedWith: 'solution'|'water'|'nothing'}, flask: {rinsedWith: 'water'|'nothing'|'solution'}}` (glassware is prepared again for each titration, as in a real lab) with documented defaults for a careful run (`TitrationModel.carefulChoices(code)`).
  - `TitrationModel.standard(code, choices): {assumedC: number, trueC: number}`: what the student calculates from (using the molar mass of the substance they believe they have) against what is really in the flask.
  - `TitrationModel.step(code, choices, which: 2|3): {trueEndMl: number, colourAt(trueMl): {css, words}, readingFor(trueMl): number, flaskMoles: number}`: the volume at which the chosen indicator really changes, given what is really in the flask and burette (Step 2: carbonate or chosen standard in the flask, unknown HCl in the burette; Step 3: unknown NaOH in the flask, HCl in the burette at its real concentration, diluted if the burette was rinsed with water).
  - `TitrationModel.studentAnswer(code, choices, which): number`: the concentration the student calculates from their recorded titre (`stopAtMl` as read, rounded to 0.05 mL) and their **assumed** values. Step 3 uses the student's Step 2 answer.
  - Realistic ranges, listed at the top of the file: pure anhydrous carbonate 99.9–100.0%; undried carbonate carries 0.5–2.0% water; sodium hydroxide pellets are 92–97% NaOH; decahydrate has between 8.5 and 10 waters; burette water film dilutes titrant by 0.5–1.5 mL in 50 mL; bubble 0.05–0.20 mL; funnel drips 0.05–0.30 mL; pipette rinsed with water dilutes the aliquot by 0.2–0.6 mL in 25.00 mL.

- [ ] **Step 1: Write failing tests.** Determinism and normalisation (`' ABC '` equals `'abc'`; blank, 500-character, accented and emoji codes return numbers in range, never `NaN`; different codes give different unknowns most of the time). A **careful run** reproduces both true concentrations within 0.5% for 200 random codes. The site's worked example holds: 1.325 g anhydrous carbonate in a 250.0 mL flask gives `assumedC` 0.05000. **Fault table**: with everything careful except one choice, `studentAnswer` for Step 2 (HCl) differs from `unknowns(code).hclC` in this direction and at least this size, and each is wrong by more than the careful run's error:

  | Deviation (glassware faults applied in **one** titration; the same fault in both would cancel) | Step 2 answer | Step 3 answer |
  |---|---|---|
  | burette rinsed with water (in Step 2; in Step 3 alone the directions swap) | low, ≥ 0.4% | follows Step 2 (low) |
  | pipette rinsed with water (Step 2; Step 3 alone swaps) | high, ≥ 0.4% | follows (high) |
  | flask rinsed with water | none (identical to careful) | none |
  | flask rinsed with the solution (Step 2; Step 3 alone swaps) | low | follows (low) |
  | funnel left in (Step 2; drops fall into the burette, so the final reading is too low; Step 3 alone swaps) | high | follows (high) |
  | air bubble left in the tip (Step 2; Step 3 alone swaps) | low | follows (low) |
  | stopped past the end point by 0.30 mL (Step 2; Step 3 alone swaps) | low | follows (low) |
  | phenolphthalein for carbonate and HCl | high, about double (between 2.0× and 2.3×) | not applicable |
  | sodium hydroxide as the standard | high | follows Step 2 |
  | carbonate not dried | high | follows Step 2 |
  | decahydrate used, calculated with the decahydrate molar mass (it has lost some water, so there are more moles than the mass suggests) | low | follows Step 2 |
  | flask filled 1.0 mL over the mark | high | follows Step 2 |
  | beaker not rinsed into the flask | high | follows Step 2 |

  Edge cases: `weighedG: 0` or negative or `NaN` returns a result object with `error: 'Nothing weighed'` (never throws, never `NaN`); `stopAtMl` above 50.00 returns `error: 'Burette ran out'`; below 0 is rejected; `readError` is clamped to ±0.30. Remove nothing from the model to make a test pass: if a direction in the table is wrong, rule on it in the ledger and fix the table first.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Implement** `model.js`.
- [ ] **Step 4: Run; expect PASS.**
- [ ] **Step 5: Commit** `"Labs: titration apparatus model with faults"`.

---

### Task 4: Perform mode screens

**Files:** Create `labs/src/titration/ui-bench.js`, `ui-calculator.js`, `ui-perform.js`; extend `template.html`, `lab.css`, `labs/tests/test_built.py`.

**Interfaces:**
- Consumes: `TitrationModel`, `Chem`, `LabKit`.
- Produces: the Perform flow as a sequence of screens, each a function `render(state) -> void` with state kept in one object `PerformState = {code, choices, notes, answers}` saved through `LabKit.safeStore('perform')` after every action.

The flow: (1) choose the substance for the standard, how much to weigh (balance shows 3 decimal places), whether it was dried, transfer, fill to the mark; (2) prepare glassware (rinse choices, funnel, bubble) as ordinary options with no hints; (3) titration bench: a drawn burette with reading shown to 0.05 mL, drip controls (fast, drop, half drop), the flask drawing whose colour comes from `colourAt`, a results table (rough, 1, 2, 3 with initial/final/titre) the student fills in by typing readings; (4) the calculator area with the balanced equation and typed answers; (5) **Submit** (Task 5).

- [ ] **Step 1: Write failing Playwright tests** (viewport 1280×800 and 360×700; keyboard only). A careful scripted run from start screen to the answer box succeeds with Tab/Enter/Space/arrow keys only. **Review Focus 1:** run the same flow twice, once careful and once with the mistakes (burette rinsed with water, flask over the mark, wrong indicator, funnel left in); after every action record `page.inner_text('body')`, the set of CSS classes and ARIA states, and the enabled state of every control; the two runs differ **only** where the student's own choices appear (their selected options, typed readings, flask colour and burette reading). No element has a class or text containing `warn`, `error`, `wrong`, `mistake`, `careful`, `tip`, `hint`. Review Focus 4: typing `0,1068`, `0.1068 mol/L`, a blank, `abc`, `-5` and `1e999` into answer and reading boxes shows a plain message beside the box and never `NaN`/`Infinity`/a stack trace; adding titrant past 50.00 mL shows "Burette ran out" and offers a refill; weighing 0 g shows a plain message. Colours are also given in words (`aria-live` text under the flask).
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Implement** the screens. Apparatus is inline SVG using the site's palette. Parse answers with one function: accept a comma or dot decimal and ignore a trailing unit, otherwise show "Enter a number such as 0.1068".
- [ ] **Step 4: Run; expect PASS.**
- [ ] **Step 5: Commit** `"Labs: Perform mode screens"`.

---

### Task 5: Review, saving and reports

**Files:** Create `labs/src/titration/review.js`, `ui-review.js`, `labs/tests/model/review.test.js`; extend `test_built.py`.

**Interfaces:**
- Consumes: `TitrationModel`.
- Produces `TitrationReview.review(code, choices, answers, titres): {steps: [{which: 2|3, studentAnswer, trueValue, percentDifference, concordant: boolean, items: [{decision: string, kind: 'fault'|'harmless'|'fine', effect: {direction: 'high'|'low'|'none', percent: number}, explanation: string, link: string}]}]}` where each item's effect is found by replaying `choices` with **only that decision corrected** and comparing `studentAnswer`. `link` is a site anchor (for example `quantitative-analysis/#doing-a-titration-accurately`). `concordant` is true when the last three recorded titres agree within 0.10 mL.
- `TitrationReview.reportRows(code, choices, answers, review): Array<Array<string|number>>` for `LabKit.toCSV` (includes the lab code, mode, and the line "Simulation, not measured data").

- [ ] **Step 1: Write failing tests** (`review.test.js`): for each row of Task 3's fault table, `review()` reports that decision as a `fault` with the table's direction and an `explanation` that names the decision; rinsing the conical flask with water is `harmless` with `direction: 'none'` and an explanation saying it has no effect; a careful run has no `fault` items and `percentDifference` under 1%; two corrected faults give separate effects that are each computed alone. `reportRows` output survives `LabKit.toCSV` with a name containing a comma, a quote and an accent. In `test_built.py`: opening the file at `#teacher` with a lab code shows that code's true concentrations (`hclC`, `naohC`), the true and assumed standard concentrations, and says it is not secret; submitting the mistake-laden run shows the review with the timeline (each fault marked, direction and size, link); **Retry same unknowns** and **New unknowns** both work; the downloaded CSV (Playwright `expect_download`) parses back to the same rows; the printable report opens with `window.print` available and contains the simulation line.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Implement** the review, the review screen, the two downloads and the `#teacher` view.
- [ ] **Step 4: Run; expect PASS.**
- [ ] **Step 5: Commit** `"Labs: review of decisions, CSV and printable report"`.

---

### Task 6: Learn mode

**Files:** Create `labs/src/titration/ui-learn.js`; extend `template.html`, `lab.css`, `test_built.py`.

**Interfaces:**
- Consumes: the Task 4 bench screens (same drawing and controls), `Chem.titrationCurve` for the curve view.
- Produces: a guided flow of five steps from the design (primary standard; making the standard; rinse, fill and read the burette, with the rinsing rhyme; reaching the end point with a live titration curve showing end point against equivalence point and the effect of the indicator choice; rough and concordant titres and the calculation using the site's worked-example layout), as `LearnState` saved through `LabKit.safeStore('learn')`.

- [ ] **Step 1: Write failing Playwright tests.** Each wrong choice in Learn is flagged immediately next to the choice, in words (rinse the burette with water; wrong standard; wrong indicator; funnel left in); a correct choice moves on; the page text contains exactly "Long and thin? Rinse with what goes within. Round or fat? Water rinses that!" in step 3; the curve view marks the equivalence point and the indicator's end point and they differ when the indicator is changed; Learn and Perform saved results do not appear in each other; the whole of Learn works by keyboard at 360 px.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Implement** the coach layer.
- [ ] **Step 4: Run; expect PASS.**
- [ ] **Step 5: Commit** `"Labs: Learn mode"`.

---

### Task 7: Website integration

**Files:** Modify `docs/chemistry/year-12/acid-base-reactions/quantitative-analysis.md`, `docs/images/` if needed; Create `labs/tests/test_site.py`.

**Interfaces:**
- Consumes: `docs/labs/titration.html`, `TitrationModel` (to produce sample data through Node).
- Produces: in the page's titration practical, a tab group using the site's existing pattern: **In the lab** (the current method, unchanged), **Virtual** (two links to the same file, **Open in your browser** and **Download (works offline)**, plus a **sample data** table made from lab code `sample` and its worked answer), and a short note that there is no at-home version because it needs lab chemicals. A line under the carbonate material states \(pK_{a1}=6.35\) and \(pK_{a2}=10.33\) are typical values not on the data sheet.

- [ ] **Step 1: Write failing tests** (`test_site.py`): the page contains the Virtual tab with working relative links; `mkdocs build --strict` succeeds and `site/labs/titration.html` exists and is byte-identical to `docs/labs/titration.html`; the sample-data table values equal what `TitrationModel` gives for code `sample`; the page's rhyme text equals the lab's.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Implement** the page edit; generate the sample table by a small script `labs/sample_data.py` that calls Node.
- [ ] **Step 4: Run; expect PASS** (also `venv/Scripts/python.exe -m mkdocs build --strict`).
- [ ] **Step 5: Commit** `"Labs: titration lab linked from the website"`.

---

### Task 8: Full run-through, then STOP for Nathan

**Files:** none new; fixes only.

- [ ] **Step 1:** Rebuild; run the whole suite and `mkdocs build --strict`.
- [ ] **Step 2:** In a real browser, run both modes end to end at desktop and phone width, with the network off and with storage blocked; take screenshots of every screen and look at each (layout, text size, colour words, focus outlines).
- [ ] **Step 3:** Fix anything found (each fix with a test that failed first).
- [ ] **Step 4:** Commit, send Nathan `docs/labs/titration.html`, and **stop** for his trial. Say plainly what automated checks can't judge: whether the guidance and feedback wording suit students, and whether the chemistry reads right to a chemistry teacher.

---

## Not in this plan

A back titration lab, the other virtual labs, the Chemistry practical plan and DIY versions, workbook support, and sharing across the department's future channel. Each gets its own plan after Nathan's feedback.
