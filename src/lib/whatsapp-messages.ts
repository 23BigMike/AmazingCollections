import { store } from "@/config/store";
import { formatCOP } from "@/lib/format";
import type { Order } from "@/lib/types";

/** Mensaje de WhatsApp listo para enviar al cliente según el estado del pedido. */
export function statusWhatsAppMessage(order: Order, status: string = order.status) {
  const name = order.customer_name.split(" ")[0];
  const n = `#${order.order_number}`;
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  const track = site ? `\n\nPuedes ver el estado de tu pedido aquí: ${site}/pedido?n=${order.order_number} (te pedirá tu cédula).` : "";
  const items = order.items.map((i) => `• ${i.name} × ${i.quantity}`).join("\n");

  const body: Record<string, string> = {
    pendiente: `¡Hola ${name}! 👋 Te escribimos de ${store.name}. Recibimos tu pedido ${n} y tu comprobante de pago. Lo estamos verificando y te avisamos apenas esté confirmado.\n\n${items}\nTotal: ${formatCOP(order.total)}`,
    pagado: `¡Hola ${name}! ✅ Confirmamos el pago de tu pedido ${n} en ${store.name}. Ya lo estamos preparando para enviártelo a ${order.city}.`,
    enviado: `¡Hola ${name}! 🚚 Tu pedido ${n} de ${store.name} ya va en camino a ${order.city}.`,
    entregado: `¡Hola ${name}! 📦 Tu pedido ${n} fue entregado. ¡Esperamos que disfrutes tu nueva pieza de colección! Gracias por comprar en ${store.name} 🙌`,
    cancelado: `Hola ${name}, te escribimos de ${store.name}. Tu pedido ${n} fue cancelado. Si tienes alguna duda, respóndenos por aquí y con gusto te ayudamos.`,
  };
  return (body[status] ?? `¡Hola ${name}! Te escribimos de ${store.name} sobre tu pedido ${n}.`) + (status === "cancelado" ? "" : track);
}

export function customerWhatsAppLink(order: Order, text: string) {
  const phone = order.phone.replace(/\D/g, "").slice(-10);
  return `https://wa.me/57${phone}?text=${encodeURIComponent(text)}`;
}
