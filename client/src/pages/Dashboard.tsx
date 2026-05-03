import { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, ArrowDownLeft, TrendingUp, Activity, Zap, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [performanceData, setPerformanceData] = useState<any[]>([]);

  // Fetch performance summary
  const { data: summary } = trpc.performanceMetrics.getSummary.useQuery();
  const { data: history } = trpc.performanceMetrics.getHistory.useQuery({ days: 30 });

  // Fetch agent and strategy counts
  const { data: agents } = trpc.agents.list.useQuery();
  const { data: strategies } = trpc.strategies.list.useQuery();

  useEffect(() => {
    if (history) {
      setPerformanceData(history);
    }
  }, [history]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const pnlIsPositive = (summary?.totalPnl || 0) >= 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trading Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back, {user?.name || 'Trader'}</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
            Refresh
          </button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total PnL */}
        <div className="metric-card">
          <div className="flex justify-between items-start">
            <div>
              <p className="metric-label">Total P&L</p>
              <p className={`metric-value ${pnlIsPositive ? 'text-green-400' : 'text-red-400'}`}>
                {formatCurrency(summary?.totalPnl || 0)}
              </p>
            </div>
            <div className={`p-2 rounded-lg ${pnlIsPositive ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
              {pnlIsPositive ? (
                <ArrowUpRight className="w-5 h-5 text-green-400" />
              ) : (
                <ArrowDownLeft className="w-5 h-5 text-red-400" />
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">24h performance</p>
        </div>

        {/* Sharpe Ratio */}
        <div className="metric-card">
          <div className="flex justify-between items-start">
            <div>
              <p className="metric-label">Sharpe Ratio</p>
              <p className="metric-value text-cyan-400">{(summary?.sharpeRatio || 0).toFixed(2)}</p>
            </div>
            <div className="p-2 rounded-lg bg-cyan-500/20">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Risk-adjusted return</p>
        </div>

        {/* Max Drawdown */}
        <div className="metric-card">
          <div className="flex justify-between items-start">
            <div>
              <p className="metric-label">Max Drawdown</p>
              <p className="metric-value text-yellow-400">{formatPercent(summary?.maxDrawdown || 0)}</p>
            </div>
            <div className="p-2 rounded-lg bg-yellow-500/20">
              <AlertCircle className="w-5 h-5 text-yellow-400" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Largest peak-to-trough</p>
        </div>

        {/* Active Strategies & Agents */}
        <div className="metric-card">
          <div className="flex justify-between items-start">
            <div>
              <p className="metric-label">Active Agents</p>
              <p className="metric-value text-purple-400">
                {agents?.filter(a => a.status === 'running').length || 0}/{agents?.length || 0}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-purple-500/20">
              <Activity className="w-5 h-5 text-purple-400" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Running / Total</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* P&L Chart */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-foreground mb-4">P&L Trend (30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={performanceData}>
              <defs>
                <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ffff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00ffff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(0, 255, 255, 0.3)',
                  borderRadius: '8px',
                }}
              />
              <Area type="monotone" dataKey="pnl" stroke="#00ffff" fillOpacity={1} fill="url(#colorPnl)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Sharpe Ratio Trend */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-foreground mb-4">Risk-Adjusted Returns</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(200, 100, 255, 0.3)',
                  borderRadius: '8px',
                }}
              />
              <Line
                type="monotone"
                dataKey="sharpeRatio"
                stroke="#c864ff"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Strategy & Agent Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strategies Overview */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-foreground mb-4">Strategies Overview</h3>
          <div className="space-y-3">
            {strategies?.slice(0, 5).map(strategy => (
              <div key={strategy.id} className="flex justify-between items-center p-3 bg-card/50 rounded-lg border border-border/50">
                <div>
                  <p className="font-medium text-foreground">{strategy.name}</p>
                  <p className="text-xs text-muted-foreground">{strategy.description}</p>
                </div>
                <span className={`status-badge status-${strategy.status}`}>
                  {strategy.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Agents Status */}
        <div className="chart-container">
          <h3 className="text-lg font-semibold text-foreground mb-4">Active Agents</h3>
          <div className="space-y-3">
            {agents?.slice(0, 5).map(agent => (
              <div key={agent.id} className="flex justify-between items-center p-3 bg-card/50 rounded-lg border border-border/50">
                <div>
                  <p className="font-medium text-foreground">{agent.name}</p>
                  <p className="text-xs text-muted-foreground">{agent.agentType.replace('_', ' ')}</p>
                </div>
                <span className={`status-badge status-${agent.status}`}>
                  {agent.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
