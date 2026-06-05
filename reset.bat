@echo off
REM ============================================================================
REM Hyperliquid AI Trading Dashboard - Reset Script
REM ============================================================================
REM Dieses Script stoppt und löscht alle Docker-Container und Volumes
REM WARNUNG: Alle Datenbankdaten werden geloescht!
REM ============================================================================

setlocal enabledelayedexpansion
cd /d "%~dp0"

echo.
echo ============================================================================
echo  Hyperliquid AI Trading Dashboard - Reset
echo ============================================================================
echo.
echo WARNUNG: Dieses Script wird alle Docker-Container und Volumes geloeschen!
echo Alle Datenbankdaten gehen verloren!
echo.
set /p confirm="Fortfahren? (j/n): "
if /i not "%confirm%"=="j" (
    echo Abgebrochen.
    exit /b 0
)

REM Überprüfe, ob Docker läuft
docker ps >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker laeuft nicht!
    echo.
    pause
    exit /b 1
)

REM Stoppe und lösche die Container
echo.
echo Stoppe und geloescht Docker-Container...
docker-compose down -v

if errorlevel 1 (
    echo.
    echo ERROR: Container konnten nicht geloescht werden!
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================================================
echo  Reset abgeschlossen OK
echo ============================================================================
echo.
echo Alle Container und Volumes wurden geloescht.
echo Fuehre setup.bat aus, um neu zu beginnen.
echo.
pause
