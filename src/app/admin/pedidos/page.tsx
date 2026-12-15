import type { Metadata } from "next";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { orderStatuses, paymentMethods } from "@/config/store";
import { formatCOP, formatDate } from "@/lib/format";
import { requireSuperadmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { PageHeader, Tabs, adminBtn, adminBtnLight, adminInput, td, th } from "../ui";

export const metadata: Metadata = { title: "Pedidos" };

const PAGE = 30;

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/pedidos">) {
  await requireSuperadmin();
  const sp = await searchParams;
  const estado = typeof sp.estado === "string" ? sp.estado : "";
  const buscar = typeof sp.buscar === "string" ? sp.buscar.trim() : "";
  const page = Math.max(1, Number(sp.pagina) || 1);

  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (estado) query = query.eq("status", estado);
  if (buscar) {
    const s = buscar.replace(/[%,()]/g, "");
    query = /^\d+$/.test(s)
      ? query.or(`order_number.eq.${s},document_id.eq.${s},phone.ilike.%${s}%`)
      : query.or(`customer_name.ilike.%${s}%,email.ilike.%${s}%,city.ilike.%${s}%`);
  }
  const [{ data, count }, { data: all }] = await Promise.all([query, supabase.from("orders").select("status")]);
  const orders = (data ?? []) as Order[];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE));

  const counts = new Map<string, number>();
  for (const o of all ?? []) counts.set(o.status, (counts.get(o.status) ?? 0) + 1);

  const link = (params: Record<string, string | number | undefined>) => {
    const q = new URLSearchParams();
    const next = { estado, buscar, ...params };
    // La página 1 no se escribe en la dirección.
    Object.entries(next).forEach(([k, v]) => v && !(k === "pagina" && Number(v) === 1) && q.set(k, String(v)));
    const s = q.toString();
    return s ? `/admin/pedidos?${s}` : "/admin/pedidos";
  };
  const method = (id: string) => paymentMethods.find((m) => m.id === id)?.name ?? id;
  const exportHref = `/admin/pedidos/exportar${estado ? `?estado=${estado}` : ""}`;

  return (
    <div>
      <PageHeader
        title="Pedidos"
        subtitle={`${all?.length ?? 0} pedidos en total`}
        actions={
          <a href={exportHref} className={adminBtnLight}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4" aria-hidden><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
            Exportar a Excel
          </a>
        }
      />

      <Tabs
        items={[
          { href: link({ estado: undefined, pagina: undefined }), label: "Todos", count: all?.length ?? 0, active: !estado },
          ...orderStatuses.map((s) => ({
            href: link({ estado: s.id, pagina: undefined }),
            label: s.id === "pendiente" ? "Por verificar" : s.label,
            count: counts.get(s.id) ?? 0,
            active: estado === s.id,
          })),
        ]}
      />

      <form className="mb-4 flex gap-2" action="/admin/pedidos">
        {estado && <input type="hidden" name="estado" value={estado} />}
        <input name="buscar" defaultValue={buscar} placeholder="Buscar por N.º de pedido, nombre, cédula, celular, correo o ciudad" className={`${adminInput} max-w-lg`} />
        <button className={adminBtn}>Buscar</button>
        {buscar && <Link href={link({ buscar: undefined, pagina: undefined })} className={adminBtnLight}>Limpiar</Link>}
      </form>

      <div className="overflow-hidden rounded-lg border border-line bg-paper">
        {orders.length === 0 ? (
          <p className="px-4 py-16 text-center text-sm text-muted">{buscar || estado ? "No hay pedidos con esos filtros." : "Todavía no hay pedidos."}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Pedido</th>
                  <th className={th}>Fecha</th>
                  <th className={th}>Cliente</th>
                  <th className={th}>Productos</th>
                  <th className={th}>Pago</th>
                  <th className={`${th} text-right`}>Total</th>
                  <th className={th}>Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => {
                  const units = o.items.reduce((n, i) => n + i.quantity, 0);
                  return (
                    <tr key={o.id} className="group relative hover:bg-mist/60">
                      <td className={`${td} font-semibold`}>
                        <Link href={`/admin/pedidos/${o.id}`} className="after:absolute after:inset-0">#{o.order_number}</Link>
                      </td>
                      <td className={`${td} whitespace-nowrap text-xs text-muted`}>{formatDate(o.created_at)}</td>
                      <td className={td}>
                        <p className="font-medium">{o.customer_name}</p>
                        <p className="text-xs text-muted">{o.city}, {o.department}</p>
                      </td>
                      <td className={`${td} text-xs`}>
                        <p className="line-clamp-1 max-w-[220px]">{o.items[0]?.name}</p>
                        {o.items.length > 1 && <p className="text-muted">y {o.items.length - 1} más</p>}
                        {o.items.length === 1 && units > 1 && <p className="text-muted">{units} unidades</p>}
                      </td>
                      <td className={`${td} text-xs`}>{method(o.payment_method)}</td>
                      <td className={`${td} text-right font-semibold`}>{formatCOP(o.total)}</td>
                      <td className={td}><StatusBadge status={o.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-muted">Página {page} de {pages} · {total} pedidos</p>
          <div className="flex gap-2">
            {page > 1 && <Link href={link({ pagina: page - 1 })} className={adminBtnLight}>← Anterior</Link>}
            {page < pages && <Link href={link({ pagina: page + 1 })} className={adminBtnLight}>Siguiente →</Link>}
          </div>
        </div>
      )}
    </div>
  );
}
