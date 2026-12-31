// ==========================================
// 1. CONFIGURATION — use Project Settings > Script Properties
// ==========================================
// Do not put API keys or folder IDs in this file.
function groundAiSetting_(name, optional) {
  const value = (PropertiesService.getScriptProperties().getProperty(name) || "").trim();
  if (!value && !optional) {
    throw new Error("Set " + name + " under Project Settings > Script Properties.");
  }
  return value;
}

const CONFIG = {
  get QUANT_FOLDER_ID() { return groundAiSetting_("QUANT_FOLDER_ID"); },
  get NOTES_FOLDER_ID() { return groundAiSetting_("NOTES_FOLDER_ID"); },
  get REPORT_FOLDER_ID() { return groundAiSetting_("REPORT_FOLDER_ID"); },
  get VOICE_INBOX_FOLDER_ID() { return groundAiSetting_("VOICE_INBOX_FOLDER_ID", true); },
  get VOICE_ARCHIVE_FOLDER_ID() { return groundAiSetting_("VOICE_ARCHIVE_FOLDER_ID", true); },
  MODELS: {
    "3.5": "gemini-3.5-flash-lite",
    "3.6": "gemini-3.6-flash",
    "4 (Hydrogen)": "gemini-4-hydrogen"
  },
  DEFAULT_PRIMARY_MODEL: "4 (Hydrogen)",
  DEFAULT_FALLBACK_MODEL: "3.6"
};
// // ==========================================
// 1B. CUSTOM SHEET MENU
// ==========================================
// 1B. CUSTOM SHEET MENU
// ==========================================
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  const activeModel = getSelectedModelLabel();

  ui.createMenu("Ground AI")
    .addItem("1. Ingest Voice, Docs & Run Ground-Truthing", "runNgoReportAndGroundTruth")
    .addSeparator()
    .addSubMenu(
      ui.createMenu("Select Model (Active: " + activeModel + ")")
        .addItem("Model 3.5", "selectModel_3_5")
        .addItem("Model 3.6", "selectModel_3_6")
        .addItem("Model 4 (Hydrogen)", "selectModel_4_Hydrogen")
    )
    .addSeparator()
    .addItem("Reset Demo to Zero (Clear Data & Cache)", "resetDemoToZero")
    .addToUi();
}
// Menu click handlers to save your chosen model in CacheService (no Script Properties needed)
function selectModel_3_5()        { setSelectedModelLabel("3.5"); }
function selectModel_3_6()        { setSelectedModelLabel("3.6"); }
function selectModel_4_Hydrogen() { setSelectedModelLabel("4 (Hydrogen)"); }

function setSelectedModelLabel(label) {
  CacheService.getDocumentCache().put("GROUND_AI_ACTIVE_MODEL", label, 21600); // Persists 6 hours
  SpreadsheetApp.getActiveSpreadsheet().toast(
    `Active model switched to ${label}. Refreshing menu...`,
    "Ground AI Model Selector",
    4
  );
  onOpen(); // Refresh menu label immediately
}

function getSelectedModelLabel() {
  return CacheService.getDocumentCache().get("GROUND_AI_ACTIVE_MODEL") || CONFIG.DEFAULT_PRIMARY_MODEL;
}

