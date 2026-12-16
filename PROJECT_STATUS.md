# EvalLens 1.1 release status

The local Windows build passed its release checks. The [QA report](FINAL_QA_REPORT.md) records the observed results. Remote publication and hosted CI have not been verified.

## Audit

- Reviewed the React client, FastAPI routes, fixture generator, scoring, API tests, browser suite, lockfiles, scripts and CI configuration. The backend serves the compiled client and private SQLite data from one loopback origin.
- Local history started with the existing staged project. The maintenance pass preserves the local database and migrates its schema in place. The database is excluded from distribution.
- Corrected the previous full-history lookup, unsigned quantity comparison, unvalidated generated candidates, mobile filter layout, crowded metric display and unbounded list rendering. Corrected route transitions after async actions.
- Removed stale package entry-point metadata. Separated build and testing dependencies from runtime dependencies. The release includes the lockfiles and local setup scripts.
- The demo includes original synthetic examples. Accurate linguistic and factual judgments still require people. The UI does not claim to detect all hallucinations.

## Outstanding verification

Live provider behavior, Docker startup and hosted Actions require external checks. The platform remains a single-user workbench. Server-side pagination, multi-user access controls and an independently reviewed translation set are future improvements.
