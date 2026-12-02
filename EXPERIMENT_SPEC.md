# Experiment Specification

> **Project topic:** CSS replacing JavaScript: Anchor Positioning, Popover, Container Style Queries  
> **Experiment focus:** Native HTML Popover API vs. a JavaScript-controlled popover  
> **Research question:** _How much JavaScript can the native HTML Popover API eliminate compared with a JavaScript-controlled popover, and what browser coverage trade-off does it introduce?_  
> **Document status:** Phase 1 protocol proposal — technical design defined; pending team approval and empirical validation  
> **Team size:** 2 members  
> **Last updated:** 2026-12-02  
> **Specification version:** 1.1.0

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

| Item                    | Path                            |
| ----------------------- | ------------------------------- |
| Baseline A source       | `[E.G. src/baseline/]`          |
| Native B source         | `[E.G. src/native/]`            |
| Shared CSS/assets       | `[PATH]`                        |
| Measurement scripts     | `[E.G. scripts/]`               |
| Raw measurement results | `[E.G. results/measurements/]`  |
| Browser test evidence   | `[E.G. results/browser-tests/]` |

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

Use ordinary HTML for the trigger and panel. JavaScript implements the interaction behavior defined in Section 4.

Minimum responsibilities:

- Open the panel when the trigger is activated.
- Implement the agreed trigger-toggle behavior.
- Close on Escape.
- Close on outside click.
- Implement the agreed keyboard and focus behavior.
- Keep relevant state and accessibility attributes synchronized.

**Markup and implementation notes:**  
`[DESCRIBE THE ACTUAL DOM STRUCTURE AND THE REASON FOR IMPORTANT DESIGN CHOICES.]`

**JavaScript files and functions:**  
`[LIST FILES / FUNCTIONS AND THEIR PURPOSES.]`

### 3.2 Native B — HTML Popover API

Use declarative Popover API markup as the primary mechanism:

- `popover="auto"` on the popover element.
- `popovertarget` on the associated trigger.
- CSS for presentation.
- Only the JavaScript that is demonstrably required by the agreed behavior contract.

**Markup example — adapt to the actual implementation:**

```html
<button type="button" popovertarget="example-popover">Open information</button>

<div
  id="example-popover"
  popover="auto"
  role="region"
  aria-labelledby="example-popover-heading"
>
  <h2 id="example-popover-heading">Information</h2>
  <p>Popover content.</p>
</div>
```

**Implementation notes:**  
`[DESCRIBE THE ACTUAL HTML/CSS STRUCTURE AND ANY REMAINING JAVASCRIPT. EXPLAIN WHY EACH REMAINING JS PART IS NECESSARY.]`

### 3.3 JavaScript inventory

List all JavaScript files that may be relevant. Mark whether each is included in the measurements.

| Version  | File     | Purpose     | Include in LOC? | Include in bytes? | Reason for exclusion, if any |
| -------- | -------- | ----------- | --------------- | ----------------- | ---------------------------- |
| Baseline | `[PATH]` | `[PURPOSE]` | `[YES/NO]`      | `[YES/NO]`        | `[REASON]`                   |
| Native   | `[PATH]` | `[PURPOSE]` | `[YES/NO]`      | `[YES/NO]`        | `[REASON]`                   |

Do not count test automation, measurement scripts, build configuration, or unrelated application code as popover implementation code. Apply the same principles to both versions.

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

**Manual test instructions / script:** `[PATH OR LINK WITHIN REPOSITORY]`  
**Automated test command, if applicable:** `[EXACT COMMAND]`  
**Evidence directory:** `[PATH]`

### 4.3 Result vocabulary

Use these labels consistently:

- `PASS` — observed behavior matches the agreed expected behavior.
- `FAIL` — observed behavior does not match the expected behavior.
- `BLOCKED` — the test could not be completed because of a documented environmental or tooling problem.
- `NOT RUN` — the test has not been performed.
- `N/A` — the test is explicitly outside the agreed scope, with a written reason.

Never count `BLOCKED`, `NOT RUN`, or `N/A` as a pass.

---

## 5. Browser/version compatibility matrix

### 5.1 Reference support information and proposed test matrix

The following version information is a **research reference**, not a test result and not a guarantee that every required behavior passes. Verify the exact feature-level compatibility source when freezing the test matrix.

| Browser                             | Reference support threshold for Popover API | Qualification                                                                                                                              |
| ----------------------------------- | ------------------------------------------: | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Google Chrome                       |                                        114+ | Verify the exact feature and version in the compatibility data used by the team.                                                           |
| Microsoft Edge                      |                                        114+ | Chromium-based support; record and test the actual Edge version.                                                                           |
| Mozilla Firefox                     |                                        125+ | Use the MDN Browser Compatibility Data entry for the specific `popover` feature; do not assume every related feature shares one threshold. |
| Safari macOS                        |                                         17+ | Record exact macOS and Safari versions.                                                                                                    |
| Safari iOS                          |                                         17+ | Early iOS support has a light-dismiss limitation: outside taps did not dismiss popovers as expected.                                       |
| Safari iOS — light-dismiss behavior |                                       18.3+ | The outside-tap/light-dismiss issue is documented as fixed in iOS 18.3; verify with the team's own test.                                   |

These thresholds help select test configurations. They do not replace the actual test matrix below. Record API availability, light-dismiss behavior, Escape behavior, and complete functional results separately.

The following is the proposed team test matrix. Freeze exact versions and operating systems before testing.

| ID  | Browser         | Platform / OS  | Exact browser version | Exact OS version | Version evidence / date |
| --- | --------------- | -------------- | --------------------- | ---------------- | ----------------------- |
| B01 | Google Chrome   | `[DESKTOP OS]` | `[VERSION]`           | `[VERSION]`      | `[SOURCE + DATE]`       |
| B02 | Microsoft Edge  | `[DESKTOP OS]` | `[VERSION]`           | `[VERSION]`      | `[SOURCE + DATE]`       |
| B03 | Mozilla Firefox | `[DESKTOP OS]` | `[VERSION]`           | `[VERSION]`      | `[SOURCE + DATE]`       |
| B04 | Safari          | macOS          | `[VERSION]`           | `[VERSION]`      | `[SOURCE + DATE]`       |
| B05 | Safari          | iOS            | `[VERSION]`           | `[VERSION]`      | `[SOURCE + DATE]`       |

Add or remove configurations only before the matrix is frozen. If a configuration cannot be tested, document why; do not silently replace it after seeing results.

### 5.2 Results matrix

Complete this table from actual testing.

| ID  | API availability   | Baseline overall result | Native overall result | Failed test IDs | Evidence path |
| --- | ------------------ | ----------------------- | --------------------- | --------------- | ------------- |
| B01 | `[YES/NO/UNKNOWN]` | `[STATUS]`              | `[STATUS]`            | `[IDS OR NONE]` | `[PATH]`      |
| B02 | `[YES/NO/UNKNOWN]` | `[STATUS]`              | `[STATUS]`            | `[IDS OR NONE]` | `[PATH]`      |
| B03 | `[YES/NO/UNKNOWN]` | `[STATUS]`              | `[STATUS]`            | `[IDS OR NONE]` | `[PATH]`      |
| B04 | `[YES/NO/UNKNOWN]` | `[STATUS]`              | `[STATUS]`            | `[IDS OR NONE]` | `[PATH]`      |
| B05 | `[YES/NO/UNKNOWN]` | `[STATUS]`              | `[STATUS]`            | `[IDS OR NONE]` | `[PATH]`      |

### 5.3 Report three separate compatibility concepts

Do not collapse these into one claim:

1. **API availability:** Whether the browser exposes/supports the Popover API features needed by the implementation.
2. **Functional behavior:** Whether each required behavior test passes.
3. **Overall configuration result:** Whether the implementation passes the complete agreed test suite in that browser configuration.

A browser may expose the API while one or more required behaviors still fail. Feature detection alone is not proof of complete functional support.

A basic property-presence check is:

```js
const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");
```

This check is an API-availability signal only. It does not test light-dismiss, Escape dismissal, trigger toggling, focus behavior, or the complete functional contract. The browser test suite remains authoritative for this experiment.

### 5.4 Coverage calculation

Define the denominator as the number of configurations in the frozen matrix.

For each implementation:

\[
Coverage(\%) =
\frac{\text{Configurations passing all required tests}}
{\text{Total configurations in the frozen matrix}}
\times 100
\]

**Frozen matrix size:** `[N CONFIGURATIONS]`  
**Treatment of BLOCKED configurations:** `[STATE THE REPORTING RULE; DO NOT COUNT AS PASSES]`  
**Treatment of NOT RUN configurations:** `[STATE THE REPORTING RULE; DO NOT COUNT AS PASSES]`

Report the per-browser results as well as the percentage. State clearly that this is coverage of the selected test matrix, not a weighted estimate of global browser usage.

---

## 6. Measurement methodology

### 6.1 Primary metric — implementation JavaScript LOC

**Definition:** Count logical, non-empty JavaScript source lines that implement the popover behavior.

Proposed rules:

**Include**

- Event handlers used by the popover.
- State and logic for opening and closing.
- Focus and keyboard logic required by the behavior contract.
- Helper functions used specifically by the popover implementation.

**Exclude**

- Blank lines.
- Comment-only lines.
- HTML and CSS.
- Browser test and automation scripts.
- Measurement scripts.
- Build tooling and configuration.
- Unrelated application code.
- Third-party library source, unless the team explicitly chooses to include it consistently for both implementations.

For mixed-purpose files, isolate the popover-related code using a documented method. Do not count an entire file if only a portion implements the popover.

**Counting method:** Count logical, non-empty JavaScript code lines in explicitly listed implementation source files. Exclude blank lines and comment-only lines. For mixed-purpose files, isolate only the implementation lines and document the exact extraction procedure. Use the same counting tool and rules for both versions.

**Command:** `[FILL IN AFTER THE MEASUREMENT SCRIPT EXISTS]`

**Inline JavaScript rule:** Inline event-handler attributes are not allowed. If inline `<script>` code is unavoidable, extract and count only the component implementation code; document the extraction and apply the same rule to both versions.

**Shared code rule:** Shared HTML/CSS is excluded. A shared JavaScript helper may be excluded only if it is genuinely identical, not specific to either implementation, and transparently listed; otherwise count implementation-specific code consistently.

**Third-party code rule:** No third-party JavaScript library is permitted in either implementation. Any change requires a protocol amendment before measurement.

LOC results:

| Implementation | Included source files |                LOC |
| -------------- | --------------------- | -----------------: |
| Baseline A     | `[LIST PATHS]`        | `[MEASURED VALUE]` |
| Native B       | `[LIST PATHS]`        | `[MEASURED VALUE]` |

Calculate percentage reduction:

\[
JS\ LOC\ Reduction(\%) =
\frac{LOC*{Baseline}-LOC*{Native}}
{LOC\_{Baseline}}
\times 100
\]

If baseline LOC is zero, the percentage is undefined; do not calculate it.

**Interpretation limitation:** LOC measures source-code volume. It is not, by itself, a measure of runtime performance, maintainability, complexity, quality, or engineering effort.

### 6.2 Secondary metric — JavaScript bytes

Measure the same implementation source inputs for both versions.

Recommended reporting:

- **Raw source bytes:** size in bytes of included JavaScript source files encoded as UTF-8.
- **Gzip bytes (optional):** gzip-compressed size of those same source inputs, using the same tool and settings.

Do not compare raw bytes for one implementation with minified or compressed bytes for the other. If minification or bundling is measured, use the same pipeline, versions, and settings for both.

**Selected measures:** Raw UTF-8 source bytes are the required secondary metric. Gzip bytes are optional only if the same gzip tool/version/settings are used for both. Minified bytes are out of scope unless both versions use the same documented build pipeline.

**Encoding:** `UTF-8`  
**Tool and version:** `[FILL IN]`  
**Compression / minification settings:** `[FILL IN OR N/A]`  
**Exact command:** `[FILL IN]`

| Implementation | Raw bytes |       Gzip bytes |   Minified bytes |
| -------------- | --------: | ---------------: | ---------------: |
| Baseline A     | `[VALUE]` | `[VALUE OR N/A]` | `[VALUE OR N/A]` |
| Native B       | `[VALUE]` | `[VALUE OR N/A]` | `[VALUE OR N/A]` |

Populate only metrics actually measured. Use `N/A` for unmeasured values, not zero.

