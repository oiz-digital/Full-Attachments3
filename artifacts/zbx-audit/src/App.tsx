import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Layout from "@/components/Layout";
import Overview from "@/pages/Overview";
import Findings from "@/pages/Findings";
import Modules from "@/pages/Modules";
import Sessions from "@/pages/Sessions";
import Architecture from "@/pages/Architecture";
import Roadmap from "@/pages/Roadmap";
import Contracts from "@/pages/Contracts";
import Heatmap from "@/pages/Heatmap";
import GapAnalysis from "@/pages/GapAnalysis";
import SourceBrowser from "@/pages/SourceBrowser";

const queryClient = new QueryClient();

function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl font-bold text-muted-foreground mb-2">404</div>
        <div className="text-sm text-muted-foreground">Page not found</div>
      </div>
    </div>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Overview} />
        <Route path="/findings" component={Findings} />
        <Route path="/modules" component={Modules} />
        <Route path="/sessions" component={Sessions} />
        <Route path="/architecture" component={Architecture} />
        <Route path="/roadmap" component={Roadmap} />
        <Route path="/contracts" component={Contracts} />
        <Route path="/heatmap" component={Heatmap} />
        <Route path="/gaps" component={GapAnalysis} />
        <Route path="/source" component={SourceBrowser} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
