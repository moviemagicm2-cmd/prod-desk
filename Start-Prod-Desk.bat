@echo off
title Prod Desk
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js is not installed on this computer.
  echo  Install the LTS version from https://nodejs.org and then double-click this file again.
  echo.
  start "" https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo.
  echo  First start: downloading the parts Prod Desk needs. This takes a few minutes...
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo  The download failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

if not exist "dist\index.html" (
  echo.
  echo  Building Prod Desk...
  echo.
  call npm run build
  if errorlevel 1 (
    echo.
    echo  The build failed. See the messages above.
    pause
    exit /b 1
  )
)

echo.
echo  Prod Desk is starting. Your browser will open http://localhost:5173/app
echo  Keep this window open while you work. Close it to stop Prod Desk.
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul & start "" http://localhost:5173/app"
node server.mjs
pause
