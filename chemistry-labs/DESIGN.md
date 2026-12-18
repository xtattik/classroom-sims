# Virtual labs — design

Date: 2 December 2026. Status: **approved by Nathan, 2 December 2026.**

Items marked **(proposed)** are my choices, approved along with the rest of this document. Everything else was decided in conversation with Nathan on 2 December 2026.

## 1. Intent

Chemistry practicals need lab chemicals that students can't have at home. Students still need a way to **catch up** after an absence, **review** a practical they've already done, or **learn remotely** when school isn't possible. The site is getting a DIY version of each practical (household materials, at home) and an in-the-lab version. Where a practical can't safely be done at home, a **virtual lab** fills the gap, so every practical has a version a student can use anywhere.

A virtual lab is a simulated practical that behaves like the real one: the same decisions, the same equipment, the same ways to go wrong, and the same calculation at the end.

## 2. Goals

- A virtual lab is **one HTML file** that a student downloads and opens in whatever browser they have. No install, no account, no internet needed once downloaded. The same file is also served from the site, for devices where opening a downloaded file is awkward (iPads and phones).
- **We own the content and the files.** They live in this repository and are hosted with the site. Nathan controls what they say, who can see them and where they sit. Other people's labs (such as a colleague's) may be linked to as extras, but nothing depends on them.
- The chemistry is **right and agrees with the site**: the same constants, the same data sheet values, the same notation, the same worked answers. The numbers are checked by tests, as the slide decks' answers are.
- Two ways to use each lab:
  - **Learn the process:** guided and friendly. Mistakes are flagged straight away, steps are explained, and the calculation is walked through.
  - **Perform a lab:** open and realistic. The student makes the decisions, can make real mistakes, and **isn't told about them until they submit a final answer**. Then the lab shows what each choice did to the result, so they can review their technique.
- A lab can be used from a phone, a Chromebook or a laptop, and from the keyboard.
- Results can be kept: saved on the student's own device, and downloadable as a spreadsheet file and a printable report.

## 3. Not included, and what would count as failure

**Not included:** an app or installer; any server, login, student account or marking system; any data leaving the student's device; PhET-style concept simulations that PhET already does well (molarity, gas properties, balancing equations — link to those instead); Biology and Earth and Environmental Science labs; assessment use (see §6).

**It has failed if:**

- it needs the internet to run once downloaded, or loads anything from another site;
- the chemistry is wrong, or the numbers disagree with the site or the data sheet;
- every run gives textbook-perfect results, so there's nothing to evaluate;
- in Perform mode it warns students about a mistake before they submit;
- a student can't tell what they did wrong from the feedback;
- it's unusable on a phone, or can't be driven from the keyboard.

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | One self-contained HTML file per lab, with its own styles and code inside. Built from source files in the repository by a small build script. | Runs anywhere a browser runs, works offline, trivial to host. A lab with lots of content becomes a large single file. |
| B | A standalone app | Needs installing per system; school IT often blocks it; every fix means redistributing. Rejected. |
| C | Hosted only, on a third-party service | Quick, but we can't keep a record of changes, can't be sure the address lasts, and access can disappear. Rejected as the home for our own labs. |
| D | A framework (React and similar) with a bundler | More tooling than these labs need. Not needed. |

Nathan chose **A**: students download a file and run it in their browser, and we only host a file. Within A, my call **(proposed)**: plain JavaScript and inline SVG drawings, with source split into small files (the chemistry model, the apparatus drawing, the screens) that a build script joins into the single output file. The model can then be tested on its own.

## 5. What a lab looks like

### Structure of every lab file **(proposed)**

| Part | Purpose |
|---|---|
| Start screen | Choose **Learn the process** or **Perform a lab**; enter a **lab code** (see below); link back to the matching website page |
| The bench | The apparatus as a drawing the student operates (burette, pipette, flask, balance), with a notes/results table that fills as they work |
| The working | A calculator-style area for the calculation, with the equation and units shown |
| Submit / feedback | Perform mode only: the final answer is entered, then the review appears |
| Save | Download results as a spreadsheet file (CSV) and as a printable report |

### One file, two modes **(proposed; Nathan raised the question)**

