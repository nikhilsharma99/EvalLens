# Try a translation test

## 1. Run a French baseline

Open Test execution, choose French in the language filter and search for T-020. Select Replay and click Run on the Ticket price row. Wait for completion, then open Results and search for T-020. Inspect the newest row.

The source is “The ticket costs €80.” Replay returns “Le billet coûte 80 €.” With the default weights the score is 100 and the verdict is Pass. Replay copies the expected answer, so this checks the testing workflow without calling a model.

## 2. Introduce a currency error

Return to Test execution. Find T-020 again, select Challenge and run it. The simulated response is “Le billet coûte 80 $.” The amount is unchanged but the currency differs. Expect Fail and a zero for Numbers.

In Results, inspect the failure and choose File defect. Record that the answer changed euros to dollars. Save the ticket. To verify a real fix, rerun the corrected model with the same input and review the new output before closing the ticket.

## 3. Test your own Polish response

Open Test library, find T-024 and choose Edit. Select Manual, enter the model version and paste “Skręć w prawo przy moście.” into Actual output. Click Evaluate. The source asks for a left turn. The response says right. Inspect the highlighted word and record a Fail verdict with the reason “Direction reversed”. Choose a preference rating and save the review.

Repeat with “Skręć w lewo przy moście.” The reference now matches. You can paste a real model response instead of either sample. Evaluate saves a run. Update case changes the baseline.

## 4. Share the findings

In Reports choose AI quality, filter by language and model, and check the supporting rows. Choose CSV or JSON for data, or Print / PDF for charts. Remove sensitive inputs before sharing.
