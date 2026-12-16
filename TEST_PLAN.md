# Test plan

Scope covers local evaluation from case creation through release reporting. Prioritize false passes on amounts and dates, deletion of user records, accidental billing, inaccessible controls and duplicate tickets.

Use isolated temporary SQLite databases. Exercise the five language fixtures, missing references, threshold boundaries, invalid uploads, provider errors, imports, historical comparisons, review overrides and dashboard filters. Validate browser navigation at 1920, 1440, 1366, 820, 768 and 390 pixels. Compare report rows against API data and reopen exports.

Exit gates are passing automated suites, at least 80% backend coverage, a successful production build and no uncaught navigation errors. Live provider and container verification are separate environment checks. Investigate every active critical defect before recommending a release.
