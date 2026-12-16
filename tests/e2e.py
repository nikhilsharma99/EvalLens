"""Serve a clean temporary SQLite workspace during browser tests."""

import os
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.request import urlopen

with tempfile.TemporaryDirectory() as tmp:
    env = dict(os.environ, DB=str(Path(tmp) / "flow.db"), GEMINI_API_KEY="")
    proc = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "app:app",
            "--port",
            "8149",
            "--no-access-log",
        ],
        env=env,
    )
    try:
        for i in range(60):
            if proc.poll() is not None:
                raise RuntimeError("Test server stopped")
            try:
                with urlopen("http://127.0.0.1:8149/api", timeout=2) as res:
                    if res.status == 200:
                        break
            except OSError:
                time.sleep(0.25)
        else:
            raise TimeoutError("Server startup failed")
        subprocess.run(
            ["node", "node_modules/@playwright/test/cli.js", "test", "--reporter=list"],
            check=True,
        )
    finally:
        proc.terminate()
        proc.wait(timeout=10)
