import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import { orderStatuses, paymentMethods } from "@/config/store";
import { requireSuperadmin } from "@/lib/auth";
import { formatCOP, formatDate } from "@/lib/format";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { updateOrder } from "../../actions";

export default async function AdminOrderPage({ params }: PageProps<"/admin/pedidos/[id]">) {
  await requireSuperadmin();
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const order = data as Order;

  let receiptUrl: string | null = null;
  if (order.receipt_path) {
    const { data: signed } = await createAdminClient().storage.from("receipts").createSignedUrl(order.receipt_path, 60 * 60);
    receiptUrl = signed?.signedUrl ?? null;
  }
  const isPdf = order.receipt_path?.endsWith(".pdf");
  const phone = order.phone.replace(/\D/g, "").slice(-10);
  const method = paymentMethods.find((m) => m.id === order.payment_method)?.name ?? order.payment_method;

  return (
    <div>
      <Link href="/admin" className="text-[11px] uppercase tracking-[0.16em] text-muted hover:text-ink">← Volver a pedidos</Link>
      <div className="mb-8 mt-3 flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-bold uppercase tracking-[0.14em]">Pedido #{order.order_number}</h1>
        <StatusBadge status={order.status} />
        <span className="text-sm text-muted">{formatDate(order.created_at)}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section className="border border-line p-6">
            <h2 className="mb-4 text-[12px] font-bold uppercase tracking-[0.2em]">Cliente</h2>
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {[
                ["Nombre", order.customer_name],
                ["Cédula", order.document_id],
                ["Correo", order.email],
                ["Celular", order.phone],
                ["Departamento", order.department],
                ["Ciudad", order.city],
                ["Dirección", order.address],
                ["Notas", order.notes ?? "—"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] uppercase tracking-wider text-muted">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={`https://wa.me/57${phone}?text=${encodeURIComponent(`¡Hola ${order.customer_name.split(" ")[0]}! Te escribimos de Amazing Collections sobre tu pedido #${order.order_number}.`)}`} target="_blank" rel="noopener noreferrer" className="btn-dark py-2.5">
                WhatsApp al cliente
              </a>
              <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Tu pedido #${order.order_number} en Amazing Collections`)}`} className="btn-light py-2.5">
                Enviar correo
              </a>
            </div>
          </section>

          <section className="border border-line p-6">
            <h2 className="mb-4 text-[12px] font-bold uppercase tracking-[0.2em]">Productos</h2>
            <ul className="divide-y divide-line">
              {order.items.map((i) => (
                <li key={i.product_id} className="flex items-center gap-4 py-3 text-sm">
                  <div className="relative h-16 w-14 shrink-0 bg-tile">
                    {i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" />}
                  </div>
                  <span className="flex-1">{i.name} <span className="text-muted">× {i.quantity}</span></span>
                  <span className="font-semibold">{formatCOP(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-line pt-3 font-bold">
              <span>Total pagado ({method})</span>
              <span>{formatCOP(order.total)}</span>
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="border border-line p-6">
            <h2 className="mb-4 text-[12px] font-bold uppercase tracking-[0.2em]">Comprobante de pago</h2>
            {receiptUrl ? (
              <>
                {isPdf ? (
                  <p className="text-sm">El comprobante es un PDF.</p>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={receiptUrl} alt="Comprobante de pago" className="max-h-[520px] w-full border border-line object-contain" />
                )}
                <a href={receiptUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs underline">
                  Abrir en tamaño completo
                </a>
              </>
            ) : (
              <p className="text-sm text-muted">Sin comprobante.</p>
            )}
          </section>

          <section className="border border-line p-6">
            <h2 className="mb-4 text-[12px] font-bold uppercase tracking-[0.2em]">Actualizar pedido</h2>
            <form action={updateOrder} className="space-y-4">
              <input type="hidden" name="id" value={order.id} />
              <div>
                <label className="label" htmlFor="status">Estado</label>
                <select id="status" name="status" defaultValue={order.status} className="input">
                  {orderStatuses.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="admin_notes">Notas internas (guía de envío, etc.)</label>
                <textarea id="admin_notes" name="admin_notes" rows={4} defaultValue={order.admin_notes ?? ""} className="input" />
              </div>
              <button className="btn-dark w-full">Guardar cambios</button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
