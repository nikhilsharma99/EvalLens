$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path .venv\Scripts\python.exe)) {
    python -m venv .venv
    if ($LASTEXITCODE) {throw 'Could not create the virtual environment.'}
}
$env:Path="$PSScriptRoot\.venv\Scripts;$env:Path"
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt nodejs-wheel==24.19.0
if ($LASTEXITCODE) {throw 'Python dependency installation failed'}
& .\.venv\Scripts\npm.exe ci --no-audit --no-fund
if ($LASTEXITCODE) {throw 'npm installation failed'}
& .\.venv\Scripts\npm.exe run build
if ($LASTEXITCODE) {throw 'Build failed'}
