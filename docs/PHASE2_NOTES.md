# Phase 2 (Huy): JavaScript baseline and measurement

Everything here follows `EXPERIMENT_SPEC.md` (sections 2.3, 3.1, 3.3, 4, 6, 7). No file of Native B was changed.
Status: decisions 1-3 were **approved by Trí**; decision 4 (F04/F08 in WebKit, option A) was made by Huy and awaits Trí's confirmation in the pull request.

## Commands (from the repository root; Node >= 20)

| Purpose | Command | Output |
|---|---|---|
| Re-run the measurement (needs no packages) | `npm run measure` | `results/measurements/loc.json`, `js-bytes.json`, `summary.json` |
| Automated F01-F10 and supplementary checks on both implementations | `npm install && npx playwright install chromium`, then `npm run test:functional` | `results/automated-tests/functional-<browser>-<version>-<os>-<time>.json` |
| Unit tests for the LOC counter | `npm run test:unit` | console |
| Manual Baseline A test with JSON export (serve the repository root with `python -m http.server 8000`) | open `http://localhost:8000/tests/browser-compatibility/baseline.html` | `baseline-<browser>-<os>-<time>.json`, saved by hand under `results/browser-tests/<browser>/<os>/` |
| Manual Native B test with JSON export | open `http://localhost:8000/tests/browser-compatibility/index.html` | `popover-<browser>-<os>-<time>.json` |

`test:functional` accepts `-- --browser firefox` or `-- --browser webkit` and `-- --runs N` (default 5).
Neither command modifies source files. The functional command adds a new record on every run; earlier records are kept as evidence (spec 4.2 step 8).
A run exits with code 3 on any `FAIL` or `INCONSISTENT` case or when the two pages are not visually equivalent. A `DIFFERENCE` does not fail the run.

## What was added

