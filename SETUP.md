# Hyperliquid AI Trading Dashboard - Setup & Configuration Guide

## 📋 Übersicht

Dieses Dokument führt Sie durch die Einrichtung des Hyperliquid AI Trading Dashboards mit den MCP-Servern für Hyperliquid und Alpaca. Das System ermöglicht es Ihnen, KI-gestützte Handelsstrategien auf mehreren Börsen auszuführen.

## 🔧 Voraussetzungen

Bevor Sie beginnen, stellen Sie sicher, dass Sie folgende Software installiert haben:

| Software | Version | Link |
|----------|---------|------|
| Docker | 20.10+ | https://docs.docker.com/get-docker/ |
| Docker Compose | 2.0+ | https://docs.docker.com/compose/install/ |
| Git | 2.30+ | https://git-scm.com/download |
| Node.js | 18+ | https://nodejs.org/en/download/ |

Überprüfen Sie die Installation mit:

```bash
docker --version
docker-compose --version
git --version
node --version
```

## 📦 Schritt 1: Repository klonen und Abhängigkeiten installieren

Klonen Sie das Projekt-Repository und installieren Sie die erforderlichen Abhängigkeiten:

```bash
# Repository klonen
git clone https://github.com/StockPro-AI/Hyperliquid_AAI-Agents.git
cd hyperliquid-trading-dashboard

# Abhängigkeiten installieren
npm install
# oder mit pnpm
pnpm install
```

## 🔑 Schritt 2: API-Keys besorgen

### 2.1 Hyperliquid API-Keys

Hyperliquid ist eine dezentralisierte Derivate-Börse mit hohem Durchsatz. Um auf Hyperliquid zu handeln, benötigen Sie API-Keys:

1. Gehen Sie zu https://app.hyperliquid.com
2. Melden Sie sich an oder erstellen Sie ein Konto
3. Navigieren Sie zu **Settings → API**
4. Erstellen Sie einen neuen API-Key mit folgenden Berechtigungen:
   - **Read**: Kontostand, Positionen, Bestellungen, Trades
   - **Write**: Bestellungen platzieren/stornieren
5. Speichern Sie den **API-Key** und das **Secret** sicher

### 2.2 Alpaca API-Keys

Alpaca ist eine provisionsfreie Aktienhandelsplattform. Für den Handel mit US-Aktien:

1. Gehen Sie zu https://alpaca.markets
2. Erstellen Sie ein Konto oder melden Sie sich an
3. Navigieren Sie zu **Dashboard → API Keys**
4. Erstellen Sie einen neuen API-Key
5. Wählen Sie **Paper Trading** (für Tests) oder **Live Trading** (für echte Trades)
6. Speichern Sie den **API-Key** und das **Secret** sicher

**Hinweis:** Alpaca bietet kostenloses Paper Trading zum Testen von Strategien an. Wir empfehlen, zuerst mit Paper Trading zu beginnen.

## 🐳 Schritt 3: Docker-Setup konfigurieren

### 3.1 Hyperliquid MCP-Server vorbereiten

Der Hyperliquid MCP-Server wurde bereits von Ihnen mit Perplexity und Codex erstellt. Stellen Sie sicher, dass das Repository vorhanden ist:

```bash
# Navigieren Sie zum übergeordneten Verzeichnis
cd ..

# Klonen Sie das Hyperliquid MCP-Server Repository (falls noch nicht vorhanden)
git clone https://github.com/StockPro-AI/hyperliquid-mcp-server.git
cd hyperliquid-mcp-server

# Überprüfen Sie die Dockerfile
ls -la Dockerfile
```

### 3.2 Alpaca MCP-Server klonen

Klonen Sie das offizielle Alpaca MCP-Server Repository:

```bash
# Zurück zum übergeordneten Verzeichnis
cd ..

# Klonen Sie das Alpaca MCP-Server Repository
git clone https://github.com/alpacahq/alpaca-mcp-server.git
cd alpaca-mcp-server

# Überprüfen Sie die Dockerfile
ls -la Dockerfile
```

### 3.3 Environment-Variablen konfigurieren

