# EvalLens 1.1 QA report

## Publication verification

The public main branch at `80fcc7d` matched all 54 tracked files in the local release. [GitHub Actions run 49864957259](https://github.com/nikhilsharma99/EvalLens/actions/runs/49864957259) passed on Ubuntu. An independent Windows rerun passed the same 108 checks with 97.54% backend statement coverage. The audit found stale publication notes and no missing tracked files.

## Local release assessment

Ready for local portfolio demonstration. The final Windows run completed 108 automated checks with 108 passed, zero failed and zero skipped. The 75 AI scenarios are a separate inventory. A fresh seed provides 162 simulated historical executions and seven defect examples.

| Suite | Passed | Main evidence |
|---|---:|---|
| Pytest |87|Scoring, provider failures, CRUD, persistence, migration and regression behavior|
| Vitest and React Testing Library |7|Fields, statuses, empty tables and import parsing|
| Playwright in Chrome |14|Ten routes, responsive layout, exports, review, comparison and ticket lifecycle|

Backend statement coverage reached **97.54%** across app.py, score.py and fixtures.py (277 of 284 statements). Ruff and pip check passed. The production build passed with nonfatal bundler warnings. The Windows setup script also completed in a separate workspace with a previously provisioned virtual environment and a clean npm installation.

## Findings and corrections

- Sign loss in quantity extraction could hide a reversal. Lexical v2 compares signed values. New cases also cover wrong names, negation, omissions, unsupported additions, incorrect images, instructions and long responses.
- Invalid, empty or oversized generated text now fails before persistence. Five malformed responses were injected without contacting Google.
- During the first expanded browser run, a route event cleared a newly selected result and a late save could redirect the user away from execution. The client now updates history directly and checks the active route before navigating after save. Both workflows passed the rerun.
- A version 2 SQLite index replaces a full Python scan for prior executions. Migration was exercised twice against an existing version 1 database. The live local database returned ok from its integrity check.
- Lists now render up to 25 rows at a time. Reports retain the entire selection. The browser suite parsed CSV and JSON and reopened PDF output for all six report types.
- npm audit initially reported three findings in test dependencies. Vite 8.4.4, Vitest 5.1.2 and jsdom 29.1.1 were installed with a refreshed lockfile. The subsequent npm audit reported zero findings.

## Visual review

The first UNSLOP review found an oversized phone sidebar and filter stack, crowded metric strings and unequal comparison columns. The final pass checked a slimmer phone rail, paired filters, visible demo disclosure, aligned metric grids, equal comparison columns and the dark board. Navigation checks detected no document overflow, failed HTTP responses or console errors at 1920×1080, 1440×900, 1366×768, 768×1024 and 390×844.

[Dashboard](docs/screenshots/overview.png) · [Phone](docs/screenshots/mobile.png) · [Playground](docs/screenshots/playground.png) · [Library](docs/screenshots/library.png) · [Results](docs/screenshots/results.png) · [Defects](docs/screenshots/defects.png) · [Comparison](docs/screenshots/comparison.png) · [Reports](docs/screenshots/reports.png)

## Limits

These tests sample workflows and do not exhaust every control combination, codec or accessibility technology. Chrome used synthetic data. Live Gemini and the Docker runtime were not exercised. No external deployment was performed. See [limitations](LIMITATIONS.md) for the trust model.
