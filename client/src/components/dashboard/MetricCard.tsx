import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  /** Linha auxiliar exibida abaixo do valor (ex.: composição da projeção). */
  subtitle?: string;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
  icon?: LucideIcon;
  className?: string;
  variant?: "default" | "dark";
}

export function MetricCard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  className,
  variant = "default"
}: MetricCardProps) {
  const isDark = variant === "dark";

  return (
    <div className={cn(
      "rounded-2xl p-6 relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1",
      isDark ? "bg-primary text-primary-foreground" : "bg-card text-card-foreground shadow-sm border border-border/50",
      className
    )}>
      <div className="flex justify-between items-start mb-4">
        <div className={cn(
          "p-3 rounded-xl",
          isDark ? "bg-white/10" : "bg-secondary"
        )}>
          {Icon && <Icon className={cn("h-6 w-6", isDark ? "text-accent" : "text-primary")} />}
        </div>
        {trend && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap shrink-0",
            trend.isPositive
              ? (isDark ? "bg-accent text-accent-foreground" : "bg-green-100 text-green-700")
              : (isDark ? "bg-red-500/20 text-red-200" : "bg-red-100 text-red-700")
          )}>
            <span>{trend.isPositive ? "+" : ""}{trend.value}%</span>
            <span className="hidden sm:inline opacity-80">{trend.label}</span>
          </div>
        )}
      </div>

      <div>
        <p className={cn("text-sm font-medium mb-1", isDark ? "text-primary-foreground/70" : "text-muted-foreground")}>{title}</p>
        <h3 className="text-3xl font-heading font-bold tracking-tight">{value}</h3>
        {subtitle && (
          <p className={cn("text-xs mt-1", isDark ? "text-primary-foreground/60" : "text-muted-foreground")}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Decor */}
      <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-accent/5 blur-2xl pointer-events-none" />
    </div>
  );
}