import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-8 grid grid-cols-1 gap-4 sm:flex sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-terracotta">{eyebrow}</p>}
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function ProgressBar({ value, max, className }: { value: number; max: number; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-terracotta-soft", className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div key={pct} className="animate-grow h-full rounded-full bg-terracotta" style={{ width: `${pct}%` }} />
    </div>
  );
}

const statusStyles: Record<string, string> = {
  agendada: "bg-muted text-muted-foreground",
  dada: "bg-success-soft text-success",
  falta: "bg-primary/10 text-primary",
  remarcada: "bg-terracotta-soft text-accent-foreground",
  pago: "bg-success-soft text-success",
  pendente: "bg-terracotta-soft text-accent-foreground",
  atrasado: "bg-primary/10 text-primary",
  feito: "bg-success-soft text-success",
};
export const statusLabel: Record<string, string> = {
  agendada: "Agendada", dada: "Dada", falta: "Falta", remarcada: "Remarcada",
  pago: "Pago", pendente: "Pendente", atrasado: "Atrasado", feito: "Feito",
};
export function StatusPill({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium", statusStyles[status] ?? "bg-muted")}>
      {statusLabel[status] ?? status}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">{children}</div>;
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="card-soft p-5">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
