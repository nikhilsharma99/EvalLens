# Boundaries

- Designed for a trusted local user. No authentication, encryption at rest, role separation, audit ledger or concurrent editing protection. Never expose it publicly.
- Lists render 25 rows per page, but reports render every matching record. Full snapshots and inline media favor small corpora. Large attachments are duplicated into runs. The API limits POST requests to 12 MB and uploads are signature checked only. Use trusted files.
- Demo histories, latency and reviewer examples are synthetic. Saved pairs require manual inspection of versions, thresholds and weights. Release readiness summarizes historical filters and cannot authorize shipping.
- Lexical metrics cannot establish truth, equivalence, grammar, hallucination absence or native fluency. See AI_EVALUATION_GUIDELINES.md. Human judgments are subjective.
- Visual fixtures are schematic shapes. Video support depends on browser codec and model capability. No local inference model, Ollama adapter, embedding model or AI judge is bundled.
- PDF export uses browser printing. CSV and JSON contain series data. Large reports may need landscape orientation. CSV spreadsheet formula protection can prepend an apostrophe. Prefer JSON for exact round trips.
- Live Gemini calls and Docker execution require independent verification. GitHub Actions tests the offline workflows on Ubuntu without live credentials.
