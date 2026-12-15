# Self-assessment — AWAD Seminar (CSC13114, 23KTPM1)

Submitted by: `<student ID>` — `<full name>` (solo submission; team membership to confirm)

Total I claim: **72 / 100** (provisional: the Talk criterion is 0 until the recording exists)

| Criterion | Max | I claim | Evidence |
|---|---:|---:|---|
| Question and baseline | 15 | 12 | `REPORT.md` §1–§3: question with metric and unit, held-fixed list, Baseline A vs. Native B table |
| Measurement re-runs | 30 | 27 | `npm run measure` in `README.md` §7.1; `results/measurements/runs/run-01`…`run-05`; `results/measurements/FIVE_RUN_SUMMARY.md`; `docs/REPRODUCIBILITY.md` |
| Findings and recommendation | 20 | 17 | `REPORT.md` §6–§8: compatibility table, when not to use native, limitations |
| Talk | 15 | 0 (provisional) | `slides/index.html`, `slides.pdf` (9 pages), `docs/TALK_SCRIPT.md`; no recording yet, `TALK.md` holds a placeholder |
| Sources and facts | 10 | 8 | `REPORT.md` §9: 7 official sources with access date 2026-12-15 |
| AI-LOG | 10 | 8 | `AI-LOG.md`: 7 dated entries, two tools attributed, 4 errors and corrections |
| **Total** | **100** | **72** | 12 + 27 + 17 + 0 + 8 + 8 |

## What I did not manage

I did not finish the browser evidence. On the actual Safari iOS 17.7.1 device, Native B has F05 recorded as a failure (an outside tap did not close the popover) and F04, F05, F06 and F08 lack evidence; Baseline A lacks evidence for F04, F06 and F08, because no physical keyboard was available in that session. I also did not record a same-version Firefox pair (B03 compares 162.0 for Baseline A with 161.0 for Native B). Because of that, I do not report a browser coverage percentage: the denominator stays 4 and only 3 configurations are complete. Finally, I have not recorded the talk, so I score that criterion 0 for now rather than assuming it.

## What I would do differently

I would run the Safari tests on a device with a keyboard attached from the start, and fill the notes field for every test, so that unchecked boxes never have to be interpreted afterwards. I would use one browser version for both implementations in every configuration. I would fix the behavior contract before writing the harnesses rather than aligning them later. And I would record the talk earlier, so this self-assessment could score it from an actual recording instead of a placeholder.