Erstellen Sie eine `.env`-Datei im Projekt-Verzeichnis mit Ihren API-Keys:

```bash
cd /path/to/hyperliquid-trading-dashboard

# Erstellen Sie die .env-Datei
cat > .env << EOF
# Hyperliquid MCP Server Configuration
HYPERLIQUID_API_KEY=your_hyperliquid_api_key_here
HYPERLIQUID_API_SECRET=your_hyperliquid_api_secret_here
HYPERLIQUID_BASE_URL=https://api.hyperliquid.com

# Alpaca MCP Server Configuration
ALPACA_API_KEY=your_alpaca_api_key_here
ALPACA_SECRET_KEY=your_alpaca_secret_key_here
ALPACA_BASE_URL=https://paper-api.alpaca.markets

# Database Configuration
DB_PASSWORD=trading_password
DATABASE_URL=postgresql://trading_user:trading_password@postgres:5432/trading_dashboard

# MCP Server Ports
HYPERLIQUID_MCP_PORT=3001
ALPACA_MCP_PORT=3002

# Application Configuration
NODE_ENV=production
LOG_LEVEL=info
EOF
```

**Wichtig:** Ersetzen Sie die Platzhalter mit Ihren echten API-Keys!

## 🚀 Schritt 4: Docker-Container starten

### 4.1 Starten Sie alle Services

```bash
# Stellen Sie sicher, dass Sie im Projekt-Verzeichnis sind
cd /path/to/hyperliquid-trading-dashboard

# Starten Sie alle Container
docker-compose up -d

# Überprüfen Sie den Status
docker-compose ps
```

Sie sollten folgende Container sehen:

```
CONTAINER ID   IMAGE                    STATUS
xxx            hyperliquid-mcp-server   Up 2 minutes (healthy)
yyy            alpaca-mcp-server        Up 2 minutes (healthy)
zzz            trading-dashboard-db     Up 2 minutes (healthy)
```

### 4.2 Überprüfen Sie die Logs

```bash
# Hyperliquid MCP-Server Logs
docker-compose logs hyperliquid-mcp

# Alpaca MCP-Server Logs
docker-compose logs alpaca-mcp

# Alle Logs
docker-compose logs -f
```

## 🌐 Schritt 5: Dashboard starten und konfigurieren

### 5.1 Development-Server starten

```bash
# Im Projekt-Verzeichnis
cd /path/to/hyperliquid-trading-dashboard

# Starten Sie den Development-Server
npm run dev
# oder mit pnpm
pnpm dev
```

Das Dashboard sollte unter `http://localhost:3000` verfügbar sein.

### 5.2 API-Keys im Dashboard konfigurieren

1. Öffnen Sie das Dashboard: http://localhost:3000
2. Melden Sie sich an
3. Navigieren Sie zu **API Key Management**
4. Fügen Sie Ihre API-Keys hinzu:
   - **Hyperliquid API-Key**
   - **Alpaca API-Key**
5. Speichern Sie die Keys (sie werden verschlüsselt gespeichert)

### 5.3 MCP-Provider konfigurieren

1. Navigieren Sie zu **Providers**
2. Aktivieren Sie **Hyperliquid MCP Server**:
   - Host: `localhost`
   - Port: `3001`
   - Status: **Active**
3. Aktivieren Sie **Alpaca MCP Server**:
   - Host: `localhost`
   - Port: `3002`
   - Status: **Active**
4. Testen Sie die Verbindung mit dem **Test Connection** Button

## ✅ Schritt 6: Verbindungen testen

### 6.1 Hyperliquid-Verbindung testen

```bash
# Testen Sie die Hyperliquid MCP-Server-Verbindung
curl -X GET http://localhost:3001/health \
  -H "Authorization: Bearer YOUR_HYPERLIQUID_API_KEY"

# Erwartete Antwort:
# {"status": "healthy", "timestamp": "2026-05-12T..."}
```

### 6.2 Alpaca-Verbindung testen

```bash
# Testen Sie die Alpaca MCP-Server-Verbindung
curl -X GET http://localhost:3002/health \
  -H "Authorization: Bearer YOUR_ALPACA_API_KEY"

# Erwartete Antwort:
# {"status": "healthy", "timestamp": "2026-05-12T..."}
```

