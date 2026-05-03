import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { ArrowUpRight, ArrowDownLeft, Filter, Download } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function Trades() {
  const [statusFilter, setStatusFilter] = useState<'open' | 'closed' | 'cancelled' | undefined>();
  const [limit, setLimit] = useState(100);

  const { data: trades } = trpc.trades.list.useQuery({
    status: statusFilter,
    limit,
    offset: 0,
  });

  const formatCurrency = (value: string | null | undefined) => {
    if (!value) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    }).format(parseFloat(value));
  };

  const formatPercent = (value: string | null | undefined) => {
    if (!value) return '-';
    const num = parseFloat(value);
    return `${num > 0 ? '+' : ''}${num.toFixed(2)}%`;
  };

  const isProfitable = (pnl: string | null | undefined) => {
    if (!pnl) return false;
    return parseFloat(pnl) >= 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trade History</h1>
          <p className="text-muted-foreground mt-1">View and analyze all your trades</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-center">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select value={statusFilter || 'all'} onValueChange={(value) => setStatusFilter(value === 'all' ? undefined : value as any)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Trades</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Trades Table */}
      <div className="chart-container overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="table-header">
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Symbol</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Side</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Entry Price</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Exit Price</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Quantity</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">P&L</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Return %</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Entry Time</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {trades?.map(trade => (
              <tr key={trade.id} className="table-row">
                <td className="px-6 py-4 font-medium text-foreground">{trade.symbol}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {trade.side === 'long' ? (
                      <ArrowUpRight className="w-4 h-4 text-green-400" />
                    ) : (
                      <ArrowDownLeft className="w-4 h-4 text-red-400" />
                    )}
                    <span className={trade.side === 'long' ? 'text-green-400' : 'text-red-400'}>
                      {trade.side.toUpperCase()}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right text-muted-foreground">
                  {formatCurrency(trade.entryPrice ?? undefined)}
                </td>
                <td className="px-6 py-4 text-right text-muted-foreground">
                  {formatCurrency(trade.exitPrice ?? undefined)}
                </td>
                <td className="px-6 py-4 text-right text-muted-foreground">
                  {trade.quantity ?? '-'}
                </td>
                <td className={`px-6 py-4 text-right font-semibold ${isProfitable(trade.profitLoss ?? undefined) ? 'text-green-400' : 'text-red-400'}`}>
                  {formatCurrency(trade.profitLoss ?? undefined)}
                </td>
                <td className={`px-6 py-4 text-right font-semibold ${isProfitable(trade.profitLossPercent ?? undefined) ? 'text-green-400' : 'text-red-400'}`}>
                  {formatPercent(trade.profitLossPercent ?? undefined)}
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {trade.entryTime ? new Date(trade.entryTime as any).toLocaleString() : '-'}
                </td>
                <td className="px-6 py-4">
                  <span className={`status-badge status-${trade.status}`}>
                    {trade.status.toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!trades || trades.length === 0 && (
        <div className="chart-container text-center py-12">
          <p className="text-muted-foreground">No trades found</p>
        </div>
      )}
    </div>
  );
}
