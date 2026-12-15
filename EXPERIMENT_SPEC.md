# Experiment Specification

> **Project topic:** CSS replacing JavaScript: Anchor Positioning, Popover, Container Style Queries  
> **Experiment focus:** Native HTML Popover API vs. a JavaScript-controlled popover  
> **Research question:** _How much JavaScript can the native HTML Popover API eliminate compared with a JavaScript-controlled popover, and what browser coverage trade-off does it introduce?_  
> **Document status:** Empirical validation in progress — browser matrix amended; results remain partially incomplete; pending final team approval
> **Team size:** 2 members  
> **Last updated:** 2026-12-10
> **Specification version:** 1.1.4

---

## Document purpose and instructions

This document defines the experiment before implementation and measurement. It is intended to help both team members agree on what will be built, what will be measured, how tests will be performed, and what evidence must be retained.

This is a **protocol document**, not a results report. Replace each remaining `[PLACEHOLDER]` with an agreed decision or an observed value. Do not invent browser versions, measurements, test outcomes, or sources.

### Recommended review workflow

1. Both members read the complete document.
2. Agree on the scope, behavior contract, browser matrix, and measurement rules.
3. Complete Section 10 (Review decisions).
4. Freeze and commit this specification before collecting final measurements.
5. Implement both versions against the same behavior contract.
6. Pilot the measurement process. If the protocol changes, record the change in Section 13 and decide whether earlier measurements must be repeated.
7. Do not silently change counting rules or test requirements after seeing results.

### Evidence and honesty rules

- Distinguish **planned**, **not run**, **blocked**, and **measured** work.
- Preserve raw output from every variable measurement run.
- Record exact browser versions, operating systems, dates, and repository commits.
- Cite sources for API semantics and compatibility claims.
- Treat team browser tests as evidence only for the configurations actually tested.
- Do not describe selected-matrix coverage as global browser market-share coverage.
- Report results even if they contradict the hypotheses.

---

## 1. Research objective, question, and hypotheses

### 1.1 Research question

> How much JavaScript can the native HTML Popover API eliminate compared with a JavaScript-controlled popover, and what browser coverage trade-off does it introduce?

Keep this wording unless the team identifies a genuine ambiguity that cannot be resolved through metric definitions.

### 1.2 Objective

Build two implementations of the same popover interaction:

- **Baseline A — JavaScript-controlled:** ordinary HTML markup with JavaScript implementing the agreed interaction behavior.
- **Native B — HTML Popover API:** declarative HTML using the `popover` attribute and `popovertarget` as the primary interaction mechanism.

Compare the implementations using:

1. **Primary metric:** implementation JavaScript lines of code (LOC).
2. **Secondary metric:** implementation JavaScript source size in bytes, using an identical counting method.
3. **Compatibility metric:** the proportion of a fixed, documented browser/version/OS test matrix in which each implementation passes the agreed functional tests.

The study investigates the popover component only. It does not establish that JavaScript can be eliminated from an entire website or application.

### 1.3 Hypotheses — approve or revise before testing

- **H1 — JavaScript LOC:** The declarative Native implementation will require fewer implementation JavaScript LOC than the JavaScript-controlled baseline.
- **H2 — JavaScript bytes:** The Native implementation will require fewer implementation JavaScript bytes when both versions are measured using the same byte-counting procedure.
- **H3 — Browser coverage:** The Native implementation may have a different supported-configuration rate from the baseline because it depends on browser support for the required Popover API behavior.

These are hypotheses, not assumed outcomes. A result that does not support one or more hypotheses is still valid if the experiment is fair and reproducible.

**Team-approved hypothesis wording:**  
`[WRITE “NO CHANGE” OR INSERT THE AGREED REVISIONS]`

### 1.4 Scope

**Included**

- One non-modal informational popover with exactly one trigger and one panel.
- The panel contains a heading and informational text only; it has no links, buttons, form controls, or other focusable descendants.
- The same content and visual design in both implementations.
- The behavior contract in Section 4.
- Implementation JavaScript LOC and byte measurements.
- A fixed browser/version/OS matrix.
- Repeatable measurement procedures and retained raw results.

**Excluded unless explicitly approved**

- Benchmarking Anchor Positioning or Container Style Queries.
- Framework comparisons (React, Vue, Angular, etc.).
- Whole-page or whole-application JavaScript bundle size.
- Network performance, rendering speed, CPU, memory, or energy measurements.
- A complete accessibility audit or assistive-technology certification.
- Features not implemented in both versions.
- Modal dialog behavior, focus trapping, menu navigation, and nested popovers.

**Reason for these boundaries:** This scope isolates the implementation cost of a common informational popover. One trigger and one panel avoid multi-popover coordination, nested popovers, menu semantics, and modal behavior. The narrow scope is appropriate for a two-member team and leaves time for fair implementation, repeatable measurement, and browser testing.

---

## 2. Experimental design and environment

### 2.1 Comparison overview

| Property                   | Baseline A — JavaScript-controlled  | Native B — HTML Popover API                         |
| -------------------------- | ----------------------------------- | --------------------------------------------------- |
| Markup                     | Ordinary HTML trigger and panel     | HTML trigger and element with Popover attributes    |
| Main interaction mechanism | JavaScript event handling and state | Declarative browser-native behavior                 |
| Open/close behavior        | Implemented in JavaScript           | Provided by Popover API where supported             |
| Styling                    | Same agreed visual design           | Same agreed visual design                           |
| Content                    | Identical                           | Identical                                           |
| Required behavior          | Section 4                           | Section 4                                           |
| Counted JavaScript         | Popover implementation code only    | Any JavaScript still required for the same behavior |

### 2.2 Native implementation constraints

The agreed proposed default is:

- Use `popover="auto"` for the native popover.
- Use `popovertarget` on the associated trigger.
- Prefer declarative HTML behavior for opening and closing.
- Do not use `showPopover()`, `hidePopover()`, or `togglePopover()` to implement the core interaction unless a documented requirement cannot be satisfied declaratively.
- If imperative JavaScript is needed, explain why and include relevant implementation code in the LOC and byte counts.
- Do not add JavaScript solely to make the native version resemble the baseline's internal implementation. Compare user-observable behavior, not internal mechanisms.

**Any exception and rationale:** `NONE PLANNED. Any exception must be documented before final measurement.`

### 2.2.1 API identification and selected features

The experiment evaluates the declarative HTML Popover API, not every feature associated with popovers.

| API / feature                    | Purpose                                       | Role in this experiment                                |
| -------------------------------- | --------------------------------------------- | ------------------------------------------------------ |
| `popover="auto"`                 | Declares an automatically dismissible popover | **In scope; Native B uses this mode**                  |
| `popovertarget`                  | Associates a button with a popover element    | **In scope; primary declarative trigger mechanism**    |
| `popovertargetaction`            | Selects `show`, `hide`, or `toggle`           | Recorded; the default toggle action is sufficient      |
| `HTMLElement.showPopover()`      | Opens a popover imperatively                  | Reference only; not used for core Native B interaction |
| `HTMLElement.hidePopover()`      | Closes a popover imperatively                 | Reference only; not used for core Native B interaction |
| `HTMLElement.togglePopover()`    | Toggles a popover imperatively                | Reference only; not used for core Native B interaction |
| `beforetoggle` / `toggle` events | Observe state transitions                     | Reference only; not required by the behavior contract  |
| `:popover-open`                  | Selects an open popover in CSS                | May be used for styling; does not count as JavaScript  |
| `::backdrop`                     | Styles a popover backdrop                     | Out of scope for this non-modal informational popover  |

**Standards and versioning note:** The Popover API is part of the HTML platform and HTML Living Standard; it does not have a separate library-style version number. Describe compatibility using browser name, browser version, operating system, the specific API feature, and observed behavior.

**Semantic boundary:** Popovers are non-modal. This experiment does not test modal dialogs. A use case that must make the rest of the page inert or require modal interaction should be evaluated separately, for example with `<dialog>` and `showModal()`.

**Native implementation rule:** Native B must use declarative `popover="auto"` and `popovertarget` for its primary open/close interaction. Imperative methods may be discussed in the report but must not replace the declarative implementation in the measured version.

### 2.3 Baseline implementation constraints

The baseline is a reasonable, minimal, framework-free implementation. It implements only the behavior contract in Section 4; it must not be deliberately inefficient or burdened with features that Native B does not need.

**Frozen baseline design:**

- **Markup:** one semantic `<button type="button">` trigger and one ordinary `<div>` panel. The panel starts with the `hidden` attribute.
- **State:** the panel's `hidden` property is the source of truth for open/closed state. Do not maintain a second Boolean state.
- **Trigger toggle:** clicking the trigger toggles the panel. Opening removes `hidden`; closing sets `hidden`.
- **ARIA state:** the trigger has `aria-controls` referencing the panel and an `aria-expanded` value updated to `true` or `false` on every state change. The panel has `role="region"` and `aria-labelledby` referencing its visible heading.
- **Escape:** while open, Escape closes the panel and returns focus to the trigger. Escape while closed has no component effect.
- **Outside click:** a document-level click handler closes the panel when the click target is outside both panel and trigger. It must not cancel or prevent the outside target's normal click behavior. A click inside the panel does not close it.
- **Focus on open:** focus remains on the trigger; do not move focus into the informational panel.
- **Focus on outside dismissal:** do not force focus back to the trigger. Allow normal browser focus behavior for the outside target.
- **Keyboard activation:** rely on the semantic button's native Enter/Space activation. Do not add custom key handlers for trigger activation.
- **Libraries:** none. Use plain JavaScript and no framework.

Do not implement a focus trap, menu arrow-key navigation, modal behavior, animation, or unrelated features. They are outside the agreed component contract.

**Baseline pseudocode:**

