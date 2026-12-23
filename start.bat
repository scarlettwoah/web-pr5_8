@echo off
cd /d "%~dp0"
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8091') do taskkill /f /pid %%a >nul 2>&1
echo Starting server on http://localhost:8091 ...
start "" "http://localhost:8091/index.html"
python -m http.server 8091
