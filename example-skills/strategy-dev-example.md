# Strategy Development Agent - Example Skill

## Purpose
Generate novel trading strategies based on market data analysis and historical performance patterns.

## Workflow

### 1. Market Analysis Phase
- Analyze 5-year historical price data for ETH/BTC
- Identify volatility patterns, support/resistance levels
- Calculate correlation matrices between assets
- Detect regime changes (trending vs ranging markets)

### 2. Strategy Generation Phase
- Generate 10-15 candidate strategies using:
  - Mean reversion patterns
  - Momentum-based approaches
  - Statistical arbitrage
  - Machine learning predictions
- Each strategy includes:
  - Entry/exit rules
  - Position sizing logic
  - Risk management parameters

### 3. Initial Screening Phase
- Quick backtest on last 6 months of data
- Filter strategies with:
  - Sharpe Ratio > 1.0
  - Win rate > 45%
  - Max drawdown < 20%
- Pass top 5 strategies to Backtesting Agent

## Example Strategy Output

```json
{
  "strategy_id": "mean_reversion_eth_001",
  "name": "ETH Mean Reversion (4H)",
  "description": "Reverts to 20-period moving average on 4H timeframe",
  "rules": {
    "entry": "Price > MA20 + 2*StdDev AND RSI > 70",
    "exit": "Price < MA20 OR RSI < 30",
    "position_size": "2% of account per trade"
  },
  "parameters": {
    "timeframe": "4H",
    "lookback": 20,
    "std_dev_multiplier": 2,
    "rsi_period": 14
  }
}
```

## Performance Metrics Tracked
- Sharpe Ratio
- Win Rate
- Profit Factor
- Max Drawdown
- Calmar Ratio