Learn and Perform are bundled in the **same file**. They share the bench drawing and the chemistry model, and differ only in a guided layer (step prompts, explanations, instant flags) that is on in Learn and off in Perform.

- The start screen has two large, clearly different choices. The Perform choice carries a small "new to this? Learn first" link.
- The website can link straight into either mode with `#learn` or `#perform` after the file's address. A downloaded file opens at the start screen.
- Each mode keeps its own saved results, so practice in Learn never mixes with a Perform report.
- **Split if it gets unwieldy:** the build script can write more than one file from the same source, so a lab that passes the size limit, or whose guided layer starts to dominate, can be split without a rewrite.

### Lab codes and unknowns **(proposed)**

The unknown concentrations are different for each student. The student types a short **lab code** (any word or number, for example one the teacher gives out). It is mainly there so a student can pick up where they left off after an interruption; the start screen says so, and says it need not be a special word. The same code always gives the same unknowns, so a student can come back to the same problem, and a teacher who knows the code can check an answer. A "teacher view" (the same file opened with `#teacher` added to its address) shows the true values for a code. It is not secret: a student who looks inside the file could find it, so the labs are for learning and review, not for graded assessment.

### The first lab: virtual titration

Follows **Year 12 Acid–Base Reactions → Quantitative analysis → Part A** on the site: prepare a primary standard, standardise hydrochloric acid with it, then find the concentration of a sodium hydroxide solution. A back titration (Part B) is a later lab.

**Learn the process** walks through, with each step explained and checked:

1. what a primary standard is and why anhydrous sodium carbonate is one;
2. making the standard solution (weigh, dissolve, transfer, make up to the mark);
3. rinsing, filling and reading the burette, and delivering the aliquot, with Nathan's rinsing rhyme (*Long and thin? Rinse with what goes within. Round or fat? Water rinses that!*), which is also on the website page;
4. adding titrant until the colour changes, with the end point and equivalence point shown on a titration curve, and why the indicator choice matters;
5. rough and concordant titres, and the calculation, in the same steps as the site's worked examples.

**Perform a lab** asks the student to **decide** for themselves:

- which substance to make the standard from (anhydrous sodium carbonate, sodium hydroxide, hydrated sodium carbonate, a made-up hydrochloric acid solution), and how much to weigh;
- how to prepare each piece of glassware (what to rinse with, whether to leave the funnel in);
- which indicator to use for each titration (methyl orange, bromothymol blue, phenolphthalein);
- when to stop adding titrant, how many titres to do, and whether they are concordant;
- the calculation and the final answer.

**Mistakes are modelled, not scripted.** The lab keeps the true state of the apparatus (what is actually in the burette, the real mass of carbonate, the real volume of the flask) separate from what the student believes. Each choice changes the true state, and the readings the student sees come from the true state. A **fault list** the model supports **(proposed starting set)**:

| Fault | What really happens |
|---|---|
| Burette rinsed with water | Titrant is diluted, so the titre is too large |
| Pipette rinsed with water | The aliquot is more dilute, so the titre is too small |
| Conical flask rinsed with water | **No effect**, and the review says so (a common wrong belief) |
| Funnel left in the burette | Drops fall into the burette, so the final reading is too low |
| Air bubble in the burette tip | The first reading overstates the volume delivered |
| End point overshot | Titre too large; shows up in the rough and concordant comparison |
| Indicator doesn't suit the titration | The colour changes at the wrong volume (for example phenolphthalein with sodium carbonate and hydrochloric acid gives about half the titre) |
| A poor primary standard chosen (sodium hydroxide, undried or hydrated carbonate) | The real number of moles isn't what the mass suggests |
| Flask not made up exactly to the mark | The real volume isn't 250.0 mL |
| Beaker not rinsed into the flask | Some of the weighed carbonate never reaches the flask |
| Burette read badly | The recorded reading differs from the true one |

Titres are **concordant** when they agree within 0.10 mL, as on the site page.

**After submitting**, the review shows: the student's answer against the true value and the percentage difference; whether their titres were concordant; and a timeline of their decisions, marking each one that affected the result, with the direction and size of its effect, and a link to the site's explanation. The student can retry the same unknowns or get new ones.

## 6. Constraints

