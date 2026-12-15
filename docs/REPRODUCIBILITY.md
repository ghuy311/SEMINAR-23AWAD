# Reproducibility record

Each entry is a fresh `git clone` of this repository into a new temporary directory, followed by the README steps. No files from the original working directory were used.

## 2026-12-15, commit `a996b87cbee796b9ffe7cbed34228b7e6d1d9c4f`

- Environment: Windows 11 (10.0.26300), Node.js v24.16.0, npm 11.13.0.
- Steps: `git clone <repo> repo`, `git rev-parse HEAD` = the commit above, clean tree, `npm install` (exit 0), `npm run measure` (exit 0).
- Result: Baseline A 30 LOC / 775 raw bytes / 360 gzip bytes; Native B 0 / 0 / 0. Identical to the five runs in `results/measurements/runs/`.

## 2026-12-15, commit `0c5766964a4ae408d9b8efa9a8ca9e376c952595`

- Same environment. Clone HEAD verified as the commit above, clean tree.
- `npm install`: exit 0 ("added 2 packages"). `npm run measure`: exit 0.
- Result: 30 / 775 / 360 (Baseline A) and 0 / 0 / 0 (Native B), reduction 100 % for all three metrics. The only difference from the committed result files is metadata (`commit`, `timestamp`, `environment`).
- Note: an unrelated npm warning about a `devdir` environment setting appears on this machine; it does not affect the measurement.

The later commits that only change documentation do not change the measurement inputs (`src/`, `scripts/`, `package.json`), so the documented steps remain valid; the latest clone check is reported in the Phase 4 hand-off.

## 2026-12-15, commit `395a33ee7f6b8cdd52ce3c40d032d22d3b4b8896` (final documentation state)

- Same environment. Clone HEAD verified as the commit above, clean tree; `REPORT.md` and this file are present in the clone.
- `npm install`: exit 0. `npm run measure`: exit 0.
- Result: 30 / 775 / 360 (Baseline A) and 0 / 0 / 0 (Native B), reduction 100 % for all three metrics, identical to the five runs and to the earlier clone checks.

Commits after this one that only touch documentation leave the measurement inputs unchanged; `git diff --stat <commit> HEAD -- src scripts package.json` is the check for that.

## 2026-12-15, commit `d6bb7ece36faf5b70ec51b9869170e91fbbc49f1`

- Clone HEAD verified as the commit above; `npm install` exit 0; `npm run measure` exit 0.
- Result: 30 / 775 / 360 (Baseline A) and 0 / 0 / 0 (Native B), identical to the five runs.

## 2026-12-15, commit `c30967e2a94d6bd486ba2e9359c74d601c36543a` (Release Candidate)

- Command: `git clone <repo> repo`, `npm install`, `npm run measure`.
- Commit `c30967e2a94d6bd486ba2e9359c74d601c36543a`, clean tree, no undocumented steps.
- Environment: Windows 11 (10.0.26300), Node.js v24.16.0, npm 11.13.0, zlib 1.3.1-e00f703.
- Timestamp 2026-12-15T23:57:55+07:00. `npm install` exit 0; `npm run measure` exit 0 (756 ms).
- Stdout: `javascript_loc 30 / 0 / 100%`, `javascript_raw_bytes 775 / 0 / 100%`, `javascript_gzip_bytes 360 / 0 / 100%`, files counted baseline `[src/baseline/popover.js]`, native `[none]`.
- Stderr: only the unrelated npm warning about the `devdir` environment setting.
- Generated `results/measurements/summary.json`: commit `c30967e…`, dirty `false`, same three metrics. It matches all five runs in `results/measurements/runs/` (spread 0).
