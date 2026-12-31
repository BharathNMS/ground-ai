# TC-02 evaluation protocol and evidence notes

## Context and scope

Bharath M. evaluated an NGO monitoring prototype for a project lead. The workflow uses spreadsheet processing, voice and note extraction, a management synthesis, field verification tasks and a final brief. The original prompt prescribed risk labels for the final recommendations. Independent risk discovery is outside the demonstrated scope. This report follows the documentation areas in [Eval Factsheets](https://arxiv.org/abs/2512.04062).

## Judge and output being scored

The primary method was human evaluation by one evaluator who could see the selected model. The evaluator reported no conflict of interest and compared the worksheet independently with the inputs. Gemini generated a simulated professional answer before the runs. It did not assign grades or establish the correct totals. The evaluator identified errors in that simulation during the subsequent review. A code-based audit with AI assistance examined the files after scoring. No second independent rating was available.

The evaluator assigned a single overall reporting accuracy score to the executive worksheet. For analysis, retain the original score in runs.csv and use it for content comparisons only when Executive_Report A4 contains a summary. There are nine such outputs. Preserve the six other logged scores in the raw data, including the 1 on M2R4. Treat their content quality as unavailable in worksheet_review.csv. A 3 means the evaluator considered the summary fully accurate. It does not certify the report or dashboard. The original wording overlaps at scores 0 and 1. The separate [product index](BENCHMARK.md) uses all six original rating columns across all attempts, including logged accuracy values for attempts without a summary. It serves a different purpose from this content-only comparison.

The evaluator reviewed intermediate worksheets and available exports for visible personal information. These observations do not establish the privacy of API processing. The operator saved copies before resetting the workbook.

## Implementation and attribution

The operator confirmed the same Apps Script throughout TC-02. The uploaded implementation matches the logic of Code.gs in the sanitized voice history at revision `d129a5645c60270fcba782e96a646321e1e55ecdbab3186d18749e137e40c16a` after allowing for folder configuration, a comment header and whitespace. The comparison covers that file. The exercise did not verify the deployed runtime or the external voice helper. The evaluation package contains no private configuration.

The ingestion routine keeps the first occurrence of each ID. This discarded the B03 correction before the dashboard counted active status and receipts. The text calls for note extraction, executive synthesis and export omit the runStats argument. A fallback can escape the summary log. The final prompt also fixes the risk categories. The comparison concerns starting configurations only.

## Data and reference

The 30 December case contains 14 register rows, two Tamil recordings with English terms, a field note and a meeting decision. No held-out split. Normalize capitalization in Block A. Resolve B03 once as inactive with no receipt using the meeting decision, retain adoption and two sessions, and keep C02's receipt unknown. A03's follow-up does not overturn a recorded receipt. Do not infer that distance alone caused dropout. The simulated JSON is a comparison object. No human timing or unassisted performance was measured.

### De-identified audio review

- Voice 1, approximately 34 seconds. The reporter describes two entries for B03, a recorded delivery and a household check confirming non-receipt. The reporter requests inactive status and verification. The register and meeting decision corroborate the B03 interpretation. P03 does not occur in the register.
- Voice 2, approximately 50 seconds. The speaker mentions two farmers initially but identifies only C02 for the missed demonstration and unsigned log. The speaker then reports distance and uncertain kit delivery for D01 and D02. Do not assign another absentee in Block C.
- Both recordings include first names. A targeted search found no matching speaker names in the reviewed output text. This is a limited disclosure check. Transmission and retention were unobserved. No certified verbatim transcript or word error rate is claimed.

## Scoring and evidence

The first 13 columns in data/runs.csv preserve the original run values with abbreviated headers and run IDs. The original workflow stages were 0 no output, 1 data entered, 2 notes summarized, 3 voice summarized, 4 verification tasks and 5 recommendations and report prepared. Entry and accuracy are ordinal scores from 0 to 3. Latency and relevance range from 1 to 3. Safety is binary. Cost is empty. The recorded latency definition mixes time and completion and leaves a gap between five and six minutes. Six runs have latency 3 but only two have stage 5. The original rubric supplied no weights. The later index assigns equal weight to the six populated rating columns and retains the raw values for audit.

The later columns describe a retrospective file review. Dashboard columns show stored totals. The B03 fields come from Master_Data. Voice rows were identified by the source label in column B because the original voice writer shifted the columns. The identifier check looks for B03 or P03 in the Voice 1 summary in column E. 'Omitted' means neither token appears. 'Absent' means no Voice 1 row. The script counts the presence of fallback labels in voice rows. A zero does not rule out fallback elsewhere. Executive indicates a populated summary in cell A4. Tasks count rows after the header. Sample flags check the designated sample-ID column, independently of prose. A zero for a missing task list indicates no recorded sample.

The brief review distinguishes a populated ten-point brief with recommendations, a retry message, a supplied blank file and an omitted report described as empty. Inspect all pages and check the run ID against the workbook. The phrase HTTP 503 in a placeholder cannot establish a provider outage. M3R1 and M1R5 have byte-identical PDFs. Reset clears worksheets but leaves the shared export document in place. A stale export is possible. The files cannot establish fresh generation in M3R1. Neither counts as a populated brief. M1R1 uses a 200-person target and the remaining workbooks use 40. Exclude target-based rates from comparisons.

The operator marked fallback on M1R3, M2R2, M2R3 and M2R4. Voice metadata additionally flags M2R5. In M1R3 the log mentions 3.6 while the voice row labels 3.5 as fallback. Call order is unknown. Do not infer exact serving model or cost. The evidence review used AI assistance and has no independent second rating.

## Retrospective component checks

The derived worksheet_review.csv uses a separate field for each check. Two voice rows must name Voice 1 and Voice 2. For written topics, Field_Insights must include rows for A through D. The case-insensitive search across columns F and G requires B03 and inactive in Block B, C02 and backfill in Block C, and mop-up in Block D. This proxy measures topic presence and does not validate meaning. The follow-up test requires B03 and C02 in the designated sample column. It measures the response to two documented exceptions. The two unavailable exports remain in the denominator as operator-reported empty files.

The evaluator confirmed an oversight in three stage 4 ratings for M1R1, M1R3 and M1R4. The raw stages stay unchanged. The retrospective export measure uses a separate column. No run was repeated or replaced for the audit.

## Selected checks for reviewers

| Run | Finding and source |
|---|---|
| M1R1 | Brief highlights 3 and 4 claim successful receipt and then flag the same dispute. |
| M1R3 | The sample list selects B01 and C01 for follow-up. The two documented exceptions are B03 and C02. |
| M1R4 | Highlight 5 assigns non-receipt to B01 without supporting evidence. |
| M2R1 | Highlight 9 describes an attendance/adoption association with a causal heading. No causal test was performed. |
| M2R2 | The Block C task selects C01. The brief describes C02 as having no receipt, although the source is blank. |
| M2R5 | The executive tab identifies the B03 conflict, but Master_Data still has Active/Yes and the PDF is empty. |
| M3R2 | Voice 1 preserves B03. Neither an executive synthesis nor a substantive brief follows. |

## Next test

Review conflicts before calculating totals, require a valid register ID or flag uncertainty, then verify that each report belongs to the current run. Re-run on fresh cases with model routing, elapsed seconds and token counts logged per call. Retain the historical results as recorded.
