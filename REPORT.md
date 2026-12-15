# CSS replacing JavaScript: native HTML Popover API vs. a JavaScript-controlled popover

https://github.com/ghuy311/SEMINAR-23AWAD

## 1. Research question and scope

> How much JavaScript can the native HTML Popover API eliminate compared with a JavaScript-controlled popover, and what browser coverage trade-off does it introduce?

We built one component twice, a non-modal informational popover with one trigger and one panel (heading and text only, no focusable descendants), and measured implementation JavaScript volume and functional compatibility. Scope is this component only: it does not show JavaScript can be removed from an application, and it does not cover Anchor Positioning or Container Style Queries.

## 2. Setup

Measurement runs: Windows 11 (10.0.26300, x64), Node.js v24.16.0, npm 11.13.0, zlib 1.3.1-e00f703. Browser versions come from the recorded User-Agent strings in `results/browser-tests/`: Chrome 158.0.0.0, Edge 158.0.0.0, Firefox 162.0 (Baseline) / 161.0 (Native), Safari iOS 17.7.1 (UA token `Version/17.8`). Supplementary Playwright 1.65.2 runs: Chromium 159.0.8154.6, Firefox 159.0, WebKit 27.2 on Windows_NT 10.0.19045. Data: two static pages with the same component and panel text. Load: none, because no timing or runtime metric was measured.

**Held fixed:** component purpose, trigger label, panel heading and text, shared stylesheet `src/native/styles.css`, panel semantics (`role="region"`, `aria-labelledby`), tests F01–F10, and the counting tool. Only the interaction implementation changes.

## 3. Baseline versus Native

| | Baseline A (`src/baseline/`) | Native B (`src/native/`) |
|---|---|---|
| Markup | `<button aria-controls aria-expanded>` + `<div hidden role="region">` | `<button popovertarget popovertargetaction="toggle">` + `<div popover="auto" role="region">` |
| Open/close, ARIA | `setOpen()` sets `panel.hidden`; `aria-expanded` written on every path | Browser-managed from `popovertarget` |
| Escape | Document `keydown` handler, then `trigger.focus()` | Browser-managed (HTML Standard) |
| Outside click | Document `click` handler with containment checks | Browser-managed light dismiss |
| JavaScript | 1 external file, no library | None |

Baseline A also links `src/baseline/baseline.css`, a shim restating for a plain `<div>` the defaults a `[popover]` element gets; this baseline-only difference is disclosed as required. Native B's panel is in the top layer, Baseline A's is not.

## 4. Measurement methodology

`npm run measure` (`scripts/measure.mjs`, counter `scripts/lib/count-loc.mjs`) counts only files listed in `scripts/measure.config.json`: `src/baseline/popover.js` for Baseline A, none for Native B. It fails if a page loads an unlisted, inline or remote script, and checks both pages share trigger label, panel text, panel role and `aria-labelledby`.

- **LOC:** a line counts if non-whitespace remains after comments are removed.
- **Raw bytes:** UTF-8 file length, summed over listed files.
- **Gzip bytes:** `node:zlib` level 9, each file compressed separately and summed.

Five separate executions were made at commit `a996b87` (`results/measurements/runs/run-01` … `run-05`). These are deterministic static source measurements, not runtime benchmarks: five runs show the procedure is repeatable, not that a runtime quantity varies. Median is the single value; spread is 0.

## 5. Results

| Metric | Unit | Baseline A (5 runs) | Native B (5 runs) | Median | Min–max | Spread |
|---|---|---:|---:|---:|---|---:|
| JavaScript LOC | lines | 30, 30, 30, 30, 30 | 0, 0, 0, 0, 0 | 30 / 0 | 30–30 / 0–0 | 0 |
| Raw JavaScript size | bytes (UTF-8) | 775 ×5 | 0 ×5 | 775 / 0 | 775–775 / 0–0 | 0 |
| Gzip JavaScript size | bytes (gzip L9) | 360 ×5 | 0 ×5 | 360 / 0 | 360–360 / 0–0 | 0 |

**LOC reduction** = (30 − 0) / 30 × 100 = **100 %**. Raw and gzip bytes also fall 100 % on these inputs.

**Strict interpretation.** The 100 % means Native B has no JavaScript in this experiment's explicit source inventory. It does not mean the application contains no JavaScript, that every popover can drop all JavaScript, that application-specific behavior never needs it, that runtime performance improves 100 %, or that the browser does no internal work to implement the API.

Native B's zeros are measured values, not missing data: its file list is empty. Gzip is summed over files, so an empty list sums to 0; an empty gzip *stream* is not 0 bytes (it is 20), and we do not claim otherwise. Minified bytes were not measured (`null`).

## 6. Browser compatibility

Frozen matrix (4 configurations); a configuration counts only if all F01–F10 pass.

