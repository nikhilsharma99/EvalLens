$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path .venv\Scripts\python.exe)) {
    throw 'Missing Python environment. Run setup.ps1 first.'
}
$env:Path="$PSScriptRoot\.venv\Scripts;$env:Path"
ruff check .
if ($LASTEXITCODE) {throw 'Lint failed'}
python -m pytest --cov=app --cov=score --cov=fixtures --cov-fail-under=80
if ($LASTEXITCODE) {throw 'Backend tests failed'}
& .\.venv\Scripts\npm.exe test
if ($LASTEXITCODE) {throw 'Frontend tests failed'}
& .\.venv\Scripts\npm.exe run build
if ($LASTEXITCODE) {throw 'Build failed'}
python tests/e2e.py
if ($LASTEXITCODE) {throw 'Browser tests failed'}
