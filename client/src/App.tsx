import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Strategies from "./pages/Strategies";
import Agents from "./pages/Agents";
import Trades from "./pages/Trades";
import Providers from "./pages/Providers";
import PromptEditor from "./pages/PromptEditor";
import ApiKeyManagement from "./pages/ApiKeyManagement";
import Settings from "./pages/Settings";
import { AgentLogs } from "./pages/AgentLogs";
import { PerformanceOptimizer } from "./pages/PerformanceOptimizer";
import Webhooks from "./pages/Webhooks";
import DashboardLayout from "./components/DashboardLayout";
import { useAuth } from "@/_core/hooks/useAuth";

const DISABLE_AUTH =
  import.meta.env.VITE_DISABLE_AUTH === "true" ||
  import.meta.env.VITE_DEV_MODE === "true";

function Router() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated && !DISABLE_AUTH) {
    return (
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <DashboardLayout>
      <Switch>
        <Route path={"/dashboard"} component={Dashboard} />
        <Route path={"/strategies"} component={Strategies} />
        <Route path={"/agents"} component={Agents} />
        <Route path="/agent-logs" component={AgentLogs} />
        <Route path="/optimizer" component={PerformanceOptimizer} />
        <Route path={"/webhooks"} component={Webhooks} />
        <Route path={"/trades"} component={Trades} />
        <Route path={"/providers"} component={Providers} />
        <Route path={"/prompt-editor"} component={PromptEditor} />
        <Route path={"/api-keys"} component={ApiKeyManagement} />
        <Route path={"/settings"} component={Settings} />
        <Route path={"/"} component={Dashboard} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
        switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
