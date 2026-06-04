# 🚀 Lokale Entwicklungsumgebung - Hyperliquid AI Trading Dashboard

## 📋 Übersicht

Dieses Dokument erklärt, wie du das Hyperliquid AI Trading Dashboard **lokal** mit Docker MCP-Servern entwickelst und testest. Die lokale Umgebung ermöglicht es dir, die KI-Agenten zu entwickeln, Strategien zu backtesten und die MCP-Server-Integration zu testen, bevor du in die Cloud deployest.

## 🏗️ Architektur der lokalen Umgebung

```
┌─────────────────────────────────────────────────────────────┐
│                    Dein Computer (Localhost)                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  React Frontend (Port 5173 / Dev Server)             │  │
│  │  - Dashboard, Strategien, Agenten, Trades            │  │
│  │  - Verbindet sich mit Backend über tRPC             │  │
│  └──────────────────────────────────────────────────────┘  │
│                          ↓                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Node.js Backend (Port 3000)                         │  │
│  │  - tRPC Server                                        │  │
│  │  - Express.js                                        │  │
│  │  - LLM Integration (Gemini/Claude)                   │  │
│  └──────────────────────────────────────────────────────┘  │
│         ↓              ↓              ↓                      │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │   MySQL DB   │ │ Hyperliquid  │ │   Alpaca     │        │
│  │  (Port 3306) │ │  MCP Server  │ │  MCP Server  │        │
│  │              │ │ (Port 3001)  │ │ (Port 3002)  │        │
│  │  Lokal oder  │ │              │ │              │        │
│  │  Docker      │ │  Docker      │ │  Docker      │        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
│                          ↓              ↓                    │
│                   ┌──────────────┐ ┌──────────────┐         │
│                   │ Hyperliquid  │ │   Alpaca     │         │
│                   │   (Testnet)  │ │ (Paper Trade)│         │
│                   └──────────────┘ └──────────────┘         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 Schritt 1: Voraussetzungen installieren

### 1.1 Docker & Docker Compose

**macOS/Windows:**
```bash
# Lade Docker Desktop herunter und installiere es
# https://www.docker.com/products/docker-desktop

# Überprüfe die Installation
docker --version
docker-compose --version
```

**Linux:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Docker Compose installieren
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Überprüfe
docker --version
docker-compose --version
```

### 1.2 Node.js & pnpm

```bash
# Node.js installieren (18+)
# https://nodejs.org/en/download/

# pnpm installieren
npm install -g pnpm

# Überprüfe
node --version
pnpm --version
```

### 1.3 MySQL (optional - für lokale DB)

Wenn du die Datenbank lokal (nicht in Docker) laufen lassen möchtest:

**macOS:**
```bash
brew install mysql
brew services start mysql
```

**Linux:**
```bash
sudo apt-get install mysql-server
sudo systemctl start mysql
```

**Windows:**
```bash
# Lade MySQL Installer herunter
# https://dev.mysql.com/downloads/mysql/
```

## 🔑 Schritt 2: API-Keys besorgen

### 2.1 Hyperliquid API-Keys

1. Gehe zu https://app.hyperliquid.com
2. Melde dich an oder erstelle ein Konto
3. Navigiere zu **Settings → API**
4. Erstelle einen neuen API-Key mit Berechtigungen:
   - Read: Kontostand, Positionen, Bestellungen, Trades
   - Write: Bestellungen platzieren/stornieren
5. Speichere den **API-Key** und das **Secret**

**Testnet (empfohlen für Entwicklung):**
```bash
# Hyperliquid Testnet
# https://testnet.hyperliquid.com
```

### 2.2 Alpaca API-Keys

1. Gehe zu https://alpaca.markets
2. Erstelle ein Konto oder melde dich an
3. Navigiere zu **Dashboard → API Keys**
4. Erstelle einen neuen API-Key
5. Wähle **Paper Trading** (für Tests)
6. Speichere den **API-Key** und das **Secret**

## 📁 Schritt 3: Projekt-Setup

### 3.1 Repository klonen

```bash
# Klone das Projekt
git clone https://github.com/StockPro-AI/Hyperliquid_AAI-Agents.git
cd hyperliquid-trading-dashboard

# Installiere Abhängigkeiten
pnpm install
```

### 3.2 MCP-Server klonen (neben dem Projekt)

```bash
# Gehe zum übergeordneten Verzeichnis
cd ..

# Klone Hyperliquid MCP-Server
git clone https://github.com/StockPro-AI/hyperliquid-mcp-server.git

# Klone Alpaca MCP-Server
git clone https://github.com/alpacahq/alpaca-mcp-server.git

# Überprüfe die Struktur
ls -la
# Sollte zeigen:
# hyperliquid-trading-dashboard/
# hyperliquid-mcp-server/
# alpaca-mcp-server/
```