```js
function setOpen(open) {
  panel.hidden = !open;
  trigger.setAttribute("aria-expanded", String(open));
}

trigger.addEventListener("click", () => {
  setOpen(panel.hidden);
});

document.addEventListener("click", (event) => {
  if (
    !panel.hidden &&
    !panel.contains(event.target) &&
    !trigger.contains(event.target)
  ) {
    setOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (!panel.hidden && event.key === "Escape") {
    setOpen(false);
    trigger.focus();
  }
});
```

This is a design sketch, not final source code. The implementation must validate required DOM references and be reviewed against the frozen behavior contract before LOC/byte counting.

### 2.4 Fair-comparison controls

Keep these factors equivalent:

- Visible content, labels, trigger count, and panel count.
- Dimensions, colors, typography, spacing, and other relevant CSS.
- Required user-visible behaviors and test sequence.
- Test data and initial state.
- Browser, OS, device, and test conditions where practical.
- Inclusion/exclusion rules for implementation code.
- Build and byte-counting procedure.

Do not give one version extra functionality. If exact behavioral equivalence is impossible because of native API semantics, document the difference and its impact instead of concealing it.

### 2.5 Project paths

Complete these after creating the repository:

| Item                    | Path                                                                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Baseline A source       | `src/baseline/`                                                                                                               |
| Native B source         | `src/native/`                                                                                                                 |
| Shared CSS/assets       | `src/native/styles.css` (linked unchanged by both pages); `src/baseline/baseline.css` (baseline-only visual-equivalence shim) |
| Measurement scripts     | `scripts/`                                                                                                                    |
| Raw measurement results | `results/measurements/`                                                                                                       |
| Browser test evidence   | `results/browser-tests/`                                                                                                      |
| Automated test records  | `results/automated-tests/`                                                                                                    |

### 2.6 Test environment record

Record the environment for each measurement session. If environments differ between sessions, record each separately.

| Field                                 | Value                            |
| ------------------------------------- | -------------------------------- |
| Operating system and version          | `[FILL IN]`                      |
| Device / hardware                     | `[FILL IN]`                      |
| Browser automation tool and version   | `[NAME + VERSION OR “NOT USED”]` |
| Node.js version, if applicable        | `[FILL IN]`                      |
| Package manager and version           | `[FILL IN]`                      |
| Build tool and version, if applicable | `[FILL IN]`                      |
| Repository commit hash                | `[FILL IN]`                      |
| Test date and local time              | `[FILL IN]`                      |
| Other relevant conditions             | `[FILL IN]`                      |

---

## 3. Implementation specifications

### 3.1 Baseline A — JavaScript-controlled popover

Baseline A uses ordinary HTML for the trigger and popover panel. JavaScript is responsible for implementing the interaction behavior defined in Section 4.

The implementation must provide:

- Opening and closing when the trigger is activated.
- Toggle behavior when the trigger is activated again.
- Dismissal when Escape is pressed.
- Dismissal when the user clicks outside both the trigger and the panel.
- The agreed keyboard and focus behavior.
- Synchronization between the panel visibility and the trigger's `aria-expanded` attribute.

**Implementation status:** Implemented in `src/baseline/` (2026-12-08). `npm run test:functional` runs F01–F10 on both implementations; records are in `results/automated-tests/`.
Baseline A has been manually validated in the three Windows 11 configurations (B01–B03) and partially tested on Safari iOS 17.7.1 (B04). The Safari iOS result is incomplete: 7/10 test cases passed, while F04, F06, and F08 were not run because no physical keyboard was available. See Section 5.2 for the raw evidence and detailed outcomes.

**Markup and implementation notes:**

The baseline uses a semantic HTML button as the trigger and an ordinary HTML container as the panel. The panel's `hidden` property is the source of truth for its visibility state. JavaScript updates the visibility and accessibility state when the user interacts with the trigger, presses Escape, or clicks outside the component.

**JavaScript files and functions:**

- Source directory: `src/baseline/`
- Main implementation file: `src/baseline/popover.js` (one external script; no inline script, no library)
- Functions and event handlers: `setOpen(open)`; trigger `click` handler (toggle); document `click` handler (outside-click dismissal); document `keydown` handler (Escape: close, then `trigger.focus()`).

The implementation must be reviewed against the behavior contract in Section 4 before final LOC and byte measurements.

**Stylesheets:** The baseline page links `../native/styles.css` unchanged and adds `src/baseline/baseline.css`, a shim that restates, for a non-popover element, the browser defaults that a `[popover]` element receives (fixed placement, text colour, overflow, and the open-state border). Without it the two panels render differently (observed in Chromium 159 on Windows). The shim applies only to elements without the `popover` attribute, so it cannot affect Native B. Approved by Trí on 2026-12-08. REPORT.md must state that the baseline has this additional stylesheet.

### 3.2 Native B — HTML Popover API

Native B uses the declarative HTML Popover API as its primary interaction mechanism.

The agreed implementation approach is:

- Use `popover="auto"` on the popover element.
- Use `popovertarget` on the associated trigger.
- Use CSS for visual presentation.
- Avoid imperative JavaScript methods such as `showPopover()`, `hidePopover()`, and `togglePopover()` for the core open/close interaction.
- Include JavaScript only if a requirement in the agreed behavior contract cannot be satisfied declaratively.

**Implementation directory:** `src/native/`

**Test pages:** `tests/browser-compatibility/index.html` (Native B manual harness) and `tests/browser-compatibility/baseline.html` (Baseline A manual harness; loads the real `src/baseline/popover.js`)

**Markup and implementation notes:**

The native implementation uses a semantic button associated with the popover element through `popovertarget`. The browser manages the primary open/close interaction through the Popover API.

The selected `popover="auto"` mode is intended to provide automatic dismissal behavior, including light dismissal and Escape handling. These behaviors must still be validated through the functional tests in Section 4.

The Native implementation must not include unnecessary JavaScript merely to reproduce internal state management already provided by the browser.

**JavaScript files and functions:**

- Native implementation directory: `src/native/`
- JavaScript required for the core declarative open/close interaction: None planned.
- Any additional JavaScript: `[TO BE VERIFIED BY SOURCE REVIEW]`

If JavaScript is present, document its purpose and include implementation-specific code in the measurement rules where applicable.

### 3.3 JavaScript inventory

The following inventory defines the files that must be reviewed before final measurement.

| Version  | File                           | Purpose                                        | Include in LOC? | Include in bytes? | Reason for exclusion                                                          |
| -------- | ------------------------------ | ---------------------------------------------- | --------------- | ----------------- | ----------------------------------------------------------------------------- |
| Baseline | `src/baseline/popover.js`      | JavaScript-controlled popover behavior         | Yes             | Yes               | N/A                                                                           |
| Native   | None                           | Native B loads no JavaScript file              | N/A (0 lines)   | N/A (0 bytes)     | No JavaScript is loaded; `npm run measure` fails if the page loads any script |
| Both     | `tests/browser-compatibility/` | Browser compatibility test interface and logic | No              | No                | Test code, not implementation code                                            |
| Both     | `scripts/`                     | Measurement scripts, if present                | No              | No                | Measurement tooling                                                           |

Confirmed on 2026-12-08. The machine-checked inventory is `scripts/measure.config.json`: `npm run measure` fails if a page loads a script that is not listed, contains an inline script or an inline event-handler attribute, or loads a remote script. Stylesheets are not counted; `src/baseline/baseline.css` is a documented baseline-only difference.

Do not count browser test code, measurement scripts, build configuration, or unrelated application code as popover implementation code. Apply the same inclusion and exclusion rules to both versions.

---

## 4. Functional equivalence and test cases

### 4.1 Freeze the behavior contract

Both members must agree on expected behavior before final implementation and measurement. “Both versions can open and close” is not sufficient to establish equivalence.

The following table defines the proposed behavior contract. The team should approve or amend it before implementation is frozen.

| ID  | Test / behavior          | Expected behavior — proposed contract                                                                                                                   | Baseline A  | Native B    |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------- |
| F01 | Initial state            | Panel is not visible after a fresh page load.                                                                                                           | `[NOT RUN]` | `[NOT RUN]` |
| F02 | Activate trigger         | Activating the trigger opens the panel.                                                                                                                 | `[NOT RUN]` | `[NOT RUN]` |
| F03 | Activate trigger again   | Activating the same trigger while open closes the panel.                                                                                                | `[NOT RUN]` | `[NOT RUN]` |
| F04 | Press Escape             | Escape while open closes the panel and returns focus to the trigger. Escape while closed has no component effect.                                       | `[NOT RUN]` | `[NOT RUN]` |
| F05 | Click outside            | Clicking outside both trigger and panel closes the panel. The outside target's normal click behavior is not prevented.                                  | `[NOT RUN]` | `[NOT RUN]` |
| F06 | Keyboard activation      | Trigger can be focused and activated with Enter and Space.                                                                                              | `[NOT RUN]` | `[NOT RUN]` |
| F07 | Focus on open            | Focus remains on the trigger after opening; it is not moved into the informational panel.                                                               | `[NOT RUN]` | `[NOT RUN]` |
| F08 | Focus on close           | Escape returns focus to the trigger. Trigger-toggle close leaves focus on the trigger. Outside-click close does not programmatically return focus.      | `[NOT RUN]` | `[NOT RUN]` |
| F09 | Repeated open/close      | At least 10 consecutive trigger open/close cycles complete without a stuck, duplicated, or visually inconsistent state.                                 | `[NOT RUN]` | `[NOT RUN]` |
| F10 | Interaction inside panel | Panel contains informational text only. Clicking/selecting text inside it must not dismiss it. Focusable panel controls are intentionally out of scope. | `[NOT RUN]` | `[NOT RUN]` |

#### 4.1.1 Behavior contract details

**Component type:** one non-modal informational popover with one trigger and one panel. The panel contains a heading and short text only. It contains no links, buttons, inputs, menus, or nested popovers.

**Open and close rules:**

1. Initial state is closed.
2. Trigger activation toggles the panel open/closed.
3. Escape closes the panel only when it is open.
4. A click outside both trigger and panel closes the panel.
5. A click inside the panel does not close it.
6. No backdrop, modal behavior, focus trap, or scroll lock is required.

