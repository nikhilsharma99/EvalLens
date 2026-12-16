# Architecture

```mermaid
flowchart LR
  UI[React] --> API[FastAPI]
  API --> Local[Manual or simulated response]
  API --> Gemini[Optional Gemini request]
  Local --> Score[Reference checks]
  Gemini --> Score
  Score --> DB[(SQLite)]
  DB --> API
```

The browser client lives in `src/`. The API, scoring functions and demo cases live in `app.py`, `score.py` and `fixtures.py`. The test suites share `tests/`.

React renders ten hash routes. Vite compiles Tailwind, Lucide, Recharts and local Inter fonts. FastAPI serves dist and JSON endpoints from one origin. Pydantic validates requests. SQLAlchemy Core manages SQLite transactions. The initial schema migration creates the records table and advances PRAGMA user_version to 1. Version 2 adds an index on kind, case, provider, model and descending record ID. The prior-run lookup reads one row. Back up the database before adding further version gates.

Each case, run and ticket has a typed ID and JSON snapshot. Deleting a case retains history. A run stores the provider, model, input, reference, method version, active weights and output. A transaction checks the prior same-case, provider and model decision before creating a result. A pass followed by failure is a regression. The defect transaction checks matching inputs and outputs to avoid duplicate tickets.

The provider registry maps Manual, Replay, Challenge and Gemini to candidate functions. Network generation precedes the write transaction. The sequential browser queue can stop pending requests. Stored results drive aggregate calculations and exports. A refresh reloads the full database snapshot.
