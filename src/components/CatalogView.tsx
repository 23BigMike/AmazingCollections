import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { categories } from "@/config/store";
import type { Product } from "@/lib/types";

const sorts = [
  { id: "", label: "Destacados" },
  { id: "precio-asc", label: "Precio: menor a mayor" },
  { id: "precio-desc", label: "Precio: mayor a menor" },
  { id: "nombre", label: "Nombre A–Z" },
];

type Props = {
  title: string;
  description?: string;
  products: Product[];
  activeCategory?: string;
  sort?: string;
  search?: string;
  basePath: string;
};

export default function CatalogView({ title, description, products, activeCategory, sort = "", search, basePath }: Props) {
  const withParams = (params: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    Object.entries({ buscar: search, orden: sort, ...params }).forEach(([k, v]) => v && q.set(k, v));
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <nav className="mb-6 text-[11px] uppercase tracking-[0.16em] text-muted">
        <Link href="/" className="hover:text-ink">Inicio</Link> / <span className="text-ink">{title}</span>
      </nav>
      <div className="mb-8 border-b border-line pb-8">
        <h1 className="text-2xl font-bold uppercase tracking-[0.18em] md:text-3xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm text-muted">{description}</p>}
        {search && (
          <p className="mt-3 text-sm">
            Resultados para <strong>“{search}”</strong> ·{" "}
            <Link href={basePath} className="underline">limpiar búsqueda</Link>
          </p>
        )}
      </div>

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
          <Link
            href={search ? `/tienda?buscar=${encodeURIComponent(search)}` : "/tienda"}
            className={`shrink-0 border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] ${
              !activeCategory ? "border-ink bg-ink text-white" : "border-line hover:border-ink"
            }`}
          >
            Todo
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/coleccion/${c.slug}`}
              className={`shrink-0 border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] ${
                activeCategory === c.slug ? "border-ink bg-ink text-white" : "border-line hover:border-ink"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.14em]">
          <span className="text-muted">{products.length} productos</span>
          <span className="text-line">|</span>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {sorts.map((s) => (
              <Link key={s.id} href={withParams({ orden: s.id || undefined })} className={sort === s.id ? "font-bold underline underline-offset-4" : "text-muted hover:text-ink"}>
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <ProductGrid products={products} />
    </div>
  );
}