**Focus and keyboard rules:**

- The trigger is a semantic `<button type="button">`; Enter and Space activation are provided by the browser.
- Opening does not intentionally move focus into the panel. The expected focus remains on the trigger.
- Escape dismissal restores focus to the trigger.
- Trigger-toggle dismissal leaves focus on the trigger.
- Outside-click dismissal does not programmatically move focus; normal browser focus behavior is preserved.
- Because the panel has no focusable descendants, no arrow-key navigation or internal tab sequence is specified.

**Accessibility semantics:**

- Both versions use the same visible trigger label, panel heading, and panel text.
- Baseline A uses `aria-controls` and synchronizes `aria-expanded` with its open state.
- Both panels use `role="region"` and `aria-labelledby` pointing to the panel heading.
- Native B relies on the browser-managed Popover relationship and state behavior provided by `popovertarget`; do not add JavaScript merely to reproduce browser-managed state.
- This is a limited component-level contract, not a complete accessibility audit or assistive-technology certification.

**Observable equivalence rule:** Compare visible open/closed state, trigger behavior, dismissal behavior, focus outcome, and panel interaction. Do not require identical internal DOM state or implementation techniques. If a browser's native behavior differs from the contract, record the failing test and browser configuration; do not silently weaken the contract for that browser.

**Baseline acceptance criteria:**

- Baseline must pass F01–F10 in at least one selected test environment before its LOC/byte result is treated as the comparison baseline.
- No third-party popover library.
- No custom keyboard activation handler for the semantic button.
- Outside-click handling must not call `preventDefault()` or stop propagation for the outside target.
- The panel's visibility and `aria-expanded` must remain synchronized after every open/close path.

### 4.2 Test procedure

For every implementation and browser configuration:

1. Start from a fresh page load.
2. Confirm the initial state (F01).
3. Run the test cases in the same order.
4. Reset the page or component state between independent test cases where necessary.
5. Record the observed result, not merely the expected result.
6. Capture a screenshot, recording, or automated log for failures and ambiguous outcomes.
7. Record browser name, exact version, OS version, test date, and commit hash.
8. If a test is repeated, record each attempt and the reason for repetition.

**Manual test instructions / script:** `tests/browser-compatibility/index.html` for Native B and `tests/browser-compatibility/baseline.html` for Baseline A (manual harnesses; serve the repository root, for example `python -m http.server 8000`, and open `http://localhost:8000/tests/browser-compatibility/` plus the page name)  
**Automated test command, if applicable:** `npm run test:functional` (working directory: repository root; Chromium by default, add `-- --browser firefox` or `-- --browser webkit`; `-- --runs N`, default 5; needs `npm install` and `npx playwright install <browser>`)  
**Evidence directory:** `results/browser-tests/<browser>/<os>/` (manual harnesses; Native files are named `popover-*.json`, Baseline files `baseline-*.json`; both use the same JSON schema and differ in `testType`) and `results/automated-tests/` (automated runner)

### 4.3 Result vocabulary

Use these labels consistently:

- `PASS` — observed behavior matches the agreed expected behavior.
- `FAIL` — observed behavior does not match the expected behavior.
- `BLOCKED` — the test could not be completed because of a documented environmental or tooling problem.
- `NOT RUN` — the test has not been performed.
- `N/A` — the test is explicitly outside the agreed scope, with a written reason.
- `DIFFERENCE` — used only for supplementary checks (Section 4.4): the implementations behave differently in a documented way that follows from the API's specified semantics. It is not a `FAIL`, and it is never counted as a pass of F01–F10.

Never count `BLOCKED`, `NOT RUN`, or `N/A` as a pass. Report `DIFFERENCE` separately from passes and failures.

### 4.4 Supplementary checks (outside F01–F10)

The automated runner (`tests/automated/functional.mjs`) also runs four supplementary checks. They do not change the F01–F10 pass counts.

| ID  | Check                                                                                                                                                                        | Applies to          |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| X01 | `aria-expanded` matches panel visibility after open, toggle-close, Escape and outside click                                                                                  | Baseline only       |
| X02 | Panel has `role="region"` and `aria-labelledby` resolving to the panel heading                                                                                               | Both                |
| X03 | Chromium's accessibility tree reports the trigger as expanded while open (read through the Chrome DevTools Protocol; Playwright's `ariaSnapshot()` only sees DOM attributes) | Both, Chromium only |
| X04 | After the panel is opened and focus has moved away from the trigger, Escape closes the panel and focus ends on the trigger                                                   | Both                |

**X04 is a documented behavioural difference, not a Native B defect (approved by Trí, earlier decision).** Baseline A calls `trigger.focus()` on Escape unconditionally. Native B follows the HTML Standard's "hide a popover" algorithm (step 20, Living Standard as read on 2026-12-08), which refocuses the previously focused element only if focus is inside the popover when it closes. X04 moves focus away from the trigger before pressing Escape. Observed on Windows with Playwright's browsers (Chromium 159.0.8154.6, Firefox 159.0, WebKit 27.2): Baseline A passes X04; Native B closes the panel but focus stays on `body`, recorded as `DIFFERENCE`. Baseline A therefore implements one behaviour (`trigger.focus()`, one of its 30 LOC) that Native B does not provide in this case. REPORT.md must say so wherever LOC is compared.

**Precondition of F04, F07 and F08, and the WebKit result.** These cases assume that a mouse click leaves focus on the trigger. WebKit does not focus a button on click (documented WebKit behaviour; WebKit Bugzilla 22261 and 236217), so after a click the trigger never holds focus for either implementation. In WebKit 27.2 the automated run therefore gives: F04 `PASS` for Baseline A and `FAIL` for Native B (Escape does not return focus to the trigger because focus was not inside the popover); F08 `FAIL` for both (toggle-close does not leave focus on the trigger because it never had focus). In this browser the X04 difference thus appears on the ordinary click-then-Escape path, not only in the edge case. Records made with the current runner contain `browserBehavior.clickFocusesButton`, measured on a plain button, to document this precondition.
Measured in the same runs on Windows with Playwright's browsers: clickFocusesButton is true in Chromium 159.0.8154.6 and Firefox 159.0 and false in WebKit 27.2.

**Decision (2026-12-08, Huy; confirmation by Trí requested in the pull request):** the tests are not changed and the results stay as observed (option A). F04 and F08 remain `FAIL` where they failed, with the cause above, in line with Section 4.1.1 ("record the failing test"). This is Playwright's WebKit, not Safari: Safari on macOS and iOS must be tested by hand before any Safari claim is made.

---

## 5. Browser/version compatibility matrix

### 5.1 Reference support information and proposed test matrix

The following browser versions are reference information for selecting test configurations. They are not substitutes for actual testing.

| Browser                             | Reference support threshold for Popover API | Qualification                                                    |
| ----------------------------------- | ------------------------------------------: | ---------------------------------------------------------------- |
| Google Chrome                       |                                        114+ | Verify the specific API feature and required behavior.           |
| Microsoft Edge                      |                                        114+ | Chromium-based support; record and test the actual Edge version. |
| Mozilla Firefox                     |                                        125+ | Verify the specific `popover` feature and required behavior.     |
| Safari macOS                        |                                         17+ | Record exact Safari and macOS versions.                          |
| Safari iOS                          |                                         17+ | Early iOS support has a light-dismiss limitation.                |
| Safari iOS — light-dismiss behavior |                                       18.3+ | Verify the outside-tap behavior through actual testing.          |

These reference thresholds must not be interpreted as proof that all functional tests pass.

The experiment records API availability and functional behavior separately.

### 5.1.1 Team test matrix

The team test matrix was amended on 2026-12-10. The selected matrix contains four configurations.

| ID  | Browser         | Platform / OS       | Exact browser version                                                     | Exact OS version                      | Testing status                           |
| --- | --------------- | ------------------- | ------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------- |
| B01 | Google Chrome   | Windows 11          | 158.0.0.0                                                                 | Windows 11 — exact build not recorded | Native: Tested. Baseline: Tested         |
| B02 | Microsoft Edge  | Windows 11          | 158.0.0.0                                                                 | Windows 11 — exact build not recorded | Native: Tested. Baseline: Tested         |
| B03 | Mozilla Firefox | Windows 11          | Native: 161.0; Baseline: 162.0                                            | Windows 11 — exact build not recorded | Both tested; browser-version mismatch    |
| B04 | Safari          | iOS 17.7.1 — iPhone | Safari (UA token: Version/17.8; exact browser version field not reported) | iOS 17.7.1                            | Native: Incomplete. Baseline: Incomplete |

The team removed Safari on macOS from the selected matrix because neither member had access to macOS test hardware. This is a scope and resource constraint, not evidence that Safari on macOS is incompatible with the Popover API.

The former B05 Safari/iOS configuration is now identified as B04. Existing raw test records retain their original contents and timestamps; only the configuration identifier used in this specification has changed.

The team must record exact browser and operating system versions where the test environment provides them. Do not infer an exact Safari version from the User-Agent token alone.

Do not infer Firefox or Edge results from Chrome because browsers may differ in their implementation and behavior.

If a configuration cannot be tested, record it as `BLOCKED` with a reason. Do not silently remove it from the matrix after observing results.

**B04 version-recording note:**

The raw test record identifies the browser as Safari and reports `Version/17.8` in the User-Agent string. The operating system and device are recorded as iOS 17.7.1 on iPhone. The exact Safari browser version is not independently reported by the test record.

### 5.2 Results matrix

The following table records the currently available browser compatibility evidence for both implementations.

