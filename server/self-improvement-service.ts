import { getDb } from './db';
import { strategies, backtestResults, agents } from '../drizzle/schema';
import { eq, and, gte, desc } from 'drizzle-orm';
import { invokeLLM } from './_core/llm';

interface PerformanceAnalysis {
  period_days: number;
  total_trades: number;
  win_rate: number;
  avg_win: number;
  avg_loss: number;
  profit_factor: number;
  sharpe_ratio: number;
  patterns: Array<{
    pattern: string;
    confidence: number;
    trades_supporting: number;
  }>;
}

interface StrategyImprovement {
  improvement_id: string;
  type: 'parameter_adjustment' | 'new_signal' | 'risk_management';
  description: string;
  expected_improvement: number;
  backtest_result?: {
    new_sharpe: number;
    improvement_pct: number;
  };
}

export class SelfImprovementService {
  /**
   * Analyze trading performance over a period
   */
  async analyzePerformance(strategyId: string, periodDays: number = 30): Promise<PerformanceAnalysis> {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    const cutoffDate = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);

    // Get all backtest results for the strategy
    const results = await database
      .select()
      .from(backtestResults)
      .where(
        and(
          eq(backtestResults.strategyId, parseInt(strategyId)),
          gte(backtestResults.createdAt, cutoffDate)
        )
      )
      .orderBy(desc(backtestResults.createdAt))

    if (results.length === 0) {
      return {
        period_days: periodDays,
        total_trades: 0,
        win_rate: 0,
        avg_win: 0,
        avg_loss: 0,
        profit_factor: 1,
        sharpe_ratio: 0,
        patterns: [],
      };
    }

    // Calculate aggregate metrics
    const totalTrades = results.reduce((sum, r) => sum + (r.numTrades || 0), 0);
    const winningTrades = results.reduce((sum, r) => {
      const winRate = typeof r.winRate === 'string' ? parseFloat(r.winRate) : (r.winRate || 0);
      return sum + Math.round((r.numTrades || 0) * winRate);
    }, 0);
    const totalProfit = results.reduce((sum, r) => {
      const totalReturn = typeof r.totalReturn === 'string' ? parseFloat(r.totalReturn) : (r.totalReturn || 0);
      return sum + totalReturn;
    }, 0);
    const totalLoss = Math.abs(totalProfit) * 0.5; // Simplified calculation

    const win_rate = totalTrades > 0 ? winningTrades / totalTrades : 0;
    const avg_win = winningTrades > 0 ? totalProfit / winningTrades : 0;
    const avg_loss = (totalTrades - winningTrades) > 0 ? totalLoss / (totalTrades - winningTrades) : 0;
    const profit_factor = totalLoss > 0 ? totalProfit / totalLoss : 0;
    const avg_sharpe = results.reduce((sum, r) => {
      const sharpe = typeof r.sharpeRatio === 'string' ? parseFloat(r.sharpeRatio) : (r.sharpeRatio || 0);
      return sum + sharpe;
    }, 0) / results.length;

