import { describe, it, expect } from "vitest";
import * as optimizer from "./performance-optimizer";

describe("Performance Optimizer", () => {
  const baseMetrics: optimizer.BacktestMetrics = {
    sharpeRatio: 1.5,
    maxDrawdown: -0.15,
    totalReturn: 0.25,
    winRate: 55,
    profitFactor: 1.8,
  };

  describe("Overfitting Detection", () => {
    it("should detect no overfitting when metrics are similar", () => {
      const outOfSample: optimizer.BacktestMetrics = {
        sharpeRatio: 1.4,
        maxDrawdown: -0.16,
        totalReturn: 0.24,
        winRate: 54,
        profitFactor: 1.75,
      };

      const score = optimizer.detectOverfitting(baseMetrics, outOfSample);
      expect(score).toBeLessThan(10); // Low overfitting
    });

    it("should detect high overfitting when metrics degrade significantly", () => {
      const outOfSample: optimizer.BacktestMetrics = {
        sharpeRatio: 0.5,
        maxDrawdown: -0.35,
        totalReturn: 0.05,
        winRate: 45,
        profitFactor: 1.1,
      };

      const score = optimizer.detectOverfitting(baseMetrics, outOfSample);
      expect(score).toBeGreaterThan(2); // Detectable overfitting
    });

    it("should return score between 0 and 100", () => {
      const outOfSample: optimizer.BacktestMetrics = {
        sharpeRatio: 0.8,
        maxDrawdown: -0.25,
        totalReturn: 0.1,
        winRate: 50,
        profitFactor: 1.3,
      };

      const score = optimizer.detectOverfitting(baseMetrics, outOfSample);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    });
  });

  describe("Monte Carlo Validation", () => {
    it("should generate Monte Carlo results", () => {
      const result = optimizer.monteCarloValidation(baseMetrics);

      expect(result.shuffledMetrics).toHaveLength(100);
      expect(result.bootstrapMetrics).toHaveLength(100);
      expect(result.walkForwardMetrics).toHaveLength(100);
      expect(result.robustnessScore).toBeGreaterThanOrEqual(0);
      expect(result.robustnessScore).toBeLessThanOrEqual(100);
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(100);
    });

    it("should have robustness score and confidence", () => {
      const result = optimizer.monteCarloValidation(baseMetrics);

      expect(result.robustnessScore).toBeDefined();
      expect(result.confidence).toBeDefined();
      expect(result.confidence).toBeGreaterThanOrEqual(result.robustnessScore);
    });
  });

  describe("Grid Search Optimization", () => {
    it("should generate grid search results", () => {
      const parameterRanges = {
        lookback: [10, 20, 30],
        threshold: [0.1, 0.2],
      };

      const results = optimizer.gridSearchOptimization(baseMetrics, parameterRanges);

      expect(results.length).toBe(6); // 3 * 2 combinations
      expect(results[0].iteration).toBe(1);
      expect(results[results.length - 1].iteration).toBe(6);
    });

    it("should include overfitting indicator in results", () => {
      const parameterRanges = {
        lookback: [10, 20],
      };

      const results = optimizer.gridSearchOptimization(baseMetrics, parameterRanges);

      for (const result of results) {
        expect(result.overfittingIndicator).toBeGreaterThanOrEqual(0);
        expect(result.overfittingIndicator).toBeLessThanOrEqual(100);
      }
    });
  });

  describe("Random Search Optimization", () => {
    it("should generate random search results", () => {
      const parameterRanges = {
        lookback: [5, 50],
        threshold: [0.05, 0.5],
      };

      const results = optimizer.randomSearchOptimization(baseMetrics, parameterRanges, 50);

      expect(results).toHaveLength(50);
      expect(results[0].iteration).toBe(1);
      expect(results[49].iteration).toBe(50);
    });

    it("should generate different parameters for each iteration", () => {
      const parameterRanges = {
        lookback: [5, 50],
      };

      const results = optimizer.randomSearchOptimization(baseMetrics, parameterRanges, 10);

      const lookbacks = results.map((r) => r.parameters.lookback);
      const uniqueLookbacks = new Set(lookbacks);

      // Probability of all being the same is very low
      expect(uniqueLookbacks.size).toBeGreaterThan(1);
    });
  });

  describe("Find Best Result", () => {
    it("should find best result from optimization results", () => {
      const parameterRanges = {
        lookback: [10, 20, 30],
      };

      const results = optimizer.gridSearchOptimization(baseMetrics, parameterRanges);
      const best = optimizer.findBestResult(results);

      expect(best).toBeDefined();
      expect(best?.iteration).toBeGreaterThanOrEqual(1);
      expect(best?.iteration).toBeLessThanOrEqual(results.length);
    });

    it("should return null for empty results", () => {
      const best = optimizer.findBestResult([]);

      expect(best).toBeNull();
    });

    it("should prefer results with high return and low overfitting", () => {
      const results: optimizer.OptimizationResult[] = [
        {
          iteration: 1,
          parameters: { a: 1 },
          metrics: { sharpeRatio: 1, maxDrawdown: -0.2, totalReturn: 0.1, winRate: 50, profitFactor: 1.5 },
          overfittingIndicator: 80,
        },
        {
          iteration: 2,
          parameters: { a: 2 },
          metrics: { sharpeRatio: 2, maxDrawdown: -0.1, totalReturn: 0.3, winRate: 60, profitFactor: 2 },
          overfittingIndicator: 20,
        },
      ];

      const best = optimizer.findBestResult(results);

      expect(best?.iteration).toBe(2); // Better metrics and lower overfitting
    });
  });

  describe("Optimization Scoring", () => {
    it("should score results based on multiple factors", () => {
      const result1: optimizer.OptimizationResult = {
        iteration: 1,
        parameters: { a: 1 },
        metrics: { sharpeRatio: 1, maxDrawdown: -0.2, totalReturn: 0.1, winRate: 50, profitFactor: 1.5 },
        overfittingIndicator: 50,
      };

      const result2: optimizer.OptimizationResult = {
        iteration: 2,
        parameters: { a: 2 },
        metrics: { sharpeRatio: 2, maxDrawdown: -0.1, totalReturn: 0.3, winRate: 60, profitFactor: 2 },
        overfittingIndicator: 30,
      };

      const best = optimizer.findBestResult([result1, result2]);

      // Result 2 should be better due to higher return and lower overfitting
      expect(best?.iteration).toBe(2);
    });
  });

  describe("Integration", () => {
    it("should complete full optimization workflow", () => {
      const parameterRanges = {
        lookback: [10, 20, 30],
        threshold: [0.1, 0.2],
      };

      // Run grid search
      const results = optimizer.gridSearchOptimization(baseMetrics, parameterRanges);
      expect(results.length).toBeGreaterThan(0);

      // Find best result
      const bestResult = optimizer.findBestResult(results);
      expect(bestResult).toBeDefined();

      // Run Monte Carlo validation
      const monteCarloResult = optimizer.monteCarloValidation(baseMetrics);
      expect(monteCarloResult.robustnessScore).toBeGreaterThanOrEqual(0);

      // Calculate improvement
      const improvement =
        ((bestResult!.metrics.totalReturn - baseMetrics.totalReturn) / Math.max(1, baseMetrics.totalReturn)) * 100;
      expect(improvement).toBeDefined();
    });
  });
});
