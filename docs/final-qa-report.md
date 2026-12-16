# Test results

## Current regression checks

The Windows run passed all 112 tests (90 backend, 7 frontend and 15 browser tests) with 97.74% backend statement coverage (303 of 310 statements). Each demo case now has a distinct incorrect candidate. The tests verify that none of those 75 candidates passes automatically.

## Version 1.1 baseline

[Ubuntu run for dea8451](https://github.com/nikhilsharma99/EvalLens/actions/runs/49867165133) · [Current build](https://github.com/nikhilsharma99/EvalLens/actions/workflows/check.yml)

| Suite | Windows | Ubuntu |
| --- | ---: | ---: |
| Pytest | 87 passed | 87 passed |
| Vitest | 7 passed | 7 passed |
| Playwright | 14 passed | 14 passed |

All 108 tests passed. Backend statement coverage was 97.54% (277 of 284 statements). The 75 example cases are separate from the automated tests.

## Regression checks

The database upgrade preserved a case through two restarts. Browser tests covered all ten pages at widths from 390 to 1920 pixels, including filing a defect, retesting it and closing it.

A previous Ubuntu run timed out during a series of downloads. Each report now opens in a separate browser context. Tests check the CSV and JSON filenames and report contents, then reopen the printed PDF.

## Scope

The tests use synthetic data and mocked provider errors. They do not measure a live model’s accuracy. Docker startup and live Gemini requests were outside this run.
