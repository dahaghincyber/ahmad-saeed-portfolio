@echo off
setlocal
cd /d "%~dp0"
title Ahmad Saeed - Offline Preview

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js is required to preview this site offline.
  echo Install Node.js from https://nodejs.org and run this file again.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo.
  echo Dependencies are missing. Installing them once may require internet...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

if not exist "out\index.html" (
  echo.
  echo Building the static site...
  call npm run build
  if errorlevel 1 (
    echo.
    echo Build failed. See the messages above.
    pause
    exit /b 1
  )
)

echo.
echo Starting offline preview at http://localhost:3456
echo The browser will open in a moment. Press Ctrl+C to stop.
echo.

start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:3456'"
node scripts\serve-offline.mjs

if errorlevel 1 (
  echo.
  echo The preview server stopped with an error.
  pause
)