### 3.3 Umgebungsvariablen konfigurieren

**Option A: Mit Docker (empfohlen)**

```bash
cd hyperliquid-trading-dashboard

# Erstelle .env.local für lokale Entwicklung
cat > .env.local << 'EOF'
# Database (Docker PostgreSQL)
DATABASE_URL=postgresql://trading_user:trading_password@localhost:5432/trading_dashboard

# Authentication (Manus OAuth - optional für lokale Tests)
JWT_SECRET=your_local_jwt_secret_key_min_32_chars_long
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# MCP Servers (lokal in Docker)
HYPERLIQUID_MCP_URL=http://localhost:3001
ALPACA_MCP_URL=http://localhost:3002

# API Keys (für die MCP-Server)
HYPERLIQUID_API_KEY=your_hyperliquid_api_key
HYPERLIQUID_API_SECRET=your_hyperliquid_api_secret
ALPACA_API_KEY=your_alpaca_api_key
ALPACA_SECRET_KEY=your_alpaca_secret_key

# Node Environment
NODE_ENV=development

# LLM Integration (optional)
GEMINI_API_KEY=your_gemini_api_key
EOF
```

**Option B: Mit lokaler MySQL**

```bash
# Erstelle .env.local
cat > .env.local << 'EOF'
# Database (lokal)
DATABASE_URL=mysql://root:password@localhost:3306/trading_db

# Andere Variablen wie oben...
EOF

# Erstelle die Datenbank
mysql -u root -p << 'EOF'
CREATE DATABASE trading_db;
CREATE USER 'trading_user'@'localhost' IDENTIFIED BY 'trading_password';
GRANT ALL PRIVILEGES ON trading_db.* TO 'trading_user'@'localhost';
FLUSH PRIVILEGES;
EOF
```

## 🐳 Schritt 4: Docker MCP-Server starten

### 4.1 Docker Compose starten

```bash
cd hyperliquid-trading-dashboard

# Starte alle Services (Hyperliquid MCP, Alpaca MCP, PostgreSQL)
docker-compose up -d

# Überprüfe den Status
docker-compose ps

# Output sollte zeigen:
# NAME                    STATUS
# hyperliquid-mcp-server  Up 2 minutes (healthy)
# alpaca-mcp-server       Up 2 minutes (healthy)
# trading-dashboard-db    Up 2 minutes (healthy)
```

### 4.2 MCP-Server testen

```bash
# Teste Hyperliquid MCP
curl http://localhost:3001/health

# Teste Alpaca MCP
curl http://localhost:3002/health

# Beide sollten eine JSON-Response zurückgeben:
# {"status":"ok","timestamp":"2026-06-04T..."}
```

### 4.3 Logs anzeigen

```bash
# Alle Logs in Echtzeit
docker-compose logs -f

# Nur Hyperliquid
docker-compose logs -f hyperliquid-mcp

# Nur Alpaca
docker-compose logs -f alpaca-mcp

# Nur Datenbank
docker-compose logs -f postgres
```

## 🚀 Schritt 5: Backend & Frontend starten

### 5.1 Datenbank initialisieren

```bash
cd hyperliquid-trading-dashboard

# Führe Drizzle-Migrationen durch
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# Überprüfe die Datenbank
psql postgresql://trading_user:trading_password@localhost:5432/trading_dashboard -c "\dt"
```

### 5.2 Backend starten

```bash
# Terminal 1: Backend
cd hyperliquid-trading-dashboard
pnpm run dev

# Output sollte zeigen:
# Server running on http://localhost:3000/
# [OAuth] Initialized with baseURL: https://api.manus.im
```

### 5.3 Frontend starten (optional, wenn nicht über Backend serviert)

```bash
# Terminal 2: Frontend (nur wenn du separate Vite Dev Server brauchst)
cd hyperliquid-trading-dashboard/client
pnpm run dev

# Output sollte zeigen:
# VITE v5.0.0 ready in 500 ms
# ➜  Local:   http://localhost:5173/
```

## 🌐 Schritt 6: Dashboard öffnen

```bash
# Öffne im Browser
http://localhost:3000/dashboard

# Oder wenn Frontend separat läuft:
http://localhost:5173/dashboard
```

## 🧪 Schritt 7: Lokale Tests durchführen

### 7.1 MCP-Server-Verbindung testen

```bash
# Führe das Test-Script aus
bash test-mcp-connections.sh

# Output sollte zeigen:
# ✓ Hyperliquid MCP Server: OK
# ✓ Alpaca MCP Server: OK
# ✓ Database Connection: OK
```

