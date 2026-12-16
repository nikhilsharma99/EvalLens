# User guide

1. Filter Overview by UTC dates, language, feature or model. Runs determine pass rate. Inventory counts refer to the case library. Latency uses available times, including synthetic values when present.
2. Open Test library and edit a fixture, or choose New case. Save a copy before changing a baseline. Use Previous and Next for lists over 25 rows. Report tables keep every matching row for printing. CSV and JSON imports append records. Include title and feature. Use an exported JSON array to preserve nested data. A failed validation rejects the batch.
3. In Playground, provide source, prompt and trusted expected text. Reference answer takes precedence. Manual accepts pasted responses. Replay and Challenge are simulations. Gemini sends data to Google. PNG, JPEG and short MP4 uploads must fit under 3.7 MB.
4. Test execution processes one case at a time. Full suite covers the whole library. Regression suite uses filtered cases tagged regression. Retry failed uses the latest result per filtered case. Cancel pending leaves the current request and completed records intact.
5. Inspect Results. Review highlighted tokens, discrepancies and previous runs. Choose applicable rubric ratings, a 1–5 preference and a justification. A reviewer can override the computed decision. Saving again replaces the last review.
6. File a failure or enable automatic filing. In Defects open a ticket, add evidence and change its status. Record a resolution, rerun the case and close or reopen it.
7. Model comparison accepts two or more pasted outputs under a shared prompt. Use distinct model/version names. Inspect each to save preferences. Saved pairs also include simulated examples.
8. Select a report and filters, then export CSV or JSON or choose Print / PDF and Save as PDF. Use landscape for dense tables. Data files carry chart series. Browser printing renders the charts.
9. Settings stores weights per feature in the current browser. Reset replaces demo rows, retaining user-created and edited data. Stop the server before backing up lens.db.
