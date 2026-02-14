@echo off
title Toothless Bot - Installazione Dipendenze
echo ========================================
echo       TOOTHLESS BOT - SETUP
echo ========================================
echo.
echo Installazione dipendenze in corso...
echo.

cd /d "%~dp0"

npm install

echo.
echo ========================================
echo   Installazione completata!
echo ========================================
echo.
echo Ora puoi avviare il bot con start.bat
echo.
pause
