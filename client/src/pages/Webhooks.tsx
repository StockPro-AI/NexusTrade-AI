import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle2, Trash2, Plus, TestTube, Clock } from "lucide-react";
// Toast notifications handled via UI components

export default function Webhooks() {
  const showNotification = (title: string, message: string, isError = false) => {
    console.log(isError ? "Error" : "Success", `${title}: ${message}`);
  };
  const [webhookName, setWebhookName] = useState("");
  const [webhookType, setWebhookType] = useState<"discord" | "slack" | "email">("discord");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [selectedAlertType, setSelectedAlertType] = useState<"liquidation_risk" | "agent_error" | "high_drawdown" | "strategy_stopped" | "execution_failed" | "backtest_completed">("liquidation_risk");
  const [selectedWebhookId, setSelectedWebhookId] = useState<number | null>(null);
  const [alertThreshold, setAlertThreshold] = useState<string>("");

  // Queries
  const webhooksQuery = trpc.webhooks.list.useQuery();
  const alertRulesQuery = trpc.alertRules.list.useQuery();
  const alertHistoryQuery = trpc.alertHistory.list.useQuery({ limit: 50 });

  // Mutations
  const createWebhookMutation = trpc.webhooks.create.useMutation({
    onSuccess: () => {
      showNotification("Success", "Webhook created successfully");
      setWebhookName("");
      setWebhookUrl("");
      webhooksQuery.refetch();
    },
    onError: (error) => {
      showNotification("Error", error.message, true);
    },
  });

  const deleteWebhookMutation = trpc.webhooks.delete.useMutation({
    onSuccess: () => {
      showNotification("Success", "Webhook deleted successfully");
      webhooksQuery.refetch();
      alertRulesQuery.refetch();
    },
    onError: (error) => {
      showNotification("Error", error.message, true);
    },
  });

  const testWebhookMutation = trpc.webhooks.test.useMutation({
    onSuccess: () => {
      showNotification("Success", "Webhook test sent successfully");
      webhooksQuery.refetch();
    },
    onError: (error) => {
      showNotification("Error", error.message, true);
    },
  });

  const createAlertRuleMutation = trpc.alertRules.create.useMutation({
    onSuccess: () => {
      showNotification("Success", "Alert rule created successfully");
      setAlertThreshold("");
      setSelectedWebhookId(null);
      alertRulesQuery.refetch();
    },
    onError: (error) => {
      showNotification("Error", error.message, true);
    },
  });

  const deleteAlertRuleMutation = trpc.alertRules.delete.useMutation({
    onSuccess: () => {
      showNotification("Success", "Alert rule deleted successfully");
      alertRulesQuery.refetch();
    },
    onError: (error) => {
      showNotification("Error", error.message, true);
    },
  });

  const handleCreateWebhook = async () => {
    if (!webhookName || !webhookUrl) {
      showNotification("Error", "Please fill in all fields", true);
      return;
    }
    await createWebhookMutation.mutateAsync({
      name: webhookName,
      type: webhookType,
      url: webhookUrl,
    });
  };

  const handleTestWebhook = async (id: number) => {
    await testWebhookMutation.mutateAsync({ id });
  };

  const handleCreateAlertRule = async () => {
    if (!selectedWebhookId) {
      showNotification("Error", "Please select a webhook", true);
      return;
    }
    await createAlertRuleMutation.mutateAsync({
      webhookId: selectedWebhookId,
      alertType: selectedAlertType,
      threshold: alertThreshold ? parseFloat(alertThreshold) : undefined,
    });
  };

  const getWebhookIcon = (type: string) => {
    switch (type) {
      case "discord":
        return "🎮";
      case "slack":
        return "💬";
      case "email":
        return "📧";
      default:
        return "🔔";
    }
  };

  const getTestStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "failed":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Webhook Configuration</h1>
        <p className="text-gray-400 mt-2">Set up webhooks for Discord, Slack, and Email alerts</p>
      </div>

      <Tabs defaultValue="webhooks" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="rules">Alert Rules</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        {/* Webhooks Tab */}
        <TabsContent value="webhooks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Add New Webhook</CardTitle>
              <CardDescription>Create a new webhook endpoint for notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="webhook-name">Webhook Name</Label>
                  <Input
                    id="webhook-name"
                    placeholder="e.g., Discord Trading Alerts"
                    value={webhookName}
                    onChange={(e) => setWebhookName(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="webhook-type">Type</Label>
                  <Select value={webhookType} onValueChange={(v: any) => setWebhookType(v)}>
                    <SelectTrigger id="webhook-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="discord">Discord</SelectItem>
                      <SelectItem value="slack">Slack</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="webhook-url">
                  {webhookType === "email" ? "Email Address" : "Webhook URL"}
                </Label>
                <Input
                  id="webhook-url"
                  placeholder={
                    webhookType === "email"
                      ? "your-email@example.com"
                      : "https://hooks.discord.com/services/..."
                  }
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                />
              </div>

              <Button
                onClick={handleCreateWebhook}
                disabled={createWebhookMutation.isPending}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                {createWebhookMutation.isPending ? "Creating..." : "Create Webhook"}
              </Button>
            </CardContent>
          </Card>

          {/* Webhooks List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Active Webhooks</h3>
            {webhooksQuery.isLoading ? (
              <div className="text-gray-400">Loading webhooks...</div>
            ) : webhooksQuery.data && webhooksQuery.data.length > 0 ? (
              <div className="grid gap-4">
                {webhooksQuery.data.map((webhook) => (
                  <Card key={webhook.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="text-2xl">{getWebhookIcon(webhook.type)}</div>
                          <div>
                            <h4 className="font-semibold">{webhook.name}</h4>
                            <p className="text-sm text-gray-400">{webhook.url}</p>
                            <div className="flex items-center gap-2 mt-2 text-sm">
                              {getTestStatusIcon(webhook.testStatus)}
                              <span className="text-gray-400">
                                {webhook.testStatus === "success"
                                  ? "Test passed"
                                  : webhook.testStatus === "failed"
                                    ? "Test failed"
                                    : "Not tested"}
                              </span>
                              {webhook.lastTestedAt && (
                                <span className="text-xs text-gray-500">
                                  ({new Date(webhook.lastTestedAt).toLocaleDateString()})
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTestWebhook(webhook.id)}
                            disabled={testWebhookMutation.isPending}
                          >
                            <TestTube className="w-4 h-4 mr-2" />
                            Test
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteWebhookMutation.mutateAsync({ id: webhook.id })}
                            disabled={deleteWebhookMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-gray-400">No webhooks configured yet</div>
            )}
          </div>
        </TabsContent>

        {/* Alert Rules Tab */}
        <TabsContent value="rules" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create Alert Rule</CardTitle>
              <CardDescription>Configure which alerts trigger which webhooks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="alert-webhook">Webhook</Label>
                  <Select value={selectedWebhookId?.toString() || ""} onValueChange={(v) => setSelectedWebhookId(parseInt(v))}>
                    <SelectTrigger id="alert-webhook">
                      <SelectValue placeholder="Select a webhook" />
                    </SelectTrigger>
                    <SelectContent>
                      {webhooksQuery.data?.map((webhook) => (
                        <SelectItem key={webhook.id} value={webhook.id.toString()}>
                          {getWebhookIcon(webhook.type)} {webhook.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="alert-type">Alert Type</Label>
                  <Select value={selectedAlertType} onValueChange={(v: any) => setSelectedAlertType(v)}>
                    <SelectTrigger id="alert-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="liquidation_risk">Liquidation Risk</SelectItem>
                      <SelectItem value="agent_error">Agent Error</SelectItem>
                      <SelectItem value="high_drawdown">High Drawdown</SelectItem>
                      <SelectItem value="strategy_stopped">Strategy Stopped</SelectItem>
                      <SelectItem value="execution_failed">Execution Failed</SelectItem>
                      <SelectItem value="backtest_completed">Backtest Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {["liquidation_risk", "high_drawdown"].includes(selectedAlertType) && (
                <div>
                  <Label htmlFor="alert-threshold">Threshold (%)</Label>
                  <Input
                    id="alert-threshold"
                    type="number"
                    placeholder="e.g., 10 for 10%"
                    value={alertThreshold}
                    onChange={(e) => setAlertThreshold(e.target.value)}
                  />
                </div>
              )}

              <Button
                onClick={handleCreateAlertRule}
                disabled={createAlertRuleMutation.isPending}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                {createAlertRuleMutation.isPending ? "Creating..." : "Create Alert Rule"}
              </Button>
            </CardContent>
          </Card>

          {/* Alert Rules List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Active Rules</h3>
            {alertRulesQuery.isLoading ? (
              <div className="text-gray-400">Loading rules...</div>
            ) : alertRulesQuery.data && alertRulesQuery.data.length > 0 ? (
              <div className="grid gap-4">
                {alertRulesQuery.data.map((rule) => {
                  const webhook = webhooksQuery.data?.find((w) => w.id === rule.webhookId);
                  return (
                    <Card key={rule.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">{rule.alertType.replace(/_/g, " ")}</h4>
                            <p className="text-sm text-gray-400">
                              {webhook && `→ ${getWebhookIcon(webhook.type)} ${webhook.name}`}
                            </p>
                            {rule.threshold && (
                              <p className="text-sm text-gray-400">Threshold: {rule.threshold}%</p>
                            )}
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteAlertRuleMutation.mutateAsync({ id: rule.id })}
                            disabled={deleteAlertRuleMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-gray-400">No alert rules configured yet</div>
            )}
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Alert History</h3>
            {alertHistoryQuery.isLoading ? (
              <div className="text-gray-400">Loading history...</div>
            ) : alertHistoryQuery.data && alertHistoryQuery.data.length > 0 ? (
              <div className="grid gap-4">
                {alertHistoryQuery.data.map((alert) => (
                  <Card key={alert.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{alert.title}</h4>
                            {alert.status === "sent" ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500" />
                            ) : alert.status === "failed" ? (
                              <AlertCircle className="w-4 h-4 text-red-500" />
                            ) : (
                              <Clock className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                          <p className="text-sm text-gray-400 mt-1">{alert.message}</p>
                          {alert.errorMessage && (
                            <p className="text-sm text-red-400 mt-1">Error: {alert.errorMessage}</p>
                          )}
                          <p className="text-xs text-gray-500 mt-2">
                            {new Date(alert.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-gray-400">No alerts sent yet</div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
