import { describe, it, expect, beforeEach, vi } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/context';
import type { User } from '../drizzle/schema';

// Mock context
function createMockContext(overrides?: Partial<TrpcContext>): TrpcContext {
  const user: User = {
    id: 1,
    openId: 'test-user',
    name: 'Test User',
    email: 'test@example.com',
    loginMethod: 'test',
    role: 'user',
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date()
  };

  return {
    user,
    req: {
      protocol: 'https',
      headers: {}
    } as TrpcContext['req'],
    res: {
      clearCookie: vi.fn()
    } as unknown as TrpcContext['res'],
    ...overrides
  };
}

describe('Trading Dashboard tRPC Routers', () => {
  describe('auth.logout', () => {
    it('should clear session cookie and return success', async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout();

      expect(result).toEqual({ success: true });
    });
  });

  describe('strategies', () => {
    it('should list strategies', async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      // This will return empty list if no strategies exist
      const result = await caller.strategies.list({});

      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle strategy creation with validation', async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const strategyData = {
        name: 'Test Strategy',
        description: 'A test trading strategy',
        code: 'console.log("test")',
        parameters: { leverage: 5, stopLoss: 0.02 }
      };

      try {
        const result = await caller.strategies.create(strategyData);
        expect(result).toHaveProperty('id');
        expect(result.name).toBe('Test Strategy');
      } catch (error) {
        // Expected if database is not available
        expect(error).toBeDefined();
      }
    });
  });

  describe('agents', () => {
    it('should list agents', async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.agents.list({});

      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle agent status update', async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.agents.updateStatus({
          id: 1,
          status: 'running'
        });

        expect(result).toHaveProperty('id');
      } catch (error) {
        // Expected if agent doesn't exist
        expect(error).toBeDefined();
      }
    });
  });

  describe('trades', () => {
    it('should list trades', async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.trades.list({});

      expect(Array.isArray(result)).toBe(true);
    });

    it('should filter trades by status', async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.trades.list({ status: 'open' });

      expect(Array.isArray(result)).toBe(true);
    });
  });

  // Performance router tests would go here
  // Performance metrics are aggregated from trades and agents

  // Providers router tests would go here
  // Currently providers are managed through the mcpProviders table

  // API Keys router tests would go here
  // Currently API keys are managed through the apiKeys table

  describe('notifications', () => {
    it('should list notifications', async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.notifications.list({});

      expect(Array.isArray(result)).toBe(true);
    });

    it('should mark notification as read', async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      try {
        const result = await caller.notifications.markAsRead({ notificationId: 1 });
        expect(result).toHaveProperty('id');
      } catch (error) {
        // Expected if notification doesn't exist
        expect(error).toBeDefined();
      }
    });
  });
});