// ==========================================
// 1C. RESET DEMO TO ZERO
// ==========================================
function resetDemoToZero() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Clear Master_Data (keep Row 1 headers)
  const masterSheet = ss.getSheetByName("Master_Data");
  if (masterSheet && masterSheet.getLastRow() > 1) {
    masterSheet.getRange(2, 1, masterSheet.getLastRow() - 1, masterSheet.getLastColumn()).clearContent();
  }

  // 2. Clear Field_Insights (keep Row 1 headers)
  const insightsSheet = ss.getSheetByName("Field_Insights");
  if (insightsSheet && insightsSheet.getLastRow() > 1) {
    insightsSheet.getRange(2, 1, insightsSheet.getLastRow() - 1, insightsSheet.getLastColumn()).clearContent();
  }

  // 3. Clear Executive_Report & Ground_Truthing_Log
  const execSheet = ss.getSheetByName("Executive_Report");
  if (execSheet) execSheet.clear();

  const gtSheet = ss.getSheetByName("Ground_Truthing_Log");
  if (gtSheet && gtSheet.getLastRow() > 1) {
    gtSheet.getRange(2, 1, gtSheet.getLastRow() - 1, gtSheet.getLastColumn()).clearContent();
  }

  // 4. Reset Dashboard sync timestamp
  const dashSheet = ss.getSheetByName("Dashboard");
  if (dashSheet) {
    dashSheet.getRange("A2").setValue("Status: Reset to Zero (Ready for Live Run)");
  }

  // 5. Clear cached Doc & Voice versions (uses CacheService + ScriptProperties safely)
  CacheService.getDocumentCache().remove("PROCESSED_DOCS");
  CacheService.getDocumentCache().remove("PROCESSED_VOICE_IDS");
  try {
    PropertiesService.getScriptProperties().deleteProperty("PROCESSED_DOCS");
  } catch (e) {
    // Ignore if ScriptProperties is restricted
  }

  ss.toast("All tabs cleared & caches reset. Ready to run Ground AI from zero!", "Demo Reset Complete", 8);
}