| ID                         | API availability | Baseline overall result             | Native overall result                           | Non-PASS / unresolved test IDs                                             | Evidence path                                     |
| -------------------------- | ---------------- | ----------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------- |
| B01 — Chrome / Windows 11  | Supported        | PASS — 10/10                        | PASS — 10/10                                    | None                                                                       | `results/browser-tests/chrome/windows-11/`        |
| B02 — Edge / Windows 11    | Supported        | PASS — 10/10                        | PASS — 10/10                                    | None                                                                       | `results/browser-tests/edge/windows-11/`          |
| B03 — Firefox / Windows 11 | Supported        | PASS — 10/10                        | PASS — 10/10                                    | Browser version mismatch: Baseline 162.0, Native 161.0                     | `results/browser-tests/firefox/windows-11/`       |
| B04 — Safari / iOS 17.7.1  | Supported        | INCOMPLETE — 7/10 passed; 3 not run | INCOMPLETE — 6/10 passed; F05 failed; 3 not run | Baseline: F04, F06, F08 not run. Native: F04, F06, F08 not run; F05 failed | `results/browser-tests/safari/ios-17-7-1-iphone/` |

**B01 Native B test record:**

- Browser: Google Chrome
- Browser version: `158.0.0.0`
- Operating system: Windows 11
- Feature detection: Supported
- Total functional test cases: 10
- Passed test cases: 10
- Failed test cases: 0
- Overall result: PASS
- Tester: Trí
- Test timestamp: `2026-12-04T16:20:18.419Z`

The raw JSON export must be retained without modification under:

`results/browser-tests/chrome/windows-11/`

**B01 Baseline A test record:**

- Browser: Google Chrome
- Browser version: `158.0.0.0` (from the user-agent string; the tester typed only “Chrome” in the version field)
- Operating system: Windows 11 (build not recorded)
- Test type: Manual functional testing with `tests/browser-compatibility/baseline.html`
- Feature detection: Supported
- Total functional test cases: 10
- Passed test cases: 10
- Failed test cases: 0
- Overall result: PASS
- Tester: Huy
- Test timestamp: `2026-12-10T11:41:22.227Z`

The raw JSON export is retained without modification at:

`results/browser-tests/chrome/windows-11/baseline-chrome-windows-11-2026-12-10T11-41-22-227Z.json`

**Configuration comparison:** Both Baseline A and Native B passed all 10 functional test cases in Chrome on Windows 11. This establishes a completed functional comparison for this configuration.

**B02 Native B test record:**

- Browser: Microsoft Edge
- Browser version: `158.0.0.0`
- Operating system: Windows 11
- Feature detection: Supported
- Total functional test cases: 10
- Passed test cases: 10
- Failed test cases: 0
- Overall result: PASS
- Tester: Trí
- Test timestamp: `2026-12-06T16:37:44.193Z`

The raw JSON export must be retained without modification under:

`results/browser-tests/edge/windows-11/`

**B02 Baseline A test record:**

- Browser: Microsoft Edge
- Browser version: `158.0.0.0` (from the user-agent string `Edg/158.0.0.0`; the tester typed “Edge-158” in the version field)
- Operating system: Windows 11 (build not recorded)
- Test type: Manual functional testing with `tests/browser-compatibility/baseline.html`
- Feature detection: Supported
- Total functional test cases: 10
- Passed test cases: 10
- Failed test cases: 0
- Overall result: PASS
- Tester: Huy
- Test timestamp: `2026-12-10T11:42:31.459Z`

The raw JSON export is retained without modification at:

`results/browser-tests/edge/windows-11/baseline-edge-158-windows-11-2026-12-10T11-42-31-459Z.json`

**Configuration comparison:** Both Baseline A and Native B passed all 10 functional test cases in Edge on Windows 11. This establishes a completed functional comparison for this configuration.

**B03 Native B test record:**

- Browser: Mozilla Firefox
- Browser version: `161.0`
- Operating system: Windows 11
- Feature detection: Supported
- Total functional test cases: 10
- Passed test cases: 10
- Failed test cases: 0
- Overall result: PASS
- Tester: Trí
- Test timestamp: `2026-12-07T15:09:19.122Z`

The raw JSON export must be retained without modification under:

`results/browser-tests/firefox/windows-11/`

**B03 Baseline A test record:**

- Browser: Mozilla Firefox
- Browser version: `162.0` (from the user-agent string; the tester typed “Firefox-162” in the version field)
- Operating system: Windows 11 (build not recorded)
- Test type: Manual functional testing with `tests/browser-compatibility/baseline.html`
- Feature detection: Supported
- Total functional test cases: 10
- Passed test cases: 10
- Failed test cases: 0
- Overall result: PASS
- Tester: Huy
- Test timestamp: `2026-12-10T11:44:37.196Z`

The raw JSON export is retained without modification at:

`results/browser-tests/firefox/windows-11/baseline-firefox-162-windows-11-2026-12-10T11-44-37-196Z.json`

**Configuration comparison:** Both Baseline A and Native B passed all 10 functional test cases in Firefox on Windows 11. **Version note:** the Baseline A run used Firefox 162.0 while the Native B run used 161.0, so the two results are not from an identical browser version. Firefox 162.0 is the canonical version for B03 (team decision, 2026-12-15): the Baseline A record stays valid, and the Native B rerun on 162.0 with the aligned harness is still pending. Until it is recorded, report B03 as “both implementations passed 10/10 (Native on 161.0, Baseline on 162.0)”.

**B04 native test record:**

- Browser: Safari
- Browser version field: `Safari`
- User-Agent version token: `Version/17.8`
- Operating system and device: iOS 17.7.1, iPhone
- Feature detection: Supported
- Total functional test cases: 10
- Passed test cases: 6
- Individual case entries not marked PASS: 4
- Individually marked PASS in the checkbox data: 6 (F01, F02, F03, F07, F09, F10)
- Notes field of this record: `null` (no additional PASS or FAIL is documented here)
- Unresolved test cases: 4 (F04, F05, F06, F08)
- Aggregate `passedCases` field: 6
- Aggregate `allCasesPassed` field: false
- Overall result: INCOMPLETE — 6/10 passed; 4 cases remain unresolved
- Tester: Trí
- Test timestamp: `2026-12-07T15:49:35.223Z`

**B04 Baseline A test record:**

- Browser: Safari
- Browser version field: `Safari`
- User-Agent version token: `Version/17.8`
- Operating system and device: iOS 17.7.1, iPhone
- Test type: Manual functional testing with `tests/browser-compatibility/baseline.html`
- Feature detection: Supported
- Total functional test cases: 10
- Passed test cases: 7 (F01, F02, F03, F05, F07, F09, F10)
- Failed test cases: 0 observed
- Not-run test cases: F04, F06, F08
- Overall result: INCOMPLETE — 7/10 passed; 3 cases not run
- Tester: Trí
- Test timestamp: `2026-12-10T13:15:58.861Z`

The test notes state that F04, F06, and F08 could not be performed because no physical keyboard was available to use the Tab, Escape, Enter, and Space keys.

The raw JSON export must be retained unchanged under:

`results/browser-tests/safari/ios-17-7-1-iphone/`

**Configuration comparison:** Both implementations have been partially tested on Safari iOS 17.7.1. Baseline A passed seven cases, with three keyboard-dependent cases not run. Native B passed six cases, had one observed failure (F05), and had three cases not run. This is not a completed functional comparison.

**How test outcomes are recorded:**

The browser-test interface provides a checkbox to mark a test case as passed. It does not provide separate checkboxes for `FAIL` or `NOT RUN`.

Therefore:

- A checked checkbox represents a test case explicitly marked as `PASS`.
- An unchecked checkbox means only that the test case was not marked as `PASS`. It does not independently establish whether the test failed or was not performed.
- Additional context or reasons may be recorded in the `NOTES` field.
- Do not infer `FAIL` or `NOT RUN` solely from an unchecked checkbox.

**Test result recording limitation:**

The test interface only provides checkboxes for marking passed test cases. It does not provide separate checkbox states for FAIL or NOT RUN.

As a result, the exported JSON may contain a generic `not_passed_or_not_run` value for a case that was not marked through the checkbox interface, even when its actual outcome is documented in the NOTES field.

For Safari iOS 17.7.1 (two Native B records, `15-49-35` and `16-16-55`; both have the same checkbox data):

- F01, F02, F03, F07, F09, and F10 are individually marked as `pass` in the checkbox data of both records.
- The `notes` field is `null` in the `15-49-35` record. The later `16-16-55` record's notes state that the popover opened on trigger activation, that clicking outside did not close it (F05: FAIL), and that F04, F06, and F08 were NOT RUN.
- The aggregate `passedCases` value is 6, consistent with the six checked cases.
- F04, F05, F06, and F08 remain unresolved (F05 only as recorded in the `16-16-55` notes).

Therefore:

- Count F03 as PASS based on its checked checkbox in the raw records.
- Do not classify the four unresolved cases as failures without additional evidence; the checkbox data alone does not distinguish FAIL from NOT RUN.
- Preserve the original JSON exports unchanged.
- Rerun the four unresolved cases and save new results as separate evidence files.

The raw JSON exports are retained unchanged under:

`results/browser-tests/safari/ios-17-7-1-iphone/` (`popover-…-2026-12-07T15-49-35-223Z.json`, `popover-…-2026-12-07T16-16-55-406Z.json`)

Baseline A has since been tested once in this configuration (record `baseline-…-2026-12-10T13-15-58-861Z.json`), but the configuration remains incomplete for both implementations.

**B04 Baseline A outcome interpretation:**

For the Baseline A Safari iOS 17.7.1 run:

- F01, F02, F03, F05, F07, F09, and F10 were explicitly observed and marked as passed.
- F04, F06, and F08 were not run because a physical keyboard was unavailable.
- The NOTES field explicitly identifies the reason for the three untested cases.
- No observed failure was recorded.
- The aggregate result is 7 passed cases out of 10.
- The overall configuration result remains INCOMPLETE.

The three cases must not be counted as PASS or FAIL. The raw JSON export must remain unchanged. The NOTES field provides the explanation for the generic unchecked status exported by the manual harness.

### 5.3 Report three separate compatibility concepts

