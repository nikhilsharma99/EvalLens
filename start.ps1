Set-Location $PSScriptRoot
if (!(Test-Path dist\index.html)) {throw 'Run setup.ps1 first'}
& .\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8060 --no-access-log
