import Link from "next/link";
import { Suspense } from "react";
import CatalogBody from "@/components/catalog/CatalogBody";
import SortSelect from "@/components/catalog/SortSelect";
import { categories } from "@/config/store";
import { applyFilters, filterLabel, filterOptions, type Filters } from "@/lib/filters";
import type { Product } from "@/lib/types";

type Params = Filters & { buscar?: string; orden?: string };

type Props = {
  title: string;
  description?: string;
  products: Product[];
  params: Params;
  basePath: string;
};

const groups: { key: keyof Filters; title: string }[] = [
  { key: "disponibilidad", title: "Disponibilidad" },
  { key: "personaje", title: "Personaje" },
  { key: "precio", title: "Precio" },
];

/** Lee los parámetros de la URL que usa el catálogo. */
export function catalogParams(sp: Record<string, string | string[] | undefined>): Params {
  const s = (k: string) => (typeof sp[k] === "string" && sp[k] ? (sp[k] as string) : undefined);
  return { buscar: s("buscar"), orden: s("orden"), personaje: s("personaje"), disponibilidad: s("disponibilidad"), precio: s("precio") };
}

export default function CatalogView({ title, description, products, params, basePath }: Props) {
  const filters: Filters = { personaje: params.personaje, disponibilidad: params.disponibilidad, precio: params.precio };
  const visible = applyFilters(products, filters);
  const options = filterOptions(products, filters);
  const active = groups.filter((g) => filters[g.key]);

  // Enlace que cambia (o quita, si ya está activo) un filtro y conserva lo demás.
  const href = (key: keyof Params, value?: string) => {
    const q = new URLSearchParams();
    const next: Params = { ...params, [key]: params[key] === value ? undefined : value };
    Object.entries(next).forEach(([k, v]) => v && q.set(k, v));
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const clearHref = (() => {
    const q = new URLSearchParams();
    if (params.buscar) q.set("buscar", params.buscar);
    if (params.orden) q.set("orden", params.orden);
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  })();

  const panel = (
    <div className="divide-y divide-line">
      <section className="py-5">
        <Suspense>
          <SortSelect />
        </Suspense>
        <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-muted">
          {visible.length} {visible.length === 1 ? "producto" : "productos"}
        </p>
      </section>
      {groups.map((g) => {
        const opts = options[g.key];
        if (opts.length === 0) return null;
        const many = g.key === "personaje" && opts.length > 8;
        const list = (items: typeof opts) => (
          <ul className="space-y-1">
            {items.map((o) => {
              const selected = filters[g.key] === o.id;
              return (
                <li key={o.id}>
                  <Link
                    href={href(g.key, o.id)}
                    scroll={false}
                    className={`flex items-center justify-between gap-3 py-1.5 text-[13px] transition hover:text-ink ${selected ? "font-semibold text-ink" : "text-ink/70"}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={`flex h-4 w-4 shrink-0 items-center justify-center border ${selected ? "border-ink bg-ink text-paper" : "border-neutral-400"}`}>
                        {selected && <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth={2}><path d="M2 6l3 3 5-6" /></svg>}
                      </span>
                      {o.label}
                    </span>
                    <span className="text-xs text-muted">{o.count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        );
        return (
          <section key={g.key} className="py-5">
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em]">{g.title}</h3>
            {list(many ? opts.slice(0, 8) : opts)}
            {many && (
              <details className="group">
                <summary className="mt-2 cursor-pointer list-none text-[11px] font-semibold uppercase tracking-[0.14em] underline underline-offset-4 group-open:hidden">
                  Ver {opts.length - 8} más
                </summary>
                {list(opts.slice(8))}
              </details>
            )}
          </section>
        );
      })}
      {active.length > 0 && (
        <div className="py-5">
          <Link href={clearHref} scroll={false} className="text-[11px] font-semibold uppercase tracking-[0.16em] underline underline-offset-4">
            Limpiar filtros
          </Link>
        </div>
      )}
    </div>
  );

  // Pestañas de la barra gris superior (como "TODO · Camisetas · …" de Mattelsa).
  const tabs = [{ href: "/tienda", name: "Todo" }, ...categories.map((c) => ({ href: `/coleccion/${c.slug}`, name: c.name }))];

  const chips =
    active.length > 0 ? (
      <div className="flex flex-wrap gap-2 px-4 pb-5 md:px-6">
        {active.map((g) => (
          <Link
            key={g.key}
            href={href(g.key, filters[g.key])}
            scroll={false}
            className="flex items-center gap-2 bg-mist px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-line"
          >
            {filterLabel(g.key, filters[g.key]!)} <span aria-label="Quitar filtro">✕</span>
          </Link>
        ))}
      </div>
    ) : null;

  return (
    <div className="pb-14">
      {/* Barra gris fija con las categorías */}
      <nav className="no-scrollbar sticky top-16 z-30 flex overflow-x-auto whitespace-nowrap bg-mist px-2 shadow-[inset_0_-1px_0_var(--line)] md:top-20 md:px-4" aria-label="Categorías">
        {tabs.map((t) => {
          const on = t.href === basePath;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`px-3 py-3 text-[12px] uppercase md:px-4 ${on ? "border-b-2 border-ink font-bold text-ink" : "font-medium text-muted hover:text-ink"}`}
            >
              {t.name}
            </Link>
          );
        })}
      </nav>

      {/* Ruta */}
      <nav className="px-4 pt-5 text-[12px] uppercase md:px-6 md:pt-6" aria-label="Ruta">
        <Link href="/" className="hover:underline">Inicio</Link>
        <span className="px-2.5">|</span>
        <span>{title}</span>
      </nav>
      <h1 className="sr-only">{title}</h1>
      {description && <p className="px-4 pt-2 text-xs text-muted md:px-6">{description}</p>}
      {params.buscar && (
        <p className="px-4 pt-3 text-sm md:px-6">
          Resultados para <strong>“{params.buscar}”</strong> ·{" "}
          <Link href={href("buscar")} className="underline">limpiar búsqueda</Link>
        </p>
      )}

      <Suspense>
        <CatalogBody products={visible} panel={panel} active={active.length} chips={chips} />
      </Suspense>
    </div>
  );
}
