import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Header } from "./components/Header";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import BrowseRaffles from "./pages/BrowseRaffles";
import CreateRaffle from "./pages/CreateRaffle";
import RaffleDetail from "./pages/RaffleDetail";
import Dashboard from "./pages/Dashboard";

function Router() {
  return (
    <>
      <Header />
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/admin"} component={Admin} />
        <Route path={"/browse"} component={BrowseRaffles} />
        <Route path={"/create"} component={CreateRaffle} />
        <Route path={"/raffle/:id"} component={RaffleDetail} />
        <Route path={"/dashboard"} component={Dashboard} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
