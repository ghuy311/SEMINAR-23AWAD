# Five-run measurement summary

Commit: `a996b87cbee796b9ffe7cbed34228b7e6d1d9c4f` (all runs, `commit_dirty: false`)
Environment: Windows_NT 10.0.26300 x64, Node.js v24.16.0, zlib 1.3.1-e00f703 (gzip level 9)
Command per run: `npm run measure -- --config results/measurements/runs/run-NN/measure.config.json`
Source hashes (unchanged in all runs): `src/baseline/popover.js` sha256 `7fe92477e3cce98172ecd6a32824cf75db6a9f9a231c5ceeead3bc5e3f8833b9`, 775 bytes.

These are five separate command executions of a **deterministic static** measurement (source-code volume), not five independent runtime benchmark samples. The expected and observed spread is 0.

## Per-run values

| Run | Timestamp (UTC) | Baseline LOC | Native LOC | Baseline raw B | Native raw B | Baseline gzip B | Native gzip B | Exit |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| run-01 | 2026-12-15T16:11:42.825Z | 30 | 0 | 775 | 0 | 360 | 0 | 0 |
| run-02 | 2026-12-15T16:11:43.499Z | 30 | 0 | 775 | 0 | 360 | 0 | 0 |
| run-03 | 2026-12-15T16:11:44.291Z | 30 | 0 | 775 | 0 | 360 | 0 | 0 |
| run-04 | 2026-12-15T16:11:45.008Z | 30 | 0 | 775 | 0 | 360 | 0 | 0 |
| run-05 | 2026-12-15T16:11:45.724Z | 30 | 0 | 775 | 0 | 360 | 0 | 0 |

## Summary statistics

| Metric | Unit | Values | Median | Min | Max | Spread |
|---|---|---|---:|---:|---:|---:|
| Baseline A JavaScript LOC | lines | 30, 30, 30, 30, 30 | 30 | 30 | 30 | 0 |
| Native B JavaScript LOC | lines | 0, 0, 0, 0, 0 | 0 | 0 | 0 | 0 |
| Baseline A raw bytes | bytes (UTF-8) | 775 ×5 | 775 | 775 | 775 | 0 |
| Native B raw bytes | bytes (UTF-8) | 0 ×5 | 0 | 0 | 0 | 0 |
| Baseline A gzip bytes | bytes (gzip level 9) | 360 ×5 | 360 | 360 | 360 | 0 |
| Native B gzip bytes | bytes (gzip level 9) | 0 ×5 | 0 | 0 | 0 | 0 |
| LOC reduction | percent | 100 ×5 | 100 | 100 | 100 | 0 |

LOC reduction = (30 − 0) / 30 × 100 = 100 %. Gzip is the sum of per-file level-9 members, so Native B is 0 (an empty gzip stream would be 20 bytes). Native B's zeros are measured values: its page loads no JavaScript.

## Raw outputs

- `results/measurements/runs/run-01/`: `loc.json`, `js-bytes.json`, `summary.json`, `measure.config.json`, `run.log` (and `run.failed-attempt-1.log`, see limitation below)
- `results/measurements/runs/run-02/` … `run-05/`: same files

## Fresh-clone check

- Clone: `git clone <repo> repo` into a temporary directory; `git rev-parse HEAD` = `a996b87cbee796b9ffe7cbed34228b7e6d1d9c4f`; working tree clean.
- Steps followed as documented: `npm install` (exit 0), then `npm run measure` (exit 0).
- Result: 30 / 775 / 360 for Baseline A and 0 / 0 / 0 for Native B, identical to the five runs (spread 0). The only diff against the committed result files is metadata: `commit`, `timestamp`, and `environment` (Node.js and zlib versions).

## Limitations

- The five runs are separate executions on one machine and one Node.js version; they establish reproducibility of the procedure, not cross-platform invariance.
- `run.failed-attempt-1.log` in each run directory records a first attempt that exited 1 because the configuration copy written by PowerShell contained a UTF-8 BOM, which `JSON.parse` rejects. The configuration copies were rewritten without a BOM and the runs were re-executed; the logs are kept rather than deleted.
- The committed `results/measurements/{loc,js-bytes,summary}.json` from 2026-12-08 (commit `7ace1a7`, Node v26.13.0, zlib 1.3.2.1-motley) are historical evidence and were not overwritten.
