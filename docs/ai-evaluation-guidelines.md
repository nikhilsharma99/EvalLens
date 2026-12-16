# Evaluation guidelines

Start with a trusted answer and a precise criterion. Separate errors in facts, language and instruction following. Ask a proficient speaker to verify local usage, politeness and gender. The synthetic reference translations are examples without independent linguistic certification.

## Deterministic evidence

The score is the sum of metric percentages times their enabled weights divided by the sum of available weights. The view marks excluded metrics. The default assigns ROUGE-1 F1 a weight of 4, coverage 2, numbers 4 and chrF 1 (4 for translation). Never interpret this value as a calibrated confidence.

- Exact equality compares stored strings after API trimming. Formatting differences can fail it.
- Normalization applies Unicode NFC, case folding and tokenization. Case distinctions can matter and Indic combining marks can split into separate tokens.
- Coverage counts matched reference token occurrences divided by reference length. Extra claims do not reduce recall.
- ROUGE-1 F1 balances unigram precision and recall. Reordered arguments can retain a perfect bag of words.
- Character F1 averages n-gram F1 through order six. The chrF variant removes whitespace and combines mean precision and recall at beta 2. Both reward spelling overlap even when meanings differ.
- Numbers compares sorted patterns for digits, dates, times and selected currencies. Lexical v2 includes leading plus and minus signs. Locale formatting, conversions and associations between amounts and people require inspection.
- Names uses capitalized Latin words. It misses scripts without capitalization and may include sentence starters. It is disabled by default.

## Decision and escalation

For instruction following, Lexical v2.1 requires an exact match for automatic acceptance. A normalized match with different capitalization or spacing goes to review unless the score already falls below the threshold. For example, BerLin cannot automatically pass a request for lowercase text.

Missing references, no usable weights and mandatory review trigger Needs Review. Otherwise a numeric discrepancy or score below threshold fails. For other features, a normalized match at or above the threshold passes automatically. Remaining outputs go to review. A failed paraphrase may still be correct.

Inspect additions for possible unsupported claims and omissions for lost context. Highlighting indicates literal word differences. Check facts against the source, including entity roles and dates. Evaluate grammar, fluency, semantics, completeness, register and instruction adherence manually. Similarity cannot prove truth. Rate preference from 1 (unusable) to 5 (ready), record evidence and select a verdict. Gemini generates candidates only. No automated judge or embeddings are used.
