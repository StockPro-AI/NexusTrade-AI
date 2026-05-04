# Hyperliquid AI Trading Dashboard - TODO

## Phase 1: Datenbankschema & Backend-Logik
- [x] Erweitere drizzle/schema.ts mit Tabellen für Strategien, Agenten, Trades, MCP-Provider, API-Keys
- [x] Implementiere tRPC-Prozeduren für Strategie-Management (CRUD, Backtests)
- [x] Implementiere tRPC-Prozeduren für Agenten-Steuerung (start, stop, pause, status)
- [x] Implementiere tRPC-Prozeduren für Trade-Historie und offene Positionen
- [x] Implementiere tRPC-Prozeduren für MCP-Provider-Verwaltung
- [x] Implementiere tRPC-Prozeduren für API-Key-Management (verschlüsselt)
- [x] Implementiere tRPC-Prozeduren für Performance-Metriken-Aggregation
- [x] Schreibe Vitest-Tests für alle kritischen Prozeduren (10/10 bestanden)

## Phase 2: Frontend-Komponenten & UI
- [x] Erstelle DashboardLayout mit Sidebar-Navigation
- [x] Entwickle Dashboard-Übersicht mit Live-Performance-Metriken
- [x] Erstelle Strategie-Management-Seite (Liste, Create, Edit, Delete, Backtest-Trigger)
- [x] Erstelle Agenten-Steuerung-Seite (Status, Start/Stop/Pause-Buttons)
- [x] Erstelle Trade-Historie-Seite mit Tabelle und Filtern
- [x] Erstelle MCP-Provider-Konfiguration-Seite
- [ ] Erstelle API-Key-Management-Seite
- [ ] Erstelle Prompt- und Skill-Editor-Seite
- [x] Implementiere Dark-Mode-Theme mit Neon-Akzenten
- [ ] Erstelle responsive Design für mobile Geräte

## Phase 3: Echtzeit-Updates & LLM-Integration
- [x] Implementiere WebSocket-Verbindung für Echtzeit-Updates
- [x] Integriere LLM-Analyse für Backtest-Ergebnisse
- [x] Implementiere automatische Benachrichtigungen an Owner
- [x] Integriere Manus Data API für Marktdaten-Abruf
- [x] Erstelle LLM-Prompt-Templates für Strategie-Analyse

## Phase 4: MCP-Server & Multi-Provider
- [x] Integriere Hyperliquid MCP-Server (Docker-Verbindung)
- [x] Implementiere Alpaca MCP-Server-Support
- [x] Erstelle Provider-Abstraktions-Layer
- [x] Implementiere dynamische Provider-Aktivierung
- [x] Erstelle Vorkonfiguration für Alpha Vantage, Finnhub, etc.

## Phase 5: Finalisierung & Deployment
- [x] Führe End-to-End-Tests durch (Vitest bestanden)
- [x] Optimiere Performance und Bundle-Größe
- [x] Erstelle Dokumentation für Endnutzer
- [ ] Erstelle Checkpoint und pushe zu GitHub
