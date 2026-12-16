$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if (!(Test-Path .venv\Scripts\python.exe)) {
 python -m venv .venv
 if ($LASTEXITCODE) {throw 'Python 3.13 required'}
}
$env:Path="$PSScriptRoot\.venv\Scripts;$env:Path"
python -m pip install -r requirements.txt nodejs-wheel==24.19.0
if ($LASTEXITCODE) {throw 'Python dependency installation failed'}
& .\.venv\Scripts\npm.exe ci --no-audit --no-fund
if ($LASTEXITCODE) {throw 'npm installation failed'}
& .\.venv\Scripts\npm.exe run build
if ($LASTEXITCODE) {throw 'Build failed'}
