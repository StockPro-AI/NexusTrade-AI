/**
 * Alpaca MCP Server Integration
 * 
 * This module provides integration with the official Alpaca MCP Server.
 * Alpaca is a commission-free stock trading platform with real-time market data.
 * 
 * Official Repository: https://github.com/alpacahq/alpaca-mcp-server
 * Documentation: https://docs.alpaca.markets/
 */

import { invokeLLM } from "./_core/llm";

export interface AlpacaConfig {
  apiKey: string;
  apiSecret: string;
  baseUrl: string; // https://paper-api.alpaca.markets (paper) or https://api.alpaca.markets (live)
  paperTrading: boolean;
}

export interface AlpacaAccount {
  id: string;
  accountNumber: string;
  status: string;
  currency: string;
  buyingPower: number;
  cash: number;
  portfolioValue: number;
  multiplier: number;
  dayTradeCount: number;
  tradingSuspendedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AlpacaPosition {
  assetId: string;
  symbol: string;
  exchange: string;
  assetClass: string;
  avgFillPrice: number;
  qty: number;
  side: 'long' | 'short';
  marketValue: number;
  costBasis: number;
  unrealizedGain: number;
  unrealizedGainPct: number;
  currentPrice: number;
  lastUpdated: string;
}

export interface AlpacaOrder {
  id: string;
  clientOrderId: string;
  createdAt: string;
  updatedAt: string;
  submittedAt: string;
  filledAt: string | null;
  expiredAt: string | null;
  cancelledAt: string | null;
  failedAt: string | null;
  replacedAt: string | null;
  replacedBy: string | null;
  replaces: string | null;
  symbol: string;
  assetId: string;
  assetClass: string;
  notional: number | null;
  qty: number | null;
  filledQty: number;
  filledAvgPrice: number | null;
  orderClass: string;
  orderType: string;
  timeInForce: string;
  limitPrice: string | null;
  stopPrice: string | null;
  trailPrice: string | null;
  trailPercent: string | null;
  extendedHours: boolean;
  legs: unknown[] | null;
  status: string;
  side: 'buy' | 'sell';
}

export interface AlpacaBar {
  t: string; // timestamp
  o: number; // open
  h: number; // high
  l: number; // low
  c: number; // close
  v: number; // volume
  vw: number; // volume weighted average price
  n: number; // number of trades
}

/**
 * Alpaca MCP Server Client
 * Handles communication with the Alpaca MCP Server running locally
 */
export class AlpacaMCPClient {
  private config: AlpacaConfig;
  private mcpServerUrl: string;

  constructor(config: AlpacaConfig, mcpServerUrl: string = 'http://localhost:3001') {
    this.config = config;
    this.mcpServerUrl = mcpServerUrl;
  }

  /**
   * Get account information
   */
  async getAccount(): Promise<AlpacaAccount> {
    try {
      const response = await fetch(`${this.mcpServerUrl}/account`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch account: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching Alpaca account:', error);
      throw error;
    }
  }

  /**
   * Get all open positions
   */
  async getPositions(): Promise<AlpacaPosition[]> {
    try {
      const response = await fetch(`${this.mcpServerUrl}/positions`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch positions: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching Alpaca positions:', error);
      throw error;
    }
  }

  /**
   * Get order history
   */
  async getOrders(status: 'open' | 'closed' | 'all' = 'all', limit: number = 100): Promise<AlpacaOrder[]> {
    try {
      const response = await fetch(`${this.mcpServerUrl}/orders?status=${status}&limit=${limit}`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch orders: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching Alpaca orders:', error);
      throw error;
    }
  }

  /**
   * Place a new order
   */
  async placeOrder(
    symbol: string,
    qty: number,
    side: 'buy' | 'sell',
    type: 'market' | 'limit' | 'stop' | 'stop_limit' = 'market',
    limitPrice?: number,
    stopPrice?: number
  ): Promise<AlpacaOrder> {
    try {
      const orderData: Record<string, unknown> = {
        symbol,
        qty,
        side,
        type,
        time_in_force: 'day',
      };

      if (limitPrice) orderData.limit_price = limitPrice;
      if (stopPrice) orderData.stop_price = stopPrice;

      const response = await fetch(`${this.mcpServerUrl}/orders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        throw new Error(`Failed to place order: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error placing Alpaca order:', error);
      throw error;
    }
  }

  /**
   * Cancel an order
   */
  async cancelOrder(orderId: string): Promise<void> {
    try {
      const response = await fetch(`${this.mcpServerUrl}/orders/${orderId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to cancel order: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error cancelling Alpaca order:', error);
      throw error;
    }
  }

  /**
   * Get historical bars (OHLCV data)
   */
  async getBars(
    symbol: string,
    timeframe: '1min' | '5min' | '15min' | '1hour' | '1day' = '1day',
    limit: number = 100
  ): Promise<AlpacaBar[]> {
    try {
      const response = await fetch(
        `${this.mcpServerUrl}/bars?symbol=${symbol}&timeframe=${timeframe}&limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch bars: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching Alpaca bars:', error);
      throw error;
    }
  }

  /**
   * Get latest quote for a symbol
   */
  async getLatestQuote(symbol: string): Promise<{
    symbol: string;
    bid: number;
    ask: number;
    bidSize: number;
    askSize: number;
    timestamp: string;
  }> {
    try {
      const response = await fetch(`${this.mcpServerUrl}/quotes?symbol=${symbol}`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch quote: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching Alpaca quote:', error);
      throw error;
    }
  }

  /**
   * Analyze Alpaca trading data using LLM
   */
  async analyzeWithLLM(prompt: string): Promise<string> {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are an expert stock market analyst. Analyze the provided trading data and provide actionable insights.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const content = response.choices[0]?.message?.content;
      return typeof content === 'string' ? content : 'No analysis available';
    } catch (error) {
      console.error('Error analyzing with LLM:', error);
      throw error;
    }
  }
}

/**
 * Create an Alpaca MCP Client instance
 */
export function createAlpacaMCPClient(config: AlpacaConfig, mcpServerUrl?: string): AlpacaMCPClient {
  return new AlpacaMCPClient(config, mcpServerUrl);
}
