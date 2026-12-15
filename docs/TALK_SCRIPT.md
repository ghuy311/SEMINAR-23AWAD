# Talk script — CSS replacing JavaScript: the native HTML Popover API

Recording script for the seminar talk. You record the video yourself; this file only prepares it.

- Hard limit: 8 minutes (rubric, criterion 4)
- Target: 6:30 – 7:30, leaving a safety margin
- Language: spoken English is expected by the rubric; speaking Vietnamese is allowed by the brief. The script below is in English, with optional Vietnamese delivery notes in italics.
- Slides: `slides/index.html` (9 slides), exported as `slides.pdf`
- Minimum version: say the bolded sentence of each section even if you cut everything else.

---

## 0:00 – 0:25 · Slide 1 · Opening (25 s)

**Say:**

> Hi, I'm [name]. My question is: how much JavaScript can the native HTML Popover API eliminate compared with a JavaScript-controlled popover, and what browser coverage trade-off does it introduce?

**Show:** slide 1 (title and the question).

*Gợi ý: đọc chậm câu hỏi, đây là câu đầu tiên giám khảo chấm.*

**Evidence:** `REPORT.md` §1.

**Transition:** "To answer it, I built the same component twice."

---

## 0:25 – 1:20 · Slide 2 · Why this matters (55 s)

**Say:**

> A popover looks trivial, but with plain JavaScript the developer owns all of it: the open state, keeping `aria-expanded` correct on every path, closing on Escape and deciding where focus goes afterwards, closing on an outside click without swallowing that click, and stacking above the page.
> The Popover API hands that to the browser. `popover="auto"` is light-dismissible and lives in the top layer, and `popovertarget` connects a button to a panel. So the question is not "is it nicer" but "how much code does it actually remove, and what does it cost in browser coverage".

**Show:** slide 2. Optionally open `src/baseline/index.html` and click the trigger once to demonstrate the behavior.

**Evidence:** MDN Popover API; MDN `popover` attribute (accessed 2026-12-15).

**Transition:** "Here are the two implementations."

---

## 1:20 – 2:15 · Slide 3 · Baseline and the one change (55 s)

**Say:**

> Baseline A is ordinary HTML plus one JavaScript file. A button with `aria-controls` and `aria-expanded`, a panel with `hidden`, and `popover.js`, which toggles `hidden`, keeps `aria-expanded` in sync, listens for Escape on the document and refocuses the trigger, and closes on an outside click.
> Native B changes exactly one thing: how the interaction is implemented. The button gets `popovertarget` and `popovertargetaction="toggle"`, the panel gets `popover="auto"`, and no JavaScript is loaded.
> Everything else is held fixed: the same purpose, the same trigger label, the same panel text, the same shared stylesheet, the same `role="region"` and `aria-labelledby`, the same ten test cases, and the same counting tool.
> One honest difference: Baseline A also loads `baseline.css`, a visual shim that is not JavaScript.

**Show:** slide 3, then `src/baseline/popover.js` briefly (it is only 30 counted lines).

**Evidence:** `src/baseline/`, `src/native/`, `REPORT.md` §3.

**Transition:** "And this is how I measured it."

---

## 2:15 – 3:10 · Slide 4 · Measurement method (55 s)

**Say:**

> One command re-runs everything: `npm run measure`.
> Three metrics. Lines of code: a line counts only if it still has something after comments and blank lines are stripped. Raw size: UTF-8 bytes of the listed files. Gzip size: each file compressed at level 9 and summed.
> The counter only reads files listed in the configuration, and the script fails if a page loads an unlisted, inline or remote script. It also checks that both pages really have the same trigger label, panel text, role and `aria-labelledby`, so the comparison is fair.
> I ran it five separate times at one commit, and each run has its own raw output under `results/measurements/runs/`.
> One important point: these are static source measurements, not a runtime benchmark. Five runs show the procedure is repeatable; they do not measure runtime variance.

**Show:** slide 4, then run in a terminal:

```powershell
npm run measure
```

**Evidence:** `scripts/measure.mjs`, `scripts/measure.config.json`, `results/measurements/runs/run-01` … `run-05`.

**Transition:** "Here is what came out."

---

## 3:10 – 4:20 · Slide 5 · Headline results (70 s)

**Say:**

> **JavaScript went from 30 lines to 0, from 775 raw bytes to 0, and from 360 gzip bytes to 0. The median is that single value, and the spread is 0 across the five runs, because the measurement is deterministic.**
> The line reduction is (30 − 0) / 30, so 100 percent.
> I want to be precise about what that means. It means the native implementation has no JavaScript in this experiment's explicit source inventory. It does not mean the whole application has no JavaScript, that every popover can drop all its JavaScript, that runtime performance is 100 percent better, or that the browser does no work internally.
> The zeros are measured, not missing: the native file list is empty. Gzip is a sum over files, so an empty list sums to zero. An empty gzip stream is not zero bytes, it is 20, and I don't claim otherwise.

