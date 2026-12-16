# EvalLens – Generative AI Quality & Evaluation Platform

[![Verify EvalLens](https://github.com/nikhilsharma99/EvalLens/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/nikhilsharma99/EvalLens/actions/workflows/check.yml)

EvalLens helps QA engineers compare model responses, investigate errors and retest defects across English, German, Hindi, Gujarati and Marathi. The offline demo runs without an API key.

**75 AI scenarios** across nine categories · **108 automated checks** · **97.54% backend statement coverage** in the [Windows verification run](FINAL_QA_REPORT.md)

**Python · FastAPI · SQLite · React · Playwright** — [Installation](INSTALLATION.md) · [Evaluation methods](AI_EVALUATION_GUIDELINES.md) · [Test inventory](TEST_CASES.md)

![Evaluation overview](docs/screenshots/overview.png)

## A failure you can reproduce

In **T-014**, the German reference says `Zahlen Sie €45`. The simulated candidate says `Zahlen Sie $45`. The wording looks close and the ROUGE-1 F1 score is 75%, but the currency changed. With default translation weights, EvalLens returns **Fail (52.6/100)** and highlights the discrepancy.

[Compare the two responses](docs/screenshots/comparison.png) · [Try this case locally](#try-a-failure-in-two-minutes)

## What you can verify

| Workflow | Evidence |
| --- | --- |
| Test a language feature | 75 cases across nine categories in five languages |
| Investigate a failure | Inspect numeric drift, missing words, metric weights and human decisions |
| Track regressions | Compare previous runs, file a deduplicated ticket and retest |
| Communicate risk | Six report views with printable charts and CSV or JSON data |

## Windows quick start

Install Python 3.13 x64. From the project root run

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```

Open http://127.0.0.1:8060. The first installation downloads dependencies and local Node 24. Subsequent demo runs work offline. To generate live candidates, configure GEMINI_API_KEY and GEMINI_MODEL in a private .env and restart. Google may charge for generation.

## Architecture

```mermaid
flowchart LR
  UI[React and Tailwind] --> API[FastAPI and Pydantic]
  API --> C[Manual and simulated responses]
  API --> G[Optional Gemini]
  C --> E[Python scoring]
  G --> E
  E --> DB[(SQLite via SQLAlchemy)]
  DB --> API
  API --> R[Recharts and report exports]
```

Vite builds the client. Weighted lexical checks include ROUGE-1 F1, chrF, token coverage and numeric preservation. The score measures agreement with a supplied reference. Native-language review and independent evidence remain essential for factual and linguistic decisions.

## Try a failure in two minutes

Run [setup and startup](INSTALLATION.md), then open [EvalLens](http://127.0.0.1:8060). In Test execution, search for Invoice amount. Select Challenge and run that row. Inspect the result, check the currency mismatch and file a defect. Repeating the same failure returns the existing ticket.

The initial workspace contains 75 cases, 162 simulated executions, reviewer examples and seven tickets. No paid credentials are required. Replay returns the expected string and Challenge injects a fixture error. Neither measures model capability.

![Dark theme defect board](docs/screenshots/defects.png)

## Screenshots and verification

[Playground](docs/screenshots/playground.png) | [Library](docs/screenshots/library.png) | [Results](docs/screenshots/results.png) | [Comparison](docs/screenshots/comparison.png) | [Reports](docs/screenshots/reports.png) | [Phone](docs/screenshots/mobile.png)

Run `powershell -NoProfile -ExecutionPolicy Bypass -File .\test.ps1` with Chrome installed. See the [QA report](FINAL_QA_REPORT.md) for measured results. GitHub Actions runs Ruff, Pytest, Vitest, a production build and Playwright on pushes and pull requests.

Future improvements include server-side pagination for larger collections, blinded reviewer comparisons and audited multilingual reference sets.

## Project map

- [User guide](USER_GUIDE.md) and [FAQ](FAQ.md)
- [Scoring](AI_EVALUATION_GUIDELINES.md) and [limitations](LIMITATIONS.md)
- [Architecture](ARCHITECTURE.md) and [API](API_DOCUMENTATION.md)
- [Test plan](TEST_PLAN.md), [cases](TEST_CASES.md), [testing](TESTING_GUIDELINES.md), [checklist](QA_CHECKLIST.md) and [bug template](BUG_REPORT_TEMPLATE.md)
- [Change log](CHANGELOG.md) and [implementation log](TASKS.md)

Keep this single-user application on loopback. Review exported reports for sensitive inputs before sharing.