The experiment distinguishes:

1. **API availability:** Whether the browser exposes the Popover API features required by the implementation.
2. **Functional behavior:** Whether each required functional test passes.
3. **Overall configuration result:** Whether the implementation passes all required functional tests in a specific browser configuration.

A browser may expose the Popover API while still failing one or more required behaviors.

The following feature-detection check may be used as an initial API-availability signal:

```js
const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");
```

This check does not prove that light dismissal, Escape dismissal, trigger toggling, focus behavior, or the complete functional contract works correctly.

The functional test results remain necessary.

**Partial test records and interface limitations:**

A configuration must not be classified as passing merely because API feature detection succeeds or because an aggregate test count reports a non-zero number of passed cases.

Every required test case must have an unambiguous result before the configuration can be classified as passing.

If the test interface records only PASS through checkboxes, an unchecked checkbox must not automatically be interpreted as FAIL or NOT RUN. Use the accompanying NOTES or a separate retest record to establish the actual outcome.

If aggregate and per-case data are inconsistent, classify the configuration as incomplete until the discrepancy is resolved.

Preserve ambiguous historical exports as raw evidence rather than silently rewriting them. Use the result vocabulary in Section 4.3 for subsequent verified test records.

When the test interface cannot represent all result states directly, the NOTES field may provide supplementary evidence.

A test case may be classified as PASS based on NOTES only when the note explicitly describes the observed behavior and provides sufficient evidence to determine that the expected behavior was satisfied.

Do not infer PASS from vague notes. Likewise, do not classify a case as FAIL merely because its checkbox is unchecked.

If aggregate data, checkbox data, and notes cannot be reconciled, classify the configuration as incomplete until the discrepancy is resolved.

**Baseline A Safari iOS example:**

The latest Baseline A Safari iOS record contains seven explicitly passed test cases and three untested cases. The NOTES field identifies the unavailable physical keyboard as the reason F04, F06, and F08 were not performed. These cases remain unverified and must not be treated as failures or successful tests.

For consistency, the team should distinguish cases that were not attempted from cases that were attempted but could not be completed. When the reason is an environmental or tooling limitation, the team may use `BLOCKED` as defined in Section 4.3, while retaining the original exported JSON and its generic unchecked status. The reported aggregate result must remain incomplete.

### 5.4 Coverage calculation

The denominator is the number of configurations in the frozen browser matrix.

\[
Coverage(\%) =
\frac{\text{Configurations passing all required tests}}
{\text{Total configurations in the frozen matrix}}
\times 100
\]

The denominator is four selected browser configurations for each implementation.

A configuration counts as passing only when all required functional tests (F01–F10) have been completed and passed. `BLOCKED`, `NOT RUN`, `INCOMPLETE`, and any configuration with a required test marked `FAIL` do not count as passing.

The B03 Firefox results require a qualification: Native B was tested on Firefox 161.0, while Baseline A was tested on Firefox 162.0. Although both runs passed 10/10, they were not performed on the same browser version. Report this mismatch explicitly and do not describe B03 as a perfectly matched comparison.

The B04 Safari iOS configuration is incomplete for both implementations. Native B has one observed failure (F05) and three not-run cases. Baseline A has three not-run cases.

The removal of Safari on macOS changes the selected-matrix denominator. It does not establish compatibility or incompatibility on macOS. Coverage percentages must be interpreted only against the amended four-configuration matrix.

**Current selected matrix size:** 4 configurations (B01–B04), following the matrix amendment dated 2026-12-10.

**Treatment of BLOCKED configurations:** Report separately. Do not count as passing configurations.

**Treatment of NOT RUN configurations:** Report separately. Do not count as passing configurations.

The final report must include both the per-browser results and the selected-matrix coverage percentage.

This percentage represents coverage of the team's selected test matrix only. It is not an estimate of global browser market-share coverage.

---

## 6. Measurement methodology

### 6.1 Primary metric — implementation JavaScript LOC

**Definition:** Count logical, non-empty JavaScript source lines that implement the popover behavior.

The following rules apply to both implementations.

**Include:**

- Event handlers used by the popover.
- State and logic for opening and closing.
- Focus and keyboard logic required by the behavior contract.
- Helper functions used specifically by the popover implementation.

**Exclude:**

- Blank lines.
- Comment-only lines.
- HTML and CSS.
- Browser test and automation scripts.
- Measurement scripts.
- Build tooling and configuration.
- Unrelated application code.
- Third-party library source.

For mixed-purpose files, count only the popover-related implementation code using a documented extraction method.

**Counting method:**

Count logical, non-empty JavaScript code lines in explicitly listed implementation source files. Exclude blank lines and comment-only lines. Use the same counting tool and rules for both versions.

**Measurement command:** `npm run measure` (working directory: repository root; reads source files only and writes `results/measurements/`). Counting tool: `scripts/lib/count-loc.mjs`, which counts a line when non-whitespace remains after comments are removed (strings, template literals and regex literals are respected).

**Inline JavaScript rule:** Inline event-handler attributes are not allowed. If inline `<script>` code is unavoidable, extract and count only the component implementation code. Apply the same rule to both versions.

**Shared code rule:** Shared HTML and CSS are excluded. Shared JavaScript may be excluded only if it is genuinely identical, not specific to either implementation, and transparently documented.

**Third-party code rule:** No third-party JavaScript library is permitted in either implementation unless the protocol is formally amended before final measurement.

**LOC results:**

| Implementation | Included source files     | LOC |
| -------------- | ------------------------- | --: |
| Baseline A     | `src/baseline/popover.js` |  30 |
| Native B       | None (no JavaScript)      |   0 |

These are the values reproduced by both members on 2026-12-08; the authoritative values, commit hash and environment are in `results/measurements/loc.json`. The 100% reduction means only that Native B needs no JavaScript for this component; it is not a runtime, maintainability or quality claim (see the limitation below).

Calculate percentage reduction:

\[
JS\ LOC\ Reduction(\%) =
\frac{LOC*{Baseline}-LOC*{Native}}
{LOC\_{Baseline}}
\times 100
\]

If baseline LOC is zero, the percentage is undefined and must not be calculated.

**Interpretation limitation:** LOC measures source-code volume. It is not, by itself, a measure of runtime performance, maintainability, complexity, quality, or engineering effort.

### 6.2 Secondary metric — JavaScript bytes

Measure the same implementation source inputs for both versions.

The required secondary metric is raw JavaScript source size in UTF-8 bytes.

Gzip bytes are optional, provided both implementations use the same gzip tool, version, and settings.

Do not compare raw bytes for one implementation with compressed or minified bytes for the other.

**Selected measures:**

- Raw UTF-8 source bytes: Required.
- Gzip bytes: Optional; measured here with identical settings for both implementations.
- Minified bytes: Out of scope unless both implementations use the same documented build pipeline.

**Encoding:** UTF-8.

**Tool and version:** Node.js. Raw bytes are the file sizes of the listed UTF-8 source files; gzip uses `node:zlib`. The Node.js and zlib versions are recorded in each result file (`environment`).

**Compression settings:** gzip level 9 through `node:zlib`; each file is compressed separately and the sizes are summed.

**Exact command:** `npm run measure` (the same command as Section 6.1; one run writes `loc.json`, `js-bytes.json` and `summary.json`).

| Implementation | Raw bytes | Gzip bytes | Minified bytes |
| -------------- | --------: | ---------: | -------------: |
| Baseline A     |       775 |        360 |            N/A |
| Native B       |         0 |          0 |            N/A |

Native B's zero is a measured value (it loads no JavaScript), not missing data. Minified bytes are not measured (`null` in the JSON). The authoritative values are in `results/measurements/js-bytes.json`.

Use `N/A` for metrics that are not measured. Do not use zero as a substitute for missing data.

### 6.3 Repeated runs and summary statistics

The experiment distinguishes static source-code measurements from variable measurements.

**Static measurements:**

- LOC counts are static for a fixed repository commit and counting procedure.
- Raw source byte counts are static for fixed source files and encoding.
- Repeating identical static counts five times does not produce five independent observations.

For static metrics, record the repository commit, counting procedure, and deterministic result. The measurement script may be rerun to verify reproducibility.

**Variable measurements:**

If the team includes variable measurements, such as execution timing, perform at least five runs per implementation under identical conditions.

For variable measurements:

- Preserve every raw run.
- Report the median.
- Report the chosen spread statistic.
- Document the warm-up and reset procedure.
- Do not remove outliers without a predefined and justified rule.

**Browser compatibility tests:**

Browser compatibility is evaluated by browser/OS configuration and functional test outcomes. Record each configuration's actual result. Repeat inconsistent or failed tests when appropriate, but preserve the original result and document why a retest was performed.

**Variable metric(s):** None currently defined.

**Decision (approved by Trí, 2026-12-08):** LOC and bytes are static: with unchanged source and commit the spread is 0. `npm run measure` re-reads the files five times as _verification runs_, recorded in the `verification` block of each result file; they are not five independent observations. The five attempts per case of the automated functional test (`results/automated-tests/`) are a separate repeated measurement and must be reported separately from LOC and bytes.

**Runs per implementation for variable metrics:** At least five if variable metrics are introduced.

**Central statistic:** Median.

**Spread statistic:** Min–max or IQR, to be selected if variable measurements are introduced.

**Outlier policy:** No outliers removed unless a justified rule is defined before measurement.

### 6.4 Measurement script and reproducibility

The repository must provide a documented command for generating the final LOC and byte measurements.

The measurement script exists and has been run. Trí independently reproduced its output on 2026-12-08 (Baseline A 30 LOC, 775 raw bytes, 360 gzip bytes; Native B 0, 0, 0).

**Script path(s):** `scripts/measure.mjs`, `scripts/lib/count-loc.mjs`, `scripts/measure.config.json`

**Measurement command:** `npm run measure`

**Output path(s):** `results/measurements/`

