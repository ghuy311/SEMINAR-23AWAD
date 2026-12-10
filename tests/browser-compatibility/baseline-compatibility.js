(() => {
  "use strict";
  const supported = typeof HTMLElement !== "undefined" &&
    Object.prototype.hasOwnProperty.call(HTMLElement.prototype, "popover");
  const ua = navigator.userAgent || "Unavailable";
  const timestamp = new Date().toISOString();
  document.querySelector("#user-agent").textContent = ua;
  document.querySelector("#feature-status").textContent = supported ? "Detected" : "Not detected";
  document.querySelector("#test-timestamp").textContent = timestamp;

  document.querySelector("#export-json").addEventListener("click", () => {
    const cases = {};
    document.querySelectorAll('#results-form input[type="checkbox"]').forEach(input => {
      cases[input.name] = input.checked ? "pass" : "not_passed_or_not_run";
    });
    const passed = Object.values(cases).filter(value => value === "pass").length;
    const result = {
      schemaVersion: 1,
      testType: "manual-baseline-popover-compatibility",
      timestamp,
      browserVersion: document.querySelector("#browser-version").value.trim() || null,
      operatingSystemAndDevice: document.querySelector("#platform").value.trim() || null,
      tester: document.querySelector("#tester").value.trim() || null,
      userAgent: ua,
      featureDetection: { property: "HTMLElement.prototype.popover", supported },
      behavior: { totalCases: 10, passedCases: passed, allCasesPassed: passed === 10, cases },
      notes: document.querySelector("#notes").value.trim() || null
    };
    const blob = new Blob([JSON.stringify(result, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safe = value => (value || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    a.href = url;
    a.download = `baseline-popover-${safe(result.browserVersion)}-${safe(result.operatingSystemAndDevice)}-${timestamp.replace(/[:.]/g,"-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    document.querySelector("#export-status").textContent =
      `Exported: ${passed}/10 cases marked pass. Unchecked cases are not counted as passes.`;
  });
})();