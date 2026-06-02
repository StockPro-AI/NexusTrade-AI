# Backtesting & Optimization Agent - Example Skill

## Purpose
Rigorously test strategies against historical data, optimize parameters, detect overfitting, and validate robustness.

## Workflow

### 1. Backtesting Phase
- Load 5-year historical OHLCV data
- Simulate trades with realistic slippage/commissions
- Calculate performance metrics:
  - Sharpe Ratio, Sortino Ratio
  - Max Drawdown, Calmar Ratio
  - Win Rate, Profit Factor
  - Consecutive Wins/Losses

### 2. Parameter Optimization Phase
- Use Bayesian optimization or genetic algorithms
- Test 100-500 parameter combinations
- Identify optimal settings for:
  - Entry/exit thresholds
  - Position sizing
  - Risk management levels

### 3. Overfitting Detection Phase
- Walk-forward analysis (train on 60%, test on 20%, validate on 20%)
- Out-of-sample testing
- Parameter sensitivity analysis
- Monte Carlo simulation (1000 paths)

### 4. Robustness Validation Phase
- Test on different market regimes (trending, ranging, volatile)
- Test on different asset pairs
- Stress test with extreme market conditions
- Calculate Sharpe Ratio confidence intervals

## Example Output

```json
{
  "strategy_id": "mean_reversion_eth_001",
  "backtest_results": {
    "total_return": 0.245,
    "sharpe_ratio": 1.85,
    "max_drawdown": -0.18,
    "win_rate": 0.52,
    "profit_factor": 1.95
  },
  "optimization": {
    "best_parameters": {
      "lookback": 22,
      "std_dev_multiplier": 2.1,
      "rsi_period": 15
    },
    "improvement": 0.15
  },
  "overfitting_check": {
    "in_sample_sharpe": 1.85,
    "out_of_sample_sharpe": 1.62,
    "degradation": 0.12,
    "status": "acceptable"
  },
  "monte_carlo": {
    "confidence_95": [1.45, 2.25],
    "risk_of_ruin": 0.02
  }
}
```

## Metrics Tracked
- Sharpe Ratio (in-sample vs out-of-sample)
- Profit Factor
- Win Rate
- Max Consecutive Losses
- Drawdown Duration
- Recovery Factor
