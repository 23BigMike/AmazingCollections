import "server-only";
import { Resend } from "resend";
import { paymentMethods, store } from "@/config/store";
import { formatCOP, formatDate } from "@/lib/format";
import type { Order } from "@/lib/types";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Envía al administrador el aviso de un pedido nuevo, con el comprobante adjunto. */
export async function sendNewOrderEmail(order: Order, receipt?: { filename: string; content: Buffer }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY no está configurada: no se envió el correo del pedido", order.order_number);
    return;
  }
  const resend = new Resend(apiKey);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const method = paymentMethods.find((m) => m.id === order.payment_method)?.name ?? order.payment_method;

  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.name)} × ${i.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${formatCOP(i.price * i.quantity)}</td>
      </tr>`,
    )
    .join("");

  const field = (label: string, value: string | null) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#666;white-space:nowrap">${label}</td><td style="padding:4px 0"><strong>${esc(value ?? "—")}</strong></td></tr>`;

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#111">
    <div style="background:#111;color:#fff;padding:20px 24px">
      <h1 style="margin:0;font-size:18px;letter-spacing:2px">NUEVO PEDIDO #${order.order_number}</h1>
      <p style="margin:6px 0 0;font-size:13px;color:#bbb">${formatDate(order.created_at)} · Pago por ${esc(method)}</p>
    </div>
    <div style="padding:24px;border:1px solid #eee">
      <h2 style="font-size:14px;letter-spacing:1px">DATOS DEL CLIENTE</h2>
      <table style="font-size:14px">
        ${field("Nombre", order.customer_name)}
        ${field("Cédula", order.document_id)}
        ${field("Correo", order.email)}
        ${field("Celular", order.phone)}
        ${field("Departamento", order.department)}
        ${field("Ciudad", order.city)}
        ${field("Dirección", order.address)}
        ${order.notes ? field("Notas", order.notes) : ""}
      </table>
      <h2 style="font-size:14px;letter-spacing:1px;margin-top:24px">PRODUCTOS</h2>
      <table style="width:100%;font-size:14px;border-collapse:collapse">
        ${rows}
        <tr><td style="padding:12px 0"><strong>TOTAL</strong></td><td style="padding:12px 0;text-align:right"><strong>${formatCOP(order.total)}</strong></td></tr>
      </table>
      <p style="font-size:13px;color:#666">El comprobante de pago va adjunto a este correo.</p>
      ${site ? `<p><a href="${site}/admin/pedidos/${order.id}" style="display:inline-block;background:#111;color:#fff;padding:12px 20px;text-decoration:none;font-size:12px;letter-spacing:2px">VER PEDIDO EN EL PANEL</a></p>` : ""}
      <p style="font-size:13px"><a href="https://wa.me/57${order.phone.replace(/\D/g, "").slice(-10)}">Escribirle al cliente por WhatsApp</a></p>
    </div>
  </div>`;

  const { error } = await resend.emails.send({
    from: process.env.ORDER_EMAIL_FROM ?? `${store.name} <onboarding@resend.dev>`,
    to: process.env.ORDER_EMAIL_TO ?? store.adminEmail,
    replyTo: order.email,
    subject: `Nuevo pedido #${order.order_number} — ${order.customer_name} — ${formatCOP(order.total)}`,
    html,
    attachments: receipt ? [{ filename: receipt.filename, content: receipt.content }] : undefined,
  });
  if (error) console.error("Error enviando el correo del pedido", order.order_number, error);
}
