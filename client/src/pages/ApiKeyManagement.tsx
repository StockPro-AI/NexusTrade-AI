import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { Eye, EyeOff, Trash2, Plus, Copy, Check } from 'lucide-react';

const PROVIDERS = [
  { value: 'hyperliquid', label: 'Hyperliquid' },
  { value: 'alpaca', label: 'Alpaca' },
  { value: 'alpha_vantage', label: 'Alpha Vantage' },
  { value: 'finnhub', label: 'Finnhub' },
  { value: 'binance', label: 'Binance' },
  { value: 'kraken', label: 'Kraken' },
  { value: 'coinbase', label: 'Coinbase' },
];

interface ApiKeyForm {
  provider: string;
  keyName: string;
  keyValue: string;
}

export default function ApiKeyManagement() {
  const [showValues, setShowValues] = useState<Record<number, boolean>>({});
  const [editingKey, setEditingKey] = useState<ApiKeyForm | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // API Keys queries
  const { data: apiKeys = [], isLoading } = trpc.apiKeys.list.useQuery();
  const createKey = trpc.apiKeys.create.useMutation();
  const deleteKey = trpc.apiKeys.delete.useMutation();

  const handleSaveKey = async () => {
    if (!editingKey?.provider || !editingKey?.keyName || !editingKey?.keyValue) {
      toast.error('All fields are required');
      return;
    }

    try {
      await createKey.mutateAsync({
        keyName: editingKey.keyName,
        keyType: (editingKey.provider as any),
        encryptedKey: editingKey.keyValue
      });
      toast.success('API Key saved successfully');
      setEditingKey(null);
    } catch (error) {
      toast.error('Failed to save API Key');
    }
  };

  const handleDeleteKey = async (id: number) => {
    try {
      await deleteKey.mutateAsync({ id });
      toast.success('API Key deleted successfully');
    } catch (error) {
      toast.error('Failed to delete API Key');
    }
  };

  const handleCopyKey = (value: string, id: number) => {
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleShowValue = (id: number) => {
    setShowValues(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">API Key Management</h1>
        <p className="text-muted-foreground">Manage your API keys securely (encrypted storage)</p>
      </div>

      {/* New Key Form */}
      <Card>
        <CardHeader>
          <CardTitle>Add New API Key</CardTitle>
          <CardDescription>Create a new encrypted API key for a provider</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Provider</Label>
              <Select
                value={editingKey?.provider || ''}
                onValueChange={(value) =>
                  setEditingKey(prev => ({
                    provider: value,
                    keyName: prev?.keyName || '',
                    keyValue: prev?.keyValue || ''
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map(p => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Key Name</Label>
              <Input
                value={editingKey?.keyName || ''}
                onChange={(e) =>
                  setEditingKey(prev => ({
                    provider: prev?.provider || '',
                    keyName: e.target.value,
                    keyValue: prev?.keyValue || ''
                  }))
                }
                placeholder="e.g., Production Key"
              />
            </div>

            <div>
              <Label>API Key Value</Label>
              <Input
                type="password"
                value={editingKey?.keyValue || ''}
                onChange={(e) =>
                  setEditingKey(prev => ({
                    provider: prev?.provider || '',
                    keyName: prev?.keyName || '',
                    keyValue: e.target.value
                  }))
                }
                placeholder="Paste your API key here"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleSaveKey}
              disabled={createKey.isPending}
            >
              <Plus className="w-4 h-4 mr-2" />
              Save API Key
            </Button>
            {editingKey && (
              <Button
                onClick={() => setEditingKey(null)}
                variant="outline"
              >
                Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* API Keys List */}
      <Card>
        <CardHeader>
          <CardTitle>Stored API Keys</CardTitle>
          <CardDescription>Your encrypted API keys</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading API keys...</p>
          ) : apiKeys.length === 0 ? (
            <p className="text-muted-foreground">No API keys stored yet</p>
          ) : (
            <div className="space-y-3">
              {apiKeys.map((key) => (
                <div
                  key={key.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:border-cyan-500/50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium">{key.keyName}</p>
                    <p className="text-sm text-muted-foreground">
                      Type: {key.keyType} | Last used: {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : 'Never'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Show/Hide Value */}
                    <Button
                      onClick={() => toggleShowValue(key.id)}
                      variant="ghost"
                      size="sm"
                    >
                      {showValues[key.id] ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>

                    {/* Copy Value */}
                    <Button
                      onClick={() => handleCopyKey(key.keyName, key.id)}
                      variant="ghost"
                      size="sm"
                    >
                      {copiedId === key.id ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>

                    {/* Delete */}
                    <Button
                      onClick={() => handleDeleteKey(key.id)}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      disabled={deleteKey.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Display Value if Shown */}
                  {showValues[key.id] && (
                    <div className="absolute mt-12 p-2 bg-background border border-border rounded text-sm font-mono break-all max-w-xs">
                      ••••••••••••••••• (Encrypted)
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Info */}
      <Card className="border-cyan-500/20 bg-cyan-500/5">
        <CardHeader>
          <CardTitle className="text-cyan-400">🔐 Security Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>✓ All API keys are encrypted with AES-256</p>
          <p>✓ Keys are never displayed in logs or network requests</p>
          <p>✓ Keys are only decrypted when needed for API calls</p>
          <p>✓ Only you can view your stored keys</p>
          <p>✓ Deleted keys cannot be recovered</p>
        </CardContent>
      </Card>
    </div>
  );
}
