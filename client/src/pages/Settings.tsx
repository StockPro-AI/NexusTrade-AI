import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertCircle, CheckCircle, Trash2, Edit2, Plus, Eye, EyeOff, Copy } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Settings Page - Manage API Keys and MCP Server URLs
 */
export default function Settings() {
  const { user } = useAuth();
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});

  // Queries
  const { data: apiKeys, isLoading: keysLoading, refetch: refetchKeys } = trpc.apiKeys.list.useQuery();
  const { data: providers, isLoading: providersLoading, refetch: refetchProviders } = trpc.mcpProviders.list.useQuery();

  // Mutations
  const deleteKeyMutation = trpc.apiKeys.delete.useMutation({
    onSuccess: () => {
      toast.success('API Key deleted successfully');
      refetchKeys();
    },
    onError: (error: any) => {
      toast.error(`Failed to delete API Key: ${error.message}`);
    },
  });

  const toggleProviderMutation = trpc.mcpProviders.toggleActive.useMutation({
    onSuccess: () => {
      toast.success('MCP Server status updated');
      refetchProviders();
    },
    onError: (error: any) => {
      toast.error(`Failed to update MCP Server: ${error.message}`);
    },
  });

  const deleteProviderMutation = trpc.mcpProviders.delete.useMutation({
    onSuccess: () => {
      toast.success('MCP Server deleted successfully');
      refetchProviders();
    },
    onError: (error: any) => {
      toast.error(`Failed to delete MCP Server: ${error.message}`);
    },
  });

  const togglePasswordVisibility = (keyId: string) => {
    setShowPasswords((prev) => ({
      ...prev,
      [keyId]: !prev[keyId],
    }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your API keys and MCP server configurations</p>
      </div>

      <Tabs defaultValue="api-keys" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="mcp-servers">MCP Servers</TabsTrigger>
          <TabsTrigger value="general">General</TabsTrigger>
        </TabsList>

        {/* API Keys Tab */}
        <TabsContent value="api-keys" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">API Keys</h2>
              <p className="text-sm text-muted-foreground">Manage your encrypted API keys for trading platforms</p>
            </div>
            <AddApiKeyDialog onSuccess={() => refetchKeys()} />
          </div>

          {keysLoading ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground">Loading API keys...</div>
              </CardContent>
            </Card>
          ) : apiKeys && apiKeys.length > 0 ? (
            <div className="grid gap-4">
              {apiKeys.map((key) => (
                <Card key={key.id} className="border-border/50 hover:border-border transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{key.keyName}</CardTitle>
                        <CardDescription>Type: {key.keyType}</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => togglePasswordVisibility(String(key.id))}
                        >
                          {showPasswords[String(key.id)] ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteKeyMutation.mutate({ id: key.id })}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Status</Label>
                      <div className="flex items-center gap-2">
                        {key.isActive ? (
                          <span className="flex items-center gap-1 text-xs bg-green-500/20 text-green-600 px-2 py-1 rounded">
                            <CheckCircle className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs bg-gray-500/20 text-gray-600 px-2 py-1 rounded">
                            Inactive
                          </span>
                        )}
                      </div>
                    </div>
                    {key.lastUsed && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Last Used</Label>
                        <p className="text-sm text-foreground">{new Date(key.lastUsed).toLocaleString()}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No API keys configured yet</p>
                  <AddApiKeyDialog onSuccess={() => refetchKeys()} />
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* MCP Servers Tab */}
        <TabsContent value="mcp-servers" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">MCP Server Configuration</h2>
              <p className="text-sm text-muted-foreground">Configure your MCP server URLs and connection settings</p>
            </div>
            <AddMcpServerDialog onSuccess={() => refetchProviders()} />
          </div>

          {providersLoading ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground">Loading MCP servers...</div>
              </CardContent>
            </Card>
          ) : providers && providers.length > 0 ? (
            <div className="grid gap-4">
              {providers.map((provider) => (
                <Card key={provider.id} className="border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          {provider.name}
                          {provider.isActive ? (
                            <span className="flex items-center gap-1 text-xs bg-green-500/20 text-green-600 px-2 py-1 rounded">
                              <CheckCircle className="w-3 h-3" /> Active
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs bg-gray-500/20 text-gray-600 px-2 py-1 rounded">
                              Inactive
                            </span>
                          )}
                        </CardTitle>
                        <CardDescription>Type: {provider.providerType}</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteProviderMutation.mutate({ id: provider.id })}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {provider.dockerUrl && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Docker URL</Label>
                        <div className="font-mono text-sm break-all p-2 bg-muted rounded">
                          {provider.dockerUrl}
                        </div>
                      </div>
                    )}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant={provider.isActive ? "destructive" : "default"}
                        size="sm"
                        onClick={() => toggleProviderMutation.mutate({ id: provider.id, isActive: !provider.isActive })}
                        disabled={toggleProviderMutation.isPending}
                      >
                        {toggleProviderMutation.isPending ? 'Updating...' : provider.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <EditMcpServerDialog
                        provider={provider}
                        onSuccess={() => refetchProviders()}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No MCP servers configured</p>
                  <AddMcpServerDialog onSuccess={() => refetchProviders()} />
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* General Settings Tab */}
        <TabsContent value="general" className="space-y-4">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">General Settings</h2>
            <p className="text-sm text-muted-foreground">Configure general application settings</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm text-muted-foreground">Name</Label>
                <p className="text-foreground font-medium">{user?.name || 'Not set'}</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Email</Label>
                <p className="text-foreground font-medium">{user?.email || 'Not set'}</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Role</Label>
                {(() => {
                  const role = user && 'role' in user ? user.role : 'user';
                  return <p className="text-foreground font-medium capitalize">{role}</p>;
                })()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>Manage your security settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-3">
                  All API keys are encrypted and stored securely in the database. They are never logged or exposed in the UI.
                </p>
                <Button variant="outline" size="sm" disabled>
                  Change Password (Coming Soon)
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Configure notification preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Email Notifications</Label>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">Trade Alerts</Label>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">Error Notifications</Label>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

/**
 * Dialog for adding a new API Key
 */
function AddApiKeyDialog({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    keyName: '',
    keyType: 'hyperliquid' as const,
    encryptedKey: '',
    encryptedSecret: '',
  });

  const mutation = trpc.apiKeys.create.useMutation({
    onSuccess: () => {
      toast.success('API Key added successfully');
      setOpen(false);
      setFormData({ keyName: '', keyType: 'hyperliquid', encryptedKey: '', encryptedSecret: '' });
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(`Failed to add API Key: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      keyName: formData.keyName,
      keyType: formData.keyType,
      encryptedKey: formData.encryptedKey,
      encryptedSecret: formData.encryptedSecret || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" /> Add API Key
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New API Key</DialogTitle>
          <DialogDescription>
            Add a new API key for a trading platform or data source
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Key Name</Label>
            <Input
              id="name"
              placeholder="e.g., Hyperliquid Production"
              value={formData.keyName}
              onChange={(e) => setFormData({ ...formData, keyName: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="keyType">Provider</Label>
            <select
              id="keyType"
              value={formData.keyType}
              onChange={(e) => setFormData({ ...formData, keyType: e.target.value as any })}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
            >
              <option value="hyperliquid">Hyperliquid</option>
              <option value="alpaca">Alpaca</option>
              <option value="alpha_vantage">Alpha Vantage</option>
              <option value="finnhub">Finnhub</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <Label htmlFor="apiKey">API Key</Label>
            <Input
              id="apiKey"
              type="password"
              placeholder="Your API key"
              value={formData.encryptedKey}
              onChange={(e) => setFormData({ ...formData, encryptedKey: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="secret">API Secret (Optional)</Label>
            <Input
              id="secret"
              type="password"
              placeholder="Your API secret (if required)"
              value={formData.encryptedSecret}
              onChange={(e) => setFormData({ ...formData, encryptedSecret: e.target.value })}
            />
          </div>
          <Button type="submit" disabled={mutation.isPending} className="w-full">
            {mutation.isPending ? 'Adding...' : 'Add API Key'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Dialog for adding a new MCP Server
 */
function AddMcpServerDialog({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    providerType: 'hyperliquid' as const,
    dockerUrl: '',
  });

  const mutation = trpc.mcpProviders.create.useMutation({
    onSuccess: () => {
      toast.success('MCP Server added successfully');
      setOpen(false);
      setFormData({ name: '', providerType: 'hyperliquid', dockerUrl: '' });
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(`Failed to add MCP Server: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      name: formData.name,
      providerType: formData.providerType,
      dockerUrl: formData.dockerUrl || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" /> Add MCP Server
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New MCP Server</DialogTitle>
          <DialogDescription>
            Configure a new MCP server for trading or data access
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Server Name</Label>
            <Input
              id="name"
              placeholder="e.g., Hyperliquid Local"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="providerType">Provider Type</Label>
            <select
              id="providerType"
              value={formData.providerType}
              onChange={(e) => setFormData({ ...formData, providerType: e.target.value as any })}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
            >
              <option value="hyperliquid">Hyperliquid</option>
              <option value="alpaca">Alpaca</option>
              <option value="binance">Binance</option>
              <option value="kraken">Kraken</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <Label htmlFor="dockerUrl">Docker URL (Optional)</Label>
            <Input
              id="dockerUrl"
              placeholder="http://localhost:3001"
              value={formData.dockerUrl}
              onChange={(e) => setFormData({ ...formData, dockerUrl: e.target.value })}
            />
          </div>
          <Button type="submit" disabled={mutation.isPending} className="w-full">
            {mutation.isPending ? 'Adding...' : 'Add MCP Server'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Dialog for editing MCP Server configuration
 */
function EditMcpServerDialog({
  provider,
  onSuccess,
}: {
  provider: { id: number; name: string; providerType: string; dockerUrl?: string | null; isActive: boolean };
  onSuccess: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    dockerUrl: provider.dockerUrl || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.info('Docker URL update feature coming soon');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit2 className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit MCP Server Configuration</DialogTitle>
          <DialogDescription>Update the connection settings for {provider.name}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="dockerUrl">Docker URL</Label>
            <Input
              id="dockerUrl"
              placeholder="http://localhost:3001"
              value={formData.dockerUrl}
              onChange={(e) => setFormData({ ...formData, dockerUrl: e.target.value })}
            />
          </div>
          <Button type="submit" className="w-full" disabled>
            Update Configuration (Coming Soon)
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
