@echo off
setlocal
cd /d "%~dp0"
title C-START
echo.
echo   Starting C-START...
echo   A local browser window will open in a few seconds.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" %*
if errorlevel 1 (
    echo.
    echo   Server exited. Press any key to close this window.
    pause >nul
)