- **One file per lab, no outside requests.** No fonts, icons or scripts loaded from anywhere. The file loads and runs with the network switched off (tested).
- Target size under 500 KB per lab **(proposed)**.
- Works in current Chrome, Edge, Firefox and Safari, including opened straight from the downloaded file, on a Chromebook, and on a phone held upright.
- Everything can be done from the keyboard. **Colour is never the only signal:** an indicator colour change is also described in words, and the labs use the site's colour-blind-safe palette (`DIAGRAM-STYLE.md`) for everything else.
- **Privacy:** nothing is sent anywhere; no tracking or analytics. Results are kept in the browser's own storage on that device, and the lab still works when storage is blocked (private windows, some school settings).
- Content, notation and numbers come from the website pages and NESA's data sheet. The model uses the data sheet's constants and the site's indicator ranges. Anything the data sheet doesn't give (for example indicator colours) is stated in the lab, with the source.
- Each lab says plainly, on screen and in the saved report, that it is a **simulation, not measured data**, so simulated numbers are never mistaken for results from a real practical.
- Where a lab depends on a chemical fact that isn't on the site, it is added to the site page too, so the two agree.

## 7. Files and workflow **(proposed)**

**Moved 16 December 2026** (Nathan's request): the labs now live in the `classroom-sims` repository, so there is one copy that the Stage 6 site, the simulations hub and anyone else all link to. Links from the Stage 6 site open the lab in a new tab.

```
chemistry-labs/              (in the classroom-sims repository)
  DESIGN.md                  this file
  src/<lab>/                 the lab's source: model, apparatus, screens
  shared/                    pieces used by every lab (lab codes, saving, spreadsheet export, report, offline download)
  build.py                   joins one lab's source into a single HTML file (python chemistry-labs/build.py all)
  sample_data.py             writes the titration sample data into the Stage 6 site page
  tests/                     tests of the chemistry model, the built files and the Stage 6 page's links
  <lab>/index.html           the finished single files (committed; served at /chemistry-labs/<lab>/)
```

- The build output sits in `chemistry-labs/<lab>/` so Cloudflare serves it as `https://classroom-sims.xtattik.workers.dev/chemistry-labs/<lab>/`. The source, tests and notes are kept out of the published site by `.assetsignore`.
- A browser ignores a `download` link to another site, so the lab offers its own download: when it is served from the web (not opened from a saved file) a **Download this lab (works offline)** button sits at the foot of the page, and a link ending in `?download` puts the same button in a banner at the top. The Stage 6 site's "Download" links use `?download`.
- The old `senior-science-website.pages.dev/labs/<lab>.html` addresses redirect to the new ones (the Stage 6 site's `docs/_redirects`), so old bookmarks keep working.
- Saved progress is stored per web address, so anything a student saved on the old address does not appear on the new one.
- Finished files are committed, so a pull on the work laptop brings them across without rebuilding.
- **On the site**, a practical with a virtual version gets a third tab beside **DIY version** and **In the lab**, using the same tab layout as the Physics practicals. It holds two links to the same file: **Open in your browser** and **Download (works offline)**, plus the sample data for that practical.
- Practicals that can't be done at home because of the chemicals have no DIY tab, only the lab and virtual ones. The site says so.

## 8. Checking

For every lab:

- the model's results are recalculated by tests, and checked against the site's worked examples;
- each fault in the list changes the result in the direction it should, and by a size the test states;
- the built file runs with the network off, loads without errors, and works from the keyboard and at phone width;
- the file is opened in a real browser and a full run through is looked at, in both modes;
- Nathan checks the chemistry and the feedback wording against his own teaching.

## 9. Not yet decided

- Which logger brand and file layout the school uses, so exported data can match it.
- A Chemistry **practical plan** like the Physics one: which practicals get a DIY (household) version, which only a virtual one, and what the prep room has. This runs alongside the first lab.
- The order of later labs. Candidates: enthalpy of combustion and neutralisation, galvanic cells, flame tests and emission spectra, reaction rates, the iron(III) thiocyanate equilibrium with a virtual colorimeter, and a back titration.

## 10. Left to the builder

The file layout of the source, the testing tools, how the apparatus is drawn, the exact numerical method for the titration curves (the site already computes its curves from a charge balance), the wording of every message, and the visual design within the site's palette.

## 11. Second lab: titration curves explorer

Added 3 December 2026 at Nathan's request, as a **separate** interactive (`docs/labs/titration-curves.html`, source in `labs/src/titration-curves/`). It is a demonstration, not a skill practice, so it has one screen, no lab codes, no saving and no review.

- **What it shows:** the pH graph building up as base is added to 25.00 mL of 0.100 mol L⁻¹ acid, for strong acid + strong base (HCl + NaOH), weak acid + strong base (ethanoic acid + NaOH), strong acid + weak base (HCl + NH₃) and weak acid + weak base (ethanoic acid + NH₃). Concentrations are fixed (not a variable to explore).
- **Why go slowly:** additions of 5.00, 1.00, 0.10 mL or one drop. The graph plots only the points actually measured, so big steps jump past the steep section, and the feedback gives the pH change caused by one drop at the equivalence point.
- **Why the indicator matters:** methyl orange, bromothymol blue or phenolphthalein, with the colour-change range shaded on the graph. After the colour changes, the feedback compares where that indicator first changes colour with the equivalence point, and says whether the change is sharp or gradual (weak acid + weak base: "these titrations are avoided", as on the site).
- **Chemistry:** `Chem.acidBaseCurve` in `labs/shared/chem.js` solves the charge balance with Ka(ethanoic acid) = 1.8 × 10⁻⁵ and Ka(NH₄⁺) = 5.6 × 10⁻¹⁰ (the site's values). Checked by tests against the site: equivalence pH 7.00, 8.72, 5.28 and 7.00; pH = pKa at half-equivalence.
- **Shared parts:** the bench drawing moved to `labs/shared/bench.js` so both labs use the same burette, small flask and zoomed-in flask.
- Toggles show the full curve and the equivalence point (off at first, so students predict). Linked from **Quantitative analysis → Titration curves** on the site.


## 12. Titration lab: different unknown acids and bases, and a real balance

Added 3 December 2026 at Nathan's request.

- **Unknowns:** in **Perform**, the lab code also picks the unknown acid (hydrochloric, nitric or sulfuric acid) and base (sodium or potassium hydroxide), from its own seed so the concentrations for a code are unchanged. **Learn** always uses hydrochloric acid and sodium hydroxide. Sulfuric acid is treated as fully diprotic; with it, the base is about 0.2 mol L⁻¹ so the step 3 titre stays the same size.
- **Planning the mass:** step 1 tells the student the acid and that it is about 0.1 mol L⁻¹, that they will titrate 25.00 mL portions of their standard, and that titres should be 20 to 30 mL. They choose the substance and work out the mass (about 1.3 g of anhydrous sodium carbonate for a monoprotic acid, about 2.6 g for sulfuric acid). The review notes when the step 2 titres averaged outside 20 to 30 mL and says which way to change the mass.
- **The balance:** pressing Weigh shows a mass within 4% of the one typed (1.300 g aimed for gives 1.248 to 1.352 g), different for each attempt but the same for the same code and attempt. The student records what the balance shows and calculates with it, as in a real lab. The calculations already use the weighed mass, so nothing else changed.
- The teacher view shows the acid and base for a code, and the careful-run values for them.

## 13. Titration lab: advanced option (vinegar)

Added 3 December 2026 at Nathan's request: calibrating a strong base for a weak-acid unknown. A third card on the start screen (`#advanced`), with its own saved progress and code. Always hydrochloric acid and sodium hydroxide; only the concentrations vary.

1. Make the sodium carbonate standard (as in Perform, with the same planning prompt and balance).
2. Standardise the hydrochloric acid (methyl orange).
3. Standardise the sodium hydroxide with that acid (`naohC`, as in Perform).
4. Dilute the vinegar (pipette 25.00 mL into a 250.0 mL volumetric flask, make up to the mark), then titrate 25.00 mL portions with the sodium hydroxide.
5. Enter four concentrations; the last is the ethanoic acid in the vinegar **before** dilution.

- **Model:** `choices.vinegar = {pipette, volumetric, fill}` and `choices.steps[4]`. The vinegar is 0.750 to 0.950 mol/L (4.5 to 5.7 % w/v) from its own seed. Step 4 uses `Chem.acidBaseCurve` (Ka 1.8 × 10⁻⁵) and the end point is the first lasting change of colour. Phenolphthalein lands on the equivalence point, bromothymol blue a few per cent early, and methyl orange after well under 1 mL.
- **New decisions in the review:** rinsing the pipette for the vinegar (with vinegar), rinsing the volumetric flask (water or nothing is harmless; vinegar adds extra acid), making the dilution up to the mark, and the indicator for a weak acid (phenolphthalein, with the reason). Step 4 also reports what it inherited from steps 2 and 3.
- The teacher view adds the vinegar's true concentration (and in g per 100 mL) and a careful run's answer.
- **Not in Learn:** the walkthrough stays on HCl and NaOH.

## 14. Third lab: back titration (calcium carbonate in eggshell)

Added 3 December 2026 at Nathan's request, as its own file (`docs/labs/back-titration.html`, source in `labs/src/back-titration/`), linked from the Virtual tab of the titration practical on the site. It follows **Part B** of the site's practical. It has one mode (perform, then review) and a teacher view (`#teacher`). There is no Learn walkthrough.

- **The task:** the student is given standardised HCl (about 0.2 mol L⁻¹) and NaOH (about 0.1 mol L⁻¹) to four significant figures. For each sample they weigh crushed eggshell (90 to 97 % CaCO₃) into a flask, pipette in 50.00 mL of HCl, and titrate the leftover HCl. They plan the mass so the HCl stays in excess and the titre is 15 to 35 mL (about 0.40 g). The balance shows within 4 % of the mass typed. Up to four samples; the answer is the average % CaCO₃.
- **Decisions:** rinsing the pipette (with HCl) and the flasks (water is harmless, HCl adds acid), warming until the fizzing stops (if not, 4 to 10 % of the carbonate is unreacted, so the answer is low), cooling before titrating (if not, 3 to 6 % of the leftover HCl is lost, so the answer is high), the burette, funnel and air, the indicator, stopping, reading, and the mass (HCl not in excess, so the answer is low).
- **Observations, not hints:** after the acid goes in, the screen says what the student would see. If the HCl ran out, "Some white solid is still in the flask". If the flask was not warmed, "A few bits of eggshell are still fizzing slowly".
- **Review:** each decision is replayed with only it corrected, and the change is given in percentage points. There is a note when titres fell outside 15 to 35 mL.
- `labs/shared/calc.js` (moved from the titration lab) is now shared by both labs.

## 15. Fourth lab: solubility (spotting tile and unknown ions)

Added 4 December 2026 at Nathan's request, as its own file (`docs/labs/solubility.html`, source in `labs/src/solubility/`). One file serves three practicals, each linked straight to its part:

- `#predict`: **Year 11 Classifying reactions, Practical 2.** Five metal solutions against four sodium compounds. The student predicts P or N for every well, locks the predictions in, mixes, and then sees how many matched (either answer counts for a slightly soluble salt).
- `#rules`: **Year 12 Solution equilibria, Part A.** Six cations against eight anions (48 wells). The student mixes every pair, writes a rule for each anion, then compares with the site's rules, with a note on why slightly soluble salts and the iodide redox reactions give unclear results.
- `#unknown`: **Year 12 Part B.** A lab code picks one cation and one anion that stay dissolved together (all six cations equally likely). The student takes fresh samples and adds the site's reagents (dilute nitric, hydrochloric and sulfuric acids, sodium hydroxide, barium and silver nitrates, universal indicator), warms and wafts, or does a flame test. Perform rules: only observations until the answer is submitted. The review gives the true ions, the number of samples used, notes on tests that couldn't show what was intended (silver nitrate without acidifying, or after hydrochloric acid; barium nitrate after sulfuric acid; no flame test for calcium or barium), and the site's full sequence.
- **The chemistry:** about 0.1 mol/L solutions mixed drop for drop. Calcium hydroxide, calcium sulfate and silver sulfate give a faint white cloudiness, slowly (Q only just passes the data sheet's Ksp). Copper(II) and iron(III) oxidise iodide to brown iodine; iron(III) with acetate gives a deep red solution. In acid, hydroxide and carbonate are removed (carbonate fizzes) and phosphate doesn't precipitate, so acidifying first works as it does in the lab. Colours are always given in words as well as drawn.
- **Tests:** the grids match the answers already on the site pages; every unknown pair stays dissolved; and the site's sequence of tests gives a different set of observations for every possible unknown, so each can be identified.
- Teacher view (`#teacher`) shows the unknown for a code.

## 16. Fifth lab: combustion (comparing flames)

Added 4 December 2026 at Nathan's request, as its own file (`docs/labs/combustion.html`, source in `labs/src/combustion/`). One screen, no lab code (nothing is unknown), so no teacher view. Linked from Year 12 Alcohols (complete and incomplete combustion), Year 12 Hydrocarbons (health and safety), the Year 11 Classifying reactions note on incomplete combustion, and the Virtual Labs page.

- **Six flames:** a Bunsen burner with an air-hole slider (closed: yellow "safety flame"; half: blue with a yellow tip; open: roaring blue), a gas cooktop (methane), a camping stove (butane), a spirit burner (ethanol), a candle (paraffin wax, modelled as C₂₅H₅₂) and a wood fire (cellulose, modelled as one C₆H₁₀O₅ unit). Each flame is an animated SVG drawing with soot or smoke where the real one makes it; the animation stops for students whose device asks for reduced motion, and can be paused.
- **Four tests,** recorded in a results table: a cold white tile in the flame (soot), a cold beaker above it (water, with cobalt chloride paper), limewater (carbon dioxide), and a carbon monoxide meter.
- **Terms:** complete (carbon dioxide), partial (carbon monoxide) and incomplete (soot), as Nathan asked. The lab says that partial and soot-forming combustion are both "incomplete combustion" in the syllabus and on the site.
- **What is real and what is illustrative:** the equations (checked by an atom-counting test) and the energy per route (Hess's law from ΔHc: 283 kJ less per carbon making CO, 394 kJ less per carbon making soot; methane gives 890, 607 and 496 kJ/mol) are real chemistry. The **share** of carbon going to each product in each flame is illustrative, because real flames are not evenly mixed (a candle makes soot even in plenty of air); the lab says so on screen. ΔHc for paraffin wax (about 16 600 kJ/mol) and cellulose (about 2800 kJ/mol) are approximate and marked as such.
- **Balance them yourself:** the equations can be switched to empty coefficient boxes, checked for balance and lowest whole numbers. Wood's soot route needs no oxygen (C₆H₁₀O₅ → 6C + 5H₂O, charring), and the lab explains this.

- **Three parts** (changed 4 December 2026, at Nathan's request): a start screen leads to `#metals`, `#complete` and `#incomplete`. The flame comparison above is the **incomplete** part.
  - **Combustion of metals:** sodium and calcium (marked teacher demonstration only), magnesium, aluminium (powder; foil's oxide layer protects it), zinc, iron (steel wool, making mostly Fe₃O₄, with a note that rust is hydrated Fe₂O₃) and copper (doesn't burn; only its surface blackens, so only about a tenth reacts), in activity series order. Heating shows the metal's flame and sparks, then the oxide. Weighing gives the mass of oxide from 1.00 g (from the equation, e.g. 1.66 g of MgO, matching the site's 0.24 g → 0.40 g); adding it to water with universal indicator shows the basic oxides (Na, Ca strongly; Mg weakly) and the insoluble ones.
  - **Complete combustion of fuels:** hydrogen, methane, propane, butane, octane, methanol, ethanol and propan-1-ol, with the equation from CxHyOz + (x + y/4 − z/2)O₂ → xCO₂ + (y/2)H₂O in lowest terms, ΔHc (school data values), energy per gram, oxygen per mole, and an ideal "1.00 g heating 500 g of water" temperature rise. Hydrogen leaves limewater clear.
  - **The sliding scale:** each demonstration shows a "pure" route; a note explains that real flames are a hard-to-predict blend, with three balanced methane equations (4CH₄ + 7O₂, 8CH₄ + 13O₂, 8CH₄ + 11O₂) showing how the products vary for the same fuel as oxygen runs short. The Alcohols page has a matching misconception box with a blended ethanol equation.

## 17. Visual style for labs where something happens (the lab stage)

Agreed with Nathan, 18 December 2026, after the combustion lab's visual redesign. Use this for any lab (or new sim) where the evidence is something students **see**: a flame, a colour change, a precipitate, bubbles, drops. Labs whose point is a graph (titration curves, back titration's calculation) stay as they are.

- **A dark stage.** The apparatus sits on a dark "fume hood" stage (`LabFX.stage` in `shared/fx.js`, styled by `.fx-stage` in `shared/lab.css`), so glows, flames and colours read clearly. The rest of the page keeps the normal light or dark theme. A **Room light** toggle gives the light version where it teaches something (hydrogen's flame almost vanishes in daylight), and printing always uses the light version so it doesn't waste ink.
- **Fixed SVG apparatus, moving canvas on top.** The glassware and bench are an SVG drawn once; anything that moves or glows (flames, smoke, drops, swirls, bubbles) goes on a transparent canvas above it with soft gradients and additive glow. No WebGL or 3D libraries, so it runs on locked-down Chromebooks and iPads and the lab stays one small offline file.
- **Show the consequence on the bench.** A test or a choice changes the picture before the student reads any text: soot builds on the tile, limewater goes milky, a funnel left in the burette drips, water beads sit in a flask rinsed with water. In Perform mode this stays **neutral**: the picture shows what physically happens, with no right/wrong words, so observant students notice for themselves.
- **Calm, not flashy.** Gentle motion; nothing strobes or flashes harshly. `prefers-reduced-motion` gets one still frame that shows the end state (the bead, the bubble, the residue). A Pause button where there is continuous motion.
- **Colour is never the only cue.** Shapes, motion and optional **Labels: On/Off** callouts name what matters; every result is also written in the page's text and results table. The stage has an `aria-label` describing what is shown.
- **Shared, not copied.** Reusable pieces (stage, particles, glow, callouts, print and reduced-motion handling, pausing when scrolled out of sight) live in `shared/fx.js`. The build adds it only to labs whose code mentions `LabFX`. Each lab keeps its own drawing code in `src/<lab>/fx-*.js`. Always edit `src/` and rebuild: the built `<lab>/index.html` is overwritten by `build.py`.

## 18. Planning calculations before the practical (titration, src/titration/plan.js)

Students plan the mass of standard before they weigh, in the Stage 6 site's notation (n = CV, C = n/V, n = m/MM, m = n × MM; MM, never M).

- **Learn:** balance the equation (coefficient boxes; blank counts as 1), a 1 : 2 ratio callout once it balances, then one checked line each for n(acid), n(standard) per aliquot, C, n in 250.0 mL, MM and m. Continue waits until the plan is right (2% tolerance). The planned mass pre-fills the balance.
- **Perform and Advanced:** the same lines, built from the substance the student chose and their random acid, never checked before submit (the neutrality test still applies). HCl as a standard shows "HCl + acid → ?".
- **Values only** (a "Calculation help" choice at the top of step 1): just the target concentration and the planned mass.
- **Scratch pad** on every step (not marked; same text as the final Working box), with a note that a spreadsheet is a handy calculator.
- **Review:** each line against the right value for the student's own choices, and against what their own earlier line gives (error carried forward), plus the titre their planned and weighed masses would need. The plan also goes in the CSV.
- Later steps (the dilution, expected titres) can reuse the same pattern: a line list with `of()` for carried-forward values.

## 19. Equations: students write them first (nathan, 2026-12-18)

Wherever a student could write or balance an equation themselves, that is the default. The balanced equation stays hidden until they ask for it:

- Show the formulas with blank coefficient boxes (or the reactants and "?" when there is nothing to balance), and offer "Check my attempt" and "Show the correct equation" buttons (Learn may check as they type).
- Perform never shows or checks the equation before submit; the review shows the right one beside theirs.
- Once the student has balanced it, later steps may quote it ("the equation you balanced").
- Equations in post-submit "Check your working" sections are fine: the student has already done the work.

Applied so far: combustion (all three parts), titration (plan.js). Audit 2026-12-18: back titration shows its equation only after submit; solubility and titration curves show none.
