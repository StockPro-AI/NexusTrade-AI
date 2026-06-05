@echo off
REM ============================================================================
REM Hyperliquid AI Trading Dashboard - Stop Script
REM ============================================================================
REM Dieses Script stoppt alle Docker-Container
REM ============================================================================

setlocal enabledelayedexpansion
cd /d "%~dp0"

echo.
echo ============================================================================
echo  Hyperliquid AI Trading Dashboard - Stopping...
echo ============================================================================
echo.

REM Überprüfe, ob Docker läuft
docker ps >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker laeuft nicht!
    echo.
    pause
    exit /b 1
)

REM Stoppe die Container
echo Stoppe Docker-Container...
docker-compose stop

if errorlevel 1 (
    echo.
    echo ERROR: Container konnten nicht gestoppt werden!
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================================================
echo  Container gestoppt OK
echo ============================================================================
echo.
echo Die Container sind gestoppt, aber die Daten bleiben erhalten.
echo Fuehre start.bat aus, um das Dashboard wieder zu starten.
echo.
pause
