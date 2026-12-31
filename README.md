# ground-ai
Ground AI is an AI use case developed to enable NGOs that rely on an Excel-based workflow with field notes and meeting snippets. It will combine data from the dedicated spreadsheet and provide a dashboard. Alongside the dashboard, a progress report will be generated with an executive summary and highlights, including relevant recommendations.

Ground AI

Serverless, Multilingual Field Intelligence & Deterministic Ground-Truthing on Google Workspace
Ground AI turns fragmented, unstructured field notes and vernacular WhatsApp voice logs into validated, audit-ready executive intelligence—running entirely on the Google Workspace stack NGOs already own, with $0 server overhead.

Why This Exists

Last-mile development programs fail at the data layer, not the field layer. Field staff capture critical ground reality in messy Excel tabs, WhatsApp voice notes, and regional languages—creating data silos, version drift, and unverified reporting. Existing enterprise BI tools require cloud infrastructure, dedicated DevOps, and strict schema discipline that grassroots teams cannot maintain.
Ground AI solves the last-mile data bottleneck without changing how field teams work.

Core Architecture & Engineering Highlights

• Zero-Infrastructure Serverless Runtime: Built natively on Google Apps Script + Drive + Sheets, eliminating EC2/Docker hosting costs, database maintenance, and vendor lock-in for resource-constrained organizations.
• Multilingual Voice-to-Schema Pipeline (v1): Ingests raw WhatsApp .ogg voice notes via Google Drive, routes regional speech through BHASHINI (AI4Bharat) ASR with automatic fallback to Gemini Multimodal Audio, and maps vernacular field observations into strict English JSON schemas.
• Deterministic Ground-Truthing & PII Guardrails: Separates probabilistic LLM extraction from deterministic validation. Before any record hits Master_Data, regex/rule-based scrubbers strip PII (names, phone numbers, identifiers) and cross-check quantities against baseline thresholds—preventing hallucinated metrics from corrupting leadership dashboards.
• Stage-Wise Model Router & Eval Telemetry: Decouples model selection across pipeline stages (Ingestion → Ground-Truthing → Summary → Executive Report). Every execution logs exact model IDs, fallback triggers, latency (ms), and token consumption for continuous A/B benchmarking.
• Full Auditability & Idempotent State: Automatically archives processed raw inputs, maintains immutable versioned logs, and includes a one-click demo/state reset (resetDemoToZero) for clean sandbox testing.