### 6.3 Repeated runs and summary statistics

The seminar measurement requirement calls for at least five runs where repeated runs are meaningful. Apply repeated runs to measurements that can vary, retain each raw output, and report the median and spread. Do not manufacture repeated observations for deterministic source counts.

Important distinction:

- **LOC and source byte counts are static** for a fixed commit and counting procedure. Repeating the same static count five times does not create five independent observations. Record the commit and deterministic count; optionally rerun the script to verify reproducibility.
- **Variable measurements** (if the team includes any, such as timing) should have at least five runs per implementation under identical conditions.
- **Browser compatibility checks** are configuration-based functional tests. Record the actual result for each configuration and repeat inconsistent or failed tests where appropriate, preserving the original result and the reason for retesting.

**Variable metric(s), if any:** `[LIST OR “NONE”]`  
**Runs per implementation for each variable metric:** `[AT LEAST 5]`  
**Central statistic:** `Median`  
**Spread statistic:** `[MIN–MAX OR IQR; CHOOSE ONE]`  
**Warm-up / reset procedure:** `[DEFINE IF RELEVANT]`  
**Outlier policy:** `[PRE-DEFINE A RULE OR STATE “NO OUTLIERS REMOVED”]`

Do not claim five independent LOC observations. Do not discard inconvenient results without a pre-defined, justified rule.

### 6.4 Measurement script and reproducibility

The repository should provide a documented command for generating measurements.

**Proposed command:** `[REPLACE WITH ACTUAL COMMAND, E.G. npm run measure]`  
**Script path(s):** `[PATHS]`  
**Output path(s):** `[PATHS]`

Document:

- Prerequisites and tool versions.
- Exact command(s), including working directory.
- Included and excluded files.
- Output format and field definitions.
- Whether the command modifies files.
- How to run browser tests.
- Which steps remain manual.
- How to reproduce the results from a clean clone.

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
    run-01.json
    run-02.json
    run-03.json
    run-04.json
    run-05.json
  browser-tests/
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

| Decision            | Proposed default                                               | Team decision / rationale                                      | Owner    | Status                    |
| ------------------- | -------------------------------------------------------------- | -------------------------------------------------------------- | -------- | ------------------------- |
| Native popover mode | `popover="auto"`                                               | Proposed: one non-modal informational panel                    | Both     | `[PENDING TEAM APPROVAL]` |
| Native activation   | Declarative `popovertarget`                                    | Proposed: no imperative open/close methods                     | Member A | `[PENDING TEAM APPROVAL]` |
| Baseline complexity | Plain JavaScript; one trigger and one panel; no library        | Proposed: `hidden` state + document click + Escape             | Member B | `[PENDING TEAM APPROVAL]` |
| Trigger toggling    | Second activation closes the panel                             | Proposed: agree                                                | Both     | `[PENDING TEAM APPROVAL]` |
| Outside click       | Click outside trigger and panel closes                         | Proposed: agree                                                | Both     | `[PENDING TEAM APPROVAL]` |
| Escape behavior     | Escape closes; focus returns to trigger                        | Proposed: agree                                                | Both     | `[PENDING TEAM APPROVAL]` |
| Focus behavior      | Focus stays on trigger on open; Escape restores focus          | Proposed: agree                                                | Both     | `[PENDING TEAM APPROVAL]` |
| Primary metric      | Implementation JavaScript LOC                                  | `[AGREE / CHANGE + REASON]`                                    | Both     | `[OPEN]`                  |
| Secondary metric    | JavaScript bytes                                               | `[AGREE / CHANGE + REASON]`                                    | Both     | `[OPEN]`                  |
| Byte measures       | Raw UTF-8 bytes required; gzip optional                        | Proposed: agree                                                | Member B | `[PENDING TEAM APPROVAL]` |
| Browser matrix      | Fixed matrix with exact versions and OS                        | `[FINAL MATRIX]`                                               | Member A | `[OPEN]`                  |
| Coverage definition | Configurations passing all required tests / frozen matrix size | Proposed: blocked/not-run reported separately, never as passes | Both     | `[PENDING TEAM APPROVAL]` |
| Repeated runs       | At least five for variable metrics                             | `[AGREE / CHANGE + REASON]`                                    | Both     | `[OPEN]`                  |
| Raw output format   | JSON/CSV plus evidence                                         | `[FINAL FORMAT]`                                               | Member B | `[OPEN]`                  |
| Test execution      | Manual or automated with documented steps                      | `[DECISION]`                                                   | Both     | `[OPEN]`                  |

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

