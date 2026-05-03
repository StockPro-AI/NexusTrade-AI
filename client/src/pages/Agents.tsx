import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Plus, Play, Pause, Square, Trash2, Settings } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function Agents() {
  const { data: agents, refetch } = trpc.agents.list.useQuery();
  const createMutation = trpc.agents.create.useMutation();
  const updateStatusMutation = trpc.agents.updateStatus.useMutation();
  const deleteMutation = trpc.agents.delete.useMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    agentType: 'strategy_dev' as const,
  });

  const agentTypes = [
    { value: 'strategy_dev', label: 'Strategy Dev' },
    { value: 'backtesting', label: 'Backtesting' },
    { value: 'execution', label: 'Execution' },
    { value: 'self_improvement', label: 'Self-Improvement' },
    { value: 'monitoring', label: 'Monitoring' },
  ];

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      toast.error('Agent name is required');
      return;
    }

    try {
      await createMutation.mutateAsync({
        name: formData.name,
        agentType: formData.agentType,
      });
      toast.success('Agent created successfully');
      setFormData({ name: '', agentType: 'strategy_dev' });
      setIsOpen(false);
      refetch();
    } catch (error) {
      toast.error('Failed to create agent');
    }
  };

  const handleStatusChange = async (id: number, status: 'running' | 'idle' | 'paused' | 'error') => {
    try {
      await updateStatusMutation.mutateAsync({ id, status });
      toast.success(`Agent status updated to ${status}`);
      refetch();
    } catch (error) {
      toast.error('Failed to update agent status');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this agent?')) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success('Agent deleted');
        refetch();
      } catch (error) {
        toast.error('Failed to delete agent');
      }
    }
  };

  const getAgentTypeLabel = (type: string) => {
    return agentTypes.find(t => t.value === type)?.label || type;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">AI Agents</h1>
          <p className="text-muted-foreground mt-1">Manage and control your trading agents</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Agent
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Agent</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Agent Name</label>
                <Input
                  placeholder="e.g., Strategy Dev Agent 1"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Agent Type</label>
                <Select value={formData.agentType} onValueChange={(value: any) => setFormData({ ...formData, agentType: value })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {agentTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCreate} className="w-full">
                Create Agent
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents?.map(agent => (
          <div key={agent.id} className="chart-container">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">{agent.name}</h3>
                <p className="text-sm text-muted-foreground">{getAgentTypeLabel(agent.agentType)}</p>
              </div>
              <span className={`status-badge status-${agent.status}`}>
                {agent.status.toUpperCase()}
              </span>
            </div>

            {agent.lastActivity && (
              <p className="text-xs text-muted-foreground mb-4">
                Last active: {new Date(agent.lastActivity).toLocaleString()}
              </p>
            )}

            {/* Control Buttons */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => handleStatusChange(agent.id, 'running')}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg hover:bg-green-500/30 transition-colors"
                title="Start Agent"
              >
                <Play className="w-4 h-4" />
                Start
              </button>
              <button
                onClick={() => handleStatusChange(agent.id, 'paused')}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 rounded-lg hover:bg-yellow-500/30 transition-colors"
                title="Pause Agent"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
              <button
                onClick={() => handleStatusChange(agent.id, 'idle')}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-500/20 text-gray-400 border border-gray-500/30 rounded-lg hover:bg-gray-500/30 transition-colors"
                title="Stop Agent"
              >
                <Square className="w-4 h-4" />
                Stop
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-500/30 transition-colors"
                title="Configure Agent"
              >
                <Settings className="w-4 h-4" />
                Config
              </button>
              <button
                onClick={() => handleDelete(agent.id)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-colors"
                title="Delete Agent"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {!agents || agents.length === 0 && (
        <div className="chart-container text-center py-12">
          <p className="text-muted-foreground mb-4">No agents created yet</p>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button>Create Your First Agent</Button>
            </DialogTrigger>
          </Dialog>
        </div>
      )}
    </div>
  );
}
