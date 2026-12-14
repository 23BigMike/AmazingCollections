import Link from "next/link";

/** Piezas comunes del panel: encabezado de página, tarjetas, cifras y avisos. */

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, action, children, className = "", padded = true }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string; padded?: boolean }) {
  return (
    <section className={`rounded-lg border border-line bg-paper ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-[13px] font-semibold">{title}</h2>
          {action}
        </div>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, hint, href, tone }: { label: string; value: string; hint?: string; href?: string; tone?: "warning" }) {
  const body = (
    <>
      <p className="text-[12px] font-medium text-muted">{label}</p>
      <p className={`mt-2 text-2xl font-bold tracking-tight ${tone === "warning" ? "text-amber-600 dark:text-amber-400" : ""}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </>
  );
  const cls = "block rounded-lg border border-line bg-paper p-5";
  return href ? (
    <Link href={href} className={`${cls} transition hover:border-ink/40`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "success" | "warning"; children: React.ReactNode }) {
  const styles = {
    info: "border-line bg-paper",
    success: "border-green-300 bg-green-50 text-green-900 dark:border-green-500/40 dark:bg-green-500/10 dark:text-green-200",
    warning: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
  }[tone];
  return <div className={`mb-5 rounded-md border px-4 py-3 text-sm ${styles}`}>{children}</div>;
}

/** Botones del panel (más compactos que los de la tienda). */
export const adminBtn =
  "inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-[13px] font-semibold text-paper transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40";
export const adminBtnLight =
  "inline-flex items-center justify-center gap-2 rounded-md border border-line bg-paper px-4 py-2 text-[13px] font-semibold transition hover:border-ink/40";
export const adminInput =
  "w-full rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none transition placeholder:text-neutral-400 focus:border-ink";

/** Pestañas tipo filtro con cantidad. */
export function Tabs({ items }: { items: { href: string; label: string; count?: number; active: boolean }[] }) {
  return (
    <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto border-b border-line">
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-[13px] font-medium ${
            t.active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {t.label}
          {t.count != null && <span className={`rounded-full px-1.5 py-0.5 text-[11px] ${t.active ? "bg-ink text-paper" : "bg-mist"}`}>{t.count}</span>}
        </Link>
      ))}
    </div>
  );
}

export const th = "px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted";
export const td = "px-4 py-3";