// ==========================================
// 2. MAIN ORCHESTRATOR — WITH VOICE INGESTION & MODEL TOAST
// ==========================================
function runNgoReportAndGroundTruth() {
  groundAiSetting_("GEMINI_API_KEY");
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const selectedModel = getSelectedModelLabel();
  const runStats = {
    modelsUsed: new Set([selectedModel]),
    fallbackTriggered: false
  };

  ss.toast(`Running on Model ${selectedModel}: merging logs, voice notes & diagnostics...`, "Ground AI Started", 8);

  try {
    // Step 1: Combine & clean quantitative village tabs into Master_Data
    const rowsAdded = ingestAndCleanQuantitativeData(ss);

    // Step 2A: Ingest & transcribe local-language WhatsApp voice notes from Drive
    const voiceInsights = ingestVoiceNotesWithGemini(ss, runStats);

    // Step 2B: Synthesize field & meeting Docs with Gemini AI into Field_Insights
    const docInsights = ingestAndAnalyzeNotesWithGemini(ss, runStats);
    const allInsights = voiceInsights.concat(docInsights);

    // Step 3: Run diagnostic audit, trajectory flags & recommendations
    generateReportAndGroundTruthing(ss, rowsAdded, allInsights, runStats);

    // Step 4: Export/Update formatted NotebookLM brief for Project Lead review
    exportNotebookLmSourceDoc(ss);

    // Step 5: Refresh live deterministic Dashboard formulas
    refreshDashboardFormulas(ss);

    // Build final completion toast showing exact model(s) used & fallback status
    const executedModels = Array.from(runStats.modelsUsed).join(" -> ");
    const modelNotice = runStats.fallbackTriggered
      ? `⚠️ Fallback Triggered (${executedModels})`
      : `✅ Model: ${executedModels}`;

    const summaryMsg =
      `Done! ${rowsAdded} rows merged, ${voiceInsights.length} voice notes & ${docInsights.length} docs analyzed.\n${modelNotice}`;

    ss.toast(summaryMsg, "Ground AI Complete", 12);
    Logger.log("END-TO-END WORKFLOW COMPLETE: " + summaryMsg);
  } catch (err) {
    ss.toast("Error: " + err.message, "Ground AI Alert", 15);
    throw err;
  }
}
// ==========================================
// 2A. VOICE NOTE INGESTION (WHATSAPP AUDIO -> GEMINI)
// ==========================================
function ingestVoiceNotesWithGemini(ss, runStats) {
  if (!CONFIG.VOICE_INBOX_FOLDER_ID) return [];

  const inboxFolder = DriveApp.getFolderById(CONFIG.VOICE_INBOX_FOLDER_ID);
  const archiveFolder = CONFIG.VOICE_ARCHIVE_FOLDER_ID ? DriveApp.getFolderById(CONFIG.VOICE_ARCHIVE_FOLDER_ID) : null;
  const insightsSheet = ss.getSheetByName("Field_Insights");
  const files = inboxFolder.getFiles();
  const voiceInsights = [];

  while (files.hasNext()) {
    const file = files.next();
    const fileName = file.getName();
    const mime = file.getMimeType();
if (!mime.startsWith("audio/") && !fileName.match(/\.(ogg|opus|mp3|wav|m4a|aac)$/i)) continue;

    // 1. Transcribe & extract structured insight using selected model + fallback
    const prompt =
      "Listen to this field voice note (which may be in Tamil, Hindi, English, or mixed regional speech). " +
      "Transcribe the key observations into clear English and extract a JSON object with keys: " +
      "village, category, issueSummary, severity (High/Medium/Low), and actionNeeded. " +
      "Do NOT include any personal names, phone numbers, or sensitive PII.";

    const res = executeWithModelFallback(prompt, file, true, runStats);
    const data = res.output || {};

    // 2. Scrub any remaining PII using your existing scrubber if present
    const rawSummary = data.issueSummary || JSON.stringify(data);
    const cleanSummary = (typeof maskPII === "function") ? maskPII(rawSummary) : rawSummary;

    const record = {
      source: "Voice: " + fileName,
      village: data.village || "Unspecified",
      category: data.category || "Field Voice Note",
      summary: cleanSummary,
      severity: data.severity || "Medium",
      action: data.actionNeeded || "Review",
      modelUsed: res.modelLabelUsed + (res.usedFallback ? " (Fallback)" : "")
    };

    voiceInsights.push(record);

    // 3. Log row into Field_Insights sheet
    if (insightsSheet) {
      insightsSheet.appendRow([
        new Date(),
        record.source,
        record.village,
        record.category,
        record.summary,
        record.severity,
        record.action,
        record.modelUsed
      ]);
    }

    // 4. Move processed voice note to Archive folder
    if (archiveFolder) {
      file.moveTo(archiveFolder);
    }
  }

  return voiceInsights;
}
// ==========================================
// 3. DATA CLEANER & MERGER (LEAVES FILES IN PLACE)
// ==========================================
function ingestAndCleanQuantitativeData(ss) {
  const masterSheet = ss.getSheetByName("Master_Data");
  const quantFolder = DriveApp.getFolderById(CONFIG.QUANT_FOLDER_ID.trim());
  const files = quantFolder.getFiles();

  const existingData = masterSheet.getDataRange().getValues();
  const seenIds = new Set();
  for (let i = 1; i < existingData.length; i++) {
    if (existingData[i][3]) seenIds.add(String(existingData[i][3]).trim());
  }

  const newRows = [];

  while (files.hasNext()) {
    const file = files.next();
    let tempSheetFile = null;
    let sourceSs;

    if (file.getMimeType() === MimeType.GOOGLE_SHEETS) {
      sourceSs = SpreadsheetApp.openById(file.getId());
    } else {
      const blob = file.getBlob();
      tempSheetFile = Drive.Files.create(
        { title: "temp_" + file.getName(), mimeType: MimeType.GOOGLE_SHEETS },
        blob
      );
      sourceSs = SpreadsheetApp.openById(tempSheetFile.id);
    }

    const allTabs = sourceSs.getSheets();
    allTabs.forEach(function (tab) {
      const rows = tab.getDataRange().getValues();

      for (let r = 1; r < rows.length; r++) {
        const row = rows[r];
        const farmerId = String(row[3] || "").trim();

        if (!farmerId || farmerId === "Farmer_ID" || !row[0]) continue;
        if (seenIds.has(farmerId)) continue;
        seenIds.add(farmerId);

        const rawBlock = String(row[1] || "").trim().toLowerCase();
        const cleanBlock = rawBlock.replace(/\b\w/g, function (char) {
          return char.toUpperCase();
        });
        const note = String(row[1]).trim() !== cleanBlock ? "Standardized block name" : "Clean";

        newRows.push([
          row[0], cleanBlock, row[2], farmerId, row[4],
          Number(row[5] || 0), row[6], row[7], row[8], note
        ]);
      }
    });

    if (tempSheetFile) DriveApp.getFileById(tempSheetFile.id).setTrashed(true);
  }

  if (newRows.length > 0) {
    masterSheet.getRange(masterSheet.getLastRow() + 1, 1, newRows.length, 10).setValues(newRows);
  }
  return newRows.length;
}

