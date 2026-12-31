# Ground AI | Eval Factsheet and model benchmark

Bharath M. · 31 December 2026 · NGO monitoring and evaluation · TC-02

[Read the two-page Eval Factsheet](reports/Ground_AI_Eval_Factsheet_TC02.pdf) · [How scores were calculated](BENCHMARK.md) · [Run evidence](data/runs.csv) · [Method](METHOD.md) · [Technical appendix](reports/Ground_AI_TC02_Appendix.pdf)

**Gemini 3.5 Flash-Lite was the strongest starting choice for drafting field reports in this pilot.** It produced five worksheet summaries and three reports with recommendations in five runs. Gemini 3.6 Flash selected both farmers for follow-up more often, in three of five runs compared with two for Flash-Lite.

## Product benchmark

The equal-weight index uses all six original ratings for each attempt. Flash-Lite scored **79.3/100**, Flash **66.6/100** and Hydrogen **26.9/100**. In two runs out of 15 the workflow produced a populated brief and selected both priority farmers in the verification list. These were M1R1 and M2R1. The same model order held when leaving out each rating category or one run per starting model.

[Review the scores and tests](BENCHMARK.md) or run `python3 benchmark.py` to verify them from the recorded ratings. The index is a retrospective comparison on this single case. Read it alongside the delivery and factual checks.

## What does it evaluate?

Ground AI combines a farmer register with voice messages and written field notes. This test asks whether a programme manager receives a brief with recommendations and whether the dashboard respects a documented correction.

## How is it structured?

One fixed case contains 14 records for 13 farmers across four blocks, two Tamil recordings, a field note and a meeting decision. The original Apps Script ran five times per starting configuration. There was no held-out case. The model names come from the run log.

## How does it work?

One evaluator knew the model names and independently scored the Executive_Report worksheet against the original inputs. Gemini supplied a simulated comparison answer. It did not grade the outputs. A later code-based, AI-assisted audit checked the saved workbooks, exports and dashboard counts.

## What did each starting configuration deliver?

| Starting configuration | Both voice rows | Written topics | Summaries | Both priority IDs | Populated briefs | Logged tokens |
|---|---:|---:|---:|---:|---:|---:|
| M1 · Gemini 3.5 Flash-Lite | 5/5 | 5/5 | 5/5 | 2/5 | **3/5** | 44,863 |
| M2 · Gemini 3.6 Flash | 4/5 | 4/5 | 4/5 | 3/5 | 2/5 | 45,490 |
| M3 · Gemini 4 Hydrogen | 2/5 | 0/5 | 0/5 | 0/5 | 0/5 | 22,095 |
| Total | 11/15 | 9/15 | 9/15 | 5/15 | 5/15 | 112,448 |

The first two checks count saved voice rows and coverage of written follow-up topics. A summary is text in Executive_Report cell A4. Both priority IDs means the sample list included B03 and C02. A populated brief contains highlights and recommendations. These checks measure delivery or coverage. They cannot establish factual accuracy on their own.

### Which output received the accuracy score?

M1R5 and M2R3 each received 3/3 for their worksheet summaries. The first exported a retry message and the second a blank file. Nine runs contained summaries. Six lacked a summary and remain in the delivery denominator only. See the [worksheet and export comparison](data/worksheet_review.csv).

| Starting configuration | Summaries rated | Score 0 | Score 1 | Score 2 | Score 3 |
|---|---:|---:|---:|---:|---:|
| M1 | 5 | 0 | 0 | 4 | 1 |
| M2 | 4 | 1 | 0 | 1 | 2 |
| M3 | 0 | N/A | N/A | N/A | N/A |

These are the original evaluator's ordinal ratings for available summaries. The audit did not rescore them. The configurations produced different numbers of summaries, so these distributions describe only the outputs available for review. The observed differences do not establish superior reasoning.

### Why the counts differ

The [pilot excerpt](data/pilot_flash_lite.csv) shows four stage 5 scores for Flash-Lite in TC-01, where its code was M3. In the final TC-02 workbook its code was M1. Stage 4 covers verification tasks. Stage 5 includes report preparation.

| TC-02 run | Logged stage | Saved export | Fallback evidence |
|---|---:|---|---|
| M1R1 | 4 | Highlights and recommendations | None observed |
| M1R2 | 4 | Retry message | None observed |
| M1R3 | 4 | Highlights and recommendations | Yes |
| M1R4 | 4 | Highlights and recommendations | None observed |
| M1R5 | 3 | Retry message | None observed |

All five M1 workbooks contained an executive synthesis and four tasks. The export check asks whether the separate final brief contains the required sections. The original scores remain unchanged. The evaluator confirmed a completion scoring oversight on M1R1, M1R3 and M1R4. The log records stage 5 on 2/15 attempts. Export inspection found populated briefs on 5/15. Both figures remain available.

## Quality and reliability

The meeting decision confirmed that farmer B03 was inactive and had received no kit. Every dashboard retained the conflicting entry. A reviewer should reconcile disputed records before sharing totals.

| Check | All 15 dashboards | [Reconciled register](data/reference.csv) | [Gemini simulation](data/simulation.csv) |
|---|---:|---:|---:|
| Unique farmers | 13 | 13 | 13 |
| Confirmed kit recipients | 10 | 9 | 7 |
| Active farmers | 6 | 5 | 4 |

The simulation provides a comparison only. There was no timed human trial. Five runs showed fallback evidence, including M1R3 and M2R2. The results describe starting configurations on one case. They cannot establish a general model ranking.

## What to test next

Resolve duplicate records before aggregation. Validate farmer IDs against the register and flag uncertain matches. Give each candidate the same corrected register and frozen summary. Compare evidence for recommendations with model names hidden and risk labels removed from the prompt. Trace each call and compare a two-model workflow with a single-model workflow on new cases.

## Apps Script setup

[Configure the key and Drive folders in Script Properties](CONFIGURATION.md) before running the application. The audit scripts run offline.

## Reproduce the analysis

Run `python3 verify.py` with Python 3.10 or later. It uses the bundled CSVs and standard library, checks totals and prints the evidence counts. The public tables support recalculation of these descriptive results. They cannot replay the underlying Gemini calls.

For a private review using the original exports, install the packages in requirements.txt, run `python3 extract.py /path/to/private-inputs /path/to/audit-copy` and compare the four resulting CSVs with their counterparts in data/. The extractor expects this case's file names, block structure and adjudication decision. It checks the blank PDFs at pixel level. It relies on the reviewer for interpretation of the original notes and recordings.

The repository excludes raw speech, source documents, individual farmer records, credentials and provider logs. Short record labels identify the test conditions. The separate v1.2 prototype was outside this evaluation.

The pilot excerpt comes from the Test Run sheet of the earlier scoring workbook, columns A, C and D. It remains separate from the TC-02 extraction. The final audit reads Sheet2 of the final workbook. Rows 2 through 6 contain the five Flash-Lite attempts, with stage in column D.

Documentation follows the [Eval Factsheets paper](https://arxiv.org/html/2512.04062v1#bib.bib13) and [interactive template](https://facebookresearch.github.io/EvalFactsheets/).
