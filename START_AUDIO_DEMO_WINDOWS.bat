@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==========================================
echo LFG Audio Demo - local development server
echo ==========================================
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is missing. Install Node.js 22.12+ or 24 LTS and reopen this terminal.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  echo Installing npm dependencies (internet required)...
  call npm ci
  if errorlevel 1 (
    echo npm ci failed. Please check network and run this file again.
    pause
    exit /b 1
  )
)
echo Open http://127.0.0.1:5173/ in Chrome once Vite is ready.
call npm run dev
pause
