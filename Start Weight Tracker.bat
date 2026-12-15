@echo off
cd /d "%~dp0"
if exist "release\Weight-Tracker-Portable.exe" (
  start "" "release\Weight-Tracker-Portable.exe"
  exit /b 0
)
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
)
start "" /b npm start
