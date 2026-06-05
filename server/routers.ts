import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import {
  strategies,
  agents,
  trades,
  backtestResults,
  mcpProviders,
  apiKeys,
  prompts,
  skills,
  performanceMetrics,
  notifications,
  agentLogs,
  webhooks,
  alertRules,
  alertHistory,
  optimizationRuns,
  optimizationMetrics,
} from "../drizzle/schema";
import * as performanceOptimizer from "./performance-optimizer";
import { eq, and, desc, asc } from "drizzle-orm";
// import { invokeLLM } from "./_core/llm";
// import { notifyOwner } from "./_core/notification";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Strategies Router
  strategies: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(strategies).where(eq(strategies.userId, ctx.user.id));
    }),

    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db
        .select()
        .from(strategies)
        .where(and(eq(strategies.id, input.id), eq(strategies.userId, ctx.user.id)))
        .limit(1);
      return result[0] || null;
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().optional(),
          parameters: z.record(z.string(), z.any()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(strategies).values({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
          parameters: input.parameters,
        });
        return result;
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          description: z.string().optional(),
          status: z.enum(["active", "inactive", "testing", "archived"]).optional(),
          parameters: z.record(z.string(), z.any()).optional(),
          performanceMetrics: z.record(z.string(), z.any()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const { id, ...updateData } = input;
        await db
          .update(strategies)
          .set(updateData)
          .where(and(eq(strategies.id, id), eq(strategies.userId, ctx.user.id)))
          .execute();
        return { success: true };
      }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .delete(strategies)
        .where(and(eq(strategies.id, input.id), eq(strategies.userId, ctx.user.id)))
        .execute();
      return { success: true };
    }),

    startBacktest: protectedProcedure
      .input(z.object({ strategyId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Trigger backtest job - this would typically queue a background job
        return { success: true, message: "Backtest started" };
      }),

    getBacktestResults: protectedProcedure
      .input(z.object({ strategyId: z.number() }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) return [];
        return db
          .select()
          .from(backtestResults)
          .where(
            and(eq(backtestResults.strategyId, input.strategyId), eq(backtestResults.userId, ctx.user.id))
          )
          .orderBy(desc(backtestResults.backtestDate))
          .execute();
      }),
  }),

  // Agents Router
  agents: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(agents).where(eq(agents.userId, ctx.user.id));
    }),

    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return null;
      const result = await db
        .select()
        .from(agents)
        .where(and(eq(agents.id, input.id), eq(agents.userId, ctx.user.id)))
        .limit(1);
      return result[0] || null;
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          agentType: z.enum(["strategy_dev", "backtesting", "execution", "self_improvement", "monitoring"]),
          configuration: z.record(z.string(), z.any()).optional(),
          skillVersion: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(agents).values({
          userId: ctx.user.id,
          name: input.name,
          agentType: input.agentType,
          configuration: input.configuration,
          skillVersion: input.skillVersion,
        });
        return result;
      }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["running", "idle", "error", "paused"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db
          .update(agents)
          .set({ status: input.status, lastActivity: new Date() })
          .where(and(eq(agents.id, input.id), eq(agents.userId, ctx.user.id)))
          .execute();
        return { success: true };
      }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .delete(agents)
        .where(and(eq(agents.id, input.id), eq(agents.userId, ctx.user.id)))
        .execute();
      return { success: true };
    }),
  }),

  // Trades Router
  trades: router({
    list: protectedProcedure
      .input(
        z.object({
          status: z.enum(["open", "closed", "cancelled"]).optional(),
          strategyId: z.number().optional(),
          limit: z.number().default(100),
          offset: z.number().default(0),
        })
      )
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) return [];
        
        const conditions = [eq(trades.userId, ctx.user.id)];
        if (input.status) {
          conditions.push(eq(trades.status, input.status));
        }
        if (input.strategyId) {
          conditions.push(eq(trades.strategyId, input.strategyId));
        }

        return db
          .select()
          .from(trades)
          .where(and(...conditions))
          .orderBy(desc(trades.createdAt))
          .limit(input.limit)
          .offset(input.offset)
          .execute();
      }),

    create: protectedProcedure
      .input(
        z.object({
          strategyId: z.number().optional(),
          agentId: z.number().optional(),
          symbol: z.string(),
          side: z.enum(["long", "short"]),
          entryPrice: z.string().optional(),
          quantity: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(trades).values({
          userId: ctx.user.id,
          strategyId: input.strategyId,
          agentId: input.agentId,
          symbol: input.symbol,
          side: input.side,
          entryPrice: input.entryPrice,
          quantity: input.quantity,
          entryTime: new Date(),
          status: "open",
        });
        return result;
      }),

    closeTrade: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          exitPrice: z.string(),
          profitLoss: z.string().optional(),
          profitLossPercent: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db
          .update(trades)
          .set({
            exitPrice: input.exitPrice,
            profitLoss: input.profitLoss,
            profitLossPercent: input.profitLossPercent,
            exitTime: new Date(),
            status: "closed",
          })
          .where(and(eq(trades.id, input.id), eq(trades.userId, ctx.user.id)))
          .execute();
        return { success: true };
      }),
  }),

  // MCP Providers Router
  mcpProviders: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(mcpProviders).where(eq(mcpProviders.userId, ctx.user.id));
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          providerType: z.enum(["hyperliquid", "alpaca", "binance", "kraken", "other"]),
          dockerUrl: z.string().optional(),
          configuration: z.record(z.string(), z.any()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(mcpProviders).values({
          userId: ctx.user.id,
          name: input.name,
          providerType: input.providerType,
          dockerUrl: input.dockerUrl,
          configuration: input.configuration,
          isActive: false,
        });
        return result;
      }),

    toggleActive: protectedProcedure
      .input(z.object({ id: z.number(), isActive: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db
          .update(mcpProviders)
          .set({ isActive: input.isActive })
          .where(and(eq(mcpProviders.id, input.id), eq(mcpProviders.userId, ctx.user.id)))
          .execute();
        return { success: true };
      }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .delete(mcpProviders)
        .where(and(eq(mcpProviders.id, input.id), eq(mcpProviders.userId, ctx.user.id)))
        .execute();
      return { success: true };
    }),
  }),

  // API Keys Router (Encrypted)
  apiKeys: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      // Don't return encrypted values in list
      return db
        .select({
          id: apiKeys.id,
          keyName: apiKeys.keyName,
          keyType: apiKeys.keyType,
          isActive: apiKeys.isActive,
          lastUsed: apiKeys.lastUsed,
          createdAt: apiKeys.createdAt,
        })
        .from(apiKeys)
        .where(eq(apiKeys.userId, ctx.user.id));
    }),

    create: protectedProcedure
      .input(
        z.object({
          keyName: z.string().min(1),
          keyType: z.enum(["hyperliquid", "alpha_vantage", "finnhub", "alpaca", "other"]),
          encryptedKey: z.string(),
          encryptedSecret: z.string().optional(),
          providerId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(apiKeys).values({
          userId: ctx.user.id,
          keyName: input.keyName,
          keyType: input.keyType,
          encryptedKey: input.encryptedKey,
          encryptedSecret: input.encryptedSecret,
          providerId: input.providerId,
          isActive: true,
        });
        return result;
      }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .delete(apiKeys)
        .where(and(eq(apiKeys.id, input.id), eq(apiKeys.userId, ctx.user.id)))
        .execute();
      return { success: true };
    }),
  }),

  // Prompts Router
  prompts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(prompts).where(eq(prompts.userId, ctx.user.id));
    }),

    create: protectedProcedure
      .input(
        z.object({
          promptName: z.string().min(1),
          promptContent: z.string().min(1),
          promptType: z.enum(["strategy_analysis", "backtest_review", "log_summary", "custom"]),
          agentId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(prompts).values({
          userId: ctx.user.id,
          promptName: input.promptName,
          promptContent: input.promptContent,
          promptType: input.promptType,
          agentId: input.agentId,
          isActive: true,
        });
        return result;
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          promptName: z.string().optional(),
          promptContent: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const { id, ...updateData } = input;
        await db
          .update(prompts)
          .set(updateData)
          .where(and(eq(prompts.id, id), eq(prompts.userId, ctx.user.id)))
          .execute();
        return { success: true };
      }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .delete(prompts)
        .where(and(eq(prompts.id, input.id), eq(prompts.userId, ctx.user.id)))
        .execute();
      return { success: true };
    }),
  }),

  // Skills Router
  skills: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(skills).where(eq(skills.userId, ctx.user.id));
    }),

    create: protectedProcedure
      .input(
        z.object({
          skillName: z.string().min(1),
          skillContent: z.string().min(1),
          skillVersion: z.string().optional(),
          agentId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(skills).values({
          userId: ctx.user.id,
          skillName: input.skillName,
          skillContent: input.skillContent,
          skillVersion: input.skillVersion,
          agentId: input.agentId,
          isActive: true,
        });
        return result;
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          skillName: z.string().optional(),
          skillContent: z.string().optional(),
          skillVersion: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const { id, ...updateData } = input;
        await db
          .update(skills)
          .set(updateData)
          .where(and(eq(skills.id, id), eq(skills.userId, ctx.user.id)))
          .execute();
        return { success: true };
      }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .delete(skills)
        .where(and(eq(skills.id, input.id), eq(skills.userId, ctx.user.id)))
        .execute();
      return { success: true };
    }), 
  }),

  // Performance Metrics Router
  performanceMetrics: router({
    getSummary: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db)
        return {
          totalPnl: 0,
          sharpeRatio: 0,
          maxDrawdown: 0,
          activeStrategies: 0,
          runningAgents: 0,
        };

      // Get latest metrics
      const latestMetrics = await db
        .select()
        .from(performanceMetrics)
        .where(eq(performanceMetrics.userId, ctx.user.id))
        .orderBy(desc(performanceMetrics.timestamp))
        .limit(1);

      if (latestMetrics.length === 0) {
        return {
          totalPnl: 0,
          sharpeRatio: 0,
          maxDrawdown: 0,
          activeStrategies: 0,
          runningAgents: 0,
        };
      }

      const metrics = latestMetrics[0];
      return {
        totalPnl: metrics.pnl ? parseFloat(metrics.pnl.toString()) : 0,
        sharpeRatio: metrics.sharpeRatio ? parseFloat(metrics.sharpeRatio.toString()) : 0,
        maxDrawdown: metrics.maxDrawdown ? parseFloat(metrics.maxDrawdown.toString()) : 0,
        activeStrategies: metrics.activeStrategies || 0,
        runningAgents: metrics.runningAgents || 0,
      };
    }),

    getHistory: protectedProcedure
      .input(z.object({ days: z.number().default(30) }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) return [];

        return db
          .select()
          .from(performanceMetrics)
          .where(eq(performanceMetrics.userId, ctx.user.id))
          .orderBy(asc(performanceMetrics.timestamp))
          .execute();
      }),

    record: protectedProcedure
      .input(
        z.object({
          pnl: z.string().optional(),
          sharpeRatio: z.string().optional(),
          maxDrawdown: z.string().optional(),
          activeStrategies: z.number().optional(),
          runningAgents: z.number().optional(),
          strategyId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(performanceMetrics).values({
          userId: ctx.user.id,
          pnl: input.pnl,
          sharpeRatio: input.sharpeRatio,
          maxDrawdown: input.maxDrawdown,
          activeStrategies: input.activeStrategies,
          runningAgents: input.runningAgents,
          strategyId: input.strategyId,
        }).execute();
        return result;
      }),
  }),

  // Notifications Router
  notifications: router({
    list: protectedProcedure
      .input(z.object({ unreadOnly: z.boolean().default(false) }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) return [];
        
        const conditions = [eq(notifications.userId, ctx.user.id)];
        if (input.unreadOnly) {
          conditions.push(eq(notifications.isRead, false));
        }

        return db
          .select()
          .from(notifications)
          .where(and(...conditions))
          .orderBy(desc(notifications.createdAt))
          .execute();
      }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db
          .update(notifications)
          .set({ isRead: true })
          .where(and(eq(notifications.id, input.id), eq(notifications.userId, ctx.user.id)))
          .execute();
        return { success: true };
      }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .delete(notifications)
        .where(and(eq(notifications.id, input.id), eq(notifications.userId, ctx.user.id)))
        .execute();
      return { success: true };
    }),
  }),

  // Agent Logs Router
  agentLogs: router({
    list: protectedProcedure
      .input(
        z.object({
          agentId: z.number().optional(),
          agentType: z.enum(["strategy_dev", "backtesting", "execution", "self_improvement", "monitoring"]).optional(),
          logLevel: z.enum(["debug", "info", "warn", "error"]).optional(),
          limit: z.number().default(100),
          offset: z.number().default(0),
        })
      )
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) return [];

        const conditions = [eq(agentLogs.userId, ctx.user.id)];
        if (input.agentId) {
          conditions.push(eq(agentLogs.agentId, input.agentId));
        }
        if (input.agentType) {
          conditions.push(eq(agentLogs.agentType, input.agentType));
        }
        if (input.logLevel) {
          conditions.push(eq(agentLogs.logLevel, input.logLevel));
        }

        return db
          .select()
          .from(agentLogs)
          .where(and(...conditions))
          .orderBy(desc(agentLogs.timestamp))
          .limit(input.limit)
          .offset(input.offset)
          .execute();
      }),

    create: protectedProcedure
      .input(
        z.object({
          agentId: z.number(),
          agentType: z.enum(["strategy_dev", "backtesting", "execution", "self_improvement", "monitoring"]),
          logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
          message: z.string(),
          context: z.record(z.string(), z.any()).optional(),
          stackTrace: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.insert(agentLogs).values({
          userId: ctx.user.id,
          agentId: input.agentId,
          agentType: input.agentType,
          logLevel: input.logLevel,
          message: input.message,
          context: input.context,
          stackTrace: input.stackTrace,
          timestamp: new Date(),
        });
        return result;
      }),

    delete: protectedProcedure
      .input(
        z.object({
          agentId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const conditions = [eq(agentLogs.userId, ctx.user.id)];
        if (input.agentId) {
          conditions.push(eq(agentLogs.agentId, input.agentId));
        }

        await db.delete(agentLogs).where(and(...conditions)).execute();
        return { success: true };
      }),
  }),

  // Webhooks Router
  webhooks: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      return db.select().from(webhooks).where(eq(webhooks.userId, ctx.user.id)).execute();
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          type: z.enum(["discord", "slack", "email"]),
          url: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        return db
          .insert(webhooks)
          .values({
            userId: ctx.user.id,
            name: input.name,
            type: input.type,
            url: input.url,
          })
          .execute();
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          url: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const { id, ...updates } = input;
        return db
          .update(webhooks)
          .set(updates)
          .where(and(eq(webhooks.id, id), eq(webhooks.userId, ctx.user.id)))
          .execute();
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db
          .delete(webhooks)
          .where(and(eq(webhooks.id, input.id), eq(webhooks.userId, ctx.user.id)))
          .execute();
        return { success: true };
      }),

    test: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const { testWebhook } = await import("./webhook-service");
        await testWebhook(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // Alert Rules Router
  alertRules: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      return db.select().from(alertRules).where(eq(alertRules.userId, ctx.user.id)).execute();
    }),

    create: protectedProcedure
      .input(
        z.object({
          webhookId: z.number(),
          alertType: z.enum([
            "liquidation_risk",
            "agent_error",
            "high_drawdown",
            "strategy_stopped",
            "execution_failed",
            "backtest_completed",
          ]),
          threshold: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        return db
          .insert(alertRules)
          .values({
            userId: ctx.user.id,
            webhookId: input.webhookId,
            alertType: input.alertType,
            threshold: input.threshold ? input.threshold.toString() : undefined,
          })
          .execute();
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          isActive: z.boolean().optional(),
          threshold: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const { id, threshold, isActive } = input;
        const updates: any = {};
        if (isActive !== undefined) updates.isActive = isActive;
        if (threshold !== undefined) updates.threshold = threshold.toString();
        return db
          .update(alertRules)
          .set(updates)
          .where(and(eq(alertRules.id, id), eq(alertRules.userId, ctx.user.id)))
          .execute();
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        await db
          .delete(alertRules)
          .where(and(eq(alertRules.id, input.id), eq(alertRules.userId, ctx.user.id)))
          .execute();
        return { success: true };
      }),
  }),

  // Alert History Router
  alertHistory: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().default(100) }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        return db
          .select()
          .from(alertHistory)
          .where(eq(alertHistory.userId, ctx.user.id))
          .orderBy(desc(alertHistory.createdAt))
          .limit(input.limit)
          .execute();
      }),
  }),

  // Performance Optimizer Router
  optimizer: router({
    runOptimization: protectedProcedure
      .input(z.object({
        strategyId: z.number(),
        name: z.string(),
        method: z.enum(["grid_search", "random_search", "bayesian"]),
        originalMetrics: z.object({
          sharpeRatio: z.number(),
          maxDrawdown: z.number(),
          totalReturn: z.number(),
          winRate: z.number(),
          profitFactor: z.number(),
        }),
        parameterRanges: z.record(z.string(), z.any()),
        iterations: z.number().default(100),
      }))
      .mutation(async ({ ctx, input }) => {
        const { strategyId, name, method, originalMetrics, parameterRanges, iterations } = input;

        let results: performanceOptimizer.OptimizationResult[] = [];
        if (method === "grid_search") {
          results = performanceOptimizer.gridSearchOptimization(originalMetrics, parameterRanges as any);
        } else if (method === "random_search") {
          results = performanceOptimizer.randomSearchOptimization(originalMetrics, parameterRanges as any, iterations);
        }

        const bestResult = performanceOptimizer.findBestResult(results);
        if (!bestResult) throw new Error("No optimization results found");

        const monteCarloResult = performanceOptimizer.monteCarloValidation(originalMetrics);

        const optimizationRunId = await performanceOptimizer.saveOptimizationRun(
          ctx.user.id,
          strategyId,
          name,
          method,
          originalMetrics,
          bestResult,
          results,
          monteCarloResult
        );

        return {
          optimizationRunId,
          bestResult,
          monteCarloScore: monteCarloResult.robustnessScore,
          overfittingScore: bestResult.overfittingIndicator,
          improvementPercent: ((bestResult.metrics.totalReturn - originalMetrics.totalReturn) / Math.max(1, originalMetrics.totalReturn)) * 100,
        };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      return db
        .select()
        .from(optimizationRuns)
        .where(eq(optimizationRuns.userId, ctx.user.id))
        .orderBy(desc(optimizationRuns.createdAt))
        .execute();
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return performanceOptimizer.getOptimizationRun(input.id);
      }),

    getByStrategy: protectedProcedure
      .input(z.object({ strategyId: z.number() }))
      .query(async ({ ctx, input }) => {
        return performanceOptimizer.getStrategyOptimizationRuns(input.strategyId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
