# SEMINAR-23AWAD

## CSS Replacing JavaScript: Native HTML Popover API

This repository contains the implementation and experiment for the AWAD seminar project. The study compares a JavaScript-controlled popover with a declarative implementation that uses the native HTML Popover API.

## 1. Research Question

> How much JavaScript can the native HTML Popover API eliminate compared with a JavaScript-controlled popover, and what browser coverage trade-off does it introduce?

The experiment focuses on one non-modal informational popover with one trigger and one panel.

## 2. Experiment Overview

| Implementation                    | Description                                                                                                                        |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Baseline A: JavaScript-controlled | Ordinary HTML plus plain JavaScript (`src/baseline/popover.js`) that manages open/close state, Escape and outside-click dismissal. |
| Native B: HTML Popover API        | Declarative HTML with `popover="auto"` and `popovertarget`; loads no JavaScript.                                                   |

The experiment measures three things:

1. **JavaScript LOC** (primary): logical JavaScript lines of code.
2. **JavaScript source size** (secondary): raw UTF-8 bytes, plus gzip bytes measured with identical settings for both implementations.
3. **Browser compatibility:** the proportion of the fixed browser/OS test matrix in which each implementation passes the agreed functional tests (F01–F10).

This component only is measured. The study does not claim that the Popover API removes JavaScript from an entire website or application.

See [`REPORT.md`](./REPORT.md) for the study and its findings, [`EXPERIMENT_SPEC.md`](./EXPERIMENT_SPEC.md) for the protocol, behavior contract, test cases, browser matrix and measurement rules, and [`docs/PHASE2_NOTES.md`](./docs/PHASE2_NOTES.md) for the Phase 2 commands and decisions.

Deliverables:

| File | What it is |
| --- | --- |
| [`REPORT.md`](./REPORT.md) | The study, 3 rendered pages, starts with the repository URL |
| [`slides/index.html`](./slides/index.html) / [`slides.pdf`](./slides.pdf) | The talk slides (source and 9-page export) |
| [`TALK.md`](./TALK.md) | Talk metadata and the link to the recording; the link is a placeholder until the video is recorded |
| [`docs/TALK_SCRIPT.md`](./docs/TALK_SCRIPT.md) | The timed recording script (target 6:30–7:30, limit 8:00) |
| [`AI-LOG.md`](./AI-LOG.md) | Assistant-assisted work log |
| [`SELF_ASSESSMENT_REPORT.md`](./SELF_ASSESSMENT_REPORT.md) | Self-assessed scores against the rubric |
| [`docs/REPRODUCIBILITY.md`](./docs/REPRODUCIBILITY.md) | Fresh-clone checks recorded by commit |

## 3. Repository Structure

```text
SEMINAR-23AWAD/
├── README.md
├── REPORT.md
├── TALK.md                       talk metadata and video link (placeholder until recorded)
├── AI-LOG.md                     assistant-assisted work log
├── SELF_ASSESSMENT_REPORT.md     self-assessed rubric scores
├── EXPERIMENT_SPEC.md
├── slides.pdf                    exported slide deck (9 pages)
├── package.json
├── docs/
│   ├── PHASE2_NOTES.md
│   ├── REPRODUCIBILITY.md        fresh-clone checks, by commit
│   ├── TALK_SCRIPT.md            timed recording script
│   └── validation/REPORT-rendered.pdf
├── slides/
│   └── index.html                HTML slide deck (keyboard navigation)
├── src/
│   ├── baseline/                 Baseline A (index.html, popover.js, baseline.css)
│   └── native/                   Native B (index.html, styles.css)
├── scripts/
│   ├── measure.mjs               measurement command
│   ├── measure.config.json       JavaScript inventory and fixed-content checks
│   └── lib/count-loc.mjs         LOC counter
├── tests/
│   ├── automated/functional.mjs  Playwright runner for F01–F10 and X01–X04
│   ├── browser-compatibility/    manual harnesses: index.html (Native), baseline.html (Baseline)
│   └── unit/count-loc.test.mjs   unit tests for the LOC counter
└── results/
    ├── measurements/             loc.json, js-bytes.json, summary.json (2026-12-08 record)
    │   ├── runs/run-01 … run-05  five separate runs, each with its own raw output
    │   └── FIVE_RUN_SUMMARY.md    five-run table, statistics and fresh-clone note
    ├── automated-tests/          Playwright run records
    └── browser-tests/            manual test JSON, by browser and operating system
```

The shared stylesheet is `src/native/styles.css`; both pages link it unchanged. `src/baseline/baseline.css` is a baseline-only stylesheet that restates, for an ordinary `<div>`, the browser defaults that a `[popover]` element receives, so the two panels look the same. It is not counted as JavaScript. The final report states this difference.

Files under `tests/` and `scripts/` are not counted as implementation code.

## 4. Requirements

- Node.js 20 or later, for the measurement and unit tests (`npm run measure` needs no packages).
- `npm install` and a Playwright browser, only for the automated functional tests.
- Python 3 (or any static file server), only to serve the pages locally for manual testing.
- Git, to clone the repository.
- A modern web browser for manual testing.

