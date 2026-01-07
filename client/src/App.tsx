import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { OnboardingRoute } from "@/components/auth/OnboardingRoute";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import CRM from "@/pages/CRM";
import Transactions from "@/pages/Transactions";
import Contacts from "@/pages/Contacts";
import Onboarding from "@/pages/Onboarding";
import SignIn from "@/pages/SignIn";
import SignUp from "@/pages/SignUp";
import ForgotPassword from "@/pages/ForgotPassword";
import CompanySettings from "@/pages/settings/CompanySettings";
import UserSettings from "@/pages/settings/UserSettings";
import AccountSettings from "@/pages/settings/AccountSettings";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/signin" component={SignIn} />
      <Route path="/signup" component={SignUp} />
      <Route path="/forgot-password" component={ForgotPassword} />
      
      {/* Protected Routes */}
      <Route path="/">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/onboarding">
        <OnboardingRoute>
          <Onboarding />
        </OnboardingRoute>
      </Route>
      
      <Route path="/crm">
        <ProtectedRoute>
          <CRM />
        </ProtectedRoute>
      </Route>
      
      <Route path="/transactions">
        <ProtectedRoute>
          <Transactions />
        </ProtectedRoute>
      </Route>
      
      <Route path="/contacts">
        <ProtectedRoute>
          <Contacts />
        </ProtectedRoute>
      </Route>
      
      {/* Settings Routes - Protected */}
      <Route path="/settings/company">
        <ProtectedRoute>
          <CompanySettings />
        </ProtectedRoute>
      </Route>
      
      <Route path="/settings/users">
        <ProtectedRoute>
          <UserSettings />
        </ProtectedRoute>
      </Route>
      
      <Route path="/settings/account">
        <ProtectedRoute>
          <AccountSettings />
        </ProtectedRoute>
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;