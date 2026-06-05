import { drizzle } from "drizzle-orm/mysql2";
import { eq, desc, and } from "drizzle-orm";
import { InsertUser, users, agentLogs, InsertAgentLog, webhooks, alertRules, alertHistory, InsertWebhook, InsertAlertRule } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser) {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return null;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });

    // Hole den User nach dem Upsert
    const result = await db.select().from(users).where(eq(users.openId, user.openId)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Agent Logs Functions
// Webhook helpers
export async function createWebhook(webhook: InsertWebhook) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(webhooks).values(webhook).execute();
}

export async function getWebhooks(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(webhooks).where(eq(webhooks.userId, userId)).execute();
}

export async function updateWebhook(id: number, userId: number, updates: Partial<InsertWebhook>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(webhooks).set(updates).where(and(eq(webhooks.id, id), eq(webhooks.userId, userId))).execute();
}

export async function deleteWebhook(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(webhooks).where(and(eq(webhooks.id, id), eq(webhooks.userId, userId))).execute();
}

export async function createAlertRule(rule: InsertAlertRule) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(alertRules).values(rule).execute();
}

export async function getAlertRules(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(alertRules).where(eq(alertRules.userId, userId)).execute();
}

export async function updateAlertRule(id: number, userId: number, updates: Partial<InsertAlertRule>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(alertRules).set(updates).where(and(eq(alertRules.id, id), eq(alertRules.userId, userId))).execute();
}

export async function deleteAlertRule(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(alertRules).where(and(eq(alertRules.id, id), eq(alertRules.userId, userId))).execute();
}

export async function getAlertHistory(userId: number, limit: number = 100) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(alertHistory).where(eq(alertHistory.userId, userId)).orderBy(desc(alertHistory.createdAt)).limit(limit).execute();
}

export async function createAgentLog(log: InsertAgentLog) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create agent log: database not available");
    return null;
  }

  try {
    const result = await db.insert(agentLogs).values(log);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create agent log:", error);
    throw error;
  }
}

export async function getAgentLogs(
  userId: number,
  filters?: {
    agentId?: number;
    agentType?: string;
    logLevel?: string;
    limit?: number;
    offset?: number;
  }
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get agent logs: database not available");
    return [];
  }

  try {
    const conditions: any[] = [eq(agentLogs.userId, userId)];

    if (filters?.agentId) {
      conditions.push(eq(agentLogs.agentId, filters.agentId));
    }
    if (filters?.agentType) {
      conditions.push(eq(agentLogs.agentType, filters.agentType as any));
    }
    if (filters?.logLevel) {
      conditions.push(eq(agentLogs.logLevel, filters.logLevel as any));
    }

    const limit = filters?.limit || 100;
    const offset = filters?.offset || 0;

    const result = await db
      .select()
      .from(agentLogs)
      .where(and(...conditions))
      .orderBy(desc(agentLogs.timestamp))
      .limit(limit)
      .offset(offset);

    return result;
  } catch (error) {
    console.error("[Database] Failed to get agent logs:", error);
    throw error;
  }
}

export async function deleteAgentLogs(userId: number, agentId?: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete agent logs: database not available");
    return null;
  }

  try {
    const conditions: any[] = [eq(agentLogs.userId, userId)];
    if (agentId) {
      conditions.push(eq(agentLogs.agentId, agentId));
    }

    const result = await db.delete(agentLogs).where(and(...conditions));
    return result;
  } catch (error) {
    console.error("[Database] Failed to delete agent logs:", error);
    throw error;
  }
}

// TODO: add feature queries here as your schema grows.