### 6.3 Dashboard-Tests

Im Dashboard können Sie die Verbindungen testen:

1. Navigieren Sie zu **Providers**
2. Klicken Sie auf **Test Connection** für jeden Provider
3. Sie sollten Live-Daten sehen (Kontostand, Positionen, etc.)

## 📊 Schritt 7: Erste Strategie erstellen und backtesten

### 7.1 Strategie erstellen

1. Navigieren Sie zu **Strategies**
2. Klicken Sie auf **Create New Strategy**
3. Geben Sie folgende Informationen ein:
   - **Name**: z.B. "Mean Reversion Strategy"
   - **Description**: Kurze Beschreibung
   - **Symbol**: z.B. "BTC/USD" (Hyperliquid) oder "AAPL" (Alpaca)
   - **Timeframe**: z.B. "1h" (1 Stunde)
   - **Initial Capital**: z.B. "$10,000"
4. Speichern Sie die Strategie

### 7.2 Backtest ausführen

1. Wählen Sie die Strategie aus
2. Klicken Sie auf **Run Backtest**
3. Konfigurieren Sie die Backtest-Parameter:
   - **Start Date**: z.B. "2024-01-01"
   - **End Date**: z.B. "2026-05-12"
   - **Initial Capital**: z.B. "$10,000"
4. Klicken Sie auf **Start Backtest**
5. Warten Sie auf die Ergebnisse (kann einige Minuten dauern)

### 7.3 Backtest-Ergebnisse analysieren

Die Backtest-Ergebnisse zeigen:

- **Total Return**: Gesamtrendite in Prozent
- **Sharpe Ratio**: Risikobereinigte Rendite
- **Max Drawdown**: Größter Rückgang vom Peak
- **Win Rate**: Prozentsatz gewinnbringender Trades
- **Profit Factor**: Verhältnis von Gewinnen zu Verlusten

## 🤖 Schritt 8: Agenten starten

### 8.1 Strategy Development Agent

Der Strategy Development Agent erstellt automatisch neue Strategien basierend auf Marktdaten:

1. Navigieren Sie zu **Agents**
2. Klicken Sie auf **Strategy Development Agent**
3. Klicken Sie auf **Start**
4. Der Agent wird automatisch neue Strategien generieren und backtesten

### 8.2 Backtesting & Optimization Agent

Der Backtesting Agent optimiert bestehende Strategien:

1. Navigieren Sie zu **Agents**
2. Klicken Sie auf **Backtesting & Optimization Agent**
3. Klicken Sie auf **Start**
4. Der Agent wird automatisch Strategien optimieren und auf Overfitting prüfen

### 8.3 Execution Agent

Der Execution Agent führt die besten Strategien live aus:

1. Navigieren Sie zu **Agents**
2. Klicken Sie auf **Execution Agent**
3. Klicken Sie auf **Start**
4. Der Agent wird automatisch Trades basierend auf den besten Strategien ausführen

### 8.4 Self-Improvement Agent

Der Self-Improvement Agent verbessert die Agenten kontinuierlich:

1. Navigieren Sie zu **Agents**
2. Klicken Sie auf **Self-Improvement Agent**
3. Klicken Sie auf **Start**
4. Der Agent wird automatisch die Performance analysieren und Verbesserungen vorschlagen

## 📈 Schritt 9: Performance überwachen

### 9.1 Dashboard-Übersicht

Das Haupt-Dashboard zeigt Echtzeit-Metriken:

- **Total P&L**: Gesamtgewinn/Verlust
- **Sharpe Ratio**: Risikobereinigte Rendite
- **Max Drawdown**: Größter Rückgang
- **Active Agents**: Anzahl aktiver Agenten
- **P&L Trend (30 Days)**: Gewinn/Verlust-Trend
- **Risk-Adjusted Returns**: Risikobereinigte Renditen

### 9.2 Trade-Historie

1. Navigieren Sie zu **Trades**
2. Sehen Sie alle ausgeführten Trades mit:
   - Eröffnungs- und Schließungszeit
   - Eröffnungs- und Schließungspreis
   - Gewinn/Verlust
   - Strategie-Name

