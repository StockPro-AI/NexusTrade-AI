# MCP Server Integration Guide

Dieses Dokument beschreibt die Integration des Hyperliquid MCP-Servers und anderer MCP-Server in das Trading Dashboard.

## Architektur

Das Dashboard verwendet eine **Provider-Abstraktions-Schicht** (`server/mcp-provider.ts`), die es ermöglicht, mehrere MCP-Server und Datenquellen nahtlos zu integrieren.

```
┌─────────────────────────────────────────────────────────┐
│         Trading Dashboard (React Frontend)              │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│         tRPC Backend (FastAPI-ähnlich)                  │
│  - Strategies, Agents, Trades, Performance              │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│    MCP Provider Abstraction Layer                       │
│  - Factory Pattern für Provider-Erstellung              │
│  - Unified Interface für alle Exchanges                 │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
   ┌────▼──┐    ┌────▼──┐   ┌────▼──┐
   │Hyper- │    │Alpaca │   │Binance│
   │liquid │    │  MCP  │   │  MCP  │
   │ MCP   │    │Server │   │Server │
   └───────┘    └───────┘   └───────┘
```

## Hyperliquid MCP-Server Setup

### 1. Docker-Container starten

```bash
# Starten Sie den Hyperliquid MCP-Server lokal
docker run -d \
  --name hyperliquid-mcp \
  -p 8080:8080 \
  -e HYPERLIQUID_API_KEY=your_api_key \
  -e HYPERLIQUID_API_SECRET=your_api_secret \
  stockpro-ai/hyperliquid-mcp-server:latest
```

### 2. MCP-Provider im Dashboard registrieren

Im Dashboard unter **Providers** → **Add Provider**:

```json
{
  "name": "Hyperliquid",
  "type": "hyperliquid",
  "endpoint": "ws://localhost:8080",
  "isActive": true,
  "requiresAuth": true
}
```

### 3. API-Keys hinterlegen

Unter **Providers** → **Hyperliquid** → **Configure**:

```
API Key: [Ihre Hyperliquid API Key]
API Secret: [Ihr Hyperliquid API Secret]
Testnet Mode: [Toggle für Testnet]
```

## Alpaca MCP-Server Integration

### 1. Alpaca MCP-Server starten

```bash
docker run -d \
  --name alpaca-mcp \
  -p 8081:8080 \
  -e ALPACA_API_KEY=your_api_key \
  -e ALPACA_API_SECRET=your_api_secret \
  stockpro-ai/alpaca-mcp-server:latest
```

### 2. Im Dashboard registrieren

```json
{
  "name": "Alpaca",
  "type": "alpaca",
  "endpoint": "ws://localhost:8081",
  "isActive": false,
  "requiresAuth": true
}
```

## Externe Datenquellen

### Alpha Vantage Integration

1. Besorgen Sie sich einen kostenlosen API-Key: https://www.alphavantage.co/
2. Im Dashboard unter **Data Sources** → **Alpha Vantage**:

```
API Key: [Ihr Alpha Vantage API Key]
```

### Finnhub Integration

1. Besorgen Sie sich einen kostenlosen API-Key: https://finnhub.io/
2. Im Dashboard unter **Data Sources** → **Finnhub**:

```
API Key: [Ihr Finnhub API Key]
```

## API-Key-Verschlüsselung

Alle API-Keys werden mit AES-256 verschlüsselt und sicher in der Datenbank gespeichert:

```typescript
// Backend-Code (automatisch)
const encryptedKey = encrypt(apiKey, process.env.ENCRYPTION_KEY);
await db.insert(apiKeys).values({
  providerId,
  keyName,
  encryptedValue: encryptedKey,
  createdAt: new Date()
});
```

## Verfügbare MCP-Provider-Methoden

### Hyperliquid Provider

```typescript
// Market Data abrufen
const marketData = await provider.getMarketData('ETH');
// Returns: { symbol, price, volume24h, change24h, high24h, low24h, timestamp }

// Portfolio abrufen
const portfolio = await provider.getPortfolioData();
// Returns: { totalBalance, availableBalance, usedMargin, positions, timestamp }

// Trade ausführen
const order = await provider.executeTrade({
  symbol: 'ETH',
  side: 'buy',
  quantity: 1,
  price: 2000,
  leverage: 5,
  stopLoss: 0.02,
  takeProfit: 0.05
});
// Returns: { orderId, status }

// Order stornieren
const cancelled = await provider.cancelOrder(orderId);

// Order-Status abrufen
const status = await provider.getOrderStatus(orderId);
// Returns: { status, filledQuantity }
```

