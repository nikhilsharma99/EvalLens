# Running checks

After setup, run powershell -NoProfile -ExecutionPolicy Bypass -File .\test.ps1. Close any prior test server on port 8149. The script runs Ruff, Pytest with coverage, Vitest with React Testing Library, Vite and Playwright. Chrome must be installed locally. CI uses Playwright Chromium.

Run python e2e.py from an activated environment with Node on PATH to isolate browser tests. Set SHOTS=1 to regenerate the images under docs/screenshots. The runner launches a disposable server, uses a temporary database and disables Gemini. Backend tests override DB before importing app. Do not point test utilities at a working database.

For a new metric add exact, partial, missing and adversarial examples. Check its weight in isolation and in combination. Include an example where a reviewer should disagree. Reproduce failures using the saved input and model identifier.
