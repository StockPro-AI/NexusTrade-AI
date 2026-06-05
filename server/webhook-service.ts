import { getDb } from "./db";
import { webhooks, alertRules, alertHistory, InsertAlertHistory } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export type WebhookType = "discord" | "slack" | "email";
export type AlertType = "liquidation_risk" | "agent_error" | "high_drawdown" | "strategy_stopped" | "execution_failed" | "backtest_completed";

export interface AlertPayload {
  title: string;
  message: string;
  alertType: AlertType;
  severity: "info" | "warning" | "error" | "critical";
  context?: Record<string, any>;
}

interface DiscordEmbed {
  title: string;
  description: string;
  color: number;
  fields: Array<{ name: string; value: string; inline?: boolean }>;
  timestamp: string;
}

interface DiscordPayload {
  embeds: DiscordEmbed[];
  content?: string;
}

interface SlackPayload {
  text: string;
  attachments: Array<{
    color: string;
    title: string;
    text: string;
    fields: Array<{ title: string; value: string; short: boolean }>;
    ts: number;
  }>;
}

/**
 * Send webhook alert to configured endpoints
 */
export async function sendWebhookAlert(
  userId: number,
  alertType: AlertType,
  payload: AlertPayload
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get active alert rules for this user
  const rules = await db
    .select()
    .from(alertRules)
    .where(and(eq(alertRules.userId, userId), eq(alertRules.isActive, true), eq(alertRules.alertType, alertType)))
    .execute();

  if (rules.length === 0) return;

  // Get webhooks for these rules
  const webhookIds = rules.map((r) => r.webhookId);
  const activeWebhooks = await db
    .select()
    .from(webhooks)
    .where(and(eq(webhooks.userId, userId), eq(webhooks.isActive, true)))
    .execute();

  const targetWebhooks = activeWebhooks.filter((w) => webhookIds.includes(w.id));

  // Send to each webhook
  for (const webhook of targetWebhooks) {
    try {
      await sendToWebhook(webhook.type, webhook.url, payload);

      // Log success
      await db
        .insert(alertHistory)
        .values({
          userId,
          webhookId: webhook.id,
          alertType: payload.alertType,
          title: payload.title,
          message: payload.message,
          context: payload.context,
          status: "sent",
          sentAt: new Date(),
        })
        .execute();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";

      // Log failure
      await db
        .insert(alertHistory)
        .values({
          userId,
          webhookId: webhook.id,
          alertType: payload.alertType,
          title: payload.title,
          message: payload.message,
          context: payload.context,
          status: "failed",
          errorMessage,
        })
        .execute();

      console.error(`Failed to send webhook alert to ${webhook.type}:`, errorMessage);
    }
  }
}

/**
 * Send alert to specific webhook endpoint
 */
async function sendToWebhook(type: WebhookType, url: string, payload: AlertPayload): Promise<void> {
  switch (type) {
    case "discord":
      await sendDiscordWebhook(url, payload);
      break;
    case "slack":
      await sendSlackWebhook(url, payload);
      break;
    case "email":
      await sendEmailAlert(url, payload);
      break;
    default:
      throw new Error(`Unknown webhook type: ${type}`);
  }
}

/**
 * Send Discord webhook
 */
async function sendDiscordWebhook(webhookUrl: string, payload: AlertPayload): Promise<void> {
  const colorMap: Record<string, number> = {
    info: 0x3498db, // Blue
    warning: 0xf39c12, // Orange
    error: 0xe74c3c, // Red
    critical: 0xc0392b, // Dark Red
  };

  const discordPayload: DiscordPayload = {
    embeds: [
      {
        title: payload.title,
        description: payload.message,
        color: colorMap[payload.severity] || 0x3498db,
        fields: payload.context
          ? Object.entries(payload.context).map(([key, value]) => ({
              name: key,
              value: String(value),
              inline: true,
            }))
          : [],
        timestamp: new Date().toISOString(),
      },
    ],
  };

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(discordPayload),
  });

  if (!response.ok) {
    throw new Error(`Discord webhook failed: ${response.statusText}`);
  }
}

/**
 * Send Slack webhook
 */