Do not publish an example command as an executable project command until the corresponding script exists and has been tested.

The final measurement documentation must include:

- Prerequisites and tool versions.
- Exact commands, including the working directory.
- Included and excluded files.
- Output format and field definitions.
- Whether the command modifies files.
- How to run browser tests.
- Which steps remain manual.
- How to reproduce the results from a clean clone.

**Where these points are documented:** `docs/PHASE2_NOTES.md` (commands and decisions). Prerequisite for the measurement: Node.js 20 or later; `npm install` is needed only for the browser tests. `npm run measure` and `npm run test:functional` write only under `results/` and never modify source files. Manual steps: real-device tests (for example Safari on iOS) use the manual harness. Clean-clone reproduction has not yet been verified.

---

## 7. Data collection and results

### 7.1 Raw data retention

Keep raw output for every run. Do not preserve only an average, median, or final chart.

Suggested repository structure (adapt to the actual implementation):

```text
results/
  measurements/
    loc.json
    js-bytes.json
  browser-tests/
    chrome/
      windows-11/
    edge/
      windows-11/
    firefox/
      windows-11/
    safari/
      ios-17-7-1-iphone/
    browser-matrix.csv
    evidence/
  summaries/
    summary.json
    summary.md
```

If a metric is static and only one measurement is meaningful, explain that in the result metadata rather than creating artificial repeated records.

### 7.2 Suggested machine-readable record

Adapt this example to the actual script. Replace placeholders with measured values. Do not leave example values in the final results.

```json
{
  "study": "native-popover-vs-js",
  "commit": "[GIT_COMMIT]",
  "timestamp": "[ISO-8601]",
  "environment": {
    "os": "[OS_AND_VERSION]",
    "runtime": "[RUNTIME_AND_VERSION]"
  },
  "implementation": "baseline-or-native",
  "metrics": {
    "javascript_loc": "[INTEGER]",
    "javascript_raw_bytes": "[INTEGER_OR_NULL]",
    "javascript_gzip_bytes": "[INTEGER_OR_NULL]"
  }
}
```

### 7.3 Summary table — complete after testing

| Metric                           |       Baseline A |         Native B | Difference / interpretation     |
| -------------------------------- | ---------------: | ---------------: | ------------------------------- |
| Implementation JavaScript LOC    |        `[VALUE]` |        `[VALUE]` | `[VALUE / %]`                   |
| Raw JavaScript bytes             |        `[VALUE]` |        `[VALUE]` | `[VALUE / %]`                   |
| Gzip JavaScript bytes            | `[VALUE OR N/A]` | `[VALUE OR N/A]` | `[VALUE OR N/A]`                |
| Configurations passing all tests |    `[N / TOTAL]` |    `[N / TOTAL]` | `[INTERPRETATION]`              |
| Selected-matrix coverage         |      `[PERCENT]` |      `[PERCENT]` | `[PERCENTAGE-POINT DIFFERENCE]` |

When comparing coverage percentages, use **percentage points**. Do not confuse percentage-point difference with percentage change.

### 7.4 Traceability requirements

Every value in `REPORT.md`, `README.md`, and the presentation must be traceable to:

- A script and exact command, or a documented manual procedure.
- A repository commit hash.
- A raw result file or browser test record.
- The environment and date in which it was collected.

**Result files to cite in the report:** `[LIST PATHS AFTER COLLECTION]`

---

## 8. Analysis and recommendation plan

This section defines how the team will interpret results. Complete it after measurements; do not pre-write the conclusion.

### 8.1 Questions to answer

1. How many implementation JavaScript LOC did the Native version remove compared with the baseline?
2. Does the byte-size result support the LOC result, or do the two metrics tell different stories?
3. Which browser configurations passed all required tests for each implementation?
4. What failures or behavior differences occurred, and are they caused by API availability, implementation defects, or test/environment problems?
5. Under what conditions would the team recommend the native Popover API?
6. When might a JavaScript-controlled implementation or a fallback still be necessary?

### 8.2 Recommendation framework

Base the recommendation on the measured evidence and the intended support requirements.

Possible recommendation categories (choose only after seeing the results):

- **Prefer native Popover API** for the tested use case and target browser matrix.
- **Prefer native with a fallback** where the native API does not meet required browser coverage.
- **Use JavaScript-controlled behavior** where required behavior or target browser support is not adequately met by the native implementation.
- **Conditional recommendation** depending on the product's browser support policy and interaction requirements.

**Final recommendation:** `[COMPLETE AFTER TESTING]`  
**Evidence supporting it:** `[LINK TO RESULT FILES / TABLES]`  
**Important caveats:** `[COMPLETE AFTER TESTING]`

---

## 9. Threats to validity and limitations

Review these threats before testing and update the table with any additional issues discovered.

| Threat                                  | Why it matters                                                        | Mitigation / disclosure                                                                      |
| --------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Unequal implementations                 | An unnecessarily complex baseline can exaggerate JavaScript reduction | Freeze a shared behavior contract; cross-review both implementations                         |
| LOC counting ambiguity                  | Different counting rules can change the result                        | Publish rules and use a deterministic script where practical                                 |
| CSS or markup differences               | Differences may affect behavior or fairness                           | Keep UI equivalent; define exactly what is included in each metric                           |
| Limited browser matrix                  | Results do not represent all browsers or global usage                 | Describe coverage as selected-matrix coverage only                                           |
| Browser versions change                 | Later releases may behave differently                                 | Record exact versions, OS, date, and commit                                                  |
| Manual test error                       | Human execution may be inconsistent                                   | Use a fixed procedure and retain evidence                                                    |
| API availability vs. behavior           | Feature detection does not prove all required behaviors work          | Report API availability and functional tests separately                                      |
| LOC is not complexity                   | Fewer lines do not necessarily mean better code                       | Limit conclusions to code volume and observed behavior                                       |
| Byte-counting choices                   | Compression/minification settings affect sizes                        | Freeze and disclose the same pipeline                                                        |
| Native semantics differ                 | Exact behavioral parity may not always be possible                    | Record the difference; do not silently change expected behavior                              |
| Environment variation                   | Different devices or OS versions may affect observations              | Record environment and avoid unsupported generalization                                      |
| Feature-level compatibility differences | A browser may support the attribute but differ in a required behavior | Test each required behavior separately; do not infer complete support from feature detection |
| Focus and accessibility differences     | Browser-managed focus behavior may differ from the baseline           | Record actual focus outcomes and avoid claiming full accessibility certification             |

**Additional threats identified during review/testing:**  
`[ADD ITEMS]`

**Limitations that must appear in the final report:**  
`[LIST THE MOST IMPORTANT LIMITATIONS]`

---

## 10. Review decisions — complete before implementation is frozen

Use this table during the team review. Each decision needs an owner and a status. The values below are proposed defaults, not evidence of team approval.

| Decision                                      | Proposed default                                               | Team decision / rationale                                                                                                                                              | Owner    | Status                                     |
| --------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------ |
| Native popover mode                           | `popover="auto"`                                               | Proposed: one non-modal informational panel                                                                                                                            | Both     | `[PENDING TEAM APPROVAL]`                  |
| Native activation                             | Declarative `popovertarget`                                    | Proposed: no imperative open/close methods                                                                                                                             | Member A | `[PENDING TEAM APPROVAL]`                  |
| Baseline complexity                           | Plain JavaScript; one trigger and one panel; no library        | Proposed: `hidden` state + document click + Escape                                                                                                                     | Member B | `[PENDING TEAM APPROVAL]`                  |
| Trigger toggling                              | Second activation closes the panel                             | Proposed: agree                                                                                                                                                        | Both     | `[PENDING TEAM APPROVAL]`                  |
| Outside click                                 | Click outside trigger and panel closes                         | Proposed: agree                                                                                                                                                        | Both     | `[PENDING TEAM APPROVAL]`                  |
| Escape behavior                               | Escape closes; focus returns to trigger                        | Proposed: agree                                                                                                                                                        | Both     | `[PENDING TEAM APPROVAL]`                  |
| Focus behavior                                | Focus stays on trigger on open; Escape restores focus          | Proposed: agree                                                                                                                                                        | Both     | `[PENDING TEAM APPROVAL]`                  |
| Primary metric                                | Implementation JavaScript LOC                                  | `[AGREE / CHANGE + REASON]`                                                                                                                                            | Both     | `[OPEN]`                                   |
| Secondary metric                              | JavaScript bytes                                               | `[AGREE / CHANGE + REASON]`                                                                                                                                            | Both     | `[OPEN]`                                   |
| Byte measures                                 | Raw UTF-8 bytes required; gzip optional                        | Proposed: agree                                                                                                                                                        | Member B | `[PENDING TEAM APPROVAL]`                  |
| Browser matrix                                | Fixed matrix with exact versions and OS                        | `[FINAL MATRIX]`                                                                                                                                                       | Member A | `[OPEN]`                                   |
| Coverage definition                           | Configurations passing all required tests / frozen matrix size | Proposed: blocked/not-run reported separately, never as passes                                                                                                         | Both     | `[PENDING TEAM APPROVAL]`                  |
| Repeated runs                                 | At least five for variable metrics                             | Static LOC and bytes: five verification re-reads, not independent observations (spread 0). Functional tests: five attempts per case, reported separately (Section 6.3) | Both     | `APPROVED 2026-12-08`                      |
| Raw output format                             | JSON/CSV plus evidence                                         | `[FINAL FORMAT]`                                                                                                                                                       | Member B | `[OPEN]`                                   |
| Test execution                                | Manual or automated with documented steps                      | `[DECISION]`                                                                                                                                                           | Both     | `[OPEN]`                                   |
| Shared CSS                                    | One shared stylesheet; no per-implementation styling           | `src/native/styles.css` shared unchanged; `src/baseline/baseline.css` is a baseline-only equivalence shim, disclosed in REPORT.md                                      | Member B | `APPROVED 2026-12-08`                      |
| Focus restoration (X04)                       | Escape restores focus to the trigger                           | Reported as a supplementary behavioural difference (`DIFFERENCE`), not as a Native B defect (Section 4.4)                                                              | Both     | `APPROVED 2026-12-08`                      |
| F04/F08 where a click does not focus a button | Contract cases F04 and F08 as written                          | Option A: tests unchanged; failures stay `FAIL` and are explained by the browser's click-focus behaviour (Section 4.4); no keyboard-path variants added                | Both     | `DECIDED 2026-12-08 (Huy); Trí to confirm` |

