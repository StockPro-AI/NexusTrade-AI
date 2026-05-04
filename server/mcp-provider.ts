/**
 * MCP Provider Abstraction Layer
 * Handles communication with different MCP servers (Hyperliquid, Alpaca, etc.)
 */

import type { McpProvider, ApiKey } from '../drizzle/schema';

export interface MCPProviderConfig {
  id: number;
  name: string;
  type: 'hyperliquid' | 'alpaca' | 'binance' | 'kraken' | 'coinbase';
  endpoint: string;
  isActive: boolean;
  requiresAuth: boolean;
}

export interface MCPConnectionOptions {
  providerId: number;
  apiKey?: string;
  apiSecret?: string;
  endpoint?: string;
  testnetMode?: boolean;
}

export interface TradeData {
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  leverage?: number;
  stopLoss?: number;
  takeProfit?: number;
}

export interface MarketData {
  symbol: string;
  price: number;
  volume24h: number;
  change24h: number;
  high24h: number;
  low24h: number;
  timestamp: Date;
}

export interface PortfolioData {
  totalBalance: number;
  availableBalance: number;
  usedMargin: number;
  positions: PositionData[];
  timestamp: Date;
}

export interface PositionData {
  symbol: string;
  side: 'long' | 'short';
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  leverage: number;
}

/**
 * Base MCP Provider class
 */
export abstract class BaseMCPProvider {
  protected config: MCPProviderConfig;
  protected apiKey?: string;
  protected apiSecret?: string;

  constructor(config: MCPProviderConfig) {
    this.config = config;
  }

  abstract connect(options: MCPConnectionOptions): Promise<void>;
  abstract disconnect(): Promise<void>;
  abstract isConnected(): boolean;
  abstract getMarketData(symbol: string): Promise<MarketData>;
  abstract getPortfolioData(): Promise<PortfolioData>;
  abstract executeTrade(trade: TradeData): Promise<{ orderId: string; status: string }>;
  abstract cancelOrder(orderId: string): Promise<boolean>;
  abstract getOrderStatus(orderId: string): Promise<{ status: string; filledQuantity: number }>;
}

/**
 * Hyperliquid MCP Provider
 */
export class HyperliquidMCPProvider extends BaseMCPProvider {
  private connected = false;
  private wsConnection?: WebSocket;

  async connect(options: MCPConnectionOptions): Promise<void> {
    try {
      this.apiKey = options.apiKey;
      this.apiSecret = options.apiSecret;

      // Initialize WebSocket connection to Hyperliquid MCP Server
      const endpoint = options.endpoint || this.config.endpoint;
      this.wsConnection = new WebSocket(endpoint);

      this.wsConnection.onopen = () => {
        console.log('[Hyperliquid MCP] Connected');
        this.connected = true;

        // Send authentication
        if (this.apiKey && this.apiSecret) {
          this.wsConnection?.send(
            JSON.stringify({
              type: 'auth',
              apiKey: this.apiKey,
              apiSecret: this.apiSecret
            })
          );
        }
      };

      this.wsConnection.onerror = (error) => {
        console.error('[Hyperliquid MCP] Connection error:', error);
        this.connected = false;
      };

      this.wsConnection.onclose = () => {
        console.log('[Hyperliquid MCP] Disconnected');
        this.connected = false;
      };

      // Wait for connection to establish
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Connection timeout')), 5000);
        const checkConnection = setInterval(() => {
          if (this.connected) {
            clearTimeout(timeout);
            clearInterval(checkConnection);
            resolve(undefined);
          }
        }, 100);
      });
    } catch (error) {
      console.error('[Hyperliquid MCP] Connection failed:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.wsConnection) {
      this.wsConnection.close();
      this.connected = false;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  async getMarketData(symbol: string): Promise<MarketData> {
    if (!this.connected) {
      throw new Error('Not connected to Hyperliquid MCP');
    }

    return new Promise((resolve, reject) => {
      const requestId = `market_${Date.now()}`;

      const handleMessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data.requestId === requestId) {
            this.wsConnection?.removeEventListener('message', handleMessage);
            resolve({
              symbol: data.symbol,
              price: data.price,
              volume24h: data.volume24h,
              change24h: data.change24h,
              high24h: data.high24h,
              low24h: data.low24h,
              timestamp: new Date()
            });
          }
        } catch (error) {
          reject(error);
        }
      };

      this.wsConnection?.addEventListener('message', handleMessage);

      this.wsConnection?.send(
        JSON.stringify({
          type: 'getMarketData',
          symbol,
          requestId
        })
      );

      // Timeout after 10 seconds
      setTimeout(() => {
        this.wsConnection?.removeEventListener('message', handleMessage);
        reject(new Error('Market data request timeout'));
      }, 10000);
    });
  }

  async getPortfolioData(): Promise<PortfolioData> {
    if (!this.connected) {
      throw new Error('Not connected to Hyperliquid MCP');
    }

    return new Promise((resolve, reject) => {
      const requestId = `portfolio_${Date.now()}`;

      const handleMessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data.requestId === requestId) {
            this.wsConnection?.removeEventListener('message', handleMessage);
            resolve({
              totalBalance: data.totalBalance,
              availableBalance: data.availableBalance,
              usedMargin: data.usedMargin,
              positions: data.positions || [],
              timestamp: new Date()
            });
          }
        } catch (error) {
          reject(error);
        }
      };

      this.wsConnection?.addEventListener('message', handleMessage);

      this.wsConnection?.send(
        JSON.stringify({
          type: 'getPortfolio',
          requestId
        })
      );

      setTimeout(() => {
        this.wsConnection?.removeEventListener('message', handleMessage);
        reject(new Error('Portfolio data request timeout'));
      }, 10000);
    });
  }

  async executeTrade(trade: TradeData): Promise<{ orderId: string; status: string }> {
    if (!this.connected) {
      throw new Error('Not connected to Hyperliquid MCP');
    }

    return new Promise((resolve, reject) => {
      const requestId = `trade_${Date.now()}`;

      const handleMessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data.requestId === requestId) {
            this.wsConnection?.removeEventListener('message', handleMessage);
            resolve({
              orderId: data.orderId,
              status: data.status
            });
          }
        } catch (error) {
          reject(error);
        }
      };

      this.wsConnection?.addEventListener('message', handleMessage);

      this.wsConnection?.send(
        JSON.stringify({
          type: 'executeTrade',
          trade,
          requestId
        })
      );

      setTimeout(() => {
        this.wsConnection?.removeEventListener('message', handleMessage);
        reject(new Error('Trade execution timeout'));
      }, 10000);
    });
  }

  async cancelOrder(orderId: string): Promise<boolean> {
    if (!this.connected) {
      throw new Error('Not connected to Hyperliquid MCP');
    }

    return new Promise((resolve, reject) => {
      const requestId = `cancel_${Date.now()}`;

      const handleMessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data.requestId === requestId) {
            this.wsConnection?.removeEventListener('message', handleMessage);
            resolve(data.success);
          }
        } catch (error) {
          reject(error);
        }
      };

      this.wsConnection?.addEventListener('message', handleMessage);

      this.wsConnection?.send(
        JSON.stringify({
          type: 'cancelOrder',
          orderId,
          requestId
        })
      );

      setTimeout(() => {
        this.wsConnection?.removeEventListener('message', handleMessage);
        reject(new Error('Order cancellation timeout'));
      }, 10000);
    });
  }

  async getOrderStatus(orderId: string): Promise<{ status: string; filledQuantity: number }> {
    if (!this.connected) {
      throw new Error('Not connected to Hyperliquid MCP');
    }

    return new Promise((resolve, reject) => {
      const requestId = `status_${Date.now()}`;

      const handleMessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data.requestId === requestId) {
            this.wsConnection?.removeEventListener('message', handleMessage);
            resolve({
              status: data.status,
              filledQuantity: data.filledQuantity
            });
          }
        } catch (error) {
          reject(error);
        }
      };

      this.wsConnection?.addEventListener('message', handleMessage);

      this.wsConnection?.send(
        JSON.stringify({
          type: 'getOrderStatus',
          orderId,
          requestId
        })
      );

      setTimeout(() => {
        this.wsConnection?.removeEventListener('message', handleMessage);
        reject(new Error('Order status request timeout'));
      }, 10000);
    });
  }
}