### Alpaca Provider (Stub - in Entwicklung)

```typescript
// Gleiche Schnittstelle wie Hyperliquid
// Implementierung folgt
```

## Owner-Benachrichtigungen

Das System sendet automatische Benachrichtigungen bei kritischen Events:

### Automatische Alerts

1. **Liquidationsgefahr** - Wenn Margin Ratio unter Schwellenwert fällt
2. **Agentenfehler** - Wenn ein Agent abstürzt oder einen Fehler wirft
3. **Strategie-Deployment** - Wenn eine neue Strategie live geht
4. **Ungewöhnliche P&L-Bewegungen** - Außergewöhnliche Gewinne/Verluste
5. **Hohe Drawdowns** - Wenn Max Drawdown Schwellenwert überschreitet
6. **Verbindungsverlust** - Wenn Verbindung zum Exchange unterbrochen wird
7. **Backtest-Abschluss** - Wenn Backtest fertig ist

### Benachrichtigungen konfigurieren

Im Dashboard unter **Settings** → **Notifications**:

```
☑ Liquidation Warnings
☑ Agent Errors
☑ Strategy Deployments
☑ Unusual P&L Movements
☑ High Drawdown Alerts
☑ Connection Loss Alerts
☑ Backtest Completions
```

## Datenquellen-Integration

### Historische Daten abrufen

```typescript
import { dataSourceManager } from './server/data-sources';

// Alpha Vantage initialisieren
dataSourceManager.initializeAlphaVantage('YOUR_API_KEY');

// Historische Daten abrufen
const data = await dataSourceManager.getHistoricalData('AAPL', 'alphavantage');
// Returns: Array<{ timestamp, open, high, low, close, volume }>
```

### Nachrichten und Indikatoren

```typescript
// Finnhub initialisieren
dataSourceManager.initializeFinnhub('YOUR_API_KEY');

// Unternehmensnachrichten
const news = await dataSourceManager.getCompanyNews('AAPL');

// Wirtschaftsindikatoren
const indicators = await dataSourceManager.getEconomicIndicators();
```

## Fehlerbehandlung

Das System hat robuste Fehlerbehandlung für alle MCP-Operationen:

```typescript
try {
  const portfolio = await provider.getPortfolioData();
} catch (error) {
  if (error.message.includes('Not connected')) {
    // Versuchen Sie erneut zu verbinden
    await provider.connect(options);
  } else if (error.message.includes('timeout')) {
    // Timeout - Versuchen Sie es später erneut
    notifyOwner({
      title: 'MCP Request Timeout',
      content: 'Portfolio data request timed out. Retrying...'
    });
  } else {
    // Andere Fehler
    notifyOwner({
      title: 'MCP Error',
      content: error.message
    });
  }
}
```

## Monitoring

Das Dashboard zeigt den Status aller MCP-Provider an:

- **Connected** - Grüner Status, bereit für Operationen
- **Disconnected** - Grauer Status, versucht zu verbinden
- **Error** - Roter Status, Fehler beim Verbinden

Klicken Sie auf einen Provider, um Logs und Verbindungsdetails zu sehen.

## Nächste Schritte

1. **Hyperliquid MCP-Server** lokal starten
2. **API-Keys** im Dashboard hinterlegen
3. **Externe Datenquellen** (Alpha Vantage, Finnhub) konfigurieren
4. **Benachrichtigungen** testen
5. **Erste Strategie** deployen und live handeln

## Troubleshooting

### "Connection refused" Fehler

```
Lösung: Stellen Sie sicher, dass der MCP-Server läuft:
docker ps | grep hyperliquid-mcp
```

### "Invalid API Key" Fehler

```
Lösung: Überprüfen Sie die API-Keys im Dashboard:
Settings → API Keys → Verify
```

### "Timeout" Fehler

```
Lösung: Erhöhen Sie das Timeout in der Konfiguration:
Settings → Advanced → MCP Timeout (default: 10s)
```

## Support

Für Fragen zur MCP-Integration:
1. Lesen Sie die [Hyperliquid MCP-Server Dokumentation](https://github.com/StockPro-AI/hyperliquid-mcp-server)
2. Überprüfen Sie die [Manus Dokumentation](https://docs.manus.im)
3. Öffnen Sie ein Issue im GitHub-Repository
