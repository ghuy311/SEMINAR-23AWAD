# AI-LOG.md

Log of assistant-assisted work on the seminar project "CSS replacing JavaScript: native HTML Popover API vs. a JavaScript-controlled popover". I used Cursor (the agent in this repository) for all the work below. I did not use ChatGPT for this project, so it is not listed as a tool.

Format per entry: **Tool**, **Asked for**, **Kept**, **Changed**, **Rejected**, **By hand**.

---

## 1. Research question and experiment planning

**Tool:** Cursor (agent)

**Asked for:** Turn the topic "CSS replacing JavaScript: anchor positioning, popover, container style queries" into one question with a baseline, a metric and a unit, plus a protocol document.

**Kept:** The question itself: *how much JavaScript can the native HTML Popover API eliminate compared with a JavaScript-controlled popover, and what browser coverage trade-off does it introduce?* Also kept: the scope decision to study only the popover part, one component with one trigger and one panel, the F01–F10 behavior contract, and the four-configuration browser matrix (Chrome/Edge/Firefox on Windows 11, Safari on iOS 17.7.1).

**Changed:** I narrowed the matrix from an open-ended "all major browsers" idea to exactly four configurations, so that "passing" has a fixed denominator of 4. I also required an explicit statement of what is held fixed between the two implementations.

**Rejected:** Measuring anchor positioning and container style queries in the same study. Three features in one seminar would have made the measurement shallow.

**By hand:** I chose the topic and the question, and I approved the scope. Commits: `2ee3534`, `6681fc6` (EXPERIMENT_SPEC.md).

---

## 2. Implementation and measurement design

**Tool:** Cursor (agent)

**Asked for:** Build the native version, the JavaScript baseline, and one measurement command that counts LOC, raw UTF-8 bytes and gzip bytes.

**Kept:** `src/native/index.html` (declarative `popover="auto"` + `popovertarget`), `src/baseline/popover.js` (30 counted lines), `scripts/measure.mjs` and `scripts/lib/count-loc.mjs` with a comments-aware line counter, a raw content gate that fails on unlisted/inline/remote scripts, and fixed-content checks across both pages.

**Changed:** Baseline A originally relied only on browser defaults for the panel; a `baseline.css` shim was added so the plain `<div>` gets the same defaults as a `[popover]` element. That difference is disclosed in REPORT.md §3.

**Rejected:** Adding a JavaScript library or fetch to the baseline to make it "more realistic". It would have inflated the baseline.

**By hand:** I ran the command on my machine and chose the metric definitions together with the assistant. Commits: `53a5bee`, `7c7aaf5`.

---

## 3. Browser evidence review

**Tool:** Cursor (agent)

**Asked for:** Audit the manual test records and the Playwright records, and align the two manual harnesses with the behavior contract.

**Kept:** All raw JSON records, unchanged. The reading that an unchecked checkbox means "not passed or not run", never automatically FAIL.

**Changed:** The Native harness had focusable content in the panel that the Baseline harness did not; it was removed so that F07/F08 test the same thing. F04, F05, F07 and F08 labels and criteria were synchronized. In EXPERIMENT_SPEC.md §5.2 and README, the Safari description was corrected to match the raw records: one record has 6 checked passes and `notes: null`, while the explicit F05 failure appears in the later record's notes.

**Rejected:** Filling in or re-running the user's Safari tests on their behalf, and changing the version metadata on the Firefox 161.0 Native record. Both would have fabricated evidence.

**By hand:** The Safari tests were done by the user on the real iPhone; I did not do them. Commit: `a996b87`.

---

## 4. Measurement runs and fresh-clone work

**Tool:** Cursor (agent)

**Asked for:** Run the measurement five separate times into isolated directories, keep the historical outputs, and verify from a fresh clone.

**Kept:** Five run directories `results/measurements/runs/run-01` … `run-05` with full raw output, plus `FIVE_RUN_SUMMARY.md`, and the earlier results directory at commit `7ace1a7`.

**Changed:** The first attempt to generate per-run config copies failed because PowerShell wrote a UTF-8 BOM and `JSON.parse` rejected it. Fixed by writing without a BOM (`UTF8Encoding($false)`) and keeping the failed logs as `run.failed-attempt-1.log`.

**Rejected:** Overwriting `results/measurements/loc.json` and friends with a newer run. The old outputs were kept as history.

**By hand:** I ran the clone checks on my machine. Commits: `a996b87`, `01e8050`, `395a33e`, `d6bb7ec`, `38531c9`.

---

## 5. Assistant errors that were caught

**Tool:** Cursor (agent)

**Asked for:** Verify the Safari claims, the Firefox versions, the WebKit results, and the meaning of the five runs.

**Kept / Changed / Rejected:**

- **Wrong test environment:** The assistant initially reported Playwright WebKit results as if they spoke to Safari. It was caught by noticing that the automated record's platform is Windows (Windows_NT 10.0.19045) and that WebKit on Windows is not Safari. Corrected: Playwright is now labelled supplementary, and only the manual iPhone records count for B04.
- **Checkbox misreading:** An earlier reading treated Safari checkboxes that were not ticked as "insufficiently distinguished from failures". Inspecting the JSON `notes` field showed the interface has only two states, checked = PASS, unchecked = not passed or not run. Corrected: outcomes now come from `notes`, and an unchecked box alone is never reported as FAIL.
- **Missed F05 detail:** An earlier harness audit did not test whether the click on the outside element still fires after an outside click (F05's propagation criterion). Corrected in `a996b87` by aligning the labels, and REPORT.md now states that this part is not verified by the manual evidence.
- **Overstating the five runs:** The five runs were initially easy to describe as "five benchmarks". They are deterministic static counts of the same commit, so the spread is 0 by construction. Corrected: the text now says they establish repeatability of the procedure, not runtime variance.

**By hand:** I checked these claims against the records and decided which ones had to be corrected.

---

## 6. Report and presentation preparation

**Tool:** Cursor (agent)

**Asked for:** Write REPORT.md (at most 3 pages), slides, a talk script, TALK.md, the self-assessment and the README updates.

**Kept:** REPORT.md with all required sections and the repository URL on the first line; `slides/index.html`; `slides.pdf`; `docs/TALK_SCRIPT.md`; TALK.md with a placeholder because no video exists yet.

**Changed:** REPORT.md was over three rendered pages at first (4 pages when printed to PDF), so it was condensed in several passes, without deleting required sections or shrinking the font.

**Rejected:** Putting a made-up YouTube or Drive link in TALK.md, and claiming a browser coverage percentage when B04 is incomplete.

**By hand:** I will record the video myself; it has not been recorded. I also review and approve the self-assessment before submission.

---

## Summary

| Tool | Used for |
|---|---|
| Cursor (agent) | All code, measurement tooling, evidence review, documentation, slides, report |
| ChatGPT | Not used on this project |
| Human (me) | Topic and question choice, running commands on the machine, the iPhone Safari tests, approval of every decision, and the talk recording (pending) |
