import Link from "next/link";
import { Suspense } from "react";
import MobileFilters from "@/components/catalog/MobileFilters";
import SortSelect from "@/components/catalog/SortSelect";
import { ProductGrid } from "@/components/ProductCard";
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-14">
      <nav className="mb-6 text-[11px] uppercase tracking-[0.16em] text-muted">
        <Link href="/" className="hover:text-ink">Inicio</Link> / <span className="text-ink">{title}</span>
      </nav>
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl font-bold uppercase tracking-[0.18em] md:text-3xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm text-muted">{description}</p>}
        {params.buscar && (
          <p className="mt-3 text-sm">
            Resultados para <strong>“{params.buscar}”</strong> ·{" "}
            <Link href={href("buscar")} className="underline">limpiar búsqueda</Link>
          </p>
        )}
      </div>

      <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-28 border-t border-ink">{panel}</div>
        </aside>

        <div>
          <div className="mb-6 grid grid-cols-2 gap-3 lg:flex lg:items-center lg:justify-between lg:border-y lg:border-line lg:py-3">
            <Suspense>
              <MobileFilters active={active.length}>{panel}</MobileFilters>
            </Suspense>
            <span className="hidden text-[11px] uppercase tracking-[0.16em] text-muted lg:inline">
              {visible.length} {visible.length === 1 ? "producto" : "productos"}
            </span>
            <Suspense>
              <SortSelect />
            </Suspense>
            <span className="col-span-2 text-center text-[11px] uppercase tracking-[0.16em] text-muted lg:hidden">
              {visible.length} {visible.length === 1 ? "producto" : "productos"}
            </span>
          </div>

          {active.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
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
          )}

          <ProductGrid products={visible} />
        </div>
      </div>
    </div>
  );
}
