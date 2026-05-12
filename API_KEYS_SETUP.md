# API-Keys Konfigurationsanleitung

## 🔐 Sichere API-Key-Verwaltung

Dieses Dokument erklärt, wie Sie Ihre API-Keys sicher konfigurieren und verwalten.

## 📋 Übersicht der erforderlichen API-Keys

| Börse | Zweck | Berechtigungen | Erforderlich |
|-------|-------|----------------|-------------|
| **Hyperliquid** | Perpetuals Trading | Read + Write | ✅ Ja |
| **Alpaca** | Aktienhandel | Read + Write | ⚠️ Optional |
| **Alpha Vantage** | Marktdaten | Read | ⚠️ Optional |
| **Finnhub** | Marktdaten | Read | ⚠️ Optional |

## 🔑 Hyperliquid API-Keys

### Schritt 1: Hyperliquid-Konto erstellen

1. Gehen Sie zu https://app.hyperliquid.com
2. Klicken Sie auf **Sign Up**
3. Erstellen Sie ein Konto mit E-Mail oder Wallet
4. Bestätigen Sie Ihre E-Mail

### Schritt 2: API-Key generieren

1. Melden Sie sich an
2. Klicken Sie auf **Settings** (Zahnrad-Icon)
3. Navigieren Sie zu **API**
4. Klicken Sie auf **Create New Key**
5. Geben Sie einen Namen ein (z.B. "Trading Dashboard")
6. Wählen Sie die Berechtigungen:
   - ✅ **Read**: Kontostand, Positionen, Bestellungen, Trades
   - ✅ **Write**: Bestellungen platzieren/stornieren
   - ❌ **Withdraw**: Nicht erforderlich
7. Klicken Sie auf **Generate**

### Schritt 3: Keys speichern

Sie sehen zwei Werte:

```
API Key:    xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Secret:     xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Wichtig:** Speichern Sie diese Werte sicher! Sie können sie später nicht wieder anzeigen.

### Schritt 4: Keys in der App konfigurieren

1. Öffnen Sie das Dashboard: http://localhost:3000
2. Navigieren Sie zu **API Key Management**
3. Klicken Sie auf **Add New API Key**
4. Wählen Sie **Provider**: Hyperliquid
5. Geben Sie ein **Key Name** ein (z.B. "Hyperliquid Production")
6. Fügen Sie den **API Key** ein
7. Klicken Sie auf **Save API Key**

## 🦙 Alpaca API-Keys

### Schritt 1: Alpaca-Konto erstellen

1. Gehen Sie zu https://alpaca.markets
2. Klicken Sie auf **Sign Up**
3. Wählen Sie **Individual** oder **Business**
4. Füllen Sie das Anmeldeformular aus
5. Bestätigen Sie Ihre E-Mail

### Schritt 2: Konto verifizieren

1. Laden Sie Ihre Identitätsdokumente hoch
2. Warten Sie auf die Verifizierung (normalerweise 1-2 Tage)
3. Bestätigen Sie Ihre Adresse

### Schritt 3: API-Key generieren

1. Melden Sie sich an
2. Gehen Sie zu **Dashboard**
3. Klicken Sie auf **API Keys**
4. Klicken Sie auf **Create New Key**
5. Geben Sie einen Namen ein (z.B. "Trading Dashboard")
6. Wählen Sie den **Key Type**:
   - **Paper Trading**: Für Tests (kostenlos, keine echten Trades)
   - **Live Trading**: Für echte Trades (erfordert Verifikation)
7. Klicken Sie auf **Generate**

### Schritt 4: Keys speichern

Sie sehen:

```
API Key:    PKXXXXXXXXXXXXXXXXXXXXXXXX
Secret Key: XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

### Schritt 5: Keys in der App konfigurieren

1. Öffnen Sie das Dashboard: http://localhost:3000
2. Navigieren Sie zu **API Key Management**
3. Klicken Sie auf **Add New API Key**
4. Wählen Sie **Provider**: Alpaca
5. Geben Sie ein **Key Name** ein (z.B. "Alpaca Paper Trading")
6. Fügen Sie den **API Key** ein
7. Klicken Sie auf **Save API Key**

## 📊 Alpha Vantage API-Key

### Schritt 1: Kostenlos registrieren

1. Gehen Sie zu https://www.alphavantage.co
2. Klicken Sie auf **GET FREE API KEY**
3. Geben Sie Ihre E-Mail ein
4. Sie erhalten sofort einen API-Key

### Schritt 2: Key in der App konfigurieren

1. Öffnen Sie das Dashboard: http://localhost:3000
2. Navigieren Sie zu **API Key Management**
3. Klicken Sie auf **Add New API Key**
4. Wählen Sie **Provider**: Alpha Vantage
5. Geben Sie ein **Key Name** ein (z.B. "Alpha Vantage")
6. Fügen Sie den **API Key** ein
7. Klicken Sie auf **Save API Key**

**Hinweis:** Alpha Vantage hat kostenlose Limits (5 Anfragen pro Minute, 500 pro Tag).

## 📈 Finnhub API-Key

### Schritt 1: Kostenlos registrieren

1. Gehen Sie zu https://finnhub.io
2. Klicken Sie auf **Sign Up**
3. Erstellen Sie ein Konto
4. Bestätigen Sie Ihre E-Mail
5. Sie erhalten einen API-Key