### Approval

- **Member A:** `[NAME / INITIALS]` — `[DATE]`
- **Member B:** `[NAME / INITIALS]` — `[DATE]`
- **Approved specification commit:** `[GIT COMMIT]`
- **Protocol freeze date:** `[YYYY-MM-DD]`

---

## 11. Team roles and review responsibilities

The project has two members. Work can be divided, but both members remain responsible for understanding and validating the complete experiment.

| Workstream                         | Member A — Technical / Research Lead  | Member B — Experiment / Documentation Lead |
| ---------------------------------- | ------------------------------------- | ------------------------------------------ |
| API research and official sources  | Lead                                  | Review                                     |
| Native Popover implementation      | Lead                                  | Review                                     |
| Browser/version matrix             | Lead                                  | Review                                     |
| Behavior specification             | Review                                | Lead                                       |
| JavaScript baseline                | Review                                | Lead                                       |
| Measurement scripts and raw output | Validate                              | Lead                                       |
| Results interpretation             | Shared                                | Shared                                     |
| `REPORT.md`                        | Technical review                      | Lead editor                                |
| README, slides, TALK               | Technical review                      | Lead editor                                |
| `AI-LOG.md`                        | Each member records own actual AI use | Each member records own actual AI use      |
| Final fresh-clone validation       | Shared                                | Shared                                     |
| Final recording and submission     | Shared                                | Shared                                     |

**Actual member names and adjustments:**  
`[FILL IN NAMES AND ANY CHANGES TO THIS DIVISION]`

---

## 12. Pre-measurement readiness checklist

This checklist tracks the current project state. A checked item must be supported by an implementation, a decision, or recorded evidence.

### Research and implementation

- [x] Research question and experiment scope are documented.
- [ ] Both members have formally approved the research question and scope.
- [ ] Both members have approved the hypotheses.
- [ ] The behavior contract is complete and approved by both members.
- [ ] Baseline and Native implementations have been reviewed for equivalent observable behavior.
- [ ] Native implementation uses the agreed declarative approach.
- [ ] Any imperative JavaScript in Native B has been reviewed and justified.
- [ ] No unnecessary feature exists in only one implementation.
- [ ] Baseline implementation has been reviewed to ensure it is minimal but fair.
- [ ] Both implementations are committed to the repository.

### Measurement

- [x] Primary and secondary metrics are defined.
- [x] LOC inclusion and exclusion principles are documented.
- [x] Static measurements are distinguished from variable measurements.
- [x] The repeated-run principle is documented.
- [x] Final LOC inclusion/exclusion rules are verified against the actual source files.
- [x] JavaScript byte-counting tool and settings are selected.
- [x] Measurement scripts and exact commands are implemented and documented.
- [x] Raw measurement output format and storage paths are verified.
- [x] Baseline and Native measurements have been collected.

### Browser testing

- [x] Functional test cases F01–F10 are defined.
- [x] API availability and functional behavior are tracked separately.
- [x] Chrome on Windows 11 has been tested for Native B.
- [x] The Chrome Native B test result has been exported as JSON.
- [x] Edge on Windows 11 has been tested for Native B.
- [x] The Edge Native B test result has been exported as JSON.
- [x] Firefox on Windows 11 has been tested for Native B.
- [x] The Firefox Native B test result has been exported as JSON.
- [x] Safari on iOS 17.7.1 has received a partial Native B test.
- [x] The Safari iOS Native B test result has been exported as JSON.
- [x] Safari iOS aggregate passed-case count has been reconciled with the individual checkbox results and NOTES.
- [x] Native B Safari iOS unresolved cases have been reconciled with the latest raw result and NOTES.
- [x] Baseline A Safari iOS outcomes have been recorded: seven PASS and three NOT RUN.
- [ ] Keyboard-dependent Safari iOS cases have been tested or formally accepted as blocked/not run with documented limitations.
- [x] Baseline A has been tested in the three Windows 11 configurations (B01–B03) and each result has been exported as JSON with the Baseline harness.
- [x] Baseline A has received a partial Safari iOS 17.7.1 test (B04), with raw JSON evidence.
- [ ] Baseline A has completed all required tests in Safari iOS 17.7.1 (B04).
- [ ] The Firefox version difference in B03 (Native 161.0, Baseline 162.0) has been resolved.
- [ ] Exact browser and operating system versions have been recorded for all configurations.
- [ ] The browser matrix has been frozen and approved.
- [ ] All browser test evidence has been committed to the repository.

### Reproducibility

- [ ] Repository can be cloned from a clean environment with all required implementation and test files.
- [ ] Prerequisites and tool versions are documented.
- [ ] Browser test procedure works from the documented starting point.
- [ ] Measurement command works from the documented starting point.
- [ ] A second team member has independently run the procedure.
- [ ] Results can be traced to the repository commit, command, environment, and raw files.

**Current readiness decision:** PARTIALLY READY — Both Baseline A and Native B passed F01–F10 in Chrome 158.0.0.0 and Edge 158.0.0.0 on Windows 11. Both also passed 10/10 in Firefox on Windows 11, but the browser versions differ (Native B: 161.0; Baseline A: 162.0). Safari iOS 17.7.1 (B04) remains incomplete for both implementations. Native B passed 6/10, failed F05, and did not run F04, F06, or F08. Baseline A passed 7/10 and did not run F04, F06, or F08 because no physical keyboard was available. Safari on macOS is excluded from the selected matrix due to unavailable test hardware; no compatibility conclusion is made for that configuration. Final matrix approval, Safari iOS completion or formal limitation acceptance, Firefox version alignment, and clean-clone reproducibility checks remain outstanding.

**Outstanding blockers:**

1. Complete or formally classify the remaining Safari iOS cases for both implementations. Native B has an observed F05 failure and three not-run cases; Baseline A has three not-run cases (F04, F06, F08).
2. Verify and commit both implementation versions.~~ Both are committed on `main`; the cross-review of both implementations is planned for Phase 3.
3. Baseline A browser testing: Windows 11 (B01–B03) completed; Safari iOS (B04) partially tested.
4. Implement and validate the LOC and byte measurement process.~~ Done 2026-12-08 (`npm run measure`; output reproduced by Trí with matching values).
5. Freeze and approve the final browser matrix.
6. Perform a clean-clone reproducibility check.
7. Commit all raw browser-test evidence and record the corresponding repository commit hashes.
8. Resolve the Firefox version difference in B03 (Native 161.0, Baseline 162.0).

**Approved by:** To be completed by both members.

**Date:** 2026-12-07

---

## 13. Change log

Any change to the protocol after approval must be recorded. State whether the change affects comparability and whether earlier measurements need to be repeated.

