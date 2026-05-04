/**
 * Owner Notification Service
 * Sends critical alerts to the project owner
 */

import { notifyOwner } from './_core/notification';

export enum NotificationType {
  LIQUIDATION_WARNING = 'liquidation_warning',
  AGENT_ERROR = 'agent_error',
  STRATEGY_DEPLOYED = 'strategy_deployed',
  UNUSUAL_PNL = 'unusual_pnl',
  HIGH_DRAWDOWN = 'high_drawdown',
  CONNECTION_LOST = 'connection_lost',
  BACKTEST_COMPLETE = 'backtest_complete'
}

export interface NotificationPayload {
  type: NotificationType;
  title: string;
  content: string;
  severity: 'info' | 'warning' | 'critical';
  metadata?: Record<string, unknown>;
}

/**
 * Send liquidation warning when margin ratio drops below threshold
 */
export async function notifyLiquidationWarning(
  symbol: string,
  marginRatio: number,
  threshold: number
): Promise<boolean> {
  const content = `
**Liquidation Warning**

Symbol: ${symbol}
Current Margin Ratio: ${(marginRatio * 100).toFixed(2)}%
Warning Threshold: ${(threshold * 100).toFixed(2)}%

Action Required: Consider reducing leverage or closing positions to avoid liquidation.
  `;

  return notifyOwner({
    title: `⚠️ Liquidation Risk - ${symbol}`,
    content
  });
}

/**
 * Send agent error notification
 */
export async function notifyAgentError(
  agentName: string,
  error: string,
  stackTrace?: string
): Promise<boolean> {
  const content = `
**Agent Error**

Agent: ${agentName}
Error: ${error}
${stackTrace ? `\nStack Trace:\n\`\`\`\n${stackTrace}\n\`\`\`` : ''}

Status: The agent has been paused. Please investigate and restart.
  `;

  return notifyOwner({
    title: `❌ Agent Error - ${agentName}`,
    content
  });
}

/**
 * Send strategy deployment notification
 */
export async function notifyStrategyDeployed(
  strategyName: string,
  backtestResults: {
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
  }
): Promise<boolean> {
  const content = `
**Strategy Deployed Successfully**

Strategy: ${strategyName}

Backtest Results:
- Total Return: ${(backtestResults.totalReturn * 100).toFixed(2)}%
- Sharpe Ratio: ${backtestResults.sharpeRatio.toFixed(2)}
- Max Drawdown: ${(backtestResults.maxDrawdown * 100).toFixed(2)}%
- Win Rate: ${(backtestResults.winRate * 100).toFixed(2)}%

The strategy is now live and executing trades.
  `;

  return notifyOwner({
    title: `✅ Strategy Deployed - ${strategyName}`,
    content
  });
}

/**
 * Send unusual P&L movement notification
 */
export async function notifyUnusualPnL(
  pnlChange: number,
  percentChange: number,
  timeframe: string
): Promise<boolean> {
  const direction = pnlChange > 0 ? '📈 Gain' : '📉 Loss';
  const content = `
**Unusual P&L Movement**

${direction}
Amount: $${Math.abs(pnlChange).toFixed(2)}
Percentage: ${Math.abs(percentChange).toFixed(2)}%
Timeframe: ${timeframe}

This movement is outside normal parameters. Review active positions and strategies.
  `;

  return notifyOwner({
    title: `⚡ Unusual P&L - ${direction}`,
    content
  });
}

/**
 * Send high drawdown notification
 */
export async function notifyHighDrawdown(
  currentDrawdown: number,
  maxDrawdown: number,
  threshold: number
): Promise<boolean> {
  const content = `
**High Drawdown Alert**

Current Drawdown: ${(currentDrawdown * 100).toFixed(2)}%
Max Drawdown (24h): ${(maxDrawdown * 100).toFixed(2)}%
Alert Threshold: ${(threshold * 100).toFixed(2)}%

Consider reviewing risk management settings or pausing aggressive strategies.
  `;

  return notifyOwner({
    title: `⚠️ High Drawdown Alert`,
    content
  });
}

/**
 * Send connection lost notification
 */
export async function notifyConnectionLost(
  provider: string,
  lastConnected: Date
): Promise<boolean> {
  const content = `
**Exchange Connection Lost**

Provider: ${provider}
Last Connected: ${lastConnected.toISOString()}

Attempting to reconnect. If this persists, please check:
1. Network connectivity
2. API credentials
3. Exchange status
  `;

  return notifyOwner({
    title: `🔌 Connection Lost - ${provider}`,
    content
  });
}

/**
 * Send backtest completion notification
 */
export async function notifyBacktestComplete(
  strategyName: string,
  results: {
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
    trades: number;
  }
): Promise<boolean> {
  const content = `
**Backtest Completed**

Strategy: ${strategyName}

Results:
- Total Return: ${(results.totalReturn * 100).toFixed(2)}%
- Sharpe Ratio: ${results.sharpeRatio.toFixed(2)}
- Max Drawdown: ${(results.maxDrawdown * 100).toFixed(2)}%
- Win Rate: ${(results.winRate * 100).toFixed(2)}%
- Number of Trades: ${results.trades}

Ready for deployment or further optimization.
  `;

  return notifyOwner({
    title: `✅ Backtest Complete - ${strategyName}`,
    content
  });
}

/**
 * Generic notification sender with severity levels
 */
export async function sendOwnerNotification(
  payload: NotificationPayload
): Promise<boolean> {
  const severityEmoji = {
    info: 'ℹ️',
    warning: '⚠️',
    critical: '🚨'
  };

  const emoji = severityEmoji[payload.severity];
  const title = `${emoji} ${payload.title}`;

  return notifyOwner({
    title,
    content: payload.content
  });
}

/**
 * Batch notification system for multiple alerts
 */
export class NotificationBatcher {
  private queue: NotificationPayload[] = [];
  private batchTimeout: NodeJS.Timeout | null = null;
  private batchSize = 5;
  private batchDelayMs = 5000; // 5 seconds

  addNotification(payload: NotificationPayload): void {
    this.queue.push(payload);

    if (this.queue.length >= this.batchSize) {
      this.flush();
    } else if (!this.batchTimeout) {
      this.batchTimeout = setTimeout(() => this.flush(), this.batchDelayMs);
    }
  }

  async flush(): Promise<void> {
    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout);
      this.batchTimeout = null;
    }

    if (this.queue.length === 0) return;

    const notifications = this.queue.splice(0, this.batchSize);

    // Group by severity
    const critical = notifications.filter(n => n.severity === 'critical');
    const warnings = notifications.filter(n => n.severity === 'warning');
    const infos = notifications.filter(n => n.severity === 'info');

    // Send critical notifications immediately
    for (const notif of critical) {
      await sendOwnerNotification(notif);
    }

    // Batch warnings and infos
    if (warnings.length > 0 || infos.length > 0) {
      const content = `
**Batch Notifications (${warnings.length} warnings, ${infos.length} infos)**

${warnings.map(n => `- ⚠️ ${n.title}: ${n.content.split('\n')[0]}`).join('\n')}
${infos.map(n => `- ℹ️ ${n.title}: ${n.content.split('\n')[0]}`).join('\n')}
      `;

      await notifyOwner({
        title: '📋 Batch Update',
        content
      });
    }
  }
}

// Global notification batcher instance
export const notificationBatcher = new NotificationBatcher();
