/**
 * Data Sources Integration
 * Integrates with external data providers (Alpha Vantage, Finnhub, etc.)
 * via Manus Data API
 */

export interface MarketDataPoint {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CompanyInfo {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  marketCap: number;
  pe: number;
  eps: number;
  description: string;
}

export interface NewsItem {
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: Date;
  sentiment?: 'positive' | 'negative' | 'neutral';
}

export interface EconomicIndicator {
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  previousValue?: number;
  forecast?: number;
}

/**
 * Alpha Vantage Data Provider
 */
export class AlphaVantageProvider {
  private apiKey: string;
  private baseUrl = 'https://www.alphavantage.co/query';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getHistoricalData(
    symbol: string,
    interval: '1min' | '5min' | '15min' | '30min' | '60min' | 'daily' = 'daily',
    outputSize: 'compact' | 'full' = 'compact'
  ): Promise<MarketDataPoint[]> {
    try {
      const params = new URLSearchParams({
        function: interval === 'daily' ? 'TIME_SERIES_DAILY' : `TIME_SERIES_INTRADAY`,
        symbol,
        interval: interval === 'daily' ? '' : interval,
        outputsize: outputSize,
        apikey: this.apiKey
      });

      const response = await fetch(`${this.baseUrl}?${params}`);
      const data = await response.json();

      const timeSeries = data[`Time Series (${interval})`] || data['Time Series (Daily)'];
      if (!timeSeries) {
        throw new Error('No time series data found');
      }

      return Object.entries(timeSeries)
        .map(([timestamp, values]: [string, any]) => ({
          timestamp: new Date(timestamp),
          open: parseFloat(values['1. open']),
          high: parseFloat(values['2. high']),
          low: parseFloat(values['3. low']),
          close: parseFloat(values['4. close']),
          volume: parseInt(values['5. volume'])
        }))
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    } catch (error) {
      console.error('[Alpha Vantage] Error fetching historical data:', error);
      throw error;
    }
  }

  async getCompanyInfo(symbol: string): Promise<CompanyInfo> {
    try {
      const params = new URLSearchParams({
        function: 'OVERVIEW',
        symbol,
        apikey: this.apiKey
      });

      const response = await fetch(`${this.baseUrl}?${params}`);
      const data = await response.json();

      return {
        symbol: data.Symbol,
        name: data.Name,
        sector: data.Sector,
        industry: data.Industry,
        marketCap: parseInt(data.MarketCapitalization),
        pe: parseFloat(data.PERatio),
        eps: parseFloat(data.EPS),
        description: data.Description
      };
    } catch (error) {
      console.error('[Alpha Vantage] Error fetching company info:', error);
      throw error;
    }
  }

  async getIntraday(symbol: string, interval: '1min' | '5min' | '15min' | '30min' | '60min' = '5min'): Promise<MarketDataPoint[]> {
    return this.getHistoricalData(symbol, interval, 'full');
  }
}

/**
 * Finnhub Data Provider
 */
export class FinnhubProvider {
  private apiKey: string;
  private baseUrl = 'https://finnhub.io/api/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getCompanyNews(symbol: string, from?: Date, to?: Date): Promise<NewsItem[]> {
    try {
      const params = new URLSearchParams({
        symbol,
        apiToken: this.apiKey
      });

      if (from) {
        params.append('from', from.toISOString().split('T')[0]);
      }
      if (to) {
        params.append('to', to.toISOString().split('T')[0]);
      }

      const response = await fetch(`${this.baseUrl}/company-news?${params}`);
      const data = await response.json();

      return data.map((item: any) => ({
        title: item.headline,
        summary: item.summary,
        source: item.source,
        url: item.url,
        publishedAt: new Date(item.datetime * 1000),
        sentiment: item.sentiment
      }));
    } catch (error) {
      console.error('[Finnhub] Error fetching company news:', error);
      throw error;
    }
  }

  async getEconomicCalendar(): Promise<EconomicIndicator[]> {
    try {
      const response = await fetch(`${this.baseUrl}/economic-calendar?token=${this.apiKey}`);
      const data = await response.json();

      return data.map((item: any) => ({
        name: item.event,
        value: parseFloat(item.actual),
        unit: item.unit,
        timestamp: new Date(item.date),
        previousValue: item.prev ? parseFloat(item.prev) : undefined,
        forecast: item.forecast ? parseFloat(item.forecast) : undefined
      }));
    } catch (error) {
      console.error('[Finnhub] Error fetching economic calendar:', error);
      throw error;
    }
  }

  async getCompanyProfile(symbol: string): Promise<CompanyInfo> {
    try {
      const params = new URLSearchParams({
        symbol,
        token: this.apiKey
      });

      const response = await fetch(`${this.baseUrl}/stock/profile2?${params}`);
      const data = await response.json();

      return {
        symbol: data.ticker,
        name: data.name,
        sector: data.finnhubIndustry,
        industry: data.finnhubIndustry,
        marketCap: data.marketCapitalization * 1000000, // Convert to actual value
        pe: data.valuation?.pe || 0,
        eps: data.valuation?.eps || 0,
        description: data.description || ''
      };
    } catch (error) {
      console.error('[Finnhub] Error fetching company profile:', error);
      throw error;
    }
  }
}

/**
 * Data Source Manager
 * Manages multiple data providers and caches results
 */
export class DataSourceManager {
  private alphaVantage?: AlphaVantageProvider;
  private finnhub?: FinnhubProvider;
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheExpiry = 5 * 60 * 1000; // 5 minutes

  initializeAlphaVantage(apiKey: string): void {
    this.alphaVantage = new AlphaVantageProvider(apiKey);
  }

  initializeFinnhub(apiKey: string): void {
    this.finnhub = new FinnhubProvider(apiKey);
  }

  private getCacheKey(provider: string, method: string, params: any): string {
    return `${provider}:${method}:${JSON.stringify(params)}`;
  }

  private getFromCache(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  async getHistoricalData(
    symbol: string,
    source: 'alphavantage' | 'finnhub' = 'alphavantage'
  ): Promise<MarketDataPoint[]> {
    const cacheKey = this.getCacheKey(source, 'historical', { symbol });
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    if (source === 'alphavantage' && this.alphaVantage) {
      const data = await this.alphaVantage.getHistoricalData(symbol);
      this.setCache(cacheKey, data);
      return data;
    }

    throw new Error(`Data source ${source} not initialized`);
  }

  async getCompanyNews(symbol: string): Promise<NewsItem[]> {
    const cacheKey = this.getCacheKey('finnhub', 'news', { symbol });
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    if (this.finnhub) {
      const data = await this.finnhub.getCompanyNews(symbol);
      this.setCache(cacheKey, data);
      return data;
    }

    throw new Error('Finnhub not initialized');
  }

  async getEconomicIndicators(): Promise<EconomicIndicator[]> {
    const cacheKey = this.getCacheKey('finnhub', 'economic', {});
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached;

    if (this.finnhub) {
      const data = await this.finnhub.getEconomicCalendar();
      this.setCache(cacheKey, data);
      return data;
    }

    throw new Error('Finnhub not initialized');
  }

  clearCache(): void {
    this.cache.clear();
  }
}

// Global instance
export const dataSourceManager = new DataSourceManager();