| Date       | Author           | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Reason                                                                                                                             | Impact / data to recollect                                                                                                                                                                                                                                                                                                                  |
| ---------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| YYYY-MM-DD | Team             | Initial draft                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Created for team review                                                                                                            | No data collected                                                                                                                                                                                                                                                                                                                           |
| 2026-12-02 | Phase 1 revision | Version 1.1.0 — defined API scope, behavior contract, JavaScript baseline, compatibility references, and measurement rules                                                                                                                                                                                                                                                                                                                                                                        | Prepare protocol for team review before implementation                                                                             | No empirical results added                                                                                                                                                                                                                                                                                                                  |
| 2026-12-04 | Trí              | Updated Section 3 with the current implementation directory plan and clarified the JavaScript inventory requirements                                                                                                                                                                                                                                                                                                                                                                              | Reflect the current native implementation and browser test setup                                                                   | Verify actual source paths and JavaScript files before final measurement                                                                                                                                                                                                                                                                    |
| 2026-12-04 | Trí              | Updated Section 5 with the first recorded Native B Chrome/Windows 11 result: Chrome 158.0.0.0, feature detection supported, 10/10 functional tests passed                                                                                                                                                                                                                                                                                                                                         | Preserve the first browser compatibility evidence                                                                                  | No recollection required for the recorded Chrome run; Firefox, Edge, and remaining configurations are still pending                                                                                                                                                                                                                         |
| 2026-12-04 | Trí              | Updated Section 6 to distinguish static LOC/byte measurements from variable measurements and clarified that no measurement command or result should be reported before verification                                                                                                                                                                                                                                                                                                               | Improve measurement validity and prevent fabricated or non-reproducible results                                                    | LOC and byte measurements remain pending                                                                                                                                                                                                                                                                                                    |
| 2026-12-04 | Trí              | Updated Section 12 to reflect the actual project readiness status and outstanding work                                                                                                                                                                                                                                                                                                                                                                                                            | Track completed and incomplete tasks transparently                                                                                 | Complete the remaining checklist items before final data collection                                                                                                                                                                                                                                                                         |
| YYYY-MM-DD | [NAME]           | [FUTURE CHANGE]                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | [REASON]                                                                                                                           | [IMPACT / DATA TO RECOLLECT]                                                                                                                                                                                                                                                                                                                |
| 2026-12-06 | Trí              | Updated Section 5 with the Native B Edge/Windows 11 result: Edge 158.0.0.0, Popover API supported, and 10/10 functional tests passed. Updated Section 12 to reflect the additional browser-test evidence.                                                                                                                                                                                                                                                                                         | Record the second Native B browser configuration tested on Windows 11.                                                             | No recollection required if the approved protocol and test procedure remain unchanged. Baseline A, Firefox, Safari, and final measurement work remain pending.                                                                                                                                                                              |
| 2026-12-07 | Trí              | Updated Section 5 with the Native B Firefox/Windows 11 result: Firefox 161.0, Popover API supported, and 10/10 functional tests passed. Updated Section 12 to reflect the additional browser-test evidence.                                                                                                                                                                                                                                                                                       | RecWord the third Native B browser configuration tested on Windows 11, including an independent browser engine.                    | No recollection required if the approved protocol and test procedure remain unchanged. Baseline A, Safari, and final measurement work remain pending.                                                                                                                                                                                       |
| 2026-12-07 | Trí              | Updated Section 5 with a partial Native B Safari iOS 17.7.1 test record. Clarified that six cases passed, including F03 documented in NOTES, while F04, F05, F06, and F08 remain unresolved. Updated the interpretation rules to account for the test interface's checkbox limitations.                                                                                                                                                                                                           | Record the actual observed test outcomes without treating unchecked cases as automatic failures or ignoring supplementary notes.   | Rerun or explicitly classify the four unresolved cases and test Safari on macOS. Baseline A and final measurements remain pending.                                                                                                                                                                                                          |
| 2026-12-08 | Huy              | Filled Sections 2.5, 3.1, 3.3, 4.2, 6.1, 6.2, 6.3, 6.4, 10 and 12 for Baseline A and the measurement process. Added the result label `DIFFERENCE` (4.3) and supplementary checks X01–X04 (4.4). Recorded Trí's approval of the shared-CSS shim, the static-metrics treatment, and X04 as a documented difference.                                                                                                                                                                                 | Record Phase 2 (baseline, measurement script, automated tests) and the decisions approved on 2026-12-08                            | F01–F10 and the comparison design are unchanged; supplementary checks are reported separately. Earlier Native B browser evidence is unaffected. Re-run `npm run measure` and `npm run test:functional` after any source change.                                                                                                             |
| 2026-12-08 | Huy              | Updated Section 4.4 with the WebKit 27.2 results (F04 and F08) and the click-focus precondition; added the Section 10 decision to keep F04/F08 as observed (option A). No test was changed after seeing results.                                                                                                                                                                                                                                                                                  | Record an unexpected browser-dependent outcome without altering the protocol                                                       | F01–F10 definitions and the comparison design are unchanged. Re-run the automated tests so that new records contain `browserBehavior`; keep the earlier WebKit record.                                                                                                                                                                      |
| 2026-12-10 | Huy              | Added supplementary Windows 10 manual test results and completed Baseline A manual testing in the three frozen Windows 11 configurations: Chrome 158.0.0.0, Edge 158.0.0.0, and Firefox 161.0. All six Windows 10 runs and all three Windows 11 Baseline A runs passed F01–F10. Clarified that Baseline A results were manually recorded and were not automatically exported.                                                                                                                     | Record the additional compatibility evidence without changing the frozen browser matrix or test protocol.                          | Safari testing, final browser-matrix approval, and reproducibility checks remain outstanding.                                                                                                                                                                                                                                               |
| 2026-12-10 | Huy              | Removed the supplementary Windows 10 manual test results (former Section 5.3) and the related mentions in Sections 3.1 and 12; renumbered Sections 5.4–5.5 to 5.3–5.4. Windows 10 results are not part of the evidence for this study.                                                                                                                                                                                                                                                            | Decision by Trí: the study reports only the frozen browser matrix (Section 5.1.1).                                                 | No change to the frozen matrix, F01–F10, or measurements. Windows 10 raw files are not committed. Baseline A on the three Windows 11 configurations still needs raw JSON exports from the Baseline harness.                                                                                                                                 |
| 2026-12-10 | Huy              | Replaced the manually written Baseline A records for B01–B03 (Section 5.2) with records taken from the raw JSON exports of the new Baseline harness (`tests/browser-compatibility/baseline.html`). Removed the earlier timestamp `2026-12-10T02:00:00Z` and the “Windows 11 22H2” label, which are not supported by a raw record. Updated Sections 3.1 (test pages), 4.2, 5.1.1, 5.2 and 12. Noted that the Baseline Firefox run used 162.0 while the frozen matrix and the Native run use 161.0. | Provide raw evidence for Baseline A in the frozen Windows 11 configurations and keep the documents consistent with the repository. | F01–F10 and the frozen matrix are unchanged. B03 needs either a retest on a matching Firefox version or a documented matrix amendment. Safari (B04, B05) remains outstanding.                                                                                                                                                               |
| 2026-12-10 | Trí              | Updated Sections 3.1, 5.1.1, 5.2, 5.3 and 12 with the Baseline A Safari iOS 17.7.1 manual test result. Recorded seven passed cases (F01, F02, F03, F05, F07, F09, F10) and three not-run cases (F04, F06, F08) due to the absence of a physical keyboard. Updated the browser matrix and readiness status to reflect partial testing of both implementations on Safari iOS.                                                                                                                       | Preserve the new Baseline A raw JSON evidence and keep the protocol document consistent with the observed results.                 | F01–F10 definitions and the test procedure are unchanged. No previous result needs to be recollected solely because of this documentation update. Safari iOS remains incomplete; Safari macOS, Firefox version alignment, and reproducibility work remain outstanding.                                                                      |
| 2026-12-10 | Trí              | Amended Section 5.1.1 by removing Safari on macOS from the selected browser matrix and renumbering the former B05 Safari iOS 17.7.1 configuration as B04. Updated Sections 5.2, 5.4, 12 and related references to reflect the four-configuration matrix.                                                                                                                                                                                                                                          | The team does not have access to macOS test hardware. The matrix was narrowed to configurations the team can practically test.     | The selected-matrix denominator changes from five to four configurations. This is a scope adjustment, not evidence about Safari on macOS compatibility. Existing raw test records remain unchanged. Recalculate coverage using the amended matrix and retain the Firefox version-mismatch qualification and incomplete Safari iOS outcomes. |
| 2026-12-15 | Team             | Aligned the Native manual harness with the Baseline harness and the frozen contract (same trigger label, panel heading/text, F04/F07/F08 wording; removed the out-of-scope focusable panel button) and added the outside-click-still-fires criterion to F05 in both harnesses. Corrected Section 5.2 Safari Native facts against the raw JSON (6 checked passes; `notes` is `null` in the `15-49-35` record; F05 FAIL only in the `16-16-55` notes). Firefox 162.0 designated canonical for B03. | The two harnesses asked different questions for the same test IDs, and Section 5.2 misstated the raw record. | F01–F10 definitions, the browser matrix and X04 are unchanged. Historical records keep their contents; Native B03 must be rerun on 162.0, and B04 remains incomplete. |
| 2026-12-15 | Team             | Executed five separate measurement runs at commit `a996b87` with per-run configuration copies (`outDir` = `results/measurements/runs/run-01` … `run-05`) and verified the README procedure from a fresh clone. All runs and the clone give 30 LOC / 775 raw bytes / 360 gzip bytes (Baseline A) and 0 / 0 / 0 (Native B); spread 0. Summary: `results/measurements/FIVE_RUN_SUMMARY.md`. | Satisfy the requirement for at least five runs with raw output while preserving the 2026-12-08 record. | No protocol change. The metrics are deterministic static values, so the spread is 0; the runs demonstrate reproducibility, not runtime variance. Historical measurement files are unchanged. |

---

## 14. Sources and evidence

Use authoritative sources for API semantics and compatibility claims. Record the access date and the exact claim supported by each source. Browser compatibility tables are useful secondary references; the team's own tests provide evidence only for the selected configurations.

Suggested starting sources:

1. MDN — [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
2. MDN — [The `popover` global attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/popover)
3. MDN — [Using the Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using)
4. WHATWG — [HTML Living Standard](https://html.spec.whatwg.org/)
5. Can I Use — [Popover API support](https://caniuse.com/popover)
6. Chrome for Developers — [Introducing the Popover API](https://developer.chrome.com/blog/introducing-popover-api)
7. MDN Browser Compatibility Data — [GitHub repository](https://github.com/mdn/browser-compat-data)

For each source actually used:

| Source and URL                                                                                                   | Claim / section supported                                              | Access date |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------- |
| MDN — [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)                                | API overview, semantics, compatibility overview                        | 2026-12-02  |
| MDN — [Using the Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using)                | Declarative markup, `auto` / `manual`, light-dismiss, trigger behavior | 2026-12-02  |
| MDN — [`popover` global attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/popover)  | Attribute syntax and values                                            | 2026-12-02  |
| WHATWG — [HTML Living Standard](https://html.spec.whatwg.org/)                                                   | Normative HTML behavior and platform definition                        | 2026-12-02  |
| MDN — [Browser Compatibility Data](https://github.com/mdn/browser-compat-data)                                   | Feature-specific browser/version compatibility reference               | 2026-12-02  |
| Can I Use — [Popover API](https://caniuse.com/popover)                                                           | Secondary compatibility overview                                       | 2026-12-02  |
| Chrome for Developers — [Introducing the Popover API](https://developer.chrome.com/blog/introducing-popover-api) | API background and browser rollout context                             | 2026-12-02  |

Do not cite a source for a claim it does not support. Verify exact browser versions and observed behavior rather than relying only on a compatibility summary.

---

## Appendix A — Suggested final repository structure

This is a suggested structure, not a requirement to use these exact directory names.

```text
seminar-css-popover/
├── README.md
├── REPORT.md
├── TALK.md
├── AI-LOG.md
├── SELF_ASSESSMENT_REPORT.md
├── slides.pdf
├── EXPERIMENT_SPEC.md
├── src/
│   ├── baseline/
│   ├── native/
│   └── shared/
├── scripts/
│   ├── measure-loc.*
│   ├── measure-bytes.*
│   └── run-tests.*
└── results/
    ├── measurements/
    ├── browser-tests/
    └── summaries/
```

The seminar submission requirements should be checked against the assignment brief. In particular, retain all required deliverables and ensure the submitted ZIP includes the `.git` directory if the brief requires it.
