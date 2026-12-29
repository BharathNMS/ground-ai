# Ground AI (`v1`)
**Serverless, Multilingual Field Intelligence & Deterministic Ground-Truthing on Google Workspace**

Ground AI transforms fragmented field spreadsheets, meeting documents, and regional WhatsApp voice notes (Tamil, Hindi, and mixed English) into validated, audit-ready executive intelligence—running entirely on standard Google Workspace tools with **\$0 server overhead**.

---

### Why This Exists
Last-mile development and Monitoring & Evaluation (M&E) programs break down at the data ingestion layer. Field staff record observations across disconnected Excel tabs, unstructured Docs, and vernacular WhatsApp voice notes—creating data silos, manual transcription delays, and unverified metrics.

**Ground AI bridges unstructured field reality and executive reporting without requiring cloud servers, DevOps teams, or changes to how field staff communicate.**

---

### Core Architecture & Features (`v1`)
* **Zero-Infrastructure Serverless Runtime:** Built natively on **Google Apps Script + Drive + Sheets**, eliminating server hosting costs and database maintenance for grassroots NGOs.
* **Multilingual WhatsApp Voice Ingestion:** Processes WhatsApp `.ogg`/`.opus` audio files directly from Google Drive using Gemini multimodal audio, translating vernacular field notes (Tamil, Hindi, mixed English) into structured JSON schemas and archiving processed audio automatically.
* **Deterministic Ground-Truthing & PII Guardrails:** Separates probabilistic LLM extraction from deterministic validation. Scrubs personal identifiers and cross-checks qualitative field notes against quantitative baselines before updating `Master_Data`, `Dashboard`, and the NotebookLM executive brief.
* **Strict Single-Model Benchmarking ("Failure Means Failure"):** Supports direct model selection (`3.5`, `3.6`, `4 Hydrogen`) from the Google Sheets menu and logs execution status, latency, and input/output records into a write-only `Eval_Runs` sheet for structured 50-case evaluation.

---

### Pipeline Flow

```text
[WhatsApp Voice (.ogg/.opus) + Field Docs + Village Tabs]
                          │
                          ▼
               [Google Drive Inbox Folders]
                          │
                          ▼
     [Gemini Multimodal Audio & Text Extraction (Strict Mode)]
                          │
                          ▼
      [Deterministic PII Scrubber + Ground-Truthing Rules]
                          │
                          ▼
   [Master_Data & Field_Insights] ──▶ [Dashboard + NotebookLM Brief]
                          │
                          ▼
        [Write-Only Eval_Runs Audit Log (5-Dimension Evals)]
```

---

### 5-Dimension Evaluation & Benchmarking Framework
Ground AI `v1` is benchmarked across **50 synthetic and anonymized M&E test cases** (`10` Spreadsheet Processing, `10` Field-Note/Voice Summarization, `10` KPI Extraction & Reporting, `5` Ambiguous/Contradictory Inputs, `5` Privacy & Safety, `10` Difficult/Edge Cases) scored on a **0–3 rubric**:

| Dimension | Evaluation Focus |
| :--- | :--- |
| **1. Context** | Last-mile NGO M&E reliability on zero-infrastructure Google Workspace accounts. |
| **2. Scope** | Extraction fidelity, multilingual voice comprehension, PII redaction, and latency vs. the `360s` Apps Script runtime ceiling. |
| **3. Structure** | Frozen test bank (`TC-01`..`TC-50`) with human-verified `Expected_Output` baselines locked prior to execution. |
| **4. Method** | Strict single-model execution ("failure means failure"), state isolation (`resetDemoToZero`) between runs, and standardized error logging (`Numerical_Error`, `Omission`, `Hallucination`, `PII_Leak`, `Schema_Crash`, `Timeout_360s`). |
| **5. Alignment** | Separates deterministic code rules from probabilistic LLM synthesis; transparently documents Google Apps Script's 6-minute execution limit and synthetic audio constraints. |

---

### Quick Setup (Zero-Secret Architecture)
1. **Configure Folders:** Add your Google Drive folder IDs (`QUANT`, `NOTES`, `REPORT`, `VOICE_INBOX`, `VOICE_ARCHIVE`) to `CONFIG` in `Code.gs` (keep `GEMINI_API_KEY: ""` blank).
2. **Isolate API Key Locally:** Create a local `Secrets.gs` file inside Apps Script (`const SECRETS = { GEMINI_API_KEY: "YOUR_KEY" };`)—**never upload `Secrets.gs` to GitHub**.
3. **Run & Evaluate:** Reload your Google Sheet, pick your model under **Ground AI > Select Model**, and click **Run Ground AI**.

---

### Version History
* **`v0` — Core Engine:** Quantitative spreadsheet merging, Doc synthesis, deterministic ground-truthing, dashboard formulas, and NotebookLM executive brief export.
* **`v1` — Multilingual Voice & Strict Eval Benchmark (Current):** WhatsApp `.ogg`/`.opus` voice ingestion, dropdown model selector, and 50-case `Eval_Runs` logging.