| ID | Browser / device | Baseline A | Native B | Limitations |
|---|---|---|---|---|
| B01 | Chrome 158.0.0.0, Win 11 | 10/10 PASS | 10/10 PASS | Native run used the pre-alignment harness; versions from the UA string |
| B02 | Edge 158.0.0.0, Win 11 | 10/10 PASS | 10/10 PASS | Same |
| B03 | Firefox, Win 11 | 10/10 PASS (162.0) | 10/10 PASS (161.0) | Different versions; not a same-version comparison |
| B04 | Safari, iOS 17.7.1, iPhone | 7 checked PASS; F04, F06, F08 no evidence | 6 checked PASS; F05 recorded FAIL; F04, F05, F06, F08 no evidence | Incomplete for both |

**Coverage = passing configurations / 4 × 100 % is not yet determinable.** B01–B03 pass for both implementations (3/4 if counted), but B04 is incomplete, so no final percentage is reported. This covers the selected matrix only, not global browser market share.

A checkbox records PASS or "not passed or not run" only, so an unchecked box is not a FAIL; B04 distinctions come from `notes`. No manual record explicitly verified that the outside target's click still fires after an outside click (the F05 propagation criterion).

**Supplementary automated evidence (separate from the matrix):** in Playwright Chromium 159.0.8154.6 and Firefox 159.0 both implementations pass F01–F10. In WebKit 27.2 on Windows both fail F08 and Native B fails F04, because WebKit does not focus a button on click (Baseline 9/10, Native 8/10). Playwright WebKit is not Safari and says nothing about Safari on iOS or macOS. Check X04 records a documented difference: after Escape with focus outside the popover, Baseline A always returns focus to the trigger, while Native B follows the HTML Standard, restoring focus only if it was inside the popover when it closed.

## 7. Findings and recommendation

1. **Baseline A's responsibilities:** open/close state, aria synchronization, Escape dismissal with focus restore, outside-click dismissal. Native B gets these from the platform and needs 0 of the 30 counted lines.
2. **Measured reduction:** 30 → 0 LOC, 775 → 0 raw bytes, 360 → 0 gzip bytes (median; spread 0 over five runs).
3. **Compatibility:** all three Windows configurations pass for both implementations. On the real Safari iOS device evidence is incomplete, and an outside tap was observed not to close the native popover (F05), consistent with the WebKit light-dismiss bug fixed in Safari 18.3.
4. **Trade-off:** native removes implementation code, but dismissal, focus restoration and light dismiss then depend on the browser's implementation and version: less code to maintain, less control to test.

**Recommendation.** Prefer the native Popover API for simple non-modal informational popovers when the target browsers are current desktop engines and Safari/iOS is 18.3 or later. Keep a JavaScript-controlled version, or add a fallback, when:

- you must support older Safari/iOS, where light dismiss may not work (the F05 observation);
- you need Escape-with-focus-restore even when focus has left the popover (the X04 difference);
- your browsers or devices do not focus buttons on click (WebKit) and your contract depends on that;
- the feature is not a plain popover: a modal needs `<dialog>`/`showModal()`, and complex menus need extra ARIA and keyboard handling;
- you need identical, testable behavior across engines rather than each engine's own semantics.

## 8. Limitations and what could change the result

- One component and four tested configurations do not generalize to all browsers.
- B04 is incomplete; the F05 failure is recorded only in one record's notes. B03 compares two Firefox versions.
- LOC counts source volume only, not complexity, maintainability or performance; native's HTML/CSS attributes are not counted.
- Gzip is a per-file sum, so Native B is 0 rather than 20. Manual tests are human-executed: the harness has no FAIL state and records no screenshots.
- The five runs come from one machine and one Node version; a different commit, counter or browser version could change the numbers.

## 9. Sources (accessed 2026-12-15)

- WHATWG HTML Living Standard, Popover ("hide a popover", step 20): https://html.spec.whatwg.org/multipage/popover.html
- MDN, Popover API (Baseline 2025; non-modal): https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
- MDN, `popover` attribute (`auto` light dismiss, top layer): https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/popover
- Apple, Safari 18.3 release notes (2025-01-27; iOS/iPadOS light dismiss fix): https://developer.apple.com/documentation/safari-release-notes/safari-18_3-release-notes
- WebKit, "WebKit Features in Safari 18.3" (2025-01-27): https://webkit.org/blog/16439/webkit-features-in-safari-18-3/ ; bug 267688: https://bugs.webkit.org/show_bug.cgi?id=267688
- web.dev, "The Popover API is now Baseline Newly available" (2025-02-07): https://web.dev/blog/popover-baseline

Chrome, Edge, Firefox and Safari iOS versions come from the recorded User-Agent strings in `results/browser-tests/`, not release notes.
