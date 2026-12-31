# Ground AI configuration

Open the bound Apps Script project's **Project Settings** and add these under **Script Properties**. Values belong in the project only. Never paste credentials into a repository file, issue, or pull request.

| Property | Value |
|---|---|
| GEMINI_API_KEY | A new key for the Gemini API |
| QUANT_FOLDER_ID | Google Drive folder ID for the source spreadsheets |
| NOTES_FOLDER_ID | Google Drive folder ID for the field notes |
| REPORT_FOLDER_ID | Google Drive folder ID for the generated reports |

Use a replacement key from [Google AI Studio](https://aistudio.google.com/app/apikey). Verify the workflow and then revoke the old key. Limit access to project editors you trust. The script reads the key at runtime and sends it in the request header.

The change in GitHub does not update a separately deployed Apps Script project. Apply the corresponding code in Apps Script after configuring the properties.