**Show:** slide 5; optionally open `results/measurements/FIVE_RUN_SUMMARY.md` or one `summary.json`.

**Evidence:** `results/measurements/runs/run-0*/summary.json`, `results/measurements/FIVE_RUN_SUMMARY.md`.

**Transition:** "So the code side is clear. What about browsers?"

---

## 4:20 – 5:40 · Slide 6 · Browser compatibility (80 s)

**Say:**

> I used a fixed matrix of four configurations: Chrome, Edge and Firefox on Windows 11, and Safari on an iPhone with iOS 17.7.1.
> Chrome, Edge and Firefox pass all ten functional tests for both implementations. Firefox is a caveat: the Baseline record is 162.0 and the Native record is 161.0, so that is not a same-version comparison.
> Safari iOS is where it gets honest. It is incomplete. For Native, six tests are ticked as passing, one test, F05, outside-click dismissal, is recorded as a failure in the notes, and four tests have no evidence. The checkbox only has two states, checked means pass, unchecked means not passed or not run, so an unchecked box is not automatically a failure. I only classify an outcome as a failure when the notes say so.
> Because of that, I do not report a coverage percentage. Three of four configurations pass, and I keep the denominator at four.
> Finally, the automated Playwright tests are supplementary, not part of the matrix. Playwright's WebKit on Windows is not Safari. In WebKit both implementations fail F08, and Native fails F04, because WebKit does not focus a button on click.

**Show:** slide 6, then one Safari JSON record with its `notes` field visible.

**Evidence:** `results/browser-tests/`, `results/automated-tests/`; Apple Safari 18.3 release notes (2025-01-27); WebKit bug 267688.

**Transition:** "So what do I take from this?"

---

## 5:40 – 6:30 · Slide 7 · Findings (50 s)

**Say:**

> Three findings.
> First, what changed: all 30 counted JavaScript lines are gone, and the three metrics all drop by 100 percent within the measured inventory.
> Second, what it costs: the browser now owns dismissal, focus restoration and light dismiss, and those differ between engines. One documented difference: after Escape with focus outside the popover, Baseline A always refocuses the trigger, while Native B follows the HTML Standard and only restores focus if it was inside the popover when it closed.
> Third, the limits: one component, four configurations, an incomplete Safari result, and a Firefox version mismatch. I would not generalize this to all browsers.

**Show:** slide 7.

**Evidence:** `REPORT.md` §6–§8; `results/automated-tests/` for X04.

**Transition:** "So when would I actually use it?"

---

## 6:30 – 7:10 · Slide 8 · Recommendation (40 s)

**Say:**

> I would use the native API for a simple, non-modal popover when the browser floor is known, meaning current desktop engines and Safari or iOS 18.3 or later.
> I would keep a JavaScript version, or add a fallback, when I must support older Safari, where light dismiss may not work; when I need Escape to restore focus even after focus left the popover; when the device does not focus buttons on click and my contract depends on it; when I need a real modal, which is `<dialog>`, not popover; or when I need identical behavior across engines.
> Native is the better default, not the universal answer.

**Show:** slide 8.

**Evidence:** `REPORT.md` §7.

**Transition:** "To close."

---

## 7:10 – 7:30 · Slide 9 · Conclusion (20 s)

**Say:**

> To conclude: for this component, the native Popover API removed all 30 counted JavaScript lines, 775 raw bytes and 360 gzip bytes, and matched the JavaScript version on the three complete Windows configurations. The trade-off is control and certainty on Safari iOS, so use it where the browser floor is known, and plan a fallback where it is not. Thank you.

**Show:** slide 9.

---

# Rehearsal checklist

- [ ] Screen recording and microphone tested (record 10 seconds and play it back).
- [ ] Slide navigation tested: ArrowRight / Space, ArrowLeft, Home, End, and the slide counter.
- [ ] Terminal font size increased so the `npm run measure` output is readable at video resolution.
- [ ] The measurement output on screen matches the slide numbers (30 / 775 / 360 and 0 / 0 / 0).
- [ ] No slide claims full browser compatibility, a runtime speedup, or a coverage percentage.
- [ ] Full rehearsal timed; total is under 8:00 with margin (target 6:30–7:30).
- [ ] One retake done, keep the best take.
- [ ] Video uploaded and set to "anyone with the link" (unlisted is fine).
- [ ] `TALK.md` placeholder replaced with the real URL, and the link opened in a private window to confirm it is publicly viewable.

*Ghi chú: nếu bạn nói tiếng Việt trong video, hãy giữ nguyên các con số và đơn vị bằng tiếng Anh (30 → 0 LOC, 775 → 0 bytes, 360 → 0 gzip bytes) để khớp với slide.*
