import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Loader2, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";

export function PerformanceOptimizer() {
  const [selectedOptimization, setSelectedOptimization] = useState<number | null>(null);
  const [optimizationMethod, setOptimizationMethod] = useState<"grid_search" | "random_search">("random_search");
  const [iterations, setIterations] = useState(100);
  const [isRunning, setIsRunning] = useState(false);

  const { data: optimizations, isLoading: isLoadingList } = trpc.optimizer.list.useQuery();
  const { data: selectedOpt } = trpc.optimizer.get.useQuery(
    { id: selectedOptimization || 0 },
    { enabled: selectedOptimization !== null }
  );

  const runOptimization = trpc.optimizer.runOptimization.useMutation({
    onSuccess: () => {
      setIsRunning(false);
    },
  });

  const handleRunOptimization = () => {
    setIsRunning(true);
    runOptimization.mutate({
      strategyId: 1, // TODO: Get from context
      name: `Optimization Run ${new Date().toLocaleString()}`,
      method: optimizationMethod,
      originalMetrics: {
        sharpeRatio: 1.5,
        maxDrawdown: -0.15,
        totalReturn: 0.25,
        winRate: 55,
        profitFactor: 1.8,
      },
      parameterRanges: {
        lookback: [5, 50],
        threshold: [0.05, 0.5],
      },
      iterations,
    });
  };

  const getScoreBadge = (score: number) => {
    if (score > 70) return <Badge className="bg-green-600">Excellent</Badge>;
    if (score > 50) return <Badge className="bg-blue-600">Good</Badge>;
    if (score > 30) return <Badge className="bg-yellow-600">Fair</Badge>;
    return <Badge className="bg-red-600">Poor</Badge>;
  };

  const getOverfittingBadge = (score: any) => {
    const numScore = typeof score === 'string' ? parseFloat(score) : score;
    if (numScore < 20) return <Badge className="bg-green-600">Low</Badge>;
    if (numScore < 40) return <Badge className="bg-yellow-600">Moderate</Badge>;
    return <Badge className="bg-red-600">High</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Performance Optimizer</h1>
          <p className="text-muted-foreground">Optimize strategies with overfitting detection and Monte Carlo validation</p>
        </div>
      </div>

      <Tabs defaultValue="run" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="run">Run Optimization</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        {/* Run Optimization Tab */}
        <TabsContent value="run" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Start New Optimization</CardTitle>
              <CardDescription>Configure and run a new strategy optimization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Optimization Method</label>
                  <select
                    value={optimizationMethod}
                    onChange={(e) => setOptimizationMethod(e.target.value as any)}
                    className="w-full mt-2 px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="random_search">Random Search</option>
                    <option value="grid_search">Grid Search</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Iterations</label>
                  <input
                    type="number"
                    value={iterations}
                    onChange={(e) => setIterations(parseInt(e.target.value))}
                    min="10"
                    max="1000"
                    className="w-full mt-2 px-3 py-2 border rounded-md bg-background"
                  />
                </div>
              </div>

              <Button onClick={handleRunOptimization} disabled={isRunning} className="w-full">
                {isRunning ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Running Optimization...
                  </>
                ) : (
                  <>
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Start Optimization
                  </>
                )}
              </Button>

              {runOptimization.data && (
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-green-900">Optimization Complete!</p>
                        <p className="text-sm text-green-800 mt-1">
                          Improvement: {runOptimization.data.improvementPercent.toFixed(2)}%
                        </p>
                        <p className="text-sm text-green-800">
                          Overfitting Score: {runOptimization.data.overfittingScore.toFixed(2)}
                        </p>
                        <p className="text-sm text-green-800">
                          Monte Carlo Score: {runOptimization.data.monteCarloScore.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-4">
          {isLoadingList ? (
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-center">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              </CardContent>
            </Card>
          ) : optimizations && optimizations.length > 0 ? (
            <div className="grid gap-4">
              {optimizations.map((opt: any) => (
                <Card
                  key={opt.id}
                  className="cursor-pointer hover:bg-accent"
                  onClick={() => setSelectedOptimization(opt.id)}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{opt.name}</CardTitle>
                        <CardDescription>{new Date(opt.createdAt).toLocaleString()}</CardDescription>
                      </div>
                      <div className="text-right space-y-2">
                        <Badge variant="outline">{opt.optimizationMethod}</Badge>
                        <div className="text-sm font-medium">{opt.improvementPercent?.toFixed(2)}% Improvement</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Overfitting</p>
                        <div className="mt-1">{getOverfittingBadge(opt.overfittingScore || 0)}</div>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Robustness</p>
                        <div className="mt-1">{getScoreBadge(opt.monteCarloScore || 0)}</div>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Iterations</p>
                        <p className="font-medium">{opt.totalIterations}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">No optimizations yet. Run one to get started!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Details Tab */}
        <TabsContent value="details" className="space-y-4">
          {selectedOpt ? (
            <div className="grid gap-4">
              {/* Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>Optimization Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Original Sharpe Ratio</p>
                      <p className="text-2xl font-bold">{((selectedOpt.backtestResults as any)?.sharpeRatio as any)?.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Optimized Sharpe Ratio</p>
                      <p className="text-2xl font-bold text-green-600">
                        {((selectedOpt.optimizedMetrics as any)?.sharpeRatio as any)?.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Original Return</p>
                      <p className="text-2xl font-bold">{((selectedOpt.backtestResults as any)?.totalReturn * 100)?.toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Optimized Return</p>
                      <p className="text-2xl font-bold text-green-600">
                        {((selectedOpt.optimizedMetrics as any)?.totalReturn * 100)?.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Overfitting Score</span>
                      <div>{getOverfittingBadge(selectedOpt.overfittingScore ? (typeof selectedOpt.overfittingScore === 'string' ? parseFloat(selectedOpt.overfittingScore) : selectedOpt.overfittingScore) : 0)}</div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Monte Carlo Robustness</span>
                      <div>{getScoreBadge(selectedOpt.monteCarloScore ? (typeof selectedOpt.monteCarloScore === 'string' ? parseFloat(selectedOpt.monteCarloScore) : selectedOpt.monteCarloScore) : 0)}</div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Total Improvement</span>
                      <span className="font-medium text-green-600">{selectedOpt.improvementPercent ? (typeof selectedOpt.improvementPercent === 'string' ? parseFloat(selectedOpt.improvementPercent).toFixed(2) : (selectedOpt.improvementPercent as any).toFixed(2)) : '0.00'}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Metrics Chart */}
              {selectedOpt.metrics && selectedOpt.metrics.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Optimization Iterations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={selectedOpt.metrics.slice(0, 50)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="iteration" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="sharpeRatio" stroke="#8884d8" name="Sharpe Ratio" />
                        <Line type="monotone" dataKey="totalReturn" stroke="#82ca9d" name="Total Return" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              {/* Overfitting Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Overfitting Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-yellow-900">
                      Overfitting Score: <span className="font-bold">{selectedOpt?.overfittingScore ? (typeof selectedOpt.overfittingScore === 'string' ? parseFloat(selectedOpt.overfittingScore).toFixed(2) : (selectedOpt.overfittingScore as any).toFixed(2)) : 'N/A'}</span>
                    </p>
                    <p className="text-xs text-yellow-800 mt-2">
                      {selectedOpt?.overfittingScore && (typeof selectedOpt.overfittingScore === 'string' ? parseFloat(selectedOpt.overfittingScore) : selectedOpt.overfittingScore) < 20
                        ? "✓ Low overfitting detected. Strategy is robust."
                        : selectedOpt?.overfittingScore && (typeof selectedOpt.overfittingScore === 'string' ? parseFloat(selectedOpt.overfittingScore) : selectedOpt.overfittingScore) < 40
                          ? "⚠ Moderate overfitting detected. Consider adjusting parameters."
                          : "✗ High overfitting detected. Strategy may not generalize well."}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Monte Carlo Validation */}
              <Card>
                <CardHeader>
                  <CardTitle>Monte Carlo Validation Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-900 font-medium">Shuffle Test</p>
                      <p className="text-xs text-blue-800 mt-1">Randomized trade order validation</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-900 font-medium">Bootstrap Test</p>
                      <p className="text-xs text-blue-800 mt-1">Resampled trades with replacement</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-900 font-medium">Walk-Forward Test</p>
                      <p className="text-xs text-blue-800 mt-1">Out-of-sample period validation</p>
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-sm text-green-900 font-medium">Robustness Score</p>
                      <p className="text-2xl font-bold text-green-600">{selectedOpt?.monteCarloScore ? (typeof selectedOpt.monteCarloScore === 'string' ? parseFloat(selectedOpt.monteCarloScore).toFixed(1) : (selectedOpt.monteCarloScore as any).toFixed(1)) : 'N/A'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">Select an optimization from the history to view details</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
