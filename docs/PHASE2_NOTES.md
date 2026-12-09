# Phase 2 (Huy): JavaScript baseline and measurement

Everything here follows `EXPERIMENT_SPEC.md` (sections 2.3, 3.1, 3.3, 4, 6, 7). No file of Native B was changed.
Status of the three review decisions: **approved by Trí** (see "Decisions" below).

## Commands (from the repository root; Node >= 20)

| Purpose | Command | Output |
|---|---|---|
| Re-run the measurement (needs no packages) | `npm run measure` | `results/measurements/loc.json`, `js-bytes.json`, `summary.json` |
| Automated F01-F10 and supplementary checks on both implementations | `npm install && npx playwright install chromium`, then `npm run test:functional` | `results/automated-tests/functional-<browser>-<version>-<os>-<time>.json` |
| Unit tests for the LOC counter | `npm run test:unit` | console |

`test:functional` accepts `-- --browser firefox` or `-- --browser webkit` and `-- --runs N` (default 5).
Neither command modifies source files. The functional command adds a new record on every run; earlier records are kept as evidence (spec 4.2 step 8).
A run exits with code 3 on any `FAIL` or `INCONSISTENT` case or when the two pages are not visually equivalent. A `DIFFERENCE` does not fail the run.

## What was added

- `src/baseline/index.html`, `popover.js`, `baseline.css`: Baseline A, built from the frozen design in spec 2.3. **30 logical JavaScript lines** (after Prettier), one external file, no library, no inline script.
- `scripts/measure.mjs`, `scripts/lib/count-loc.mjs`, `scripts/measure.config.json`: measurement (spec 6). The config is the JavaScript inventory of spec 3.3.
- `tests/automated/functional.mjs`: F01-F10 automated, supplementary checks X01-X04, and a visual-equivalence check of the open panel.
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

## Finding: X04 (Escape after focus left the trigger)

Open the panel, move focus to the page body, press Escape.

- **Baseline A:** closes the panel and returns focus to the trigger, because its Escape handler always calls `trigger.focus()`.
- **Native B:** closes the panel and focus stays on the body (observed in Chromium 159 on Windows).
- **Why:** the HTML Standard's "hide a popover" algorithm (step 20, Living Standard as read on 2026-12-08) refocuses the previously focused element only when the document's focused element is inside the popover being closed. Native B therefore behaves as specified; the baseline implements one extra behaviour.
- F04 and F08 pass for both implementations because a click already puts focus on the trigger. They do not separate the two cases; X04 does.
- **What to write in REPORT.md:** one of the baseline's 30 LOC (`trigger.focus()`) provides a behaviour that Native B does not provide in this edge case, so the LOC reduction slightly overstates like-for-like equivalence. Firefox and WebKit behaviour is not yet recorded; run `npm run test:functional -- --browser firefox` and `-- --browser webkit` and commit the records.

## Other observations

- The baseline writes `aria-expanded` on every path (X01 passes). Chromium's accessibility tree also reports `expanded` for the native trigger with no attribute (X03). Playwright's `ariaSnapshot()` reads DOM attributes only and does not show this state, so X03 uses the Chrome DevTools Protocol (Chromium only).
- The native panel appears at the top-left corner of the viewport and covers the page heading when open. Both pages do the same, so the comparison is fair; a screenshot may help on the slides.

## Not done / limits

- Only Chromium is automated. Firefox, WebKit and real devices (Safari iOS, Safari macOS) remain Trí's manual matrix; the runner supports `--browser firefox|webkit` once those are installed.
- Spec 7.1 says to explain a static metric in the metadata rather than create artificial repeated records. The `verification` block in each measurement file is labelled as verification only (decision 2). If the team prefers, it can be reduced to a single `all_identical` flag.
- LOC uses a small tokenizer (strings, template literals and regex literals by heuristic). It was checked against `grep` for `popover.js`; the rule is stated in `scripts/lib/count-loc.mjs`.
- Section 10 rows "Primary metric", "Secondary metric", "Byte measures", "Browser matrix", "Raw output format" and "Test execution" are still open or pending; they were not part of the decisions above.
