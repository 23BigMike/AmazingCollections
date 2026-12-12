"use client";
import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import OrderTimeline from "@/components/OrderTimeline";
import { paymentMethods, whatsappLink } from "@/config/store";
import { formatCOP, formatDate } from "@/lib/format";
import { trackOrder } from "./actions";

export default function TrackForm({ defaultNumber }: { defaultNumber: string }) {
  const [state, action, pending] = useActionState(trackOrder, null);
  const order = state?.order;

  return (
    <div className="space-y-10">
      <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label className="label" htmlFor="order_number">Número de pedido</label>
          <input id="order_number" name="order_number" required inputMode="numeric" defaultValue={defaultNumber} placeholder="Ej: 1001" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="document_id">Cédula</label>
          <input id="document_id" name="document_id" required inputMode="numeric" placeholder="La que usaste en la compra" className="input" />
        </div>
        <button className="btn-dark" disabled={pending}>{pending ? "Buscando…" : "Consultar"}</button>
      </form>

      {state?.error && <p className="text-sm text-sale">{state.error}</p>}

      {order && (
        <section className="space-y-8 border border-line p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold uppercase tracking-[0.14em]">Pedido #{order.order_number}</h2>
            <span className="text-xs text-muted">
              {formatDate(order.created_at)} · Envío a {order.city}, {order.department}
            </span>
          </div>
          <OrderTimeline status={order.status} />
          <ul className="divide-y divide-line border-t border-line">
            {order.items.map((i, idx) => (
              <li key={idx} className="flex items-center gap-4 py-3 text-sm">
                <div className="relative h-16 w-14 shrink-0 bg-mist">
                  {i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-contain p-1 mix-blend-multiply" />}
                </div>
                <span className="flex-1">{i.name} <span className="text-muted">× {i.quantity}</span></span>
                <span className="font-semibold">{formatCOP(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
            <p className="text-sm">
              Total pagado con {paymentMethods.find((m) => m.id === order.payment_method)?.name ?? order.payment_method}:{" "}
              <strong>{formatCOP(order.total)}</strong>
            </p>
            <a
              href={whatsappLink(`¡Hola! Quiero preguntar por mi pedido #${order.order_number}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-light py-2.5"
            >
              Preguntar por WhatsApp
            </a>
          </div>
        </section>
      )}

      <p className="text-center text-xs text-muted">
        ¿Quieres ver todos tus pedidos en un solo lugar?{" "}
        <Link href="/cuenta/ingresar" className="underline">Crea tu cuenta</Link> con el mismo correo de tu compra y
        aparecerán automáticamente.
      </p>
    </div>
  );
}