// ==========================================
// 4. GEMINI AI SYNTHESIS (LEAVES DOCS IN PLACE)
// ==========================================
function ingestAndAnalyzeNotesWithGemini(ss) {
  const insightsSheet = ss.getSheetByName("Field_Insights");
  const notesFolder = DriveApp.getFolderById(CONFIG.NOTES_FOLDER_ID.trim());
  const files = notesFolder.getFiles();

  const props = PropertiesService.getScriptProperties();
  const processedVersions = safeParseJson(props.getProperty("PROCESSED_DOCS"), {});

  let combinedNotesText = "";
  const newlyProcessedVersions = {};

  while (files.hasNext()) {
    const file = files.next();
    const mime = file.getMimeType();
    if (mime !== MimeType.GOOGLE_DOCS && mime !== MimeType.PLAIN_TEXT) continue;

    const versionKey = file.getId() + "_" + file.getLastUpdated().getTime();
    if (processedVersions[versionKey]) {
      Logger.log("Unchanged note skipped (already analyzed): " + file.getName());
      continue;
    }

    const docText = mime === MimeType.GOOGLE_DOCS
      ? DocumentApp.openById(file.getId()).getBody().getText()
      : file.getBlob().getDataAsString();

    const safeText = docText.replace(/\b\d{10}\b/g, "[REDACTED_PHONE]");
    combinedNotesText += "\n--- SOURCE: " + file.getName() + " ---\n" + safeText + "\n";
    newlyProcessedVersions[versionKey] = true;
  }

  if (!combinedNotesText) {
    Logger.log("No new or updated Docs found; refreshing report from existing data.");
    return [];
  }

  const prompt = [
    "You are an NGO M&E analyst. Analyze the field visit logs and weekly meeting outcomes below.",
    "Extract every block-level finding into a strict JSON array of objects with these exact keys:",
    '"source_doc", "block" (e.g. "Block A"), "village", "issue_category", "severity" ("Positive", "Low", "High", or "Critical"), "summary" (max 15 words), "recommended_action" (max 12 words).',
    "Return ONLY valid JSON without markdown fences.",
    "",
    "TEXT TO ANALYZE:",
    combinedNotesText
  ].join("\n");

  const responseText = callGeminiWithRetry(prompt, true, []);
  const rawParsed = safeParseJson(responseText, []);
  const parsedInsights = Array.isArray(rawParsed) ? rawParsed : [];

  const rowsToInsert = parsedInsights.map(function (item) {
    return [
      item.source_doc || "",
      item.block || "",
      item.village || "",
      item.issue_category || "",
      item.severity || "",
      item.summary || "",
      item.recommended_action || ""
    ];
  });

  if (rowsToInsert.length > 0) {
    insightsSheet.getRange(insightsSheet.getLastRow() + 1, 1, rowsToInsert.length, 7).setValues(rowsToInsert);
    Object.assign(processedVersions, newlyProcessedVersions);
    props.setProperty("PROCESSED_DOCS", JSON.stringify(processedVersions));
  }

  return parsedInsights;
}