### Schritt 2: Key in der App konfigurieren

1. Öffnen Sie das Dashboard: http://localhost:3000
2. Navigieren Sie zu **API Key Management**
3. Klicken Sie auf **Add New API Key**
4. Wählen Sie **Provider**: Finnhub
5. Geben Sie ein **Key Name** ein (z.B. "Finnhub")
6. Fügen Sie den **API Key** ein
7. Klicken Sie auf **Save API Key**

**Hinweis:** Finnhub bietet kostenlose und Premium-Pläne an.

## 🔒 Sicherheits-Best-Practices

### 1. Berechtigungen minimieren

Geben Sie nur die notwendigen Berechtigungen:

- **Read-Only**: Für Datenquellen (Alpha Vantage, Finnhub)
- **Read + Write**: Nur für Handels-APIs (Hyperliquid, Alpaca)
- **Withdraw**: Niemals aktivieren!

### 2. API-Keys regelmäßig rotieren

```bash
# Jeden Monat neue Keys generieren:
1. Neue API-Keys bei der Börse erstellen
2. Alte Keys in der App aktualisieren
3. Alte Keys bei der Börse löschen
```

### 3. Keys niemals teilen

- ❌ Nicht in E-Mails versenden
- ❌ Nicht in Code committen
- ❌ Nicht in Logs speichern
- ✅ Nur in `.env`-Dateien speichern
- ✅ Nur in der App-Datenbank (verschlüsselt)

### 4. Separate Keys für verschiedene Umgebungen

```
Entwicklung:  Development API-Keys (Paper Trading)
Testing:      Test API-Keys (Paper Trading)
Produktion:   Production API-Keys (Live Trading)
```

### 5. Monitoring und Alerts

Überwachen Sie Ihre API-Nutzung:

- **Hyperliquid**: Settings → API → View Usage
- **Alpaca**: Dashboard → API Usage
- **Alpha Vantage**: Dashboard → API Usage
- **Finnhub**: Settings → API Usage

## 🧪 API-Keys testen

### Test im Dashboard

1. Navigieren Sie zu **Providers**
2. Klicken Sie auf **Test Connection** für jeden Provider
3. Sie sollten folgende Informationen sehen:
   - Kontostand
   - Offene Positionen
   - Letzte Trades

### Test via Command Line

```bash
# Hyperliquid testen
curl -X GET http://localhost:3001/account \
  -H "Authorization: Bearer YOUR_HYPERLIQUID_API_KEY"

# Alpaca testen
curl -X GET http://localhost:3002/account \
  -H "Authorization: Bearer YOUR_ALPACA_API_KEY"
```

## 🚨 Problembehebung

### Problem: "Invalid API Key"

1. Überprüfen Sie, dass der Key korrekt kopiert wurde
2. Überprüfen Sie, dass keine Leerzeichen am Anfang/Ende sind
3. Überprüfen Sie, dass Sie den richtigen Key verwenden (nicht den Secret)
4. Überprüfen Sie, dass der Key noch aktiv ist

### Problem: "Insufficient Permissions"

1. Überprüfen Sie die Berechtigungen des Keys
2. Generieren Sie einen neuen Key mit den richtigen Berechtigungen
3. Löschen Sie den alten Key

### Problem: "Rate Limit Exceeded"

1. Warten Sie einige Minuten
2. Überprüfen Sie die Rate-Limits der API
3. Upgrade Sie auf einen Premium-Plan (falls verfügbar)

### Problem: "Connection Refused"

1. Überprüfen Sie, dass der MCP-Server läuft
2. Überprüfen Sie den Port (z.B. 3001 für Hyperliquid)
3. Überprüfen Sie die Firewall-Einstellungen

## 📚 Weitere Ressourcen

- **Hyperliquid API Docs**: https://docs.hyperliquid.com/api
- **Alpaca API Docs**: https://docs.alpaca.markets/api-references
- **Alpha Vantage API Docs**: https://www.alphavantage.co/documentation
- **Finnhub API Docs**: https://finnhub.io/docs/api

## 🔄 API-Key-Rotation

### Monatliche Rotation

```bash
# 1. Neue Keys generieren
# 2. In der App aktualisieren
# 3. Alte Keys löschen

# Beispiel für Hyperliquid:
1. Gehen Sie zu Settings → API
2. Klicken Sie auf "Regenerate" neben dem alten Key
3. Speichern Sie den neuen Key
4. Aktualisieren Sie den Key in der App
5. Löschen Sie den alten Key
```

## 💡 Tipps

1. **Verwenden Sie Paper Trading zuerst**: Testen Sie Ihre Strategien mit Paper Trading, bevor Sie Live Trading aktivieren.

2. **Setzen Sie IP-Whitelist**: Bei Hyperliquid und Alpaca können Sie die IP-Adressen einschränken, die den API-Key verwenden dürfen.

3. **Überwachen Sie die Aktivität**: Überprüfen Sie regelmäßig die API-Nutzung und die Trades.

4. **Verwenden Sie Benachrichtigungen**: Das Dashboard sendet automatische Benachrichtigungen bei kritischen Ereignissen.

5. **Dokumentieren Sie Ihre Keys**: Führen Sie ein Protokoll über Ihre API-Keys (Datum, Börse, Umgebung).

---

**Viel Erfolg mit Ihren API-Keys!** 🔐
