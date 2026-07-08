/**
 * Formatação pt-BR centralizada (moeda e datas).
 * Evita reimplementações divergentes espalhadas pelos componentes.
 */

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** "R$ 1.234,56" */
export function formatBRL(value: number): string {
  return brl.format(value);
}

/** "yyyy-MM-dd" (ou ISO) → "dd/MM/yyyy"; null/undefined → fallback. */
export function formatDateBR(date: string | null | undefined, fallback = "—"): string {
  if (!date) return fallback;
  const [y, m, d] = date.slice(0, 10).split("-");
  if (!y || !m || !d) return fallback;
  return `${d}/${m}/${y}`;
}

/** ISO datetime → "dd/MM/yyyy HH:mm". */
export function formatDateTimeBR(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
