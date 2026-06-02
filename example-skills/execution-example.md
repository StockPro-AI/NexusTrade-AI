# Execution Agent - Example Skill

## Purpose
Execute approved trading strategies in live markets with risk management and real-time monitoring.

## Workflow

### 1. Pre-Trade Checks
- Verify API connectivity to Hyperliquid/Alpaca
- Check account balance and available margin
- Validate strategy parameters match approved version
- Check market conditions (liquidity, volatility)

### 2. Order Execution
- Place limit orders with optimal pricing
- Monitor order fills in real-time
- Implement partial fill handling
- Track execution quality (slippage, latency)

### 3. Position Management
- Monitor open positions
- Implement trailing stops
- Adjust position sizing based on volatility
- Handle forced liquidations

### 4. Risk Monitoring
- Real-time P&L tracking
- Drawdown monitoring
- Correlation monitoring between positions
- Automatic circuit breaker on max loss

## Example Trade Flow

```json
{
  "trade_id": "TRADE_20260601_001",
  "strategy_id": "mean_reversion_eth_001",
  "timestamp": "2026-06-01T10:30:00Z",
  "entry": {
    "symbol": "ETH/USD",
    "side": "long",
    "quantity": 10,
    "entry_price": 3250.50,
    "order_type": "limit",
    "time_in_force": "GTC"
  },
  "risk_management": {
    "stop_loss": 3200.00,
    "take_profit": 3350.00,
    "max_loss_usd": 500,
    "position_size_pct": 0.02
  },
  "execution": {
    "fill_price": 3250.45,
    "fill_quantity": 10,
    "slippage_bps": 0.5,
    "commission_usd": 12.50
  },
  "status": "filled",
  "current_pnl": 45.50
}
```

## Monitoring Metrics
- Real-time P&L
- Slippage tracking
- Order fill rates
- Execution latency
- Position correlation
- Account leverage
