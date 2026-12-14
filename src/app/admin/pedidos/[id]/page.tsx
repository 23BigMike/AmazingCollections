import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import { orderStatuses, paymentMethods, statusLabel } from "@/config/store";
import { requireSuperadmin } from "@/lib/auth";
import { formatCOP, formatDate } from "@/lib/format";
import { customerWhatsAppLink, statusWhatsAppMessage } from "@/lib/whatsapp-messages";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { updateOrder } from "../../actions";
import { Notice, adminBtn, adminBtnLight, adminInput } from "../../ui";

const steps = [
  { id: "pendiente", label: "Recibido" },
  { id: "pagado", label: "Pago verificado" },
  { id: "enviado", label: "Enviado" },
  { id: "entregado", label: "Entregado" },
];

export async function generateMetadata({ params }: PageProps<"/admin/pedidos/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("order_number").eq("id", id).maybeSingle();
  return { title: data ? `Pedido #${data.order_number}` : "Pedido" };
}

export default async function AdminOrderPage({ params, searchParams }: PageProps<"/admin/pedidos/[id]">) {
  await requireSuperadmin();
  const { id } = await params;
  const { correo, guardado } = await searchParams;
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
  const notifyLink = customerWhatsAppLink(order, statusWhatsAppMessage(order));
  const customerEmails = process.env.CUSTOMER_EMAILS === "on";
  const method = paymentMethods.find((m) => m.id === order.payment_method)?.name ?? order.payment_method;

  return (
    <div>
      <Link href="/admin/pedidos" className="text-[13px] text-muted hover:text-ink">← Pedidos</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Pedido #{order.order_number}</h1>
        <StatusBadge status={order.status} />
        <span className="text-sm text-muted">{formatDate(order.created_at)} · {formatCOP(order.total)}</span>
      </div>

      {order.status === "cancelado" ? (
        <Notice tone="warning">Este pedido está cancelado.</Notice>
      ) : (
        <ol className="mb-6 grid grid-cols-4 gap-2">
          {steps.map((st, i) => {
            const current = steps.findIndex((x) => x.id === order.status);
            const done = i <= current;
            return (
              <li key={st.id}>
                <span className={`block h-1.5 rounded-full ${done ? "bg-accent dark:bg-[#8b6cf0]" : "bg-line"}`} />
                <span className={`mt-2 block text-xs ${i === current ? "font-semibold" : done ? "" : "text-muted"}`}>{st.label}</span>
              </li>
            );
          })}
        </ol>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-lg border border-line bg-paper p-5">
            <h2 className="mb-4 text-[13px] font-semibold">Cliente</h2>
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
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={customerWhatsAppLink(order, `¡Hola ${order.customer_name.split(" ")[0]}! Te escribimos de Amazing Collections sobre tu pedido #${order.order_number}.`)} target="_blank" rel="noopener noreferrer" className={adminBtn}>
                WhatsApp al cliente
              </a>
              <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Tu pedido #${order.order_number} en Amazing Collections`)}`} className={adminBtnLight}>
                Enviar correo
              </a>
            </div>
          </section>

          <section className="rounded-lg border border-line bg-paper p-5">
            <h2 className="mb-4 text-[13px] font-semibold">Productos</h2>
            <ul className="divide-y divide-line">
              {order.items.map((i) => (
                <li key={i.product_id} className="flex items-center gap-4 py-3 text-sm">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded bg-tile">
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

        <div className="space-y-6">
          <section className="rounded-lg border border-line bg-paper p-5">
            <h2 className="mb-4 text-[13px] font-semibold">Comprobante de pago</h2>
            {receiptUrl ? (
              <>
                {isPdf ? (
                  <p className="text-sm">El comprobante es un PDF.</p>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={receiptUrl} alt="Comprobante de pago" className="max-h-[520px] w-full rounded-md border border-line object-contain" />
                )}
                <a href={receiptUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs underline">
                  Abrir en tamaño completo
                </a>
              </>
            ) : (
              <p className="text-sm text-muted">Sin comprobante.</p>
            )}
          </section>

          <section className="rounded-lg border border-line bg-paper p-5">
            <h2 className="mb-1 text-[13px] font-semibold">Avisar al cliente por WhatsApp</h2>
            <p className="mb-4 text-xs text-muted">Abre el chat del cliente con el mensaje ya escrito. Revísalo y dale Enviar.</p>
            <a href={notifyLink} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center rounded-md bg-[#25D366] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1ebe5b]">
              Avisar: {statusLabel(order.status)}
            </a>
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-ink">Ver el mensaje / otros mensajes</summary>
              <p className="mt-3 whitespace-pre-line bg-mist p-3 text-xs leading-relaxed">{statusWhatsAppMessage(order)}</p>
              <ul className="mt-3 space-y-1.5">
                {orderStatuses.filter((s) => s.id !== order.status).map((s) => (
                  <li key={s.id}>
                    <a href={customerWhatsAppLink(order, statusWhatsAppMessage(order, s.id))} target="_blank" rel="noopener noreferrer" className="text-xs underline underline-offset-4">
                      Mensaje de “{s.label}”
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </section>

          <section className="rounded-lg border border-line bg-paper p-5">
            <h2 className="mb-4 text-[13px] font-semibold">Actualizar pedido</h2>
            {correo === "enviado" && <p className="mb-4 rounded-md bg-green-100 p-3 text-xs text-green-900 dark:bg-green-500/20 dark:text-green-200">Cambios guardados y correo enviado al cliente ({order.email}).</p>}
            {correo === "sin-clave" && <p className="mb-4 bg-amber-100 p-3 text-xs text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">Cambios guardados, pero no se envió el correo: falta configurar RESEND_API_KEY.</p>}
            {correo === "error" && <p className="mb-4 bg-amber-100 p-3 text-xs text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">Cambios guardados, pero Resend no pudo enviar el correo al cliente. Revisa que tu dominio esté verificado en Resend.</p>}
            {guardado && !correo && <p className="mb-4 rounded-md bg-mist p-3 text-xs">Cambios guardados.</p>}
            {guardado === "estado" && (
              <a href={notifyLink} target="_blank" rel="noopener noreferrer" className="mb-4 block bg-[#25D366]/15 p-3 text-xs font-semibold text-ink underline-offset-4 hover:underline">
                El estado cambió a “{statusLabel(order.status)}”. Toca aquí para avisarle al cliente por WhatsApp →
              </a>
            )}
            <form action={updateOrder} className="space-y-4">
              <input type="hidden" name="id" value={order.id} />
              <div>
                <label className="mb-1.5 block text-[13px] font-medium" htmlFor="status">Estado</label>
                <select id="status" name="status" defaultValue={order.status} className={adminInput}>
                  {orderStatuses.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium" htmlFor="admin_notes">Notas internas (guía de envío, etc.)</label>
                <textarea id="admin_notes" name="admin_notes" rows={4} defaultValue={order.admin_notes ?? ""} className={adminInput} />
              </div>
              {customerEmails && (<>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium" htmlFor="customer_message">Mensaje para el cliente (opcional)</label>
                <textarea id="customer_message" name="customer_message" rows={3} placeholder="Ej.: Tu guía de Servientrega es 123456789" className={adminInput} />
                <p className="mt-1 text-xs text-muted">Va dentro del correo de cambio de estado. Las notas internas nunca se envían.</p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="notify" defaultChecked className="h-4 w-4 accent-current" />
                Avisar al cliente por correo si cambia el estado
              </label>
              </>)}
              <button className={`${adminBtn} w-full`}>Guardar cambios</button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
