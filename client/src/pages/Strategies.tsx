import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Plus, Edit2, Trash2, Play, Pause, BarChart3 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function Strategies() {
  const { data: strategies, refetch } = trpc.strategies.list.useQuery();
  const createMutation = trpc.strategies.create.useMutation();
  const updateMutation = trpc.strategies.update.useMutation();
  const deleteMutation = trpc.strategies.delete.useMutation();
  const backtestMutation = trpc.strategies.startBacktest.useMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      toast.error('Strategy name is required');
      return;
    }

    try {
      await createMutation.mutateAsync({
        name: formData.name,
        description: formData.description,
      });
      toast.success('Strategy created successfully');
      setFormData({ name: '', description: '' });
      setIsOpen(false);
      refetch();
    } catch (error) {
      toast.error('Failed to create strategy');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this strategy?')) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success('Strategy deleted');
        refetch();
      } catch (error) {
        toast.error('Failed to delete strategy');
      }
    }
  };

  const handleBacktest = async (id: number) => {
    try {
      await backtestMutation.mutateAsync({ strategyId: id });
      toast.success('Backtest started');
      refetch();
    } catch (error) {
      toast.error('Failed to start backtest');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Strategies</h1>
          <p className="text-muted-foreground mt-1">Manage and monitor your trading strategies</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Strategy
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Strategy</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Strategy Name</label>
                <Input
                  placeholder="e.g., Mean Reversion Bot"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Description</label>
                <Textarea
                  placeholder="Describe your strategy..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1"
                  rows={4}
                />
              </div>
              <Button onClick={handleCreate} className="w-full">
                Create Strategy
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Strategies Table */}
      <div className="chart-container">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header">
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Created</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {strategies?.map(strategy => (
                <tr key={strategy.id} className="table-row">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-foreground">{strategy.name}</p>
                      <p className="text-sm text-muted-foreground">{strategy.description}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`status-badge status-${strategy.status}`}>
                      {strategy.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {new Date(strategy.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleBacktest(strategy.id)}
                        className="p-2 hover:bg-card/50 rounded-lg transition-colors"
                        title="Run Backtest"
                      >
                        <BarChart3 className="w-4 h-4 text-cyan-400" />
                      </button>
                      <button
                        className="p-2 hover:bg-card/50 rounded-lg transition-colors"
                        title="Edit Strategy"
                      >
                        <Edit2 className="w-4 h-4 text-blue-400" />
                      </button>
                      <button
                        onClick={() => handleDelete(strategy.id)}
                        className="p-2 hover:bg-card/50 rounded-lg transition-colors"
                        title="Delete Strategy"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
