# Docker-Konfigurationsanleitung

## 📦 Docker-Komponenten

Das Trading-Dashboard nutzt Docker für einfache Verwaltung und Skalierbarkeit. Folgende Services sind enthalten:

| Service | Port | Beschreibung |
|---------|------|-------------|
| Hyperliquid MCP | 3001 | MCP-Server für Hyperliquid-Integration |
| Alpaca MCP | 3002 | MCP-Server für Alpaca-Integration |
| PostgreSQL | 5432 | Datenbankserver |

## 🚀 Schnellstart

### 1. Docker installieren

Falls Docker noch nicht installiert ist:

**macOS/Windows:**
```bash
# Laden Sie Docker Desktop herunter
# https://www.docker.com/products/docker-desktop
```

**Linux:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
```

### 2. Docker-Compose starten

```bash
# Navigieren Sie zum Projekt-Verzeichnis
cd /path/to/hyperliquid-trading-dashboard

# Starten Sie alle Services
docker-compose up -d

# Überprüfen Sie den Status
docker-compose ps
```

### 3. Services überprüfen

```bash
# Alle Services sollten "Up" und "healthy" sein
docker-compose ps

# Output sollte ähnlich aussehen:
# NAME                    STATUS
# hyperliquid-mcp-server  Up 2 minutes (healthy)
# alpaca-mcp-server       Up 2 minutes (healthy)
# trading-dashboard-db    Up 2 minutes (healthy)
```

## 🔧 Konfiguration

### Environment-Variablen

Die `.env`-Datei enthält alle Konfigurationen:

```bash
# Hyperliquid Configuration
HYPERLIQUID_API_KEY=your_key_here
HYPERLIQUID_API_SECRET=your_secret_here
HYPERLIQUID_BASE_URL=https://api.hyperliquid.com

# Alpaca Configuration
ALPACA_API_KEY=your_key_here
ALPACA_SECRET_KEY=your_secret_here
ALPACA_BASE_URL=https://paper-api.alpaca.markets

# Database
DB_PASSWORD=secure_password
DATABASE_URL=postgresql://trading_user:secure_password@postgres:5432/trading_dashboard

# Ports
HYPERLIQUID_MCP_PORT=3001
ALPACA_MCP_PORT=3002

# Logging
NODE_ENV=production
LOG_LEVEL=info
```

### Volumes

Docker-Volumes speichern persistente Daten:

```yaml
volumes:
  hyperliquid-mcp-data:    # Hyperliquid MCP-Daten
  alpaca-mcp-data:         # Alpaca MCP-Daten
  postgres-data:           # Datenbankdaten
```

Diese Volumes werden automatisch erstellt und bleiben bestehen, auch wenn Container gestoppt werden.

## 📊 Logs anzeigen

```bash
# Alle Logs in Echtzeit
docker-compose logs -f

# Nur Hyperliquid Logs
docker-compose logs -f hyperliquid-mcp

# Nur Alpaca Logs
docker-compose logs -f alpaca-mcp

# Nur Datenbank Logs
docker-compose logs -f postgres

# Letzte 100 Zeilen
docker-compose logs --tail=100
```

## 🔄 Services verwalten

### Einen Service neustarten

```bash
# Hyperliquid MCP neustarten
docker-compose restart hyperliquid-mcp

# Alpaca MCP neustarten
docker-compose restart alpaca-mcp

# Datenbank neustarten
docker-compose restart postgres
```

### Einen Service stoppen

```bash
# Hyperliquid MCP stoppen
docker-compose stop hyperliquid-mcp

# Alle Services stoppen
docker-compose stop
```

### Einen Service starten

```bash
# Hyperliquid MCP starten
docker-compose start hyperliquid-mcp

# Alle Services starten
docker-compose start
```

### Services löschen

```bash
# Container löschen (Volumes bleiben erhalten)
docker-compose down

# Container und Volumes löschen (WARNUNG: Datenverlust!)
docker-compose down -v
```

## 🧹 Cleanup

### Ungenutzte Images löschen

```bash
docker image prune -a
```

### Ungenutzte Volumes löschen

```bash
docker volume prune
```

### Alle Docker-Ressourcen bereinigen

```bash
# Vorsicht: Löscht alle Container, Images, Volumes, Networks
docker system prune -a --volumes
```

## 🔍 Debugging

### Container-Shell öffnen

```bash
# Hyperliquid MCP Shell
docker-compose exec hyperliquid-mcp /bin/sh

# Alpaca MCP Shell
docker-compose exec alpaca-mcp /bin/sh

# Datenbank Shell
docker-compose exec postgres psql -U trading_user -d trading_dashboard
```

### Container-Ressourcen anzeigen

```bash
# CPU und Memory-Nutzung
docker stats

# Detaillierte Informationen
docker-compose exec hyperliquid-mcp docker stats
```

### Netzwerk-Konnektivität testen

```bash
# Hyperliquid MCP testen
docker-compose exec alpaca-mcp curl http://hyperliquid-mcp:3000/health

# Alpaca MCP testen
docker-compose exec hyperliquid-mcp curl http://alpaca-mcp:3000/health

# Datenbank testen
docker-compose exec postgres pg_isready -U trading_user
```

## 🚨 Häufige Probleme

### Problem: Port bereits in Verwendung

```bash
# Finden Sie den Prozess, der Port 3001 nutzt
lsof -i :3001

# Oder ändern Sie den Port in docker-compose.yml
# Ändern Sie "3001:3000" zu "3003:3000"
```

### Problem: Container starten nicht

```bash
# Überprüfen Sie die Logs
docker-compose logs

# Starten Sie neu
docker-compose down
docker-compose up -d
```

### Problem: Datenbankverbindung fehlgeschlagen

```bash
# Überprüfen Sie die Datenbank
docker-compose exec postgres psql -U trading_user -d trading_dashboard -c "SELECT 1"

# Überprüfen Sie die Umgebungsvariablen
docker-compose config | grep DATABASE_URL
```

### Problem: MCP-Server antwortet nicht

```bash
# Überprüfen Sie die Logs
docker-compose logs hyperliquid-mcp

# Testen Sie die Verbindung
curl -v http://localhost:3001/health

# Container neustarten
docker-compose restart hyperliquid-mcp
```

## 📈 Performance-Optimierung

### Ressourcen-Limits setzen

In `docker-compose.yml`:

```yaml
services:
  hyperliquid-mcp:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

### Logging-Level anpassen

```bash
# In .env
LOG_LEVEL=warn  # Reduziert Logging-Overhead
```

## 🔐 Sicherheit

### API-Keys schützen

1. Verwenden Sie eine `.env`-Datei (nicht in Git committen)
2. Verwenden Sie starke Passwörter für die Datenbank
3. Begrenzen Sie die Netzwerk-Zugriffe
4. Verwenden Sie HTTPS in Produktion

### Netzwerk-Isolation

Die Services sind in einem eigenen Docker-Netzwerk isoliert:

```bash
# Netzwerk anzeigen
docker network ls

# Netzwerk-Details
docker network inspect hyperliquid-trading-dashboard_trading-network
```

## 📚 Weitere Ressourcen

- Docker Dokumentation: https://docs.docker.com
- Docker Compose Dokumentation: https://docs.docker.com/compose
- Docker Best Practices: https://docs.docker.com/develop/dev-best-practices

---

**Viel Erfolg mit Docker!** 🐳
