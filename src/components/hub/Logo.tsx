import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-foreground", className)}>
      <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true">
        <rect x="0.5" y="0.5" width="23" height="23" rx="6" className="fill-card stroke-border" />
        <rect x="10.5" y="4" width="3" height="16" rx="1" className="fill-primary" />
        <rect x="4" y="10.5" width="16" height="3" rx="1" className="fill-primary" />
      </svg>
      {!compact && (
        <span className="font-display text-xl leading-none tracking-tight">
          Fast<span className="text-primary">EN</span> <span className="italic text-terracotta">Hub</span>
        </span>
      )}
    </span>
  );
}
