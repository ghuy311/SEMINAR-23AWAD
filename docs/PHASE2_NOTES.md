# Phase 2 (Huy): JavaScript baseline and measurement

Everything here follows `EXPERIMENT_SPEC.md` (sections 2.3, 3.1, 3.3, 4, 6, 7). No existing file was changed.

## Commands (from the repository root; Node >= 20)

| Purpose | Command | Output |
|---|---|---|
| Re-run the measurement (needs no packages) | `npm run measure` | `results/measurements/loc.json`, `js-bytes.json`, `summary.json` |
| Automated F01-F10 on both implementations | `npm install && npx playwright install chromium`, then `npm run test:functional` | `results/automated-tests/functional-<browser>-<version>-<os>-<time>.json` |
| Unit tests for the LOC counter | `npm run test:unit` | console |

`test:functional` accepts `-- --browser firefox` or `-- --browser webkit` and `-- --runs N` (default 5).
Neither command modifies source files. The functional command adds a new record file on every run; earlier records are kept as evidence (spec 4.2 step 8).

## What was added

- `src/baseline/index.html`, `popover.js`, `baseline.css`: Baseline A, built from the frozen design in spec 2.3. 28 logical JavaScript lines, one external file, no library, no inline script.
- `scripts/measure.mjs`, `scripts/lib/count-loc.mjs`, `scripts/measure.config.json`: measurement (spec 6). The config is the JavaScript inventory of spec 3.3.
- `tests/automated/functional.mjs`: F01-F10 automated, plus supplementary checks X01-X04 and a visual-equivalence check.
- `tests/unit/count-loc.test.mjs`, `package.json`, `.gitignore`.

## Decisions that need the team's approval

1. **Shared CSS.** `src/baseline/index.html` links `../native/styles.css` unchanged, so the two pages cannot drift. With that file alone the two panels were *not* equivalent in Chromium 158: the native panel sits `position: fixed` at the top-left of the viewport with a blue open border, while an ordinary `<div hidden>` stayed in the page flow with a grey border and a different text colour. `src/baseline/baseline.css` restates those browser defaults for non-popover elements only. `npm run measure` fails if the stylesheet lists differ from the config, and `test:functional` compares geometry and computed styles of the open panel (+-0.5 px). Alternative: move the shared rules to `src/shared/` (Appendix A) and edit both pages; that changes Trí's files.
2. **Static metrics are not repeated observations.** Following spec 6.3, `loc.json` and `js-bytes.json` record one deterministic result plus 5 verification re-reads (`all_identical`). The brief asks for five runs with a spread: say in REPORT.md that for LOC and bytes the spread is 0 by construction, and that the functional test (5 attempts per case, all kept) is the repeated measurement. If the team wants a real variable metric, define it in spec 6.3 before measuring.
3. **Zero is a real value for native.** Native has no JavaScript, so its LOC and bytes are 0 and the reduction is 100%. This is not missing data. The report must still say the claim covers popover open/close JavaScript only (README section 1).

## Findings to carry into REPORT.md (observed in Chromium 158 on Linux; not yet cross-checked)

- **Escape and focus differ once focus has left the trigger (case X04).** Open the panel, move focus to the page body, press Escape. Baseline returns focus to the trigger (its `trigger.focus()` line); native closes the panel but focus stays on the body. F04 and F08 pass for both because a click already puts focus on the trigger, so the contract does not separate them. The LOC comparison does not capture this behavioural difference. Check it against the HTML Standard's popover focus rules and in Firefox and Safari before stating a cause.
- **Baseline needs ARIA bookkeeping that native does not.** The baseline writes `aria-expanded` on every path (X01 passes). Chromium's accessibility tree reports `expanded` for the native trigger too, with no attribute (X03). Playwright's `ariaSnapshot()` reads DOM attributes only and does not show this state, so X03 uses the Chrome DevTools Protocol.
- The native page's panel appears at the top-left corner of the viewport and covers the page heading when open. Both pages do the same, so the comparison is fair, but a screenshot may help on the slides.

## Not done / limits

- The zip downloaded from GitHub has no `.git`, so `commit` is `null` in results produced there. After you commit, `npm run measure` records the hash and a dirty flag (spec 7.4 needs a commit hash).
- Prettier has not been run on `popover.js`. Spec 6.1 does not require it; run it once, freeze, then re-measure.
- Only Chromium was automated. Firefox, WebKit and real iOS/Windows devices remain Trí's manual matrix; the runner supports `--browser firefox|webkit` once installed.
- LOC counts logical non-empty, non-comment lines with a small tokenizer (strings, template literals and regex literals handled by heuristic). It was checked against `grep` for this file; the rule is stated in `scripts/lib/count-loc.mjs`.

## Text to paste into EXPERIMENT_SPEC.md once approved

- **2.5 Project paths:** Baseline A source `src/baseline/`; Shared CSS `src/native/styles.css` (linked by both pages) plus `src/baseline/baseline.css` (baseline-only shim); Measurement scripts `scripts/`; Raw measurement results `results/measurements/`; Automated test records `results/automated-tests/`.
- **3.1 Baseline A:** main file `src/baseline/popover.js`; handlers: `setOpen`, trigger `click`, document `click`, document `keydown`.
- **3.3 inventory:** Baseline `src/baseline/popover.js` (LOC yes, bytes yes); Native: no JavaScript file.
- **4.2 Automated test command:** `npm run test:functional` (working directory: repository root); evidence directory `results/automated-tests/`.
- **6.1 / 6.2 / 6.4 command:** `npm run measure`; output `results/measurements/`; tools: Node.js (version recorded in the output), gzip via `node:zlib` level 9; minified bytes `N/A`.
