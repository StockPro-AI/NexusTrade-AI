# Self-Improvement Agent - Example Skill

## Purpose
Continuously analyze trading performance, identify improvement opportunities, and autonomously evolve strategies and agent capabilities.

## Workflow

### 1. Performance Analysis Phase
- Aggregate all trades from the last 7/30/90 days
- Calculate performance metrics by strategy, market condition, time of day
- Identify winning vs losing patterns
- Analyze correlation between market conditions and performance

### 2. Root Cause Analysis Phase
- Identify why certain strategies underperformed
- Analyze market regime changes
- Check for overfitting signals
- Evaluate risk management effectiveness

### 3. Improvement Generation Phase
- Generate 5-10 strategy variations based on learnings
- Suggest parameter adjustments
- Propose new entry/exit signals
- Recommend risk management tweaks

### 4. Skill Evolution Phase
- Update SKILL.md files with new learnings
- Document successful patterns
- Archive failed approaches
- Update LLM prompts with new insights

### 5. Validation Phase
- Backtest new variations against historical data
- Compare against baseline strategy
- Estimate expected improvement
- Rank improvements by potential ROI

## Example Self-Improvement Cycle

```json
{
  "cycle_id": "SELF_IMPROVE_20260601",
  "timestamp": "2026-06-01T00:00:00Z",
  "analysis": {
    "period_days": 30,
    "total_trades": 156,
    "win_rate": 0.52,
    "avg_win": 245.50,
    "avg_loss": -198.30,
    "profit_factor": 1.89,
    "sharpe_ratio": 1.72
  },
  "patterns_identified": [
    {
      "pattern": "Mean reversion works best in low-volatility regimes",
      "confidence": 0.85,
      "trades_supporting": 42
    },
    {
      "pattern": "Trend-following fails during consolidation",
      "confidence": 0.78,
      "trades_supporting": 38
    }
  ],
  "improvements_generated": [
    {
      "improvement_id": "IMP_001",
      "type": "parameter_adjustment",
      "description": "Increase lookback from 20 to 25 for better signal quality",
      "expected_sharpe_improvement": 0.15,
      "backtest_result": {
        "new_sharpe": 1.87,
        "improvement_pct": 8.7
      }
    },
    {
      "improvement_id": "IMP_002",
      "type": "new_signal",
      "description": "Add volatility filter to avoid low-liquidity periods",
      "expected_sharpe_improvement": 0.22,
      "backtest_result": {
        "new_sharpe": 1.94,
        "improvement_pct": 12.8
      }
    }
  ],
  "skill_updates": {
    "updated_skills": ["strategy-dev-example.md", "backtesting-example.md"],
    "new_learnings_documented": 3,
    "prompts_updated": 2
  },
  "recommendations": {
    "next_strategy_to_deploy": "IMP_002",
    "estimated_improvement": 0.22,
    "confidence": 0.82
  }
}
```

## Continuous Learning Metrics
- Strategy performance trends
- Market regime detection accuracy
- Improvement prediction accuracy
- Skill effectiveness rating
- Agent decision quality
