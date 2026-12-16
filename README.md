# EvalLens

[![Tests](https://github.com/nikhilsharma99/EvalLens/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/nikhilsharma99/EvalLens/actions/workflows/check.yml)

EvalLens is a local testing tool for language models. Save a prompt and a reference answer, compare responses across model versions, and track a failure through review and retesting.

## When a translation changes the bill

| Input | German reference | Simulated response |
| --- | --- | --- |
| Pay €45 | Zahlen Sie €45 | Zahlen Sie $45 |

Three of four tokens match. The currency changed, so EvalLens fails the response even if you lower the score threshold. A reviewer can inspect the difference, file a defect, and compare the next run with the original.

![Two responses to the same payment request, with the incorrect currency highlighted](docs/screenshots/comparison.png)

## Run locally

On Windows, install Python 3.13 and run these commands from the repository root in PowerShell.

```powershell
.\setup.ps1
.\start.ps1
```

Open [localhost on port 8060](http://127.0.0.1:8060). Setup downloads the dependencies once. For Linux, Docker, script execution settings and optional Gemini access, see [Installation](docs/installation.md).

To reproduce the example, open **Test execution**, search for **Invoice amount**, select **Challenge** and click **Run**. Open the latest failure in **Results**. With the default translation weights, the score is 52.6 out of 100.

Follow the [French and Polish walkthrough](docs/sample-test.md) to compare a correct translation with a currency error and export the result.

## Test library

The 75 cases cover English, German, French, Polish and Hindi. They include translation, summarization, question answering and image tasks. [Browse the cases](docs/test-cases.md) or [import your own](docs/user-guide.md).

Replay returns the expected answer. Challenge supplies a deliberate error. Both are simulations. To evaluate an actual model, paste its response or connect Gemini. The [scoring guide](docs/ai-evaluation-guidelines.md) explains when a reviewer needs to check meaning, tone or facts.

![Execution history, pass rate and quality trends for the demo dataset](docs/screenshots/overview.png)

## Development

FastAPI serves the React client and stores test history in SQLite. See the [architecture](docs/architecture.md) and [API reference](docs/api-documentation.md).

Run `.\test.ps1` on Windows with Chrome installed. The [test suite](docs/testing-guidelines.md) covers scoring, persistence, the interface and browser workflows. [Release results](docs/final-qa-report.md) list the tested environments and coverage.

EvalLens is intended for a single user on localhost. Review the [limitations](docs/limitations.md) before entering sensitive data.

## Future development

The next priorities are native-speaker review, blind model comparisons and faster history searches. See the [roadmap](docs/roadmap.md) for proposed changes and acceptance criteria.
