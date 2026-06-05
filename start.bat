@echo off
REM ============================================================================
REM Hyperliquid AI Trading Dashboard - Start Script
REM ============================================================================
REM Dieses Script startet das Dashboard mit allen Services
REM Doppelklick zum Ausführen
REM ============================================================================

setlocal enabledelayedexpansion
cd /d "%~dp0"

echo.
echo ============================================================================
echo  Hyperliquid AI Trading Dashboard - Starting...
echo ============================================================================
echo.

REM Überprüfe, ob .env.local existiert
if not exist ".env.local" (
    echo ERROR: .env.local nicht gefunden!
    echo Bitte führe zuerst setup.bat aus.
    echo.
    pause
    exit /b 1
)

REM Überprüfe, ob Docker läuft
echo [1/3] Ueberprueffe Docker...
docker ps >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker laeuft nicht!
    echo Bitte starten Sie Docker Desktop.
    echo.
    pause
    exit /b 1
)
echo OK Docker laeuft

REM Starte Docker-Container (falls nicht bereits laufen)
echo.
echo [2/3] Starte Docker-Container...
docker-compose up -d
if errorlevel 1 (
    echo ERROR: Docker-Container konnten nicht gestartet werden!
    echo.
    pause
    exit /b 1
)
echo OK Docker-Container laufen

REM Warte kurz, bis die Container bereit sind
echo.
echo [3/3] Warte auf Container-Startup (30 Sekunden)...
timeout /t 30 /nobreak >nul 2>&1

REM Starte das Backend
echo.
echo ============================================================================
echo  Dashboard wird gestartet...
echo ============================================================================
echo.
echo Backend laeuft auf: http://localhost:3000
echo Frontend laeuft auf: http://localhost:5173
echo.
echo Druecke Ctrl+C um das Dashboard zu stoppen
echo.

REM Starte npm dev
npm run dev