### 7.2 Vitest-Tests ausführen

```bash
# Alle Tests
pnpm test

# Nur spezifische Tests
pnpm test server/routers.test.ts

# Watch-Modus
pnpm test --watch
```

### 7.3 Manuelle Tests im Dashboard

1. **MCP-Server-Status überprüfen:**
   - Gehe zu Dashboard → MCP Server Status
   - Sollte zeigen: Hyperliquid (Online), Alpaca (Online), Data API (Online)

2. **Strategie erstellen:**
   - Gehe zu Strategies
   - Klicke "New Strategy"
   - Fülle die Felder aus und speichere

3. **Backtest ausführen:**
   - Wähle eine Strategie
   - Klicke "Run Backtest"
   - Warte auf Ergebnisse

4. **Agenten starten:**
   - Gehe zu Agents
   - Wähle einen Agenten (z.B. "Strategy Dev")
   - Klicke "Start"
   - Überprüfe die Logs

## 🔄 Häufige Befehle

```bash
# Docker Services neu starten
docker-compose restart

# Docker Services stoppen
docker-compose stop

# Docker Services starten
docker-compose start

# Docker Logs löschen und neu starten
docker-compose down -v
docker-compose up -d

# Backend neu starten (Ctrl+C, dann erneut ausführen)
pnpm run dev

# Datenbank zurücksetzen
pnpm drizzle-kit drop
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

## 🐛 Troubleshooting

### Problem: "Cannot connect to Docker daemon"

**Lösung:**
```bash
# Docker-Dienst starten
sudo systemctl start docker

# Oder Docker Desktop öffnen (macOS/Windows)
```

### Problem: "Port 3001 already in use"

**Lösung:**
```bash
# Finde den Prozess, der Port 3001 nutzt
lsof -i :3001

# Beende den Prozess
kill -9 <PID>

# Oder ändere den Port in docker-compose.yml
# Ändere "3001:3000" zu "3011:3000"
```

### Problem: "Database connection refused"

**Lösung:**
```bash
# Überprüfe, ob PostgreSQL läuft
docker-compose ps postgres

# Starte PostgreSQL neu
docker-compose restart postgres

# Überprüfe die Verbindung
psql postgresql://trading_user:trading_password@localhost:5432/trading_dashboard
```

### Problem: "MCP Server health check failed"

**Lösung:**
```bash
# Überprüfe die Logs
docker-compose logs hyperliquid-mcp

# Starte den Server neu
docker-compose restart hyperliquid-mcp

# Überprüfe die Umgebungsvariablen
docker-compose config
```

## 📊 Monitoring & Debugging

### 1. Docker Container-Status

```bash
# Überprüfe alle Container
docker ps -a

# Überprüfe Ressourcennutzung
docker stats

# Überprüfe Container-Details
docker inspect hyperliquid-mcp-server
```

### 2. Datenbank-Inspektion

```bash
# Verbinde dich mit der Datenbank
psql postgresql://trading_user:trading_password@localhost:5432/trading_dashboard

# Überprüfe Tabellen
\dt

# Überprüfe Strategien
SELECT * FROM strategies LIMIT 5;

# Überprüfe Agenten
SELECT * FROM agents LIMIT 5;
```

### 3. Backend-Logs

```bash
# Logs in Echtzeit
docker-compose logs -f

# Nur Fehler
docker-compose logs | grep ERROR

# Letzte 100 Zeilen
docker-compose logs --tail=100
```

## 🎯 Nächste Schritte

1. **Strategien entwickeln:** Erstelle deine erste Strategie im Dashboard
2. **Backtesting:** Führe Backtests durch und analysiere die Ergebnisse
3. **Agenten konfigurieren:** Starte die KI-Agenten und überwache ihre Aktivität
4. **Live-Trading (optional):** Starte Live-Trading auf Hyperliquid Testnet

## 📚 Weitere Ressourcen

- **Hyperliquid Docs:** https://hyperliquid.gitbook.io/hyperliquid-docs/
- **Alpaca Docs:** https://alpaca.markets/docs/
- **Docker Docs:** https://docs.docker.com/
- **tRPC Docs:** https://trpc.io/docs/

## ❓ Fragen?

Wenn du Probleme hast, überprüfe:
1. Die Logs: `docker-compose logs -f`
2. Die Umgebungsvariablen: `cat .env.local`
3. Die Netzwerkverbindung: `curl http://localhost:3001/health`
4. Die Datenbank: `psql postgresql://...`

Viel Erfolg bei der Entwicklung! 🚀