Tested environment: Windows 11 (10.0.26300), Node.js v24.16.0, npm 11.13.0. `package-lock.json` pins Playwright 1.65.2.

## 5. Getting Started

### 5.1. Clone the repository

```bash
git clone https://github.com/ghuy311/SEMINAR-23AWAD.git
cd SEMINAR-23AWAD
```

### 5.2. Start a local HTTP server

Run the following command from the repository root and keep it running while you use the pages:

```bash
python -m http.server 8000
```

If `python` is unavailable, use `python3 -m http.server 8000`.

### 5.3. Open the implementations

| Page                    | URL                                             |
| ----------------------- | ----------------------------------------------- |
| Baseline A (JavaScript) | `http://localhost:8000/src/baseline/index.html` |
| Native B (Popover API)  | `http://localhost:8000/src/native/index.html`   |

## 6. Running the Tests

### 6.1. Automated functional tests (both implementations)

```bash
npm install
npx playwright install chromium
npm run test:functional
```

Add `-- --browser firefox` or `-- --browser webkit` to choose another engine, and `-- --runs N` to change the number of attempts per case (default 5). Each run writes a new record under `results/automated-tests/`; earlier records are kept as evidence. These are Playwright's browsers, not the branded browsers or real devices.

### 6.2. Manual browser tests

Serve the repository root as in section 5.2, then open the harness for the implementation you are testing:

| Implementation | Harness                                                           |
| -------------- | ----------------------------------------------------------------- |
| Native B       | `http://localhost:8000/tests/browser-compatibility/index.html`    |
| Baseline A     | `http://localhost:8000/tests/browser-compatibility/baseline.html` |

For each browser and operating system configuration:

1. Enter the exact browser version, the OS and device, and the tester name.
2. Run test cases F01–F10 (defined in `EXPERIMENT_SPEC.md`, section 4.1) and tick the ones that pass. An unticked box means "not passed or not run", not a failure.
3. Add notes for any deviation, then choose **Export JSON result**.
4. Save the exported file unchanged under `results/browser-tests/<browser>/<os>/`. Native files are named `popover-*.json` and Baseline files `baseline-*.json`.

Do not edit exported JSON files. If a test is repeated, keep the earlier record and save the new one as a separate file.

### 6.3. Unit tests for the LOC counter

```bash
npm run test:unit
```

## 7. Measurement and Results

### 7.1. Run the measurement

```bash
npm run measure
```

The command reads the source files only, re-reads them five times as verification runs, and writes `results/measurements/loc.json`, `js-bytes.json` and `summary.json`. It fails if a page loads a script that is not listed in `scripts/measure.config.json`, contains inline JavaScript, or loads a remote script. LOC and bytes are static measurements: with unchanged source files the spread is zero, and the five re-reads are not five independent observations.

To keep several runs without overwriting each other, pass a configuration copy whose `outDir` points at a separate directory (`npm run measure -- --config <path>/measure.config.json`). Five such runs are recorded under `results/measurements/runs/run-01` … `run-05`; see `results/measurements/FIVE_RUN_SUMMARY.md`.

### 7.2. Current values

Values in `results/measurements/summary.json`:

| Metric                       | Baseline A | Native B |
| ---------------------------- | ---------: | -------: |
| JavaScript LOC               |         30 |        0 |
| Raw JavaScript bytes (UTF-8) |        775 |        0 |
| Gzip bytes (level 9)         |        360 |        0 |

Native B's zeros are measured values: its page loads no JavaScript. They describe source-code volume for this component only, not runtime performance, maintainability or quality. The commit hash and environment of each measurement are recorded in the result files.

Re-run the command after any change to a source file and commit the new result files.

### 7.3. Five runs and fresh-clone reproducibility

Five separate executions at commit `a996b87` all give 30 / 775 / 360 for Baseline A and 0 / 0 / 0 for Native B (median = the single value, spread 0, see `results/measurements/FIVE_RUN_SUMMARY.md`).

Fresh-clone verification: the documented steps (`git clone`, `npm install`, `npm run measure`) were repeated in a new temporary clone and gave the same values. The exact commit, command output and environment of each check are recorded in [`docs/REPRODUCIBILITY.md`](./docs/REPRODUCIBILITY.md).

Environment of these runs: Windows (10.0.26300), Node.js v24.16.0, npm 11.13.0, Playwright 1.65.2 (from `package-lock.json`; needed only for the browser tests).

## 8. Current Testing Status

Manual tests, exported with the harnesses (details and evidence paths in `EXPERIMENT_SPEC.md`, sections 5.1.1 and 5.2):

| ID  | Configuration                                       | Native B                                                 | Baseline A                                     |
| --- | --------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------- |
| B01 | Chrome 158.0.0.0, Windows 11                        | PASS, 10/10                                              | PASS, 10/10                                    |
| B02 | Edge 158.0.0.0, Windows 11                          | PASS, 10/10                                              | PASS, 10/10                                    |
| B03 | Firefox, Windows 11                                 | PASS, 10/10 (Firefox 161.0; canonical 162.0 rerun pending) | PASS, 10/10 (Firefox 162.0)                    |
| B04 | Safari (UA token: Version/17.8), iOS 17.7.1, iPhone | INCOMPLETE: 6/10 checked PASS; F05 FAIL per later record notes; F04, F05, F06, F08 lack evidence | INCOMPLETE: 7/10 passed; F04, F06, F08 NOT RUN |

