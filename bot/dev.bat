@echo off
title Toothless Bot - Avvio con Nodemon
echo ========================================
echo   TOOTHLESS BOT - MODALITA' DEV
echo ========================================
echo.
echo Il bot si riavviera' automaticamente
echo quando modifichi i file.
echo.

cd /d "%~dp0"

npx nodemon index.js

pause
