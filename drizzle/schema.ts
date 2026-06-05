import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, json } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Strategies Table
export const strategies = mysqlTable("strategies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["active", "inactive", "testing", "archived"]).default("testing").notNull(),
  parameters: json("parameters"),
  performanceMetrics: json("performanceMetrics"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Strategy = typeof strategies.$inferSelect;
export type InsertStrategy = typeof strategies.$inferInsert;

// Agents Table
export const agents = mysqlTable("agents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  agentType: mysqlEnum("agentType", ["strategy_dev", "backtesting", "execution", "self_improvement", "monitoring"]).notNull(),
  status: mysqlEnum("status", ["running", "idle", "error", "paused"]).default("idle").notNull(),
  configuration: json("configuration"),
  skillVersion: varchar("skillVersion", { length: 64 }),
  lastActivity: timestamp("lastActivity").defaultNow(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Agent = typeof agents.$inferSelect;
export type InsertAgent = typeof agents.$inferInsert;

// Trades Table
export const trades = mysqlTable("trades", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  strategyId: int("strategyId"),
  agentId: int("agentId"),
  symbol: varchar("symbol", { length: 50 }).notNull(),
  side: mysqlEnum("side", ["long", "short"]).notNull(),
  entryPrice: decimal("entryPrice", { precision: 20, scale: 8 }),
  exitPrice: decimal("exitPrice", { precision: 20, scale: 8 }),
  quantity: decimal("quantity", { precision: 20, scale: 8 }),
  profitLoss: decimal("profitLoss", { precision: 20, scale: 8 }),
  profitLossPercent: decimal("profitLossPercent", { precision: 10, scale: 4 }),
  entryTime: timestamp("entryTime"),
  exitTime: timestamp("exitTime"),
  status: mysqlEnum("status", ["open", "closed", "cancelled"]).default("open").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Trade = typeof trades.$inferSelect;
export type InsertTrade = typeof trades.$inferInsert;

// BacktestResults Table
export const backtestResults = mysqlTable("backtestResults", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  strategyId: int("strategyId").notNull(),
  backtestDate: timestamp("backtestDate").defaultNow().notNull(),
  totalReturn: decimal("totalReturn", { precision: 10, scale: 4 }),
  sharpeRatio: decimal("sharpeRatio", { precision: 10, scale: 4 }),
  maxDrawdown: decimal("maxDrawdown", { precision: 10, scale: 4 }),
  winRate: decimal("winRate", { precision: 10, scale: 4 }),
  profitFactor: decimal("profitFactor", { precision: 10, scale: 4 }),
  numTrades: int("numTrades"),
  resultsJson: json("resultsJson"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BacktestResult = typeof backtestResults.$inferSelect;
export type InsertBacktestResult = typeof backtestResults.$inferInsert;

// MCP Providers Table
export const mcpProviders = mysqlTable("mcpProviders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  providerType: mysqlEnum("providerType", ["hyperliquid", "alpaca", "binance", "kraken", "other"]).notNull(),
  isActive: boolean("isActive").default(false).notNull(),
  configuration: json("configuration"),
  dockerUrl: varchar("dockerUrl", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type McpProvider = typeof mcpProviders.$inferSelect;
export type InsertMcpProvider = typeof mcpProviders.$inferInsert;

// API Keys Table (Encrypted)
export const apiKeys = mysqlTable("apiKeys", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  providerId: int("providerId"),
  keyName: varchar("keyName", { length: 255 }).notNull(),
  keyType: mysqlEnum("keyType", ["hyperliquid", "alpha_vantage", "finnhub", "alpaca", "other"]).notNull(),
  encryptedKey: text("encryptedKey").notNull(),
  encryptedSecret: text("encryptedSecret"),
  isActive: boolean("isActive").default(true).notNull(),
  lastUsed: timestamp("lastUsed"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;

// Prompts Table (LLM Prompts)
export const prompts = mysqlTable("prompts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  agentId: int("agentId"),
  promptName: varchar("promptName", { length: 255 }).notNull(),
  promptContent: text("promptContent").notNull(),
  promptType: mysqlEnum("promptType", ["strategy_analysis", "backtest_review", "log_summary", "custom"]).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Prompt = typeof prompts.$inferSelect;
export type InsertPrompt = typeof prompts.$inferInsert;

// Skills Table (SKILL.md content)
export const skills = mysqlTable("skills", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  agentId: int("agentId"),
  skillName: varchar("skillName", { length: 255 }).notNull(),
  skillContent: text("skillContent").notNull(),
  skillVersion: varchar("skillVersion", { length: 64 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Skill = typeof skills.$inferSelect;
export type InsertSkill = typeof skills.$inferInsert;

// Performance Metrics Table (for time-series data)
export const performanceMetrics = mysqlTable("performanceMetrics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  strategyId: int("strategyId"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  pnl: decimal("pnl", { precision: 20, scale: 8 }),
  sharpeRatio: decimal("sharpeRatio", { precision: 10, scale: 4 }),
  maxDrawdown: decimal("maxDrawdown", { precision: 10, scale: 4 }),
  activeStrategies: int("activeStrategies"),
  runningAgents: int("runningAgents"),
});

export type PerformanceMetric = typeof performanceMetrics.$inferSelect;
export type InsertPerformanceMetric = typeof performanceMetrics.$inferInsert;

// Notifications Table
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  notificationType: mysqlEnum("notificationType", ["liquidation_risk", "agent_error", "strategy_deployed", "unusual_pnl", "info"]).notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

// Agent Logs Table (for real-time agent activity tracking)
export const agentLogs = mysqlTable("agentLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  agentId: int("agentId").notNull(),
  agentType: mysqlEnum("agentType", ["strategy_dev", "backtesting", "execution", "self_improvement", "monitoring"]).notNull(),
  logLevel: mysqlEnum("logLevel", ["debug", "info", "warn", "error"]).default("info").notNull(),
  message: text("message").notNull(),
  context: json("context"), // Additional metadata (e.g., strategyId, tradeId, errorDetails)
  stackTrace: text("stackTrace"), // For error logs
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AgentLog = typeof agentLogs.$inferSelect;
export type InsertAgentLog = typeof agentLogs.$inferInsert;

// Webhooks Table
export const webhooks = mysqlTable("webhooks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["discord", "slack", "email"]).notNull(),
  url: text("url").notNull(), // Discord/Slack webhook URL or email address
  isActive: boolean("isActive").default(true).notNull(),
  testStatus: mysqlEnum("testStatus", ["untested", "success", "failed"]).default("untested").notNull(),
  lastTestedAt: timestamp("lastTestedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Webhook = typeof webhooks.$inferSelect;
export type InsertWebhook = typeof webhooks.$inferInsert;

// Alert Rules Table
export const alertRules = mysqlTable("alertRules", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  webhookId: int("webhookId").notNull(),
  alertType: mysqlEnum("alertType", [
    "liquidation_risk",
    "agent_error",
    "high_drawdown",
    "strategy_stopped",
    "execution_failed",
    "backtest_completed",
  ]).notNull(),
  threshold: decimal("threshold", { precision: 10, scale: 2 }), // For drawdown/risk alerts
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AlertRule = typeof alertRules.$inferSelect;
export type InsertAlertRule = typeof alertRules.$inferInsert;

// Alert History Table (for logging sent alerts)
export const alertHistory = mysqlTable("alertHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  webhookId: int("webhookId").notNull(),
  alertType: varchar("alertType", { length: 100 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  context: json("context"), // Additional data (agentId, strategyId, etc.)
  status: mysqlEnum("status", ["pending", "sent", "failed"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AlertHistory = typeof alertHistory.$inferSelect;
export type InsertAlertHistory = typeof alertHistory.$inferInsert;

// Optimization Runs Table (for strategy optimization results)
export const optimizationRuns = mysqlTable("optimizationRuns", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  strategyId: int("strategyId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["pending", "running", "completed", "failed"]).default("pending").notNull(),
  optimizationMethod: varchar("optimizationMethod", { length: 100 }).notNull(),
  parameters: json("parameters"),
  optimizedParameters: json("optimizedParameters"),
  backtestResults: json("backtestResults"),
  optimizedMetrics: json("optimizedMetrics"),
  overfittingScore: decimal("overfittingScore", { precision: 5, scale: 2 }),
  monteCarloScore: decimal("monteCarloScore", { precision: 5, scale: 2 }),
  totalIterations: int("totalIterations"),
  bestIteration: int("bestIteration"),
  improvementPercent: decimal("improvementPercent", { precision: 10, scale: 2 }),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OptimizationRun = typeof optimizationRuns.$inferSelect;
export type InsertOptimizationRun = typeof optimizationRuns.$inferInsert;

// Optimization Metrics Table (for detailed iteration metrics)
export const optimizationMetrics = mysqlTable("optimizationMetrics", {
  id: int("id").autoincrement().primaryKey(),
  optimizationRunId: int("optimizationRunId").notNull(),
  iteration: int("iteration").notNull(),
  parameters: json("parameters"),
  sharpeRatio: decimal("sharpeRatio", { precision: 10, scale: 4 }),
  maxDrawdown: decimal("maxDrawdown", { precision: 10, scale: 4 }),
  totalReturn: decimal("totalReturn", { precision: 10, scale: 4 }),
  winRate: decimal("winRate", { precision: 5, scale: 2 }),
  profitFactor: decimal("profitFactor", { precision: 10, scale: 4 }),
  overfittingIndicator: decimal("overfittingIndicator", { precision: 5, scale: 2 }),
  monteCarloValidation: json("monteCarloValidation"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OptimizationMetric = typeof optimizationMetrics.$inferSelect;
export type InsertOptimizationMetric = typeof optimizationMetrics.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  strategies: many(strategies),
  agents: many(agents),
  trades: many(trades),
  mcpProviders: many(mcpProviders),
  apiKeys: many(apiKeys),
}));

export const strategiesRelations = relations(strategies, ({ one, many }) => ({
  user: one(users, { fields: [strategies.userId], references: [users.id] }),
  trades: many(trades),
  backtestResults: many(backtestResults),
}));

export const agentsRelations = relations(agents, ({ one, many }) => ({
  user: one(users, { fields: [agents.userId], references: [users.id] }),
  trades: many(trades),
  prompts: many(prompts),
  skills: many(skills),
}));

export const tradesRelations = relations(trades, ({ one }) => ({
  user: one(users, { fields: [trades.userId], references: [users.id] }),
  strategy: one(strategies, { fields: [trades.strategyId], references: [strategies.id] }),
  agent: one(agents, { fields: [trades.agentId], references: [agents.id] }),
}));

export const backtestResultsRelations = relations(backtestResults, ({ one }) => ({
  user: one(users, { fields: [backtestResults.userId], references: [users.id] }),
  strategy: one(strategies, { fields: [backtestResults.strategyId], references: [strategies.id] }),
}));

export const mcpProvidersRelations = relations(mcpProviders, ({ one, many }) => ({
  user: one(users, { fields: [mcpProviders.userId], references: [users.id] }),
  apiKeys: many(apiKeys),
}));

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  user: one(users, { fields: [apiKeys.userId], references: [users.id] }),
  provider: one(mcpProviders, { fields: [apiKeys.providerId], references: [mcpProviders.id] }),
}));

export const promptsRelations = relations(prompts, ({ one }) => ({
  user: one(users, { fields: [prompts.userId], references: [users.id] }),
  agent: one(agents, { fields: [prompts.agentId], references: [agents.id] }),
}));

export const skillsRelations = relations(skills, ({ one }) => ({
  user: one(users, { fields: [skills.userId], references: [users.id] }),
  agent: one(agents, { fields: [skills.agentId], references: [agents.id] }),
}));

export const agentLogsRelations = relations(agentLogs, ({ one }) => ({
  user: one(users, { fields: [agentLogs.userId], references: [users.id] }),
  agent: one(agents, { fields: [agentLogs.agentId], references: [agents.id] }),
}));

export const performanceMetricsRelations = relations(performanceMetrics, ({ one }) => ({
  user: one(users, { fields: [performanceMetrics.userId], references: [users.id] }),
  strategy: one(strategies, { fields: [performanceMetrics.strategyId], references: [strategies.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));