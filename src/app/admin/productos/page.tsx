import Image from "next/image";
import Link from "next/link";
import { categoryName } from "@/config/store";
import { formatCOP } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/productos">) {
  const { guardado } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").order("sort_order").order("created_at", { ascending: false });
  const products = (data ?? []) as Product[];
  const noPrice = products.filter((p) => p.price == null).length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold uppercase tracking-[0.16em]">Productos</h1>
          <p className="mt-1 text-sm text-muted">
            {products.length} productos{noPrice > 0 && ` · ${noPrice} sin precio (no se pueden comprar hasta que les pongas precio)`}
          </p>
        </div>
        <Link href="/admin/productos/nuevo" className="btn-dark">+ Nuevo producto</Link>
      </div>
      {guardado && <p className="mb-4 bg-green-50 p-3 text-sm text-green-800">Producto guardado.</p>}

      {products.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">
          No hay productos. Ejecuta <code>supabase/seed.sql</code> en Supabase para cargar el catálogo inicial.
        </p>
      ) : (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-mist text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="p-3">Producto</th>
                <th className="p-3">Categoría</th>
                <th className="p-3 text-right">Precio</th>
                <th className="p-3 text-right">Stock</th>
                <th className="p-3">Estado</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-12 shrink-0 bg-mist">
                        {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="48px" className="object-contain p-1 mix-blend-multiply" />}
                      </div>
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-xs">{categoryName(p.category)}</td>
                  <td className="p-3 text-right">{p.price == null ? <span className="text-sale">Sin precio</span> : formatCOP(p.price)}</td>
                  <td className="p-3 text-right">{p.stock ?? "—"}</td>
                  <td className="p-3 text-xs">
                    {p.active ? "Visible" : <span className="text-muted">Oculto</span>}
                    {p.featured && " · Destacado"}
                  </td>
                  <td className="p-3 text-right">
                    <Link href={`/admin/productos/${p.id}`} className="text-[11px] font-semibold uppercase tracking-wider underline">Editar</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
