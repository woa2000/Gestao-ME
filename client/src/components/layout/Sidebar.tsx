import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  PieChart, 
  Users, 
  Briefcase, 
  Settings, 
  LogOut,
  Wallet,
  ArrowRightLeft
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: ArrowRightLeft, label: "Transações", href: "/transactions" },
  { icon: Briefcase, label: "CRM & Vendas", href: "/crm" },
  { icon: PieChart, label: "Relatórios", href: "/reports" },
  { icon: Users, label: "Contatos", href: "/contacts" },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col z-50">
      {/* Logo */}
      <div className="p-8 flex items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
          <Wallet className="h-5 w-5 text-accent-foreground" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-lg tracking-tight">Gestão ME</h1>
          <p className="text-xs text-sidebar-foreground/60">Financeiro + CRM</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group cursor-pointer",
                  isActive 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/10 hover:text-sidebar-foreground"
                )}
              >
                <item.icon 
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isActive ? "text-sidebar-accent-foreground" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground"
                  )} 
                />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-sidebar-border space-y-2">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/10 hover:text-sidebar-foreground transition-colors">
          <Settings className="h-5 w-5 text-sidebar-foreground/50" />
          Configurações
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
          <LogOut className="h-5 w-5" />
          Sair
        </button>
      </div>
    </aside>
  );
}