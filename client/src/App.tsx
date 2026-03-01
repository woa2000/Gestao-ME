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
import ContasAPagarReceber from "@/pages/ContasAPagarReceber";
import Contacts from "@/pages/Contacts";
import Onboarding from "@/pages/Onboarding";
import SignIn from "@/pages/SignIn";
import SignUp from "@/pages/SignUp";
import ForgotPassword from "@/pages/ForgotPassword";
import CompanySettings from "@/pages/settings/CompanySettings";
import UserSettings from "@/pages/settings/UserSettings";
import AccountSettings from "@/pages/settings/AccountSettings";
import Categories from "@/pages/cadastros/Categories";
import CostCenters from "@/pages/cadastros/CostCenters";
import BankAccounts from "@/pages/cadastros/BankAccounts";
import Tags from "@/pages/cadastros/Tags";
import PaymentMethods from "@/pages/cadastros/PaymentMethods";
import Projects from "@/pages/cadastros/Projects";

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
      
      <Route path="/accounts-payable">
        <ProtectedRoute>
          <ContasAPagarReceber />
        </ProtectedRoute>
      </Route>
      
      <Route path="/contacts">
        <ProtectedRoute>
          <Contacts />
        </ProtectedRoute>
      </Route>

      {/* Cadastros Routes - Protected */}
      <Route path="/categories">
        <ProtectedRoute>
          <Categories />
        </ProtectedRoute>
      </Route>
      
      <Route path="/cost-centers">
        <ProtectedRoute>
          <CostCenters />
        </ProtectedRoute>
      </Route>
      
      <Route path="/bank-accounts">
        <ProtectedRoute>
          <BankAccounts />
        </ProtectedRoute>
      </Route>
      
      <Route path="/tags">
        <ProtectedRoute>
          <Tags />
        </ProtectedRoute>
      </Route>

      <Route path="/payment-methods">
        <ProtectedRoute>
          <PaymentMethods />
        </ProtectedRoute>
      </Route>

      <Route path="/projects">
        <ProtectedRoute>
          <Projects />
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
  console.log("VITE_API_URL:", import.meta.env.VITE_API_URL);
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