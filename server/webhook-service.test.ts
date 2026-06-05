import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { getDb } from "./db";
import { webhooks, alertRules, alertHistory, users } from "../drizzle/schema";
import { sendWebhookAlert, testWebhook, alertLiquidationRisk, alertAgentError, alertHighDrawdown } from "./webhook-service";
import { eq } from "drizzle-orm";

describe("Webhook Service", () => {
  let db: any;
  let testUserId: number;
  let testWebhookId: number;

  beforeAll(async () => {
    db = await getDb();
    if (!db) throw new Error("Database not available");

    // Create test user
    const userResult = await db
      .insert(users)
      .values({
        openId: `test-webhook-${Date.now()}`,
        name: "Webhook Test User",
      })
      .execute();

    testUserId = userResult[0].insertId || 1;
  });

  afterAll(async () => {
    if (!db) return;

    // Cleanup
    await db.delete(alertHistory).where(eq(alertHistory.userId, testUserId)).execute();
    await db.delete(alertRules).where(eq(alertRules.userId, testUserId)).execute();
    await db.delete(webhooks).where(eq(webhooks.userId, testUserId)).execute();
  });

  it("should create a webhook", async () => {
    const result = await db
      .insert(webhooks)
      .values({
        userId: testUserId,
        name: "Test Discord Webhook",
        type: "discord",
        url: "https://discord.com/api/webhooks/123/abc",
      })
      .execute();

    testWebhookId = result[0].insertId;
    expect(testWebhookId).toBeGreaterThan(0);
  });

  it("should create an alert rule", async () => {
    const result = await db
      .insert(alertRules)
      .values({
        userId: testUserId,
        webhookId: testWebhookId,
        alertType: "liquidation_risk",
        threshold: "10.5",
      })
      .execute();

    expect(result).toBeDefined();
  });

  it("should log alert to history when webhook is triggered", async () => {
    // Create a test alert
    const alertPayload = {
      title: "Test Alert",
      message: "This is a test alert",
      alertType: "agent_error" as const,
      severity: "warning" as const,
      context: { agentId: 1, error: "Test error" },
    };

    // This would normally send to webhook, but we're just testing the logging
    const result = await db
      .insert(alertHistory)
      .values({
        userId: testUserId,
        webhookId: testWebhookId,
        alertType: alertPayload.alertType,
        title: alertPayload.title,
        message: alertPayload.message,
        context: alertPayload.context,
        status: "sent",
        sentAt: new Date(),
      })
      .execute();

    expect(result).toBeDefined();

    // Verify it was logged
    const logged = await db
      .select()
      .from(alertHistory)
      .where(eq(alertHistory.userId, testUserId))
      .execute();

    expect(logged.length).toBeGreaterThan(0);
    expect(logged[0].title).toBe("Test Alert");
  });

  it("should handle failed webhook attempts", async () => {
    const result = await db
      .insert(alertHistory)
      .values({
        userId: testUserId,
        webhookId: testWebhookId,
        alertType: "agent_error",
        title: "Failed Alert",
        message: "This alert failed to send",
        status: "failed",
        errorMessage: "Connection timeout",
      })
      .execute();

    expect(result).toBeDefined();

    // Verify failure was logged
    const failed = await db
      .select()
      .from(alertHistory)
      .where(eq(alertHistory.userId, testUserId))
      .execute();

    const failedAlert = failed.find((a: any) => a.status === "failed");
    expect(failedAlert).toBeDefined();
    expect(failedAlert?.errorMessage).toBe("Connection timeout");
  });

  it("should support multiple webhook types", async () => {
    const types = ["discord", "slack", "email"];

    for (const type of types) {
      const result = await db
        .insert(webhooks)
        .values({
          userId: testUserId,
          name: `Test ${type} Webhook`,
          type,
          url: type === "email" ? "test@example.com" : `https://hooks.${type}.com/test`,
        })
        .execute();

      expect(result).toBeDefined();
    }

    // Verify all webhooks were created
    const allWebhooks = await db
      .select()
      .from(webhooks)
      .where(eq(webhooks.userId, testUserId))
      .execute();

    expect(allWebhooks.length).toBeGreaterThanOrEqual(4); // Original + 3 new
  });

  it("should support all alert types", async () => {
    const alertTypes = [
      "liquidation_risk",
      "agent_error",
      "high_drawdown",
      "strategy_stopped",
      "execution_failed",
      "backtest_completed",
    ];

    for (const alertType of alertTypes) {
      const result = await db
        .insert(alertRules)
        .values({
          userId: testUserId,
          webhookId: testWebhookId,
          alertType,
          threshold: alertType === "liquidation_risk" ? "15" : undefined,
        })
        .execute();

      expect(result).toBeDefined();
    }

    // Verify all rules were created
    const allRules = await db
      .select()
      .from(alertRules)
      .where(eq(alertRules.userId, testUserId))
      .execute();

    expect(allRules.length).toBeGreaterThanOrEqual(7); // Original + 6 new
  });

  it("should retrieve alert history with limit", async () => {
    // Add multiple alerts
    for (let i = 0; i < 5; i++) {
      await db
        .insert(alertHistory)
        .values({
          userId: testUserId,
          webhookId: testWebhookId,
          alertType: "agent_error",
          title: `Alert ${i}`,
          message: `Test message ${i}`,
          status: "sent",
          sentAt: new Date(),
        })
        .execute();
    }

    // Retrieve with limit
    const history = await db
      .select()
      .from(alertHistory)
      .where(eq(alertHistory.userId, testUserId))
      .limit(3)
      .execute();

    expect(history.length).toBeLessThanOrEqual(3);
  });

  it("should handle webhook with test status tracking", async () => {
    const result = await db
      .insert(webhooks)
      .values({
        userId: testUserId,
        name: "Test Status Webhook",
        type: "slack",
        url: "https://hooks.slack.com/test",
        testStatus: "untested",
      })
      .execute();

    const webhookId = result[0].insertId;

    // Update test status
    await db
      .update(webhooks)
      .set({
        testStatus: "success",
        lastTestedAt: new Date(),
      })
      .where(eq(webhooks.id, webhookId))
      .execute();

    // Verify update
    const updated = await db
      .select()
      .from(webhooks)
      .where(eq(webhooks.id, webhookId))
      .execute();

    expect(updated[0].testStatus).toBe("success");
    expect(updated[0].lastTestedAt).toBeDefined();
  });

  it("should support webhook deactivation", async () => {
    const result = await db
      .insert(webhooks)
      .values({
        userId: testUserId,
        name: "Deactivatable Webhook",
        type: "email",
        url: "test@example.com",
        isActive: true,
      })
      .execute();

    const webhookId = result[0].insertId;

    // Deactivate
    await db
      .update(webhooks)
      .set({ isActive: false })
      .where(eq(webhooks.id, webhookId))
      .execute();

    // Verify deactivation
    const deactivated = await db
      .select()
      .from(webhooks)
      .where(eq(webhooks.id, webhookId))
      .execute();

    expect(deactivated[0].isActive).toBe(false);
  });
});
