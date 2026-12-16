# Installation

Use Python 3.13 x64 and Chrome on Windows. The installer provisions a project-local Node 24 runtime. Allow network access for the first installation. From PowerShell in the repository root run

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```

Open http://127.0.0.1:8060 and stop with Ctrl+C. Subsequent launches only need start.ps1. The server serves the compiled Vite application and API on one origin. Rebuild after changing JSX.

For Linux with Python 3.13 and Node 24.19 or later in the 24 series, create and activate a venv, then run

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
npm ci
npm run build
python -m uvicorn app:app --port 8060
```

Docker alternative: docker compose up --build. The named volume stores the database. Leave the volume intact when stopping the container.

## Optional Gemini

Copy .env.example to .env only if .env does not already exist. Supply GEMINI_API_KEY and a GEMINI_MODEL identifier available to your account. Restart and check Settings. Key presence does not verify model access. The browser asks before sending input, prompt and media. Direct API clients must control their own calls and billing. Use non-sensitive fixtures. No key is required to paste a response, replay cases or review reports.
