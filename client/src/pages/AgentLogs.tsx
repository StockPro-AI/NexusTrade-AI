import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { AlertCircle, AlertTriangle, Info, Bug, Trash2, RefreshCw } from "lucide-react";

type AgentType = "strategy_dev" | "backtesting" | "execution" | "self_improvement" | "monitoring";
type LogLevel = "debug" | "info" | "warn" | "error";

const AGENT_TYPES: { value: AgentType; label: string; color: string }[] = [
  { value: "strategy_dev", label: "Strategy Dev", color: "bg-blue-500" },
  { value: "backtesting", label: "Backtesting", color: "bg-purple-500" },
  { value: "execution", label: "Execution", color: "bg-green-500" },
  { value: "self_improvement", label: "Self-Improvement", color: "bg-orange-500" },
  { value: "monitoring", label: "Monitoring", color: "bg-cyan-500" },
];

const LOG_LEVELS: { value: LogLevel; label: string; icon: any; color: string }[] = [
  { value: "debug", label: "Debug", icon: <Bug className="w-4 h-4" />, color: "text-gray-500" },
  { value: "info", label: "Info", icon: <Info className="w-4 h-4" />, color: "text-blue-500" },
  { value: "warn", label: "Warning", icon: <AlertTriangle className="w-4 h-4" />, color: "text-yellow-500" },
  { value: "error", label: "Error", icon: <AlertCircle className="w-4 h-4" />, color: "text-red-500" },
];

export function AgentLogs() {
  const [selectedAgent, setSelectedAgent] = useState<AgentType | "all">("all");
  const [selectedLogLevel, setSelectedLogLevel] = useState<LogLevel | "all">("all");
  const [searchText, setSearchText] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Fetch agent logs
  const { data: logs, isLoading, refetch } = trpc.agentLogs.list.useQuery(
    {
      agentType: selectedAgent !== "all" ? selectedAgent : undefined,
      logLevel: selectedLogLevel !== "all" ? selectedLogLevel : undefined,
      limit: 500,
      offset: 0,
    },
    {
      refetchInterval: autoRefresh ? 3000 : false, // Auto-refresh every 3 seconds
    }
  );

  // Delete logs mutation
  const deleteMutation = trpc.agentLogs.delete.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  // Filter logs by search text
  const filteredLogs = logs?.filter((log) =>
    log.message.toLowerCase().includes(searchText.toLowerCase())
  ) || [];

  const getLogLevelIcon = (level: LogLevel) => {
    const item = LOG_LEVELS.find((l) => l.value === level);
    return item;
  };

  const getAgentLabel = (type: AgentType) => {
    const agent = AGENT_TYPES.find((a) => a.value === type);
    return agent?.label || type;
  };

  const handleClearLogs = async () => {
    if (confirm("Are you sure you want to delete all logs?")) {
      await deleteMutation.mutateAsync({
        agentId: selectedAgent !== "all" ? undefined : undefined,
      });
    }
  };

  const errorCount = filteredLogs.filter((log) => log.logLevel === "error").length;
  const warningCount = filteredLogs.filter((log) => log.logLevel === "warn").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agent Logs</h1>
        <p className="text-muted-foreground mt-2">
          Real-time monitoring of all agent activities and errors
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredLogs.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {autoRefresh ? "Auto-refreshing" : "Manual refresh"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-500" />
              Warnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{warningCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {warningCount > 0 ? "Requires attention" : "All clear"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              Errors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{errorCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {errorCount > 0 ? "Action required" : "No errors"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Agent Type Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Agent Type</label>
              <Select value={selectedAgent} onValueChange={(value) => setSelectedAgent(value as AgentType | "all")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Agents</SelectItem>
                  {AGENT_TYPES.map((agent) => (
                    <SelectItem key={agent.value} value={agent.value}>
                      {agent.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Log Level Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Log Level</label>
              <Select value={selectedLogLevel} onValueChange={(value) => setSelectedLogLevel(value as LogLevel | "all")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  {LOG_LEVELS.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Search */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <Input
                placeholder="Search logs..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>

            {/* Auto-Refresh Toggle */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Options</label>
              <div className="flex gap-2">
                <Button
                  variant={autoRefresh ? "default" : "outline"}
                  size="sm"
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className="flex-1"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  {autoRefresh ? "Auto" : "Manual"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearLogs}
                  disabled={deleteMutation.isPending}
                  className="flex-1"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Clear
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Activity Log</CardTitle>
          <CardDescription>
            Showing {filteredLogs.length} log entries
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No logs found. {autoRefresh ? "Waiting for new logs..." : "Try adjusting your filters."}
            </div>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredLogs.map((log) => {
                const levelInfo = getLogLevelIcon(log.logLevel);
                const agentLabel = getAgentLabel(log.agentType);

                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    {/* Log Level Icon */}
                    <div className={`mt-1 ${levelInfo?.color}`}>
                      {levelInfo?.icon}
                    </div>

                    {/* Log Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          {agentLabel}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            log.logLevel === "error"
                              ? "bg-red-50 text-red-700"
                              : log.logLevel === "warn"
                              ? "bg-yellow-50 text-yellow-700"
                              : log.logLevel === "info"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-gray-50 text-gray-700"
                          }`}
                        >
                          {log.logLevel.toUpperCase()}
                        </Badge>
                        <span className="text-xs text-muted-foreground ml-auto">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm mt-1 break-words">{log.message}</p>

                      {/* Context */}
                      {log.context && typeof log.context === "object" ? (
                        <div className="text-xs text-muted-foreground mt-2 p-2 bg-muted rounded">
                          <pre className="whitespace-pre-wrap break-words">
                            {JSON.stringify(log.context, null, 2)}
                          </pre>
                        </div>
                      ) : null}

                      {/* Stack Trace */}
                      {log.stackTrace && (
                        <details className="text-xs text-muted-foreground mt-2">
                          <summary className="cursor-pointer font-medium">Stack Trace</summary>
                          <pre className="whitespace-pre-wrap break-words p-2 bg-muted rounded mt-1">
                            {log.stackTrace}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