async function sendSlackWebhook(webhookUrl: string, payload: AlertPayload): Promise<void> {
  const colorMap: Record<string, string> = {
    info: "#3498db",
    warning: "#f39c12",
    error: "#e74c3c",
    critical: "#c0392b",
  };

  const slackPayload: SlackPayload = {
    text: `🚨 ${payload.title}`,
    attachments: [
      {
        color: colorMap[payload.severity] || "#3498db",
        title: payload.title,
        text: payload.message,
        fields: payload.context
          ? Object.entries(payload.context).map(([key, value]) => ({
              title: key,
              value: String(value),
              short: true,
            }))
          : [],
        ts: Math.floor(Date.now() / 1000),
      },
    ],
  };

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(slackPayload),
  });

  if (!response.ok) {
    throw new Error(`Slack webhook failed: ${response.statusText}`);
  }
}

/**
 * Send email alert via Manus built-in email service
 */
async function sendEmailAlert(emailAddress: string, payload: AlertPayload): Promise<void> {
  const emailBody = `
<h2>${payload.title}</h2>
<p>${payload.message}</p>
${
  payload.context
    ? `
<h3>Details:</h3>
<ul>
${Object.entries(payload.context)
  .map(([key, value]) => `<li><strong>${key}:</strong> ${value}</li>`)
  .join("")}
</ul>
`
    : ""
}
<p>Sent at: ${new Date().toISOString()}</p>
  `;

  // Use Manus built-in notification API
  const forgeApiUrl = process.env.BUILT_IN_FORGE_API_URL;
  const forgeApiKey = process.env.BUILT_IN_FORGE_API_KEY;

  if (!forgeApiUrl || !forgeApiKey) {
    throw new Error("Manus API credentials not configured");
  }

  const response = await fetch(`${forgeApiUrl}/notification/send-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${forgeApiKey}`,
    },
    body: JSON.stringify({
      to: emailAddress,
      subject: `[Alert] ${payload.title}`,
      html: emailBody,
    }),
  });

  if (!response.ok) {
    throw new Error(`Email alert failed: ${response.statusText}`);
  }
}

/**
 * Test webhook configuration
 */
export async function testWebhook(webhookId: number, userId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const webhook = await db
    .select()
    .from(webhooks)
    .where(and(eq(webhooks.id, webhookId), eq(webhooks.userId, userId)))
    .execute();

  if (webhook.length === 0) {
    throw new Error("Webhook not found");
  }

  const testPayload: AlertPayload = {
    title: "Test Alert",
    message: "This is a test alert from Hyperliquid Trading Dashboard",
    alertType: "agent_error",
    severity: "info",
    context: {
      testTime: new Date().toISOString(),
      status: "Testing webhook configuration",
    },
  };

  try {
    await sendToWebhook(webhook[0].type, webhook[0].url, testPayload);

    // Update test status
    await db
      .update(webhooks)
      .set({
        testStatus: "success",
        lastTestedAt: new Date(),
      })
      .where(eq(webhooks.id, webhookId))
      .execute();
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    // Update test status
    await db
      .update(webhooks)
      .set({
        testStatus: "failed",
        lastTestedAt: new Date(),
      })
      .where(eq(webhooks.id, webhookId))
      .execute();

    throw new Error(`Webhook test failed: ${errorMessage}`);
  }
}

/**
 * Create alert for liquidation risk
 */
export async function alertLiquidationRisk(
  userId: number,
  context: {
    agentId: number;
    riskPercentage: number;
    currentEquity: number;
    liquidationPrice: number;
  }
): Promise<void> {
  await sendWebhookAlert(userId, "liquidation_risk", {
    title: "⚠️ Liquidation Risk Alert",
    message: `Agent ${context.agentId} is at risk of liquidation. Risk level: ${context.riskPercentage.toFixed(2)}%`,
    alertType: "liquidation_risk",
    severity: "critical",
    context,
  });
}

/**
 * Create alert for agent error
 */
export async function alertAgentError(
  userId: number,
  context: {
    agentId: number;
    agentType: string;
    errorMessage: string;
    errorCode?: string;
  }
): Promise<void> {
  await sendWebhookAlert(userId, "agent_error", {
    title: "❌ Agent Error",
    message: `${context.agentType} agent ${context.agentId} encountered an error: ${context.errorMessage}`,
    alertType: "agent_error",
    severity: "error",
    context,
  });
}

/**
 * Create alert for high drawdown
 */
export async function alertHighDrawdown(
  userId: number,
  context: {
    strategyId: number;
    drawdownPercentage: number;
    peakEquity: number;
    currentEquity: number;
  }
): Promise<void> {
  await sendWebhookAlert(userId, "high_drawdown", {
    title: "📉 High Drawdown Alert",
    message: `Strategy ${context.strategyId} has experienced a drawdown of ${context.drawdownPercentage.toFixed(2)}%`,
    alertType: "high_drawdown",
    severity: "warning",
    context,
  });
}
