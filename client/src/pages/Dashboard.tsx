import { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ComposedChart } from 'recharts';
import { ArrowUpRight, ArrowDownLeft, TrendingUp, Activity, Zap, AlertCircle } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';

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
    <DashboardLayout>
      <div className="space-y-6 p-8">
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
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

        {/* MCP Server Status Panel */}
        <div className="mt-8">
          <div className="border border-cyan-500/30 bg-slate-900/50 rounded-lg p-6">
            <h2 className="text-xl font-bold text-cyan-400 mb-4">MCP Server Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Hyperliquid Server */}
              <div className="border border-slate-700 rounded-lg p-4 bg-slate-800/50">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-white">Hyperliquid</h3>
                    <p className="text-sm text-gray-400">Exchange</p>
                  </div>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/50">Online</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-400">Latency:</span><span className="text-cyan-400 font-mono">45ms</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Connections:</span><span className="text-green-400 font-mono">3</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Requests/sec:</span><span className="text-purple-400 font-mono">12.5</span></div>
                </div>
              </div>

              {/* Alpaca Server */}
              <div className="border border-slate-700 rounded-lg p-4 bg-slate-800/50">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-white">Alpaca</h3>
                    <p className="text-sm text-gray-400">Broker</p>
                  </div>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/50">Online</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-400">Latency:</span><span className="text-cyan-400 font-mono">78ms</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Connections:</span><span className="text-green-400 font-mono">2</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Requests/sec:</span><span className="text-purple-400 font-mono">8.3</span></div>
                </div>
              </div>

              {/* Data API */}
              <div className="border border-slate-700 rounded-lg p-4 bg-slate-800/50">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-white">Data API</h3>
                    <p className="text-sm text-gray-400">Market Data</p>
                  </div>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded border border-green-500/50">Online</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-400">Latency:</span><span className="text-cyan-400 font-mono">32ms</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Connections:</span><span className="text-green-400 font-mono">5</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Requests/sec:</span><span className="text-purple-400 font-mono">24.7</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Backtest Analysis Charts */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-white mb-6">Backtest Analysis</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Equity Curve */}
            <div className="border border-cyan-500/30 bg-slate-900/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-cyan-400 mb-4">Equity Curve</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #06b6d4', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="pnl" stroke="#06b6d4" fillOpacity={1} fill="url(#colorEquity)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Drawdown Chart */}
            <div className="border border-red-500/30 bg-slate-900/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-red-400 mb-4">Maximum Drawdown</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorDrawdown" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="timestamp" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #ef4444', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="sharpeRatio" stroke="#ef4444" fillOpacity={1} fill="url(#colorDrawdown)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
