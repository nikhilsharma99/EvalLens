Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path .venv\Scripts\python.exe)) {
    throw 'Missing Python environment. Run setup.ps1 first.'
}
if (-not (Test-Path dist\index.html)) {throw 'Run setup.ps1 first'}
& .\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8060 --no-access-log
