import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

vi.setConfig({ testTimeout: 30000 });
import { getDb } from "./db";
import { agentLogs } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Agent Logs", () => {
  let db: Awaited<ReturnType<typeof getDb>>;

  beforeAll(async () => {
    db = await getDb();
    if (!db) throw new Error("Database not available");
  });

  afterAll(async () => {
    // Cleanup test data
    if (db) {
      await db.delete(agentLogs).where(eq(agentLogs.agentType, "strategy_dev")).execute();
    }
  });

  it("should create an agent log entry", async () => {
    if (!db) throw new Error("Database not available");

    const result = await db
      .insert(agentLogs)
      .values({
        userId: 1,
        agentId: 1,
        agentType: "strategy_dev",
        logLevel: "info",
        message: "Test log message",
        context: { test: true },
        stackTrace: null,
        timestamp: new Date(),
      })
      .execute();

    expect(result).toBeDefined();
  });

  it("should retrieve agent logs with filtering", async () => {
    if (!db) throw new Error("Database not available");

    // Insert test data
    await db
      .insert(agentLogs)
      .values({
        userId: 1,
        agentId: 1,
        agentType: "backtesting",
        logLevel: "warn",
        message: "Test warning",
        context: null,
        stackTrace: null,
        timestamp: new Date(),
      })
      .execute();

    // Query logs by agent type
    const typeFilteredLogs = await db
      .select()
      .from(agentLogs)
      .where(eq(agentLogs.agentType, "backtesting"))
      .execute();

    expect(typeFilteredLogs.length).toBeGreaterThan(0);
    expect(typeFilteredLogs.some(log => log.agentType === "backtesting")).toBe(true);

    // Query logs by log level
    const levelFilteredLogs = await db
      .select()
      .from(agentLogs)
      .where(eq(agentLogs.logLevel, "warn"))
      .execute();

    expect(levelFilteredLogs.length).toBeGreaterThan(0);
    expect(levelFilteredLogs.some(log => log.logLevel === "warn")).toBe(true);
  });

  it("should handle error logs", async () => {
    if (!db) throw new Error("Database not available");

    const stackTrace = "Error: Test error\n  at function (file.ts:10:5)";

    await db
      .insert(agentLogs)
      .values({
        userId: 1,
        agentId: 2,
        agentType: "execution",
        logLevel: "error",
        message: "Critical execution error",
        context: { orderId: "123", status: "failed" },
        stackTrace,
        timestamp: new Date(),
      })
      .execute();

    const errorLogs = await db
      .select()
      .from(agentLogs)
      .where(eq(agentLogs.logLevel, "error"))
      .execute();

    expect(errorLogs.length).toBeGreaterThan(0);
    expect(errorLogs[0].stackTrace).toContain("Error:");
  });

  it("should support all agent types", async () => {
    if (!db) throw new Error("Database not available");

    const agentTypes = ["strategy_dev", "backtesting", "execution", "self_improvement", "monitoring"] as const;

    for (const type of agentTypes) {
      await db
        .insert(agentLogs)
        .values({
          userId: 1,
          agentId: 1,
          agentType: type,
          logLevel: "info",
          message: `Test message for ${type}`,
          context: null,
          stackTrace: null,
          timestamp: new Date(),
        })
        .execute();
    }

    for (const type of agentTypes) {
      const logs = await db
        .select()
        .from(agentLogs)
        .where(eq(agentLogs.agentType, type))
        .execute();

      expect(logs.length).toBeGreaterThan(0);
      expect(logs[0].agentType).toBe(type);
    }
  });

  it("should support all log levels", async () => {
    if (!db) throw new Error("Database not available");

    const logLevels = ["debug", "info", "warn", "error"] as const;

    for (const level of logLevels) {
      await db
        .insert(agentLogs)
        .values({
          userId: 1,
          agentId: 1,
          agentType: "strategy_dev",
          logLevel: level,
          message: `Test ${level} message`,
          context: null,
          stackTrace: null,
          timestamp: new Date(),
        })
        .execute();
    }

    for (const level of logLevels) {
      const logs = await db
        .select()
        .from(agentLogs)
        .where(eq(agentLogs.logLevel, level))
        .execute();

      expect(logs.length).toBeGreaterThan(0);
      expect(logs[0].logLevel).toBe(level);
    }
  });

  it("should delete logs", async () => {
    if (!db) throw new Error("Database not available");

    // Insert a test log
    const insertResult = await db
      .insert(agentLogs)
      .values({
        userId: 1,
        agentId: 99,
        agentType: "monitoring",
        logLevel: "info",
        message: "Test log to delete",
        context: null,
        stackTrace: null,
        timestamp: new Date(),
      })
      .execute();

    // Verify it exists
    const beforeDelete = await db
      .select()
      .from(agentLogs)
      .where(eq(agentLogs.agentId, 99))
      .execute();

    expect(beforeDelete.length).toBeGreaterThan(0);

    // Delete it
    await db.delete(agentLogs).where(eq(agentLogs.agentId, 99)).execute();

    // Verify it's gone
    const afterDelete = await db
      .select()
      .from(agentLogs)
      .where(eq(agentLogs.agentId, 99))
      .execute();

    expect(afterDelete.length).toBe(0);
  });
});
