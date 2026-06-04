# 🚀 Windows Quick Start - Hyperliquid AI Trading Dashboard

## 📋 Übersicht

Dieses Dokument erklärt, wie du das Hyperliquid AI Trading Dashboard auf Windows mit einem einfachen Doppelklick startest.

## ✅ Voraussetzungen

Installiere diese Programme einmalig:

1. **Node.js** (18+): https://nodejs.org/
2. **Docker Desktop**: https://www.docker.com/products/docker-desktop
3. **Git** (optional): https://git-scm.com/

Überprüfe die Installation:
```bash
node --version
docker --version
```

## 🎯 Schnellstart (3 Schritte)

### Schritt 1: Setup (einmalig)

1. Öffne den Projektordner
2. Doppelklick auf **`setup.bat`**
3. Warte, bis das Fenster "Setup abgeschlossen!" zeigt
4. Drücke eine Taste zum Schließen

**Was macht setup.bat?**
- Überprüft Node.js und Docker
- Installiert npm-Abhängigkeiten
- Erstellt `.env.local` Konfiguration
- Startet Docker-Container (PostgreSQL, Alpaca MCP)

### Schritt 2: Dashboard starten

1. Doppelklick auf **`start.bat`**
2. Warte ~30 Sekunden, bis "Dashboard wird gestartet..." erscheint
3. Öffne im Browser: **http://localhost:3000**

**Was macht start.bat?**
- Startet Docker-Container
- Startet das Node.js Backend
- Öffnet automatisch das Dashboard

### Schritt 3: Hyperliquid MCP verbinden

1. Im Dashboard: **Settings → MCP Servers**
2. Gib deine Hyperliquid MCP-URL ein: `http://localhost:3001` (oder deine externe URL)
3. Klicke "Test Connection"
4. Sollte "✓ Connected" zeigen

## 🔐 Authentifizierung

### Option A: Mit Manus Account (Standard)

Das Dashboard verbindet sich mit Manus OAuth. Du meldest dich mit deinem Manus-Konto an.

**Voraussetzung:** Internet-Verbindung zu `https://api.manus.im`

### Option B: Lokale Entwicklung (Dev Mode)

Für echte lokale Entwicklung ohne Internet:

1. Öffne `.env.local`
2. Ändere `DEV_MODE=false` zu `DEV_MODE=true`
3. Speichere die Datei
4. Starte `start.bat` neu

**Dev Mode:**
- Keine Manus OAuth nötig
- Automatischer Login als "Developer"
- Perfekt für lokale Tests

## 🛑 Dashboard stoppen

**Option 1:** Im Terminal `Ctrl+C` drücken

**Option 2:** Doppelklick auf **`stop.bat`**

Die Container bleiben bestehen, die Daten bleibt erhalten.

## 🔄 Alles zurücksetzen

**Warnung:** Alle Datenbankdaten werden gelöscht!

1. Doppelklick auf **`reset.bat`**
2. Bestätige mit `j`
3. Warte, bis "Reset abgeschlossen!" erscheint
4. Führe `setup.bat` aus, um neu zu starten

## 📁 Dateistruktur

```
hyperliquid-trading-dashboard/
├── setup.bat              ← Einmalig ausführen
├── start.bat              ← Dashboard starten
├── stop.bat               ← Dashboard stoppen
├── reset.bat              ← Alles zurücksetzen
├── .env.local             ← Konfiguration (wird erstellt)
├── docker-compose.yml     ← Docker-Services
└── ...
```

## 🔧 Konfiguration (.env.local)

Nach `setup.bat` wird `.env.local` erstellt. Wichtige Einstellungen:

```bash
# Dev Mode (lokal ohne Manus OAuth)
DEV_MODE=false          # Ändern zu "true" für lokale Entwicklung
DEV_USER_NAME=Developer # Dein Name im Dev Mode

# MCP Servers
HYPERLIQUID_MCP_URL=http://localhost:3001  # Deine Hyperliquid MCP
ALPACA_MCP_URL=http://localhost:3002       # Alpaca MCP (Docker)

# API Keys (optional)
HYPERLIQUID_API_KEY=your_key_here
HYPERLIQUID_API_SECRET=your_secret_here
```

## 🐛 Troubleshooting

### Problem: "Docker ist nicht installiert"

**Lösung:**
1. Lade Docker Desktop herunter: https://www.docker.com/products/docker-desktop
2. Installiere und starte Docker Desktop
3. Führe `setup.bat` erneut aus

### Problem: "Port 3000 already in use"

**Lösung:**
```bash
# Finde den Prozess, der Port 3000 nutzt
netstat -ano | findstr :3000

# Beende den Prozess (ersetze PID mit der Nummer)
taskkill /PID <PID> /F
```

### Problem: "Cannot connect to Docker daemon"

**Lösung:**
1. Öffne Docker Desktop
2. Warte, bis Docker vollständig geladen ist
3. Führe `start.bat` erneut aus

### Problem: "Database connection refused"

**Lösung:**
```bash
# Überprüfe, ob PostgreSQL läuft
docker ps

# Sollte zeigen: "trading-dashboard-db" mit Status "Up"
# Falls nicht, führe setup.bat erneut aus
```

### Problem: "Dashboard lädt nicht"

**Lösung:**
1. Öffne Browser-Konsole: `F12`
2. Überprüfe die Fehler
3. Überprüfe die Logs: `docker-compose logs -f`
4. Starte neu: `stop.bat` → `start.bat`

## 📊 Dashboard Features

Nach dem Start kannst du:

- **Dashboard:** Live-Performance-Metriken, P&L-Charts, Agenten-Status
- **Strategies:** Neue Strategien erstellen und backtesten
- **Agents:** KI-Agenten starten und überwachen
- **Trades:** Trade-Historie anzeigen
- **Settings:** API-Keys und MCP-Server konfigurieren

## 🎯 Nächste Schritte

1. **Hyperliquid MCP verbinden:** Settings → MCP Servers
2. **Erste Strategie erstellen:** Strategies → New Strategy
3. **Backtest durchführen:** Wähle Strategie → Run Backtest
4. **Agenten starten:** Agents → Wähle Agent → Start

## 📚 Weitere Ressourcen

- **Vollständige Dokumentation:** `LOCAL_DEVELOPMENT_GUIDE.md`
- **API-Key Setup:** `API_KEYS_SETUP.md`
- **Docker Setup:** `DOCKER_SETUP.md`

## ❓ Fragen?

Überprüfe:
1. Die Logs: `docker-compose logs -f`
2. Die Konfiguration: `.env.local`
3. Die Docker-Container: `docker ps`

Viel Erfolg! 🚀