// ==========================================
// 5. EXECUTIVE REPORT & GROUND-TRUTHING ENGINE
// ==========================================
function generateReportAndGroundTruthing(ss, rowsAdded, newInsights) {
  const dashSheet = ss.getSheetByName("Dashboard");
  if (dashSheet) {
    dashSheet.getRange("A2").setValue(
      "Last Report & Audit Sync: " + new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
    );
  }

  const quantData = ss.getSheetByName("Master_Data").getDataRange().getValues();
  const insightData = ss.getSheetByName("Field_Insights").getDataRange().getValues();

  const auditPrompt = [
    "You are a Senior Monitoring, Evaluation & Learning (MEL) Auditor for an NGO.",
    "Compare the Quantitative Farmer Logs against the Qualitative Field Insights below.",
    "Return a strict JSON object with two keys:",
    '1. "executive_summary": A 4-bullet strategic narrative (as a single string separated by newlines) covering Process, Reach, Outcome, and Urgent Risks across Blocks A, B, C, and D.',
    '2. "ground_truthing_tasks": An array of verification checks (one per block or discrepancy) with exact keys: "block", "village", "claim_to_verify", "verification_method", "sample_farmer_ids", "priority" ("Routine", "High", or "Urgent").',
    "",
    "QUANTITATIVE DATA (Master_Data):",
    JSON.stringify(quantData),
    "",
    "QUALITATIVE INSIGHTS (Field_Insights):",
    JSON.stringify(insightData)
  ].join("\n");

  const fallbackAudit = {
    executive_summary: "Gemini models were temporarily busy (503). Quantitative totals in Master_Data and Dashboard were updated; re-run to refresh AI narrative.",
    ground_truthing_tasks: []
  };

  const auditJsonText = callGeminiWithRetry(auditPrompt, true, fallbackAudit);
  const auditResult = safeParseJson(auditJsonText, fallbackAudit);

  let reportSheet = ss.getSheetByName("Executive_Report");
  if (!reportSheet) reportSheet = ss.insertSheet("Executive_Report");
  reportSheet.clear();
  reportSheet.getRange("A1:B1").setValues([
    ["NGO Weekly MEL Executive Report", "Generated: " + new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })]
  ]).setFontWeight("bold");
  reportSheet.getRange("A3").setValue("Strategic Synthesis (Process, Reach & Outcome)").setFontWeight("bold");
  reportSheet.getRange("A4").setValue(auditResult.executive_summary || fallbackAudit.executive_summary).setWrap(true);
  reportSheet.setColumnWidth(1, 750);

  let gtSheet = ss.getSheetByName("Ground_Truthing_Log");
  if (!gtSheet) gtSheet = ss.insertSheet("Ground_Truthing_Log");
  gtSheet.clear();
  gtSheet.appendRow([
    "Block", "Village", "Claim / Discrepancy to Verify",
    "Verification Method", "Sample Farmer IDs", "Priority",
    "Field Auditor Status", "Auditor Notes"
  ]);
  gtSheet.getRange("A1:H1").setFontWeight("bold");

  const tasks = Array.isArray(auditResult.ground_truthing_tasks) ? auditResult.ground_truthing_tasks : [];
  const gtRows = tasks.map(function (t) {
    return [
      t.block || "",
      t.village || "",
      t.claim_to_verify || "",
      t.verification_method || "",
      t.sample_farmer_ids || "",
      t.priority || "Routine",
      "Pending Verification",
      ""
    ];
  });

  if (gtRows.length > 0) {
    gtSheet.getRange(2, 1, gtRows.length, 8).setValues(gtRows);
  }
}

// ==========================================
// 6. EXPORT RICHLY FORMATTED DOC FOR NOTEBOOKLM
// ==========================================
function exportNotebookLmSourceDoc(ss) {
  const reportFolder = DriveApp.getFolderById(CONFIG.REPORT_FOLDER_ID.trim());
  const docTitle = "NGO_MEL_10_Point_Brief_for_NotebookLM";

  let doc;
const existingFiles = reportFolder.getFilesByName(docTitle);
 if (existingFiles.hasNext()) {
    doc = DocumentApp.openById(existingFiles.next().getId());
    const existingBody = doc.getBody();
    existingBody.appendParagraph("");
    while (existingBody.getNumChildren() > 1) {
      existingBody.getChild(0).removeFromParent();
    }
  } else {
    doc = DocumentApp.create(docTitle);
    DriveApp.getFileById(doc.getId()).moveTo(reportFolder);
  }
const execData = ss.getSheetByName("Executive_Report").getDataRange().getValues();
const gtData = ss.getSheetByName("Ground_Truthing_Log").getDataRange().getValues();
const masterData = ss.getSheetByName("Master_Data").getDataRange().getValues();
const structuredPrompt = [
"You are a Senior MEL Specialist following CGIAR and World Bank DIME qualitative evidence standards.",
"Using the data below, return a strict JSON object with two keys:",
'1. "highlights": An array of EXACTLY 10 objects, each with "lead" (3-5 words) and "detail" (1-2 crisp sentences with exact numbers and Farmer IDs).',
'2. "recommendations": An array of 3 objects covering:',
'- Object 1: "title": "Blocks A & B (Kaveripakkam & Thiruvallur East) — Qualitative Ground-Truthing Interviews", "risk_level": "Positive", "action_summary": "...", "checklist": [3 concrete verification items]',
'- Object 2: "title": "Block C (Melur South) — Diagnostic Investigation & Coordinator Summons", "risk_level": "High", "action_summary": "...", "checklist": [3 concrete audit items investigating delayed approvals, internal bottlenecks, and farmer resistance]',
'- Object 3: "title": "Block D (Pudukkottai North) — Intervention Redesign & Communication Innovation", "risk_level": "Critical", "action_summary": "...", "checklist": [3 concrete innovation items covering message framing, session timing, and localized yield-proof demos]',
"",
"EXECUTIVE SYNTHESIS:",
execData.length >= 4 ? String(execData[3][0]) : "",
"",
"GROUND TRUTHING LOG:",
JSON.stringify(gtData),
"",
"MASTER DATA:",
JSON.stringify(masterData)
].join("\n");
const fallbackBrief = {
highlights: [
{
lead: "AI Synthesis Pending Retry",
detail: "Gemini models returned HTTP 503 during this run; quantitative metrics in Master_Data and Dashboard are up to date."
}
],
recommendations: []
};
const jsonText = callGeminiWithRetry(structuredPrompt, true, fallbackBrief);
const brief = safeParseJson(jsonText, fallbackBrief);
const body = doc.getBody();
body.setMarginTop(50);
body.setMarginBottom(50);
body.setMarginLeft(55);
body.setMarginRight(55);
const titlePara = body.appendParagraph("NGO MEL Executive Brief — Highlights, Ground-Truthing & Action Plan");
titlePara.setHeading(DocumentApp.ParagraphHeading.HEADING1);
titlePara.editAsText().setForegroundColor("#1B365D").setBold(true);
titlePara.setSpacingAfter(4);
const metaPara = body.appendParagraph(
"Standard: CGIAR / World Bank Qualitative Evidence Protocol  |  Generated: " +
new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
);
metaPara.editAsText().setFontSize(9.5).setForegroundColor("#555555").setItalic(true);
metaPara.setSpacingAfter(14);
const h1 = body.appendParagraph("1. Top 10 Executive Highlights");
h1.setHeading(DocumentApp.ParagraphHeading.HEADING2);
h1.editAsText().setForegroundColor("#1B365D").setBold(true);
h1.setSpacingBefore(6).setSpacingAfter(8);
const highlights = Array.isArray(brief.highlights) ? brief.highlights : [];
highlights.forEach(function (item, idx) {
const p = body.appendParagraph("");
p.setLineSpacing(1.25).setSpacingAfter(7);
p.appendText((idx + 1) + ". " + (item.lead || "Highlight") + ": ")
.setBold(true).setForegroundColor("#111111").setFontSize(10.5);
p.appendText(item.detail || "")
.setBold(false).setForegroundColor("#222222").setFontSize(10.5);
});
const h2 = body.appendParagraph("2. Strategic Recommendations & Field Verification Checklists");
h2.setHeading(DocumentApp.ParagraphHeading.HEADING2);
h2.editAsText().setForegroundColor("#1B365D").setBold(true);
h2.setSpacingBefore(14).setSpacingAfter(8);
const bgColors = {
"Positive": "#EBF5EE",
"High": "#FFF8E6",
"Critical": "#FDEDEC"
};
const recs = Array.isArray(brief.recommendations) ? brief.recommendations : [];
recs.forEach(function (rec) {
const box = body.appendParagraph("");
box.setSpacingBefore(8).setSpacingAfter(4).setLineSpacing(1.25);
box.setBackgroundColor(bgColors[rec.risk_level] || "#F4F6F9");
box.appendText("  " + (rec.title || "") + "  ")
.setBold(true).setFontSize(11).setForegroundColor("#1B365D");
const summaryP = body.appendParagraph(rec.action_summary || "");
summaryP.setLineSpacing(1.25).setSpacingAfter(5);
summaryP.editAsText().setFontSize(10.5).setForegroundColor("#222222");
const checklist = Array.isArray(rec.checklist) ? rec.checklist : [];
checklist.forEach(function (chk) {
const li = body.appendListItem(chk);
li.setGlyphType(DocumentApp.GlyphType.SQUARE_BULLET);
li.setLineSpacing(1.2).setSpacingAfter(4);
li.editAsText().setFontSize(10).setForegroundColor("#222222");
});
});
doc.saveAndClose();
Logger.log("Formatted Executive Brief saved for NotebookLM: " + doc.getUrl());
}
// ==========================================
// 7. RESILIENT GEMINI API HELPER (AUTO-RETRY + MODEL ROUTING)
// ==========================================
function safeParseJson(rawText, fallbackValue) {
  let cleaned = String(rawText || "").trim();
  const firstBrace = cleaned.indexOf("{");
  const firstBracket = cleaned.indexOf("[");
  let start = -1;

  if (firstBrace !== -1 && firstBracket !== -1) {
    start = Math.min(firstBrace, firstBracket);
  } else {
    start = Math.max(firstBrace, firstBracket);
  }

  if (start === -1) return fallbackValue;
  const lastChar = cleaned.charAt(start) === "[" ? "]" : "}";
  const end = cleaned.lastIndexOf(lastChar);
  if (end <= start) return fallbackValue;

  cleaned = cleaned.slice(start, end + 1);

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    Logger.log("safeParseJson fallback used: " + err.message);
    return fallbackValue;
  }
}

function callGeminiWithRetry(promptText, expectJson, fallbackValue, runStats) {
  // 1. Guard against empty prompts (prevents HTTP 400 INVALID_ARGUMENT)
  if (!promptText || String(promptText).trim() === "") {
    Logger.log("Skipping Gemini call: empty promptText received.");
    return expectJson
      ? JSON.stringify(fallbackValue !== undefined ? fallbackValue : {})
      : "";
  }

  // 2. Order models starting with the active dropdown selection
  const selectedLabel = (typeof getSelectedModelLabel === "function")
    ? getSelectedModelLabel()
    : CONFIG.DEFAULT_PRIMARY_MODEL;
  const primaryModel = (CONFIG.MODELS && CONFIG.MODELS[selectedLabel]) || "gemini-4-hydrogen";

  const modelCatalog = [
    { label: "4 (Hydrogen)", id: (CONFIG.MODELS && CONFIG.MODELS["4 (Hydrogen)"]) || "gemini-4-hydrogen" },
    { label: "3.6",          id: (CONFIG.MODELS && CONFIG.MODELS["3.6"])          || "gemini-3.6-flash" },
    { label: "3.5",          id: (CONFIG.MODELS && CONFIG.MODELS["3.5"])          || "gemini-3.5-flash-lite" }
  ];

  // Put user-selected primary model first, followed by backup models
  const orderedModels = modelCatalog
    .filter(function(m) { return m.id === primaryModel; })
    .concat(modelCatalog.filter(function(m) { return m.id !== primaryModel; }));

  const host = ["generativelanguage", "googleapis", "com"].join(".");
  const activeApiKey = groundAiSetting_("GEMINI_API_KEY");

  const payload = {
    contents: [{ parts: [{ text: String(promptText) }] }],
    generationConfig: expectJson ? { responseMimeType: "application/json" } : {}
  };

  for (let m = 0; m < orderedModels.length; m++) {
    const currentModel = orderedModels[m];
    const url =
      "https://" +
      host +
      "/v1beta/models/" +
      currentModel.id +
      ":generateContent";

    const response = UrlFetchApp.fetch(url, {
      method: "post",
      headers: { "x-goog-api-key": activeApiKey },
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    const code = response.getResponseCode();
    const text = response.getContentText();

    if (code === 200) {
      const data = safeParseJson(text, null);
      const candidates = data && Array.isArray(data.candidates) ? data.candidates : [];
      const firstCand = candidates.length > 0 ? candidates[0] : null;
      const parts = firstCand && firstCand.content && Array.isArray(firstCand.content.parts)
        ? firstCand.content.parts
        : [];
      const reply = parts.length > 0 && parts[0].text ? parts[0].text : "";

      if (reply) {
        // Record exact model executed & whether fallback occurred
        if (runStats) {
          if (runStats.modelsUsed) runStats.modelsUsed.add(currentModel.label);
          if (m > 0) runStats.fallbackTriggered = true;
        }
        return reply;
      }
    } else if (code === 503 || code === 429 || code === 404) {
      Logger.log(currentModel.label + " (" + currentModel.id + ") unavailable (" + code + "), switching to backup model...");
      if (runStats) runStats.fallbackTriggered = true;
      Utilities.sleep(1200 + Math.floor(Math.random() * 800));
    } else {
      throw new Error("Gemini API error (" + code + ")");
    }
  }

  return expectJson
    ? JSON.stringify(fallbackValue !== undefined ? fallbackValue : {})
    : "";
}
// ==========================================
// 8. AUTO-REFRESH LIVE DASHBOARD FORMULAS
// ==========================================
function refreshDashboardFormulas(ss) {
const dash = ss.getSheetByName("Dashboard");
if (!dash) return;
const blocks = ["Block A", "Block B", "Block C", "Block D"];
blocks.forEach(function (blockName, idx) {
const r = 5 + idx;
dash.getRange(r, 1).setValue(blockName);
dash.getRange(r, 3).setFormula("=COUNTIF(Master_Data!$B$2:$B, A" + r + ")");
dash.getRange(r, 4).setFormula("=IFERROR(C" + r + "/B" + r + ", 0)");
dash.getRange(r, 5).setFormula("=SUMIF(Master_Data!$B$2:$B, A" + r + ", Master_Data!$F$2:$F)");
dash.getRange(r, 6).setFormula('=COUNTIFS(Master_Data!$B$2:$B, A' + r + ', Master_Data!$H$2:$H, "Yes")');
dash.getRange(r, 7).setFormula('=COUNTIFS(Master_Data!$B$2:$B, A' + r + ', Master_Data!$G$2:$G, "Yes")');
dash.getRange(r, 8).setFormula("=IFERROR(G" + r + "/C" + r + ", 0)");
dash.getRange(r, 9).setFormula('=COUNTIFS(Master_Data!$B$2:$B, A' + r + ', Master_Data!$I$2:$I, "Active")');
});
dash.getRange(9, 2).setFormula("=SUM(B5:B8)");
dash.getRange(9, 3).setFormula("=SUM(C5:C8)");
dash.getRange(9, 4).setFormula("=IFERROR(C9/B9, 0)");
dash.getRange(9, 5).setFormula("=SUM(E5:E8)");
dash.getRange(9, 6).setFormula("=SUM(F5:F8)");
dash.getRange(9, 7).setFormula("=SUM(G5:G8)");
dash.getRange(9, 8).setFormula("=IFERROR(G9/C9, 0)");
dash.getRange(9, 9).setFormula("=SUM(I5:I8)");
}
