@echo off
title Toothless Bot - Avvio
echo ========================================
echo       TOOTHLESS BOT v2.0.0
echo ========================================
echo.

cd /d "%~dp0"

IF NOT EXIST "node_modules" (
    echo Dipendenze non trovate!
    echo Esegui prima install.bat
    echo.
    pause
    exit
)

IF NOT EXIST ".env" (
    echo File .env non trovato!
    echo Copia .env.example in .env e compila i valori
    echo.
    pause
    exit
)

echo Avvio bot in corso...
echo.
node index.js

IF %ERRORLEVEL% NEQ 0 (
    echo.
    echo ========================================
    echo   ERRORE! Il bot si e' arrestato.
    echo ========================================
    echo.
)

pause