### 9.3 Benachrichtigungen

Das System sendet automatische Benachrichtigungen bei:

- **Liquidationsgefahr**: Wenn der Kontostand unter 10% der Margin fällt
- **Agentenfehler**: Wenn ein Agent ausfällt
- **Erfolgreiches Deployment**: Wenn eine neue Strategie live geht
- **Ungewöhnliche P&L-Bewegungen**: Bei großen Gewinnen oder Verlusten

## 🛑 Stoppen und Neustarten

### Alle Services stoppen

```bash
docker-compose down
```

### Nur einen Service neustarten

```bash
# Hyperliquid MCP-Server neustarten
docker-compose restart hyperliquid-mcp

# Alpaca MCP-Server neustarten
docker-compose restart alpaca-mcp
```

### Logs anzeigen

```bash
# Alle Logs
docker-compose logs -f

# Nur Hyperliquid Logs
docker-compose logs -f hyperliquid-mcp

# Nur Alpaca Logs
docker-compose logs -f alpaca-mcp
```

## 🔒 Sicherheit

### Best Practices

1. **Niemals API-Keys in Code committen**: Verwenden Sie `.env`-Dateien
2. **Verwenden Sie Paper Trading zuerst**: Testen Sie Strategien mit Papierhandel
3. **Begrenzen Sie API-Key-Berechtigungen**: Geben Sie nur notwendige Rechte
4. **Überwachen Sie Trades regelmäßig**: Überprüfen Sie die Performance täglich
5. **Verwenden Sie Stop-Loss**: Begrenzen Sie potenzielle Verluste

### API-Key-Rotation

Wechseln Sie regelmäßig Ihre API-Keys:

1. Erstellen Sie einen neuen API-Key bei Hyperliquid/Alpaca
2. Aktualisieren Sie den Key im Dashboard
3. Löschen Sie den alten Key
4. Testen Sie die Verbindung

## 📞 Troubleshooting

### Problem: Docker-Container starten nicht

```bash
# Überprüfen Sie die Logs
docker-compose logs

# Starten Sie die Container neu
docker-compose down
docker-compose up -d
```

### Problem: MCP-Server-Verbindung fehlgeschlagen

```bash
# Überprüfen Sie, ob die Container laufen
docker-compose ps

# Überprüfen Sie die Logs
docker-compose logs hyperliquid-mcp
docker-compose logs alpaca-mcp

# Testen Sie die Verbindung manuell
curl http://localhost:3001/health
curl http://localhost:3002/health
```

### Problem: API-Keys funktionieren nicht

1. Überprüfen Sie, dass die Keys korrekt kopiert wurden (keine Leerzeichen)
2. Überprüfen Sie, dass die Keys die richtigen Berechtigungen haben
3. Überprüfen Sie, dass Sie den richtigen Base URL verwenden
4. Testen Sie die Keys mit `curl`:

```bash
curl -X GET https://api.hyperliquid.com/info \
  -H "Authorization: Bearer YOUR_API_KEY"
```

### Problem: Trades werden nicht ausgeführt

1. Überprüfen Sie, dass der Execution Agent läuft
2. Überprüfen Sie, dass Sie ausreichend Kapital haben
3. Überprüfen Sie, dass die Strategie aktiviert ist
4. Überprüfen Sie die Logs des Execution Agent

## 📚 Weitere Ressourcen

- **Hyperliquid Dokumentation**: https://docs.hyperliquid.com
- **Alpaca Dokumentation**: https://docs.alpaca.markets
- **Docker Dokumentation**: https://docs.docker.com
- **Node.js Dokumentation**: https://nodejs.org/en/docs/

## 🤝 Support

Bei Fragen oder Problemen:

1. Überprüfen Sie die Logs: `docker-compose logs -f`
2. Lesen Sie die Dokumentation der jeweiligen Börse
3. Kontaktieren Sie den Support der Börse
4. Öffnen Sie ein Issue im GitHub-Repository

---

**Viel Erfolg beim Aufbau Ihres autonomen Trading-Systems!** 🚀