/**
 * Alpaca MCP Provider (Stub for future implementation)
 */
export class AlpacaMCPProvider extends BaseMCPProvider {
  async connect(options: MCPConnectionOptions): Promise<void> {
    console.log('[Alpaca MCP] Connection not yet implemented');
  }

  async disconnect(): Promise<void> {
    console.log('[Alpaca MCP] Disconnected');
  }

  isConnected(): boolean {
    return false;
  }

  async getMarketData(symbol: string): Promise<MarketData> {
    throw new Error('Alpaca provider not yet implemented');
  }

  async getPortfolioData(): Promise<PortfolioData> {
    throw new Error('Alpaca provider not yet implemented');
  }

  async executeTrade(trade: TradeData): Promise<{ orderId: string; status: string }> {
    throw new Error('Alpaca provider not yet implemented');
  }

  async cancelOrder(orderId: string): Promise<boolean> {
    throw new Error('Alpaca provider not yet implemented');
  }

  async getOrderStatus(orderId: string): Promise<{ status: string; filledQuantity: number }> {
    throw new Error('Alpaca provider not yet implemented');
  }
}

/**
 * MCP Provider Factory
 */
export class MCPProviderFactory {
  static createProvider(config: MCPProviderConfig): BaseMCPProvider {
    switch (config.type) {
      case 'hyperliquid':
        return new HyperliquidMCPProvider(config);
      case 'alpaca':
        return new AlpacaMCPProvider(config);
      default:
        throw new Error(`Unknown provider type: ${config.type}`);
    }
  }
}

/**
 * Global MCP Provider Manager
 */
export class MCPProviderManager {
  private providers: Map<number, BaseMCPProvider> = new Map();
  private configs: Map<number, MCPProviderConfig> = new Map();

  registerProvider(config: MCPProviderConfig): void {
    this.configs.set(config.id, config);
  }

  async connectProvider(
    providerId: number,
    options: MCPConnectionOptions
  ): Promise<BaseMCPProvider> {
    const config = this.configs.get(providerId);
    if (!config) {
      throw new Error(`Provider ${providerId} not found`);
    }

    const provider = MCPProviderFactory.createProvider(config);
    await provider.connect(options);

    this.providers.set(providerId, provider);
    return provider;
  }

  getProvider(providerId: number): BaseMCPProvider | undefined {
    return this.providers.get(providerId);
  }

  async disconnectProvider(providerId: number): Promise<void> {
    const provider = this.providers.get(providerId);
    if (provider) {
      await provider.disconnect();
      this.providers.delete(providerId);
    }
  }

  getAllProviders(): BaseMCPProvider[] {
    return Array.from(this.providers.values());
  }
}

// Global instance
export const mcpProviderManager = new MCPProviderManager();
