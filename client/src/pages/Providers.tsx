import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Plus, Trash2, Power, Settings } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function Providers() {
  const { data: providers, refetch } = trpc.mcpProviders.list.useQuery();
  const createMutation = trpc.mcpProviders.create.useMutation();
  const toggleMutation = trpc.mcpProviders.toggleActive.useMutation();
  const deleteMutation = trpc.mcpProviders.delete.useMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    providerType: 'hyperliquid' as const,
    dockerUrl: '',
  });

  const providerTypes = [
    { value: 'hyperliquid', label: 'Hyperliquid' },
    { value: 'alpaca', label: 'Alpaca' },
    { value: 'binance', label: 'Binance' },
    { value: 'kraken', label: 'Kraken' },
    { value: 'other', label: 'Other' },
  ];

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      toast.error('Provider name is required');
      return;
    }

    try {
      await createMutation.mutateAsync({
        name: formData.name,
        providerType: formData.providerType,
        dockerUrl: formData.dockerUrl || undefined,
      });
      toast.success('Provider created successfully');
      setFormData({ name: '', providerType: 'hyperliquid', dockerUrl: '' });
      setIsOpen(false);
      refetch();
    } catch (error) {
      toast.error('Failed to create provider');
    }
  };

  const handleToggle = async (id: number, isActive: boolean) => {
    try {
      await toggleMutation.mutateAsync({ id, isActive: !isActive });
      toast.success(`Provider ${!isActive ? 'activated' : 'deactivated'}`);
      refetch();
    } catch (error) {
      toast.error('Failed to toggle provider');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this provider?')) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success('Provider deleted');
        refetch();
      } catch (error) {
        toast.error('Failed to delete provider');
      }
    }
  };

  const getProviderTypeLabel = (type: string) => {
    return providerTypes.find(t => t.value === type)?.label || type;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">MCP Providers</h1>
          <p className="text-muted-foreground mt-1">Configure exchange and data source connections</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Provider
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add MCP Provider</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Provider Name</label>
                <Input
                  placeholder="e.g., My Hyperliquid Connection"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Provider Type</label>
                <Select value={formData.providerType} onValueChange={(value: any) => setFormData({ ...formData, providerType: value })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {providerTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Docker URL (Optional)</label>
                <Input
                  placeholder="e.g., http://localhost:3001"
                  value={formData.dockerUrl}
                  onChange={(e) => setFormData({ ...formData, dockerUrl: e.target.value })}
                  className="mt-1"
                />
              </div>
              <Button onClick={handleCreate} className="w-full">
                Add Provider
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {providers?.map(provider => (
          <div key={provider.id} className="chart-container">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">{provider.name}</h3>
                <p className="text-sm text-muted-foreground">{getProviderTypeLabel(provider.providerType)}</p>
              </div>
              <span className={`status-badge ${provider.isActive ? 'status-active' : 'status-idle'}`}>
                {provider.isActive ? 'ACTIVE' : 'INACTIVE'}
              </span>
            </div>

            {provider.dockerUrl && (
              <p className="text-xs text-muted-foreground mb-4">
                Docker: <span className="text-cyan-400">{provider.dockerUrl}</span>
              </p>
            )}

            {/* Control Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => handleToggle(provider.id, provider.isActive)}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                  provider.isActive
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                    : 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                }`}
              >
                <Power className="w-4 h-4" />
                {provider.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button
                onClick={() => handleDelete(provider.id)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {!providers || providers.length === 0 && (
        <div className="chart-container text-center py-12">
          <p className="text-muted-foreground mb-4">No providers configured yet</p>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button>Add Your First Provider</Button>
            </DialogTrigger>
          </Dialog>
        </div>
      )}
    </div>
  );
}
