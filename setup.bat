@echo off
REM ============================================================================
@echo off
REM ============================================================================
REM Hyperliquid AI Trading Dashboard - Setup Script
REM ============================================================================
REM Dieses Script installiert alle Abhängigkeiten und startet die Docker-Container
REM Führe dieses Script nur einmalig aus, bevor du start.bat verwendest
REM ============================================================================

setlocal enabledelayedexpansion
cd /d "%~dp0"

echo.
echo ============================================================================
echo  Hyperliquid AI Trading Dashboard - Setup
echo ============================================================================
echo.

REM Überprüfe, ob Node.js installiert ist
echo [1/5] Ueberprueffe Node.js Installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: Node.js ist nicht installiert!
    echo Bitte lade Node.js herunter: https://nodejs.org/
    echo.
    pause
    exit /b 1
)
echo OK Node.js gefunden: 
node --version

REM Überprüfe, ob Docker installiert ist
echo.
echo [2/5] Ueberprueffe Docker Installation...
docker --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: Docker ist nicht installiert!
    echo Bitte lade Docker Desktop herunter: https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)
echo OK Docker gefunden:
docker --version

REM Überprüfe, ob Docker Compose installiert ist
echo.
echo [3/5] Ueberprueffe Docker Compose Installation...
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: Docker Compose ist nicht installiert!
    echo Bitte aktualisiere Docker Desktop auf die neueste Version.
    echo.
    pause
    exit /b 1
)
echo OK Docker Compose gefunden:
docker-compose --version

REM Installiere Node-Abhängigkeiten
echo.
echo [4/5] Installiere Node.js Abhaengigkeiten...
echo Dies kann einige Minuten dauern...
call npm install
if errorlevel 1 (
    echo.
    echo ERROR: npm install fehlgeschlagen!
    echo.
    pause
    exit /b 1
)
echo OK Abhaengigkeiten installiert

REM Erstelle .env.local falls nicht vorhanden
echo.
echo [5/5] Konfiguriere Umgebungsvariablen...
if not exist ".env.local" (
    echo Erstelle .env.local...
    (
        echo # Database - PostgreSQL
        echo DATABASE_URL=postgresql://trading_user:trading_password@localhost:5432/trading_dashboard
        echo.
        echo # Authentication - Manus OAuth
        echo JWT_SECRET=your_local_jwt_secret_key_min_32_chars_long
        echo OAUTH_SERVER_URL=https://api.manus.im
        echo VITE_OAUTH_PORTAL_URL=https://portal.manus.im
        echo.
        echo # Dev Mode - lokale Authentifizierung ohne Manus OAuth
        echo DEV_MODE=true
        echo DEV_USER_ID=dev-user-123
        echo DEV_USER_NAME=Developer
        echo DEV_USER_EMAIL=dev@example.com
        echo.
        echo # MCP Servers
        echo HYPERLIQUID_MCP_URL=http://localhost:3001
        echo ALPACA_MCP_URL=http://localhost:3002
        echo.
        echo # API Keys - optional fuer MCP-Server
        echo HYPERLIQUID_API_KEY=
        echo HYPERLIQUID_API_SECRET=
        echo ALPACA_API_KEY=
        echo ALPACA_SECRET_KEY=
        echo.
        echo # Node Environment
        echo NODE_ENV=development
    ) > .env.local
    echo OK .env.local erstellt
) else (
    echo OK .env.local existiert bereits
)

REM Starte Docker-Container
echo.
echo Starte Docker-Container...
docker-compose up -d
if errorlevel 1 (
    echo.
    echo ERROR: Docker-Container konnten nicht gestartet werden!
    echo Überprüfe die Docker-Logs: docker-compose logs
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================================================
echo  Setup abgeschlossen! ✓
echo ============================================================================
echo.
echo Naechste Schritte:
echo   1. Oeffne .env.local und fuelle die API-Keys aus (optional)
echo   2. Fuehre start.bat aus, um das Dashboard zu starten
echo.
echo Weitere Befehle:
echo   - start.bat   : Dashboard starten
echo   - stop.bat    : Container stoppen
echo   - reset.bat   : Container löschen und neu starten
echo.
pause
echo  Setup abgeschlossen! ✓
echo ============================================================================
echo.
echo Naechste Schritte:
echo   1. Oeffne .env.local und fuelle die API-Keys aus (optional)
echo   2. Fuehre start.bat aus, um das Dashboard zu starten
echo.
echo Weitere Befehle:
echo   - start.bat   : Dashboard starten
echo   - stop.bat    : Container stoppen
echo   - reset.bat   : Container loeschen und neu starten
echo.
pause
