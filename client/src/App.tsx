import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import CRM from "@/pages/CRM";
import Transactions from "@/pages/Transactions";
import Contacts from "@/pages/Contacts";
import Onboarding from "@/pages/Onboarding";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import CompanySettings from "@/pages/settings/CompanySettings";
import UserSettings from "@/pages/settings/UserSettings";
import AccountSettings from "@/pages/settings/AccountSettings";

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/" component={Dashboard} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/crm" component={CRM} />
      <Route path="/transactions" component={Transactions} />
      <Route path="/contacts" component={Contacts} />
      
      {/* Settings Routes */}
      <Route path="/settings/company" component={CompanySettings} />
      <Route path="/settings/users" component={UserSettings} />
      <Route path="/settings/account" component={AccountSettings} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;