Do not begin final data collection until the critical design and measurement decisions are approved.

### Research and implementation

- [ ] Both members approve the research question and scope.
- [ ] Both members approve the hypotheses.
- [ ] The behavior contract is complete and approved.
- [ ] Baseline and Native implementations target the same observable behavior.
- [ ] Native implementation uses the agreed declarative approach, or exceptions are documented.
- [ ] No unnecessary feature exists in only one implementation.
- [ ] Baseline implementation has been reviewed to ensure it is minimal but fair.

### Measurement

- [ ] LOC inclusion/exclusion rules are frozen.
- [ ] JavaScript byte-counting method and settings are frozen.
- [ ] Measurement scripts and exact commands are documented.
- [ ] Static counts are distinguished from variable measurements.
- [ ] Repeated-run and summary-statistic rules are documented.
- [ ] Raw output format and storage paths are defined.

### Browser testing

- [ ] Browser matrix is fixed.
- [ ] Exact browser and OS versions are recorded.
- [ ] API availability and functional behavior are tracked separately.
- [ ] Test steps and PASS/FAIL rules are clear.
- [ ] Evidence storage location is defined.

### Reproducibility

- [ ] Repository can be cloned from a clean environment.
- [ ] Prerequisites and tool versions are documented.
- [ ] Measurement command works from the documented starting point.
- [ ] A second team member has independently run the procedure.
- [ ] Results can be traced to commit, command, environment, and raw files.

**Readiness decision:** `NOT APPROVED UNTIL BOTH MEMBERS COMPLETE SECTION 10 AND ALL CRITICAL CHECKLIST ITEMS ARE VERIFIED`  
**Outstanding blockers:** `[LIST OR “NONE”]`  
**Approved by:** `[BOTH MEMBERS]`  
**Date:** `[YYYY-MM-DD]`

---

## 13. Change log

Any change to the protocol after approval must be recorded. State whether the change affects comparability and whether earlier measurements need to be repeated.

| Date           | Author             | Change                                                                                                                                  | Reason                                                 | Impact / data to recollect                                      |
| -------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------- |
| `[YYYY-MM-DD]` | `[NAME]`           | Initial draft                                                                                                                           | Created for team review                                | No data collected                                               |
| `2026-12-02`   | `Phase 1 revision` | Version 1.1.0 — defined API scope, behavior contract, and JavaScript baseline; clarified compatibility references and measurement rules | Prepare protocol for team review before implementation | No empirical results added; approval and testing remain pending |
| `[YYYY-MM-DD]` | `[NAME]`           | `[CHANGE]`                                                                                                                              | `[REASON]`                                             | `[IMPACT]`                                                      |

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

## Phase 1 completion status

The research and protocol-design work for Phase 1 is documented here:

- API scope and declarative Native B approach: Sections 2.2 and 2.2.1.
- Minimal JavaScript baseline design: Section 2.3.
- Observable behavior contract and test cases: Section 4.
- Browser support reference thresholds separated from actual team test results: Section 5.
- Measurement definitions and repeatability rules: Section 6.

**Still pending and intentionally not fabricated:**

- Approval by both team members and protocol sign-off.
- Exact browser and operating-system versions selected for the frozen matrix.
- Actual implementation paths, tool versions, commands, and commit hashes.
- Actual browser test outcomes, screenshots/logs, LOC counts, and byte counts.

Do not mark the protocol approved until both members review the behavior contract and baseline. Do not treat reference support thresholds as experimental results.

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

## Appendix B — Final protocol sign-off

By signing off, both members confirm that they understand the comparison, behavior contract, measurement definitions, browser matrix, and limitations. Sign-off does not mean results are known in advance.

- **Member A:** `[NAME / INITIALS]` — `[DATE]`
- **Member B:** `[NAME / INITIALS]` — `[DATE]`
- **Git commit containing approved protocol:** `[COMMIT HASH]`
