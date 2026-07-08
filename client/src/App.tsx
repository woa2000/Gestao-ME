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
import Extrato from "@/pages/Extrato";
import DreReport from "@/pages/reports/DreReport";
import SalesReport from "@/pages/reports/SalesReport";
import CashFlowReport from "@/pages/reports/CashFlowReport";
import Categories from "@/pages/cadastros/Categories";
import CostCenters from "@/pages/cadastros/CostCenters";
import BankAccounts from "@/pages/cadastros/BankAccounts";
import Tags from "@/pages/cadastros/Tags";
import PaymentMethods from "@/pages/cadastros/PaymentMethods";
import Projects from "@/pages/cadastros/Projects";
import CreditCards from "@/pages/cadastros/CreditCards";
import CreditCardDetail from "@/pages/cadastros/CreditCardDetail";
import Propostas from "@/pages/propostas/Propostas";
import PropostaEditor from "@/pages/propostas/PropostaEditor";
import PropostaTemplates from "@/pages/propostas/PropostaTemplates";
import PropostaTemplateEditor from "@/pages/propostas/PropostaTemplateEditor";
import PropostaPublica from "@/pages/public/PropostaPublica";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/signin" component={SignIn} />
      <Route path="/signup" component={SignUp} />
      <Route path="/forgot-password" component={ForgotPassword} />

      {/* Proposta pública (link tokenizado enviado ao cliente — sem login/layout) */}
      <Route path="/p/:token" component={PropostaPublica} />
      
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

      {/* Propostas comerciais (ordem importa: templates antes de :id) */}
      <Route path="/propostas/templates/:id">
        <ProtectedRoute>
          <PropostaTemplateEditor />
        </ProtectedRoute>
      </Route>

      <Route path="/propostas/templates">
        <ProtectedRoute>
          <PropostaTemplates />
        </ProtectedRoute>
      </Route>

      <Route path="/propostas/:id">
        <ProtectedRoute>
          <PropostaEditor />
        </ProtectedRoute>
      </Route>

      <Route path="/propostas">
        <ProtectedRoute>
          <Propostas />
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

      {/* RF-020: Extrato de contas */}
      <Route path="/extrato">
        <ProtectedRoute>
          <Extrato />
        </ProtectedRoute>
      </Route>

      {/* RF-070: Relatórios */}
      <Route path="/reports/dre">
        <ProtectedRoute>
          <DreReport />
        </ProtectedRoute>
      </Route>

      <Route path="/reports/sales">
        <ProtectedRoute>
          <SalesReport />
        </ProtectedRoute>
      </Route>

      <Route path="/reports/cash-flow">
        <ProtectedRoute>
          <CashFlowReport />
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

      <Route path="/credit-cards">
        <ProtectedRoute>
          <CreditCards />
        </ProtectedRoute>
      </Route>

      <Route path="/credit-cards/:id">
        <ProtectedRoute>
          <CreditCardDetail />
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