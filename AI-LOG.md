# AI-LOG.md

## 2026-12-02 — research question and experiment planning

Tool: Cursor (drafting the spec); ChatGPT (challenging the question and methodology).

Asked for: turn the topic "CSS replacing JavaScript: anchor positioning, popover, container style queries" into one question with a baseline, a metric and a unit, and write a protocol document.

Kept: the question itself, *how much JavaScript can the native HTML Popover API eliminate compared with a JavaScript-controlled popover, and what browser coverage trade-off does it introduce?*; the scope of one non-modal popover with one trigger and one panel; the F01–F10 behavior contract; the four-configuration browser matrix (Chrome, Edge, Firefox on Windows 11; Safari on iOS 17.7.1).

Changed: narrowed an open-ended "all major browsers" idea to exactly four configurations so "passing" has a fixed denominator of 4; required an explicit statement of what is held fixed between the two implementations.

Rejected: measuring anchor positioning and container style queries in the same study. Three features in one seminar would have made the measurement shallow.

By hand: I chose the topic and the question, and approved the scope. Commits `2ee3534`, `6681fc6` (`EXPERIMENT_SPEC.md`).

---

## 2026-12-04 — native implementation and first browser tests

Tool: Cursor.

Asked for: build the declarative native popover and record the first browser results.

Kept: `src/native/index.html` with `popover="auto"` and `popovertarget`/`popovertargetaction="toggle"`, the shared `src/native/styles.css`, and the manual harness under `tests/browser-compatibility/`.

Changed: the panel semantics were made explicit (`role="region"`, `aria-labelledby`) so both implementations carry the same ARIA contract.

Rejected: any JavaScript polyfill in the native page. It must load zero scripts for the comparison to mean anything.

By hand: I ran the manual browser sessions and exported the JSON records. Commits `53a5bee`, `c597d3a`.

---

## 2026-12-07 to 2026-12-08 — baseline implementation and measurement tooling

Tool: Cursor.

Asked for: implement the JavaScript-controlled baseline and one measurement command that counts LOC, raw UTF-8 bytes and gzip bytes.

Kept: `src/baseline/popover.js` (30 counted lines), `scripts/measure.mjs`, `scripts/lib/count-loc.mjs` with a comments-aware line counter, the raw-content gate that fails on unlisted, inline or remote scripts, and the fixed-content checks across both pages.

Changed: added `src/baseline/baseline.css`, a visual shim so the plain `<div>` gets the same defaults as a `[popover]` element. That is a baseline-only difference and is disclosed in `REPORT.md` §3.

Rejected: adding a library or a fetch to the baseline to make it "more realistic". It would have inflated the baseline.

By hand: I ran the measurement on my machine and approved the metric definitions. Commits `7c7aaf5`, `06dae9b`, `548f843`, `7f55a89`, `7ace1a7`, `1b8ceac`.

---

## 2026-12-09 to 2026-12-10 — browser evidence review (automated and manual)

Tool: Cursor; ChatGPT (reviewing the browser evidence and its limitations).

Asked for: audit the Playwright records and the manual records, and record what could and could not be concluded.

Kept: every raw JSON record, unchanged. The reading that an unchecked checkbox means "not passed or not run", never automatically FAIL.

Changed: recorded the WebKit click-focus precondition (WebKit does not focus a button on click, which explains F04/F08 failures there), recorded X04 as a documented DIFFERENCE, and removed earlier Windows 10 supplementary results from the spec once Windows 11 evidence existed.

Rejected: reporting Playwright WebKit as evidence about Safari. WebKit on Windows is not Safari, so it is labelled supplementary only.

By hand: the Safari tests on the real iPhone were done by me; I also ran the Chrome, Edge and Firefox manual sessions on Windows. Commits `ad2f192`, `32f975e`, `0652eba`, `221c45f`, `c0893ce`, `5ed9864`, `91b2e07`, `efe19ff`, `2963e69`, `c06a0ac`, `5ce1afc`, `4b939e6`, `47eedfd`.

---

## 2026-12-15 — harness alignment and evidence documentation

Tool: Cursor; ChatGPT (reviewing the evidence interpretation).

Asked for: align the two manual harnesses with the frozen contract, without changing the protocol, and correct the documentation where it disagreed with the raw records.

Kept: the F01–F10 test cases, the protocol, and all raw records.

Changed: removed a focusable button from the Native harness panel so F07/F08 test the same thing in both harnesses; synchronized the F04, F05, F07 and F08 labels and criteria; corrected the Safari description in `EXPERIMENT_SPEC.md` §5.2 and `README.md` to match the records (one record has 6 checked passes and `notes: null`; the explicit F05 failure is in the later record's notes).

Rejected: re-running the user's Safari tests on their behalf, and editing the Firefox 161.0 version metadata on the historical Native record. Either would have fabricated evidence.

By hand: I performed the Safari device tests; the documentation corrections were reviewed and approved by me. Commit `a996b87`.

---

## 2026-12-15 — five measurement runs and fresh-clone reproducibility

Tool: Cursor.

Asked for: run the measurement five separate times into isolated directories, keep the historical outputs, and verify from a fresh clone.

Kept: `results/measurements/runs/run-01` … `run-05` with full raw output, `FIVE_RUN_SUMMARY.md`, and the earlier results at commit `7ace1a7`.

Changed: the first attempt to generate per-run configuration copies failed because PowerShell wrote a UTF-8 BOM and `JSON.parse` rejected it. Fixed by writing without a BOM (`UTF8Encoding($false)`); the failed logs are kept as `run.failed-attempt-1.log` in each run directory.

Rejected: overwriting the older `results/measurements/loc.json`, `js-bytes.json` and `summary.json` with a newer run. They stay as history.

By hand: I ran the fresh-clone checks on my machine and approved each documented step. Commits `01e8050`, `0c57669`, `c95c37b`, `395a33e`, `d6bb7ec`, `38531c9`, `7c78bec`.

---

## 2026-12-15 — report and presentation preparation

Tool: Cursor (writing and generating files); ChatGPT (reviewing the report and the presentation workflow).

Asked for: write `REPORT.md` within three pages, the slide deck, the talk script, `TALK.md`, the self-assessment and the README updates.

Kept: `REPORT.md` with all required sections and the repository URL at the top, `slides/index.html`, `slides.pdf` (9 pages), `docs/TALK_SCRIPT.md` (target 6:30–7:30 against the 8-minute limit), and `TALK.md` with a placeholder because no video exists yet.

Changed: `REPORT.md` first rendered as 4 pages, so it was condensed in several passes without dropping required sections, shrinking the font or changing the margins; the final render is 3 pages (`docs/validation/REPORT-rendered.pdf`).

Rejected: putting an invented YouTube or Drive link in `TALK.md`, and claiming a browser coverage percentage while B04 is incomplete.

By hand: I will record the talk myself; it has not been recorded. I review and approve the self-assessment before submission. Commits `0c57669`, `c30967e`.