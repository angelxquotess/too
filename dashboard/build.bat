@echo off
title Toothless Dashboard - Build
echo ========================================
echo   TOOTHLESS DASHBOARD - BUILD
echo ========================================
echo.
echo Creazione build di produzione...
echo.

cd /d "%~dp0"

npm run build

echo.
echo ========================================
echo   Build completata in /build
echo ========================================
echo.
pause
