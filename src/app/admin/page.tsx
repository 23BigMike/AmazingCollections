import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { orderStatuses } from "@/config/store";
import { formatCOP, formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin">) {
  const { estado, buscar } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (typeof estado === "string" && estado) query = query.eq("status", estado);
  if (typeof buscar === "string" && buscar.trim()) {
    const s = buscar.trim().replace(/[%,()]/g, "");
    query = /^\d+$/.test(s)
      ? query.or(`order_number.eq.${s},document_id.eq.${s},phone.ilike.%${s}%`)
      : query.or(`customer_name.ilike.%${s}%,email.ilike.%${s}%`);
  }
  const { data } = await query;
  const orders = (data ?? []) as Order[];

  const { data: pendingRows } = await supabase.from("orders").select("id").eq("status", "pendiente");
  const pending = pendingRows?.length ?? 0;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold uppercase tracking-[0.16em]">Pedidos</h1>
          <p className="mt-1 text-sm text-muted">
            {pending > 0 ? `${pending} pedido(s) esperando verificación de pago.` : "No hay pagos pendientes por verificar."}
          </p>
        </div>
        <form className="flex gap-2">
          {typeof estado === "string" && <input type="hidden" name="estado" value={estado} />}
          <input name="buscar" defaultValue={typeof buscar === "string" ? buscar : ""} placeholder="N.º, nombre, cédula, correo…" className="input w-64 py-2" />
          <button className="btn-dark py-2">Buscar</button>
        </form>
      </div>

      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        <Link href="/admin" className={`shrink-0 border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider ${!estado ? "border-ink bg-ink text-paper" : "border-line"}`}>
          Todos
        </Link>
        {orderStatuses.map((s) => (
          <Link
            key={s.id}
            href={`/admin?estado=${s.id}`}
            className={`shrink-0 border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider ${estado === s.id ? "border-ink bg-ink text-paper" : "border-line"}`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">No hay pedidos todavía.</p>
      ) : (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-mist text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="p-3">Pedido</th>
                <th className="p-3">Fecha</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Ciudad</th>
                <th className="p-3">Pago</th>
                <th className="p-3 text-right">Total</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-mist/60">
                  <td className="p-3 font-semibold">
                    <Link href={`/admin/pedidos/${o.id}`} className="underline underline-offset-4">#{o.order_number}</Link>
                  </td>
                  <td className="p-3 text-xs text-muted">{formatDate(o.created_at)}</td>
                  <td className="p-3">
                    <p>{o.customer_name}</p>
                    <p className="text-xs text-muted">{o.phone}</p>
                  </td>
                  <td className="p-3 text-xs">{o.city}, {o.department}</td>
                  <td className="p-3 text-xs capitalize">{o.payment_method}</td>
                  <td className="p-3 text-right font-semibold">{formatCOP(o.total)}</td>
                  <td className="p-3"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
