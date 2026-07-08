import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CashFlowPoint } from "@/lib/dashboardApi";

interface CashFlowChartProps {
  data: CashFlowPoint[];
}

/**
 * RF-061/072 — Realizado (saldo acumulado dos liquidados) vs Projetado
 * (realizado + pendentes + pipeline ponderado), em série diária D+30.
 */
export function CashFlowChart({ data }: CashFlowChartProps) {
  const chartData = data.map((point) => ({
    date: new Date(point.date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    }),
    real: Math.round(point.accumulatedReal * 100) / 100,
    projetado: Math.round(point.accumulated * 100) / 100,
  }));

  if (chartData.length === 0) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center text-sm text-muted-foreground">
        Sem dados no período — cadastre lançamentos e oportunidades para ver a projeção.
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorProject" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            dy={10}
            minTickGap={24}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            tickFormatter={(v: number) =>
              v >= 1000 || v <= -1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
            }
          />
          <Tooltip
            formatter={(value: number) =>
              `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
            }
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              borderColor: "hsl(var(--border))",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
            itemStyle={{ fontSize: "12px", fontWeight: 500 }}
            cursor={{ stroke: "hsl(var(--muted-foreground))", strokeWidth: 1, strokeDasharray: "4 4" }}
          />
          <Area
            type="monotone"
            dataKey="real"
            stroke="hsl(var(--primary))"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorReal)"
            name="Realizado"
          />
          <Area
            type="monotone"
            dataKey="projetado"
            stroke="hsl(var(--accent))"
            strokeWidth={3}
            strokeDasharray="5 5"
            fillOpacity={1}
            fill="url(#colorProject)"
            name="Projetado"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
