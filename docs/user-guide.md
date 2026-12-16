# User guide

For a first run, open Try a translation test in Documentation. It takes you through a French currency error and a Polish directions check without an API key.

## Create a case

In Test library, choose New case. Add the source, prompt and expected result. If you also supply a reference answer, scoring uses that answer. Attach a PNG, JPEG or MP4 under 3.7 MB if the case requires media.

To import cases, start with an exported JSON or CSV file. Each row needs a title and feature. Imports add cases without replacing existing ones. One invalid row rejects the entire batch.

## Choose a response

Manual uses the text you paste. Replay copies the expected result. Challenge uses the alternative response saved with the case. Gemini sends the prompt, source and attachments to Google after confirmation.

## Run a suite

Full suite runs every case. Regression suite runs filtered cases tagged regression. Retry failed checks the latest result for each filtered case. Cancel pending lets the current run finish.

## Review a failure

Compare the highlighted words with the source. Check names, amounts, dates and negation. Add a verdict, a preference from 1 to 5 and a reason. Saving another review replaces the previous decision.

Choose File defect to record the failure. In Defects, add evidence and mark the ticket for retesting. Rerun the same case after the fix and record the result before closing or reopening the ticket.

## Compare responses

Give each model a distinct name and version. Keep the prompt, reference and weights constant. Review each response to record a preference.

## Export and back up

Reports use the full filtered selection. CSV and JSON include chart data. Use Print / PDF for rendered charts. Review exports for sensitive information before sharing.

Stop the server before copying lens.db. Reset demo restores sample records and keeps your own runs and edits.
