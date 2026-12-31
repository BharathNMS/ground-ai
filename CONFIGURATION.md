# Ground AI configuration

Open the bound Apps Script project's **Project Settings** and add these under **Script Properties**. Values belong in the project only. Never paste credentials into a repository file, issue, or pull request.

| Property | Value |
|---|---|
| GEMINI_API_KEY | A new key for the Gemini API |
| QUANT_FOLDER_ID | Google Drive folder ID for the source spreadsheets |
| NOTES_FOLDER_ID | Google Drive folder ID for the field notes |
| REPORT_FOLDER_ID | Google Drive folder ID for the generated reports |
| VOICE_INBOX_FOLDER_ID | Optional Drive folder for incoming voice recordings |
| VOICE_ARCHIVE_FOLDER_ID | Optional Drive folder for processed recordings |

Use a replacement key from [Google AI Studio](https://aistudio.google.com/app/apikey). Verify the workflow and then revoke the old key. Limit access to project editors you trust. The script reads the key at runtime and sends it in the request header.

The change in GitHub does not update a separately deployed Apps Script project. Apply the corresponding code in Apps Script after configuring the properties.

For voice processing, use `Code.gs` with the functions in `modelrouting`. The lowercase `code.gs` is the alternative version without voice input. Load only one version into a project. You can remove the old local Secrets.gs once the replacement property is configured and verified.
