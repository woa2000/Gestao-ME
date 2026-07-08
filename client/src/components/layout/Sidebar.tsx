import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  Wallet, 
  Briefcase, 
  Users, 
  TrendingUp, 
  FileText, 
  BarChart, 
  Building2, 
  Shield, 
  CreditCard, 
  LogOut,
  Settings,
  Component,
  PieChart,
  Landmark,
  FolderKanban,
  Tag,
  ChevronDown,
  ChevronRight
} from "lucide-react";
import { useState } from "react";

type MenuItem = {
  label: string;
  icon: React.ElementType;
  href: string;
};

type MenuGroup = {
  label: string;
  sectionHeader?: string;
  items: MenuItem[];
};

const menuGroups: MenuGroup[] = [
  {
    label: "Geral",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, href: "/" },
      { label: "Contatos", icon: Users, href: "/contacts" },
    ]
  },

  // ── FINANCEIRO ──────────────────────────────
  {
    sectionHeader: "Financeiro",
    label: "Operacional",
    items: [
      { label: "Lançamentos", icon: ArrowRightLeft, href: "/transactions" },
      { label: "A Pagar / A Receber", icon: Wallet, href: "/accounts-payable" },
      { label: "Extrato", icon: Landmark, href: "/extrato" },
      { label: "Cartões de Crédito", icon: CreditCard, href: "/credit-cards" },
    ]
  },
  {
    label: "Cadastros",
    items: [
      { label: "Contas Bancárias", icon: Landmark, href: "/bank-accounts" },      
      { label: "Categorias", icon: Component, href: "/categories" },
      { label: "Centros de Custo", icon: PieChart, href: "/cost-centers" },
      { label: "Formas de Pagamento", icon: CreditCard, href: "/payment-methods" },
      { label: "Tags", icon: Tag, href: "/tags" },
    ]
  },
  {
    label: "Relatórios",
    items: [
      { label: "Fluxo de Caixa", icon: TrendingUp, href: "/reports/cash-flow" },
      { label: "DRE Gerencial", icon: FileText, href: "/reports/dre" },
    ]
  },

  // ── COMERCIAL ───────────────────────────────
  {
    sectionHeader: "Comercial",
    label: "CRM",
    items: [
      { label: "Pipeline", icon: Briefcase, href: "/crm" },
      { label: "Propostas", icon: FileText, href: "/propostas" },
      { label: "Projetos", icon: FolderKanban, href: "/projects" },
    ]
  },
  {
    label: "Análises",
    items: [
      { label: "Performance", icon: BarChart, href: "/reports/sales" },
    ]
  },

  // ── SISTEMA ─────────────────────────────────
  {
    sectionHeader: "Sistema",
    label: "Configurações",
    items: [
      { label: "Minha Empresa", icon: Building2, href: "/settings/company" },
      { label: "Usuários", icon: Shield, href: "/settings/users" },
      { label: "Dados da Conta", icon: Settings, href: "/settings/account" },
    ]
  }
];

export function Sidebar() {
  const [location, setLocation] = useLocation();
  const { logout } = useAuth();
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);

  const handleLogout = async () => {
    await logout();
    setLocation("/signin");
  };

  const toggleGroup = (label: string) => {
    setCollapsedGroups(prev => 
      prev.includes(label) 
        ? prev.filter(l => l !== label)
        : [...prev, label]
    );
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col z-50 overflow-y-auto hidden md:flex">
      {/* Logo */}
      <div className="p-6 flex items-center gap-3 shrink-0 sticky top-0 bg-sidebar z-10">
        <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center shadow-sm">
          <Wallet className="h-5 w-5 text-accent-foreground" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-lg tracking-tight leading-none">Koonext</h1>
          <p className="text-[10px] font-medium text-sidebar-foreground/50 mt-1 uppercase tracking-wider">Pro</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 pb-6 space-y-1">
        {menuGroups.map((group, index) => (
          <div key={index}>
            {/* Section header divider */}
            {group.sectionHeader && (
              <div className="flex items-center gap-2 pt-5 pb-2 px-1">
                <div className="h-px flex-1 bg-sidebar-border/60" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/40 shrink-0">
                  {group.sectionHeader}
                </span>
                <div className="h-px flex-1 bg-sidebar-border/60" />
              </div>
            )}

            <div className={cn("space-y-1", !group.sectionHeader && index > 0 && "mt-5")}>
              {group.label && (
                <button 
                  onClick={() => toggleGroup(group.label)}
                  className="w-full flex items-center justify-between px-4 py-1.5 text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider hover:text-sidebar-foreground/60 transition-colors group/label"
                >
                  <span>{group.label}</span>
                  {collapsedGroups.includes(group.label) ? (
                    <ChevronRight className="h-3 w-3 transition-opacity" />
                  ) : (
                    <ChevronDown className="h-3 w-3 transition-opacity" />
                  )}
                </button>
              )}
              
              {!collapsedGroups.includes(group.label) && group.items.map((item) => {
                const isActive = location === item.href;
                return (
                  <Link key={item.href} href={item.href}>
                    <div
                      className={cn(
                        "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group cursor-pointer",
                        isActive 
                          ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm" 
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/10 hover:text-sidebar-foreground"
                      )}
                    >
                      <item.icon 
                        className={cn(
                          "h-4.5 w-4.5 transition-colors",
                          isActive ? "text-sidebar-accent-foreground" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground"
                        )} 
                      />
                      {item.label}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-sidebar-border shrink-0 sticky bottom-0 bg-sidebar">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-destructive/80 hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="h-4.5 w-4.5" />
          Sair
        </button>
      </div>
    </aside>
  );
}