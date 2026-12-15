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
