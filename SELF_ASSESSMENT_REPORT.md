# SELF-ASSESSMENT REPORT

Seminar: CSC13114 · 23KTPM1 · "CSS replacing JavaScript: the native HTML Popover API"
Repository: https://github.com/ghuy311/SEMINAR-23AWAD

| Field | Value |
|---|---|
| Submitted by | `<FULL NAME>` (student ID `<STUDENT ID>`) |
| Team | Solo, `<confirm>` |
| Date | `<YYYY-MM-DD>` |
| Total claimed | **72 / 100 (provisional)** |

---

## Score table

| # | Criterion | Max | Claimed | Evidence |
|---|---|---:|---:|---|
| 1 | The question and the baseline | 15 | **12** | REPORT.md §1–§3 |
| 2 | The measurement re-runs | 30 | **27** | REPORT.md §4–§5; results/measurements/runs/run-01…05 |
| 3 | Findings and recommendation | 20 | **17** | REPORT.md §6–§8 |
| 4 | The talk | 15 | **0 (provisional)** | docs/TALK_SCRIPT.md, slides/index.html; no recording yet |
| 5 | Sources and facts | 10 | **8** | REPORT.md §9 |
| 6 | AI-LOG.md | 10 | **8** | AI-LOG.md |
| | **Total** | **100** | **72** | 12 + 27 + 17 + 0 + 8 + 8 |

Criterion 4 is provisional: the video has not been recorded, so it is scored 0 here. Once a recording exists, the expected range is 11–13.

---

## 1. The question and the baseline — 12 / 15

**What we have:** one question that names the change, the metric and the unit: *how much JavaScript can the native HTML Popover API eliminate compared with a JavaScript-controlled popover, and what browser coverage trade-off does it introduce?* REPORT.md §2 lists what is held fixed (purpose, trigger label, panel text, shared stylesheet, ARIA semantics, tests, counting tool).

**Why not more:** the two implementations differ in more than the JavaScript. Baseline A also loads `baseline.css` (a visual shim, not JavaScript), and its panel is not in the top layer while Native B's is. Both differences are disclosed in REPORT.md §3, but they are still differences beyond the one change. That puts this criterion in the 8–12 band, and I claim the top of it.

## 2. The measurement re-runs — 27 / 30

**What we have:** one documented command (`npm run measure`); five separate runs with raw output at `results/measurements/runs/run-01…run-05`; median and spread reported (30 / 775 / 360 → 0 / 0 / 0, spread 0); a README that goes from a fresh clone to the command; fresh-clone runs at several commits documented in `docs/REPRODUCIBILITY.md`.

**Why not more:** the five runs are deterministic repeats on one commit and one machine. The browser-compatibility evidence behind REPORT.md §6 is not fully re-runnable (manual device tests, incomplete Safari records).

## 3. Findings and recommendation — 17 / 20

**What we have:** what changed and by how much; the cost (loss of control over dismissal and focus behavior, engine-dependent semantics); when not to use the native API without a fallback (old Safari/iOS, Escape focus restore, click-focus devices, modal or complex menu needs, cross-engine consistency); and limits with what would change the result (REPORT.md §8).

**Why not more:** the Safari iOS evidence is incomplete, so the browser-coverage part of the finding is weaker than the JavaScript-reduction part.

## 4. The talk — 0 / 15 (provisional)

**Status:** not recorded. `TALK.md` holds a placeholder, and I do not claim a link.

**What is ready:** `slides/index.html` (9 slides, keyboard navigation) and `slides.pdf` (9 pages), plus `docs/TALK_SCRIPT.md`, a timed script targeting 6:30–7:30 against the 8-minute limit.

**Expected once recorded:** 11–13, if the recording opens with the question, shows the measurement log, states the headline number with unit and spread, and stays within time.

## 5. Sources and facts — 8 / 10

**What we have:** WHATWG HTML Standard, MDN Popover API and `popover` attribute, Apple's Safari 18.3 release notes and WebKit's 18.3 post, WebKit bug 267688, and web.dev's Baseline post, all with an access date of 2026-12-15 (REPORT.md §9).

**Why not more:** browser version numbers come from recorded User-Agent strings rather than official release notes, and the exact Safari version behind the iOS 17.7.1 record's `Version/17.8` UA token is not independently confirmed.

## 6. AI-LOG.md — 8 / 10

**What we have:** six entries with Tool, Asked for, Kept, Changed, Rejected, By hand; Cursor listed as the agent and ChatGPT stated as not used; four concrete assistant errors that were caught, with how each was detected and corrected (Playwright WebKit mistaken for Safari; unchecked Safari boxes misread; missed F05 propagation criterion; five deterministic runs overstated as benchmarks).

**Why not more:** some entries group several commits, so they are less granular than a per-commit log.

---

## What I did not manage

- Complete the Safari iOS evidence (F04, F06, F08 for both implementations; F05 for Native).
- A same-version Firefox comparison (Baseline 162.0 vs. Native 161.0).
- Record the talk video, so criterion 4 is scored 0 here.
- Confirm student details for the submission header.

## What I would do differently

- Run the Safari tests on a device with a keyboard attached from the start, and fill the notes field for every test, so unchecked boxes never have to be interpreted.
- Use one browser version for both implementations in every configuration.
- Decide the behavior contract before writing the harnesses, rather than aligning them afterwards.
- Record the talk earlier, so the self-assessment could score criterion 4 from an actual recording.

---

*Provisional total: 72/100. The honesty adjustment compares this with the final mark, so the criterion-4 score should be revised after recording.*