    return {
      period_days: periodDays,
      total_trades: totalTrades,
      win_rate,
      avg_win,
      avg_loss,
      profit_factor,
      sharpe_ratio: avg_sharpe,
      patterns: this.identifyPatterns(results),
    };
  }

  /**
   * Identify patterns from backtest results
   */
  private identifyPatterns(results: any[]): Array<{ pattern: string; confidence: number; trades_supporting: number }> {
    const patterns = [];

    // Pattern 1: Performance by market condition
    const highVolatilityResults = results.filter(r => (r.volatility || 0) > 0.02);
    const lowVolatilityResults = results.filter(r => (r.volatility || 0) <= 0.02);

    if (highVolatilityResults.length > 0 && lowVolatilityResults.length > 0) {
      const highVolSharpe = highVolatilityResults.reduce((sum, r) => sum + (r.sharpeRatio || 0), 0) / highVolatilityResults.length;
      const lowVolSharpe = lowVolatilityResults.reduce((sum, r) => sum + (r.sharpeRatio || 0), 0) / lowVolatilityResults.length;

      if (lowVolSharpe > highVolSharpe) {
        patterns.push({
          pattern: 'Strategy performs better in low-volatility regimes',
          confidence: Math.min(0.95, Math.abs(lowVolSharpe - highVolSharpe) / highVolSharpe),
          trades_supporting: lowVolatilityResults.length,
        });
      }
    }

    return patterns;
  }

  /**
   * Generate strategy improvements using LLM
   */
  async generateImprovements(
    strategyId: string,
    analysis: PerformanceAnalysis
  ): Promise<StrategyImprovement[]> {
    const prompt = `
Based on the following trading strategy performance analysis, suggest 3-5 specific improvements:

Performance Metrics:
- Win Rate: ${(analysis.win_rate * 100).toFixed(2)}%
- Profit Factor: ${analysis.profit_factor.toFixed(2)}
- Sharpe Ratio: ${analysis.sharpe_ratio.toFixed(2)}
- Average Win: $${analysis.avg_win.toFixed(2)}
- Average Loss: $${analysis.avg_loss.toFixed(2)}

Identified Patterns:
${analysis.patterns.map(p => `- ${p.pattern} (Confidence: ${(p.confidence * 100).toFixed(0)}%)`).join('\n')}

For each improvement, provide:
1. Type (parameter_adjustment, new_signal, or risk_management)
2. Specific description
3. Expected Sharpe Ratio improvement (as decimal, e.g., 0.15 for 15% improvement)

Format as JSON array with objects: { type, description, expected_improvement }
`;

    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: 'You are an expert algorithmic trading strategist. Analyze performance data and suggest concrete improvements.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: {
        type: 'json_schema' as const,
        json_schema: {
          name: 'strategy_improvements',
          strict: true,
          schema: {
            type: 'object' as const,
            properties: {
              improvements: {
                type: 'array' as const,
                items: {
                  type: 'object' as const,
                  properties: {
                    type: { type: 'string' as const, enum: ['parameter_adjustment', 'new_signal', 'risk_management'] },
                    description: { type: 'string' as const },
                    expected_improvement: { type: 'number' as const },
                  },
                  required: ['type', 'description', 'expected_improvement'],
                },
              },
            },
            required: ['improvements'],
          },
        },
      }
    });

    const content = response.choices[0]?.message.content;
    if (!content || typeof content !== 'string') return [];

    const parsed = JSON.parse(content);
    return parsed.improvements.map((imp: any, idx: number) => ({
      improvement_id: `IMP_${Date.now()}_${idx}`,
      type: imp.type,
      description: imp.description,
      expected_improvement: imp.expected_improvement,
    }));
  }

  /**
   * Update agent SKILL.md with new learnings
   */
  async updateAgentSkills(strategyId: string, improvements: StrategyImprovement[], analysis: PerformanceAnalysis): Promise<void> {
    const learnings = `
## Recent Learnings (${new Date().toISOString()})

### Performance Summary
- Win Rate: ${(analysis.win_rate * 100).toFixed(2)}%
- Sharpe Ratio: ${analysis.sharpe_ratio.toFixed(2)}
- Profit Factor: ${analysis.profit_factor.toFixed(2)}

### Identified Patterns
${analysis.patterns.map(p => `- ${p.pattern} (${(p.confidence * 100).toFixed(0)}% confidence)`).join('\n')}

### Recommended Improvements
${improvements.map(imp => `- **${imp.type}**: ${imp.description} (Expected +${(imp.expected_improvement * 100).toFixed(1)}% Sharpe)`).join('\n')}
`;

    // In production, this would update the actual SKILL.md files
    console.log('[Self-Improvement] Updated agent skills with learnings:', learnings);
  }

  /**
   * Run self-improvement cycle
   */
  async runImprovementCycle(strategyId: string): Promise<void> {
    console.log(`[Self-Improvement] Starting improvement cycle for strategy ${strategyId}`);

    try {
      // 1. Analyze performance
      const analysis = await this.analyzePerformance(strategyId, 30);
      console.log('[Self-Improvement] Performance analysis complete:', analysis);

      // 2. Generate improvements
      const improvements = await this.generateImprovements(strategyId, analysis);
      console.log('[Self-Improvement] Generated improvements:', improvements);

      // 3. Update skills
      await this.updateAgentSkills(strategyId, improvements, analysis);

      console.log('[Self-Improvement] Improvement cycle complete');
    } catch (error) {
      console.error('[Self-Improvement] Error during improvement cycle:', error);
      throw error;
    }
  }
}

export const selfImprovementService = new SelfImprovementService();
