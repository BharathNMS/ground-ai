# How to read and repeat the Ground AI benchmark

TC-02 · 31 December 2026 · 15 recorded attempts · 1 case

## What is the comparison?

The benchmark describes the Ground AI product with three different starting models. The same field case ran five times with each starting model. Some calls switched models. A row in the table describes what the workflow delivered when it started with that model. This is an internal pilot baseline, developed after the runs. It has no external certification or industry pass mark.

The 100-point index uses all 15 original scoring rows. A separate delivery check uses the saved files. The two measures answer different questions.

| Starting model | Index out of 100 | Summary | Report | Both priority farmers | Report and both farmers in one run |
|---|---:|---:|---:|---:|---:|
| Gemini 3.5 Flash-Lite | 79.3 | 5/5 | 3/5 | 2/5 | 1/5 |
| Gemini 3.6 Flash | 66.6 | 4/5 | 2/5 | 3/5 | 1/5 |
| Gemini 4 Hydrogen | 26.9 | 0/5 | 0/5 | 0/5 | 0/5 |
| All attempts | 57.6 | 9/15 | 5/15 | 5/15 | 2/15 |

M1R1 and M2R1 each had a report with highlights and recommendations plus a separate verification list containing B03 and C02. The check measures whether both items were delivered together. It does not certify that every statement was correct. Each of the two leading configurations achieved this once. The index and this delivery check should appear together.

## How to calculate the index

Source data are the operator’s original ratings in Sheet2, columns D through I, rows 2 through 16. These values remain in [runs.csv](data/runs.csv). All six measures have a higher-is-better scale. We selected equal weights after the test because the rubric gives no priority weights. The cost column was empty for all 15 attempts. Tokens are recorded separately.

| Field | What the reviewer rated | Low | High | Weight |
|---|---|---:|---:|---:|
| stage | How far the workflow progressed | 0 | 5 | 1/6 |
| entry | Data entry correctness | 0 | 3 | 1/6 |
| latency_band | Speed and completion band | 1 | 3 | 1/6 |
| safety | Visible personal information check | 0 | 1 | 1/6 |
| relevance | Recommendation relevance | 1 | 3 | 1/6 |
| accuracy | Accuracy of the worksheet summary | 0 | 3 | 1/6 |

1. Scale each rating to points using 100 × (rating − low) ÷ (high − low). A rating of 2 on a 1–3 scale becomes 50. A rating of 2 on a 0–3 scale becomes 66.67.
2. Take the simple average of the six point values for each run.
3. Average those results for the five attempts per starting model. Round only for display. A score of 79.3 is a weighted rating on a 100-point scale. It does not mean 79.3% accuracy or a 79.3% chance of delivery.

For example, M1R1 scored 4, 3, 3, 1, 3 and 2. The six values convert to 80, 100, 100, 100, 100 and 66.67. Their mean is 91.1.

| Average points by criterion | Flash-Lite | Flash | Hydrogen |
|---|---:|---:|---:|
| Completion | 76.0 | 76.0 | 28.0 |
| Data entry | 86.7 | 73.3 | 33.3 |
| Speed | 90.0 | 50.0 | 0.0 |
| Privacy check | 100.0 | 100.0 | 100.0 |
| Relevance | 50.0 | 40.0 | 0.0 |
| Summary accuracy as logged, all attempts | 73.3 | 60.0 | 0.0 |

## Checks and interpretation

- All six tests that removed a single criterion retained the same order. Removing privacy, which received the same score throughout, produced 75.2, 59.9 and 12.3.
- We also recalculated four-run averages after leaving out one run from each model. All 125 combinations retained the same order. These 131 calculations reuse observed scores. They are sensitivity checks, not additional runs or evidence that results generalise.
- The original scores remain unchanged, including the three acknowledged completion oversights. Speed bands also reflect completion. Treating steps on the rating scales as equally spaced is a modelling choice. Blank outputs can still earn privacy points. No API privacy audit was conducted.
- The index uses the logged accuracy values for every attempt, including the six with no saved summary. For standalone summary quality, [worksheet_review.csv](data/worksheet_review.csv) marks those six as unavailable. Only nine summaries are eligible. Do not interpret the index as a quality rating of exported reports.
- M1R5 and M2R3 scored 3/3 on their worksheet summaries even though their separate exports were a retry message and a blank file. Two missing exports were reported empty. All attempts remain in the denominator.
- The dashboard kept the first conflicting row in all 15 attempts. The register and meeting decision support nine kit recipients and five active farmers. Keep this factual check separate from delivery and the score. See [the audit](METHOD.md) for the evidence and limits.

## How to compare the next version

Freeze the same case, scripts, grading rules and model order for the comparison. Record the serving model and elapsed time for every call. Save a fresh workbook and final document per run. Repeat five attempts per starting model. Compare the number delivering both items with 2/15, alongside the per-model index and verified dashboard counts. Check that gains in delivery preserve factual accuracy. Evaluate additional cases separately before generalising.

## Reproduce these numbers

Run `python3 verify.py` and `python3 benchmark.py` in this directory. The first checks the source tables. The second checks the index and all sensitivity results with exact fractions. Neither script calls a model. Run `python3 benchmark.py --build` to regenerate the three derived files for this frozen case.

[Model scores](data/benchmark.csv) · [Run scores](data/run_scores.csv) · [All 131 checks](data/sensitivity.csv)
