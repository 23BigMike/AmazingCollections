import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { categories, categoryName } from "@/config/store";
import { formatCOP } from "@/lib/format";
import { requireSuperadmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { Notice, PageHeader, Tabs, adminBtn, adminBtnLight, adminInput, td, th } from "../ui";

export const metadata: Metadata = { title: "Productos" };

const LOW_STOCK = 2;

const states: { id: string; label: string; test: (p: Product) => boolean }[] = [
  { id: "", label: "Todos", test: () => true },
  { id: "visible", label: "Visibles", test: (p) => p.active },
  { id: "oculto", label: "Ocultos", test: (p) => !p.active },
  { id: "sin-precio", label: "Sin precio", test: (p) => p.price == null },
  { id: "agotado", label: "Agotados", test: (p) => p.stock === 0 },
  { id: "pocas", label: `${LOW_STOCK} o menos`, test: (p) => p.stock != null && p.stock > 0 && p.stock <= LOW_STOCK },
];

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/productos">) {
  await requireSuperadmin();
  const sp = await searchParams;
  const estado = typeof sp.estado === "string" ? sp.estado : "";
  const categoria = typeof sp.categoria === "string" ? sp.categoria : "";
  const buscar = typeof sp.buscar === "string" ? sp.buscar.trim() : "";

  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").order("sort_order").order("created_at", { ascending: false });
  const all = (data ?? []) as Product[];

  const base = all.filter(
    (p) => (!categoria || p.category === categoria) && (!buscar || normalize(`${p.name} ${p.line ?? ""}`).includes(normalize(buscar))),
  );
  const state = states.find((s) => s.id === estado) ?? states[0];
  const products = base.filter(state.test);

  const link = (params: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    Object.entries({ estado, categoria, buscar, ...params }).forEach(([k, v]) => v && q.set(k, v));
    const s = q.toString();
    return s ? `/admin/productos?${s}` : "/admin/productos";
  };

  return (
    <div>
      <PageHeader
        title="Productos"
        subtitle={`${all.length} productos · ${all.filter((p) => p.active).length} visibles en la tienda`}
        actions={<Link href="/admin/productos/nuevo" className={adminBtn}>+ Nuevo producto</Link>}
      />
      {sp.guardado && <Notice tone="success">Producto guardado.</Notice>}

      <Tabs items={states.map((s) => ({ href: link({ estado: s.id || undefined }), label: s.label, count: base.filter(s.test).length, active: state.id === s.id }))} />

      <form className="mb-4 flex flex-wrap gap-2" action="/admin/productos">
        {estado && <input type="hidden" name="estado" value={estado} />}
        <input name="buscar" defaultValue={buscar} placeholder="Buscar por nombre o línea" className={`${adminInput} max-w-xs`} />
        <select name="categoria" defaultValue={categoria} className={`${adminInput} w-auto`}>
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <button className={adminBtn}>Filtrar</button>
        {(buscar || categoria) && <Link href={link({ buscar: undefined, categoria: undefined })} className={adminBtnLight}>Limpiar</Link>}
      </form>

      <div className="overflow-hidden rounded-lg border border-line bg-paper">
        {all.length === 0 ? (
          <p className="px-4 py-16 text-center text-sm text-muted">
            No hay productos. Ejecuta <code>supabase/seed.sql</code> en Supabase para cargar el catálogo inicial.
          </p>
        ) : products.length === 0 ? (
          <p className="px-4 py-16 text-center text-sm text-muted">No hay productos con esos filtros.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Producto</th>
                  <th className={th}>Categoría</th>
                  <th className={`${th} text-right`}>Precio</th>
                  <th className={`${th} text-right`}>Unidades</th>
                  <th className={th}>Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => {
                  const sale = p.price != null && p.compare_at_price != null && p.compare_at_price > p.price;
                  return (
                    <tr key={p.id} className="relative hover:bg-mist/60">
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-tile">
                            {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="48px" className="object-contain p-1 mix-blend-multiply" />}
                          </div>
                          <div className="min-w-0">
                            <Link href={`/admin/productos/${p.id}`} className="line-clamp-1 font-medium after:absolute after:inset-0">{p.name}</Link>
                            <p className="line-clamp-1 text-xs text-muted">{p.line ?? "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className={`${td} text-xs`}>{categoryName(p.category)}</td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        {p.price == null ? (
                          <span className="text-xs text-amber-700 dark:text-amber-400">Sin precio</span>
                        ) : (
                          <>
                            {sale && <s className="mr-1.5 text-xs text-muted">{formatCOP(p.compare_at_price!)}</s>}
                            <span className={sale ? "font-semibold text-sale" : ""}>{formatCOP(p.price)}</span>
                          </>
                        )}
                      </td>
                      <td className={`${td} text-right`}>
                        {p.stock == null ? (
                          <span className="text-xs text-muted">Sin control</span>
                        ) : p.stock === 0 ? (
                          <span className="text-xs font-semibold text-sale">Agotado</span>
                        ) : (
                          <span className={p.stock <= LOW_STOCK ? "font-semibold text-amber-700 dark:text-amber-400" : ""}>{p.stock}</span>
                        )}
                      </td>
                      <td className={td}>
                        <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
                          <span className={`rounded-full px-2 py-0.5 ${p.active ? "bg-green-100 text-green-900 dark:bg-green-500/20 dark:text-green-200" : "bg-mist text-muted"}`}>
                            {p.active ? "Visible" : "Oculto"}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