- `src/baseline/index.html`, `popover.js`, `baseline.css`: Baseline A, built from the frozen design in spec 2.3. **30 logical JavaScript lines** (after Prettier), one external file, no library, no inline script.
- `scripts/measure.mjs`, `scripts/lib/count-loc.mjs`, `scripts/measure.config.json`: measurement (spec 6). The config is the JavaScript inventory of spec 3.3.
- `tests/automated/functional.mjs`: F01-F10 automated, supplementary checks X01-X04, and a visual-equivalence check of the open panel.
- `tests/browser-compatibility/baseline.html` and `baseline-compatibility.js`: manual harness for Baseline A (same form and JSON schema as Trí's Native harness; `testType` is `manual-baseline-popover-compatibility`). It loads the real `src/baseline/popover.js`, its panel has no focusable content (as in the spec), and it lives under `tests/`, so it is not counted in LOC or bytes.
- `tests/unit/count-loc.test.mjs`, `package.json`, `.gitignore`, `.gitattributes` (LF line endings so byte counts match on every OS).

## Result (reproduced independently by Trí)

| | Baseline A | Native B |
|---|---|---|
| JavaScript LOC | 30 | 0 |
| Raw bytes (UTF-8) | 775 | 0 |
| Gzip bytes (level 9) | 360 | 0 |

The authoritative values, commit hash and environment are in `results/measurements/`. Native B's zeros are measured values: it loads no JavaScript.

## Decisions (approved by Trí)

1. **Shared CSS: approved.** `src/native/styles.css` stays the shared stylesheet and `src/baseline/baseline.css` stays as a baseline-only visual-equivalence shim. With the shared file alone the two panels were not equivalent in Chromium: the native panel is `position: fixed` at the top-left of the viewport with a blue open border, while an ordinary `<div hidden>` stays in the page flow with a grey border and a different text colour. The shim restates those browser defaults for elements without the `popover` attribute only. **REPORT.md must say that the baseline has an additional stylesheet to control browser default differences.** `npm run measure` fails if the stylesheet lists differ from the config, and `test:functional` compares geometry and computed styles of the open panel (+-0.5 px).
2. **Static metrics: approved.** LOC and bytes are static: with unchanged source and commit the spread is 0. The five re-reads by `npm run measure` are verification runs, not five independent observations. The five attempts per case of the functional test are a separate repeated measurement and must be presented separately from LOC and bytes.
3. **X04: approved with change.** The focus-restoration difference goes into REPORT.md as a *supplementary behavioural difference*, not as a Native B defect, and the runner now records `DIFFERENCE` for Native B instead of `FAIL`.

4. **F04/F08 where a click does not focus a button: option A (decided by Huy, Trí to confirm).** The tests are not changed after seeing the WebKit result. F04 and F08 stay `FAIL` where they failed, and REPORT.md explains why (see the WebKit section below). Option B (adding keyboard-path variants) was considered and not chosen; it would have been a protocol change made after seeing results and would have needed a change-log entry.

## Finding: X04 (Escape after focus left the trigger)

Open the panel, move focus to the page body, press Escape.

- **Baseline A:** closes the panel and returns focus to the trigger, because its Escape handler always calls `trigger.focus()`.
- **Native B:** closes the panel and focus stays on the body (observed in Chromium 159 on Windows).
- **Why:** the HTML Standard's "hide a popover" algorithm (step 20, Living Standard as read on 2026-12-08) refocuses the previously focused element only when the document's focused element is inside the popover being closed. Native B therefore behaves as specified; the baseline implements one extra behaviour.
- **Same in three engines** (Playwright's Chromium 159.0.8154.6, Firefox 159.0 and WebKit 27.2 on Windows): Baseline A passes X04, Native B records `DIFFERENCE`.
- F04 and F08 pass for both implementations in Chromium and Firefox because a click already puts focus on the trigger. They do not separate the two cases there; X04 does.

## Finding: WebKit (F04 and F08)

| Case | Baseline A | Native B |
|---|---|---|
| F01-F03, F05-F07, F09, F10 | PASS | PASS |
| F04 Escape returns focus to the trigger | PASS | **FAIL** |
| F08 focus on close | **FAIL** | **FAIL** |

- WebKit does not focus a button when it is clicked (documented WebKit behaviour; WebKit Bugzilla 22261 and 236217; the same is documented for Safari on macOS), so after a click the trigger never holds focus, for either implementation.
- F04: Baseline A passes because its Escape handler always calls `trigger.focus()`. Native B fails because focus was on `body`, not inside the popover, so the standard does not restore it. This is the X04 difference, reached through the ordinary click-then-Escape path.
- F08: both fail the toggle-close expectation ("leaves focus on the trigger") because the trigger never had focus. The baseline failing too shows that F04, F07 and F08 carry an unstated precondition: a mouse click focuses the trigger.
- The runner records this precondition (`browserBehavior.clickFocusesButton`, measured on a plain button) in every new record. Measured in the same runs on Windows with Playwright's browsers: `true` in Chromium 159.0.8154.6 and Firefox 159.0, `false` in WebKit 27.2. The first WebKit run was not committed; the re-run in the repository contains the precondition field and gives identical verdicts.
- **Limits:** this is Playwright's WebKit on Windows, not Safari. Safari on macOS and iOS must be tested by hand before any Safari claim. The four unresolved Safari iOS cases (F04, F05, F06, F08) may share this cause; that is a hypothesis to check, not a finding.
- **What to write in REPORT.md:** the coverage trade-off is not "native stops working in WebKit" but "native's Escape focus behaviour differs from the baseline's in browsers that do not focus buttons on click". State it as observed in Playwright's WebKit 27.2 only.

## Other observations

- The baseline writes `aria-expanded` on every path (X01 passes). Chromium's accessibility tree also reports `expanded` for the native trigger with no attribute (X03). Playwright's `ariaSnapshot()` reads DOM attributes only and does not show this state, so X03 uses the Chrome DevTools Protocol (Chromium only).
- The native panel appears at the top-left corner of the viewport and covers the page heading when open. Both pages do the same, so the comparison is fair; a screenshot may help on the slides.

## Not done / limits

- Automated runs exist for Playwright's Chromium, Firefox and WebKit on Windows (the records report `Windows_NT 10.0.19045` as the operating system of the machine that ran them). Real devices and real Safari (iOS, macOS) remain Trí's manual matrix.
- Baseline A was tested manually in the three frozen Windows 11 configurations on 2026-12-10 (JSON in `results/browser-tests/*/windows-11/baseline-*.json`). The Firefox run used 162.0 while the frozen matrix and the Native run use 161.0; this is open (spec Section 5.2, B03). Baseline A has not been run on Safari.
- Spec 7.1 says to explain a static metric in the metadata rather than create artificial repeated records. The `verification` block in each measurement file is labelled as verification only (decision 2). If the team prefers, it can be reduced to a single `all_identical` flag.
- LOC uses a small tokenizer (strings, template literals and regex literals by heuristic). It was checked against `grep` for `popover.js`; the rule is stated in `scripts/lib/count-loc.mjs`.
- Section 10 rows "Primary metric", "Secondary metric", "Byte measures", "Browser matrix", "Raw output format" and "Test execution" are still open or pending; they were not part of the decisions above.
