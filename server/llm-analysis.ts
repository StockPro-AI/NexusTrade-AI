import { invokeLLM } from './_core/llm';

interface BacktestResult {
  strategyId: number;
  totalReturn: number;
  sharpeRatio: number;
  maxDrawdown: number;
  winRate: number;
  trades: number;
  startDate: Date;
  endDate: Date;
}

interface AnalysisResult {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  riskAssessment: string;
}

export async function analyzeBacktestResults(
  backtest: BacktestResult,
  strategyDescription: string
): Promise<AnalysisResult> {
  const prompt = `
You are an expert quantitative analyst specializing in trading strategy evaluation.

Analyze the following backtest results and provide actionable insights:

Strategy: ${strategyDescription}
Total Return: ${(backtest.totalReturn * 100).toFixed(2)}%
Sharpe Ratio: ${backtest.sharpeRatio.toFixed(2)}
Max Drawdown: ${(backtest.maxDrawdown * 100).toFixed(2)}%
Win Rate: ${(backtest.winRate * 100).toFixed(2)}%
Number of Trades: ${backtest.trades}
Backtest Period: ${backtest.startDate.toISOString()} to ${backtest.endDate.toISOString()}

Please provide:
1. A brief summary of the strategy's performance
2. Key strengths (list 2-3 items)
3. Key weaknesses (list 2-3 items)
4. Specific recommendations for improvement
5. Risk assessment and suitability for live trading

Format your response as JSON with keys: summary, strengths, weaknesses, recommendations, riskAssessment
  `;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: 'You are an expert quantitative analyst. Respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'backtest_analysis',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              strengths: { type: 'array', items: { type: 'string' } },
              weaknesses: { type: 'array', items: { type: 'string' } },
              recommendations: { type: 'array', items: { type: 'string' } },
              riskAssessment: { type: 'string' }
            },
            required: ['summary', 'strengths', 'weaknesses', 'recommendations', 'riskAssessment'],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message.content;
    if (!content || typeof content !== 'string') {
      throw new Error('No response from LLM');
    }

    const parsed = JSON.parse(content);
    return {
      summary: parsed.summary,
      strengths: parsed.strengths,
      weaknesses: parsed.weaknesses,
      recommendations: parsed.recommendations,
      riskAssessment: parsed.riskAssessment
    };
  } catch (error) {
    console.error('[LLM Analysis] Error analyzing backtest:', error);
    throw error;
  }
}

export async function generateStrategyImprovements(
  strategyDescription: string,
  backtestResults: BacktestResult
): Promise<string[]> {
  const prompt = `
You are a quantitative trading strategy expert. Based on the following strategy and its backtest results, generate 3-5 specific, actionable improvements.

Strategy: ${strategyDescription}

Backtest Results:
- Total Return: ${(backtestResults.totalReturn * 100).toFixed(2)}%
- Sharpe Ratio: ${backtestResults.sharpeRatio.toFixed(2)}
- Max Drawdown: ${(backtestResults.maxDrawdown * 100).toFixed(2)}%
- Win Rate: ${(backtestResults.winRate * 100).toFixed(2)}%

Provide specific improvements as a JSON array of strings. Each improvement should be:
1. Concrete and implementable
2. Based on the backtest metrics
3. Focused on risk management or return optimization

Return as JSON: ["improvement1", "improvement2", ...]
  `;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: 'You are a quantitative trading expert. Respond with a valid JSON array only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const content = response.choices[0]?.message.content;
    if (!content || typeof content !== 'string') {
      throw new Error('No response from LLM');
    }

    return JSON.parse(content);
  } catch (error) {
    console.error('[LLM Analysis] Error generating improvements:', error);
    throw error;
  }
}

export async function summarizeAgentLogs(logs: string[]): Promise<string> {
  const logsText = logs.join('\n');
  const prompt = `
Summarize the following agent execution logs in 2-3 sentences, highlighting:
1. Overall status (success/failure)
2. Key metrics or results
3. Any errors or issues

Logs:
${logsText}

Provide a concise, professional summary.
  `;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: 'You are a professional analyst. Provide concise summaries.'
        },
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const content = response.choices[0]?.message.content;
    return (typeof content === 'string' ? content : 'Unable to summarize logs');
  } catch (error) {
    console.error('[LLM Analysis] Error summarizing logs:', error);
    throw error;
  }
}