Open items: Firefox 162.0 is the canonical B03 version; the Baseline A record on 162.0 stays valid and the Native B rerun on 162.0 with the aligned harness is pending. Both implementations have incomplete results on Safari iOS 17.7.1: Native B has F05 recorded as FAIL in its later record's notes, and F04, F05, F06, F08 lack evidence; Baseline A has F04, F06, F08 without evidence. The selected-matrix coverage percentage will be reported only after every configuration has an unambiguous result. It applies only to the selected test matrix, not to global browser usage.

F05 limitation: the F05 checkbox only asks whether an outside click closes the panel. No historical manual record explicitly recorded whether the outside target's own click event still fired, so event propagation is not verified by manual evidence; it is covered only by the automated runner in `results/automated-tests/` (supplementary evidence).

**Safari iOS 17.7.1 — Baseline A manual test record:**

- Browser: Safari
- User-Agent version token: `Version/17.8`
- Operating system and device: iOS 17.7.1, iPhone
- Feature detection: Supported
- Total functional test cases: 10
- Passed test cases: 7
- Not-run test cases: F04, F06, F08
- Failed test cases: None observed
- Overall result: INCOMPLETE — 7/10 passed; 3 cases not run
- Tester: Trí
- Test timestamp: `2026-12-10T13:15:58.861Z`

The test notes state that F04, F06, and F08 could not be performed
because no physical keyboard was available to use the Tab, Escape,
Enter, and Space keys.

The raw JSON export is retained without modification at:

`results/browser-tests/safari/ios-17-7-1-iphone/baseline-safari-ios-17-7-1-iphone-2026-12-10T13-15-58-861Z.json`

The feature-detection result is diagnostic only for Baseline A.
The JavaScript-controlled implementation does not depend on the
native Popover API.

Automated runs (Playwright's Chromium 159.0.8154.6, Firefox 159.0 and WebKit 27.2): both implementations pass F01–F10 in Chromium and Firefox. In WebKit, WebKit does not focus a button on click, so Baseline A fails F08, and Native B fails F04 and F08. A supplementary check (X04) also records a documented focus-restoration difference: after Escape, Baseline A returns focus to the trigger even when focus had left it, whereas Native B follows the HTML Standard and does not. This is Playwright's WebKit, not Safari. See `docs/PHASE2_NOTES.md`.

## 9. Reproducibility Notes

- Keep both implementations and their shared behavior requirements in this repository.
- Preserve raw JSON records; record exact browser versions, operating systems, test dates and commit hashes.
- Keep the test procedure the same across browser configurations.
- Do not change the test cases or measurement rules after collecting results without a change-log entry in `EXPERIMENT_SPEC.md`.
- Distinguish planned, completed, blocked and not-run tests.
- Test from a fresh clone before the final submission.

## 10. Limitations

- The experiment covers one non-modal informational popover.
- The results do not represent every possible Popover API use case.
- Browser coverage describes only the browser/version/OS configurations in the frozen matrix.
- Feature detection alone does not establish complete behavioral compatibility.
- The manual harness has only two checkbox states (checked = PASS, unchecked = not passed or not run), so outcomes for Safari come from the JSON `notes` field.
- B03 compares Firefox 162.0 (Baseline A) with Firefox 161.0 (Native B); a same-version pair has not been recorded.
- Playwright's WebKit on Windows is supplementary evidence, not Safari.
- Browser coverage for the frozen matrix is not yet final: B04 is incomplete, so no coverage percentage is reported.
- LOC and byte counts measure source-code volume, not maintainability or runtime performance.

The findings and recommendation are in [`REPORT.md`](./REPORT.md). The talk slides are [`slides/index.html`](./slides/index.html) (exported as [`slides.pdf`](./slides.pdf)), the recording script is [`docs/TALK_SCRIPT.md`](./docs/TALK_SCRIPT.md), and [`TALK.md`](./TALK.md) holds the video link once the talk is recorded.

## 11. References

- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [MDN: Using the Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using)
- [MDN: `popover` global attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/popover)
- [WHATWG: HTML Living Standard, Popover](https://html.spec.whatwg.org/multipage/popover.html)
- [Apple: Safari 18.3 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-18_3-release-notes)
- [WebKit: Features in Safari 18.3](https://webkit.org/blog/16439/webkit-features-in-safari-18-3/)
- [WebKit bug 267688: popover light dismiss on iOS](https://bugs.webkit.org/show_bug.cgi?id=267688)
- [Can I Use: Popover API](https://caniuse.com/popover)

Access dates for the sources used in the report are listed in `REPORT.md` section 9 (2026-12-15).

Compatibility claims in the final report should be checked against authoritative documentation and the team's own recorded test results. Include access dates for sources used in the final report.
