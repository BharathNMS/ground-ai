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
* **Model Selection & Auditability:** Allows direct model selection from the Google Sheets menu while maintaining idempotent Drive archiving and one-click sandbox reset (`resetDemoToZero`).

---

### Pipeline Flow

```text
[WhatsApp Voice (.ogg/.opus) + Field Docs + Village Tabs]
                          │
                          ▼
               [Google Drive Inbox Folders]
                          │
                          ▼
        [Gemini Multimodal Audio & Text Extraction]
                          │
                          ▼
      [Deterministic PII Scrubber + Ground-Truthing Rules]
                          │
                          ▼
   [Master_Data & Field_Insights] ──▶ [Dashboard + NotebookLM Brief]
```

---

### Quick Setup (Zero-Secret Architecture)
1. **Configure Folders:** Add your Google Drive folder IDs (`QUANT`, `NOTES`, `REPORT`, `VOICE_INBOX`, `VOICE_ARCHIVE`) to `CONFIG` in `Code.gs` (keep `GEMINI_API_KEY: ""` empty).
2. **Isolate API Key Locally:** Create a local `Secrets.gs` file inside Apps Script (`const SECRETS = { GEMINI_API_KEY: "YOUR_KEY" };`)—**never upload `Secrets.gs` to GitHub**.
3. **Run from Google Sheets:** Reload your spreadsheet, pick your model under **Ground AI > Select Model**, and click **Run Ground AI**.

---

### Version History
* **`v0` — Core Engine:** Quantitative spreadsheet merging, Doc synthesis, deterministic ground-truthing, dashboard formulas, and NotebookLM executive brief export.
* **`v1` — Multilingual Voice Ingestion (Current):** WhatsApp `.ogg`/`.opus` voice ingestion across Indian languages and dropdown model selection.
