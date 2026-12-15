import "server-only";
import { Resend } from "resend";
import { adminEmail } from "@/config/admin";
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
  const to = adminEmail();
  if (!to) {
    console.warn("ORDER_EMAIL_TO no está configurada: no se envió el correo del pedido", order.order_number);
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
    to,
    replyTo: order.email,
    subject: `Nuevo pedido #${order.order_number} — ${order.customer_name} — ${formatCOP(order.total)}`,
    html,
    attachments: receipt ? [{ filename: receipt.filename, content: receipt.content }] : undefined,
  });
  if (error) console.error("Error enviando el correo del pedido", order.order_number, error);
}

// ---------------------------------------------------------------------------
// Correos para el cliente: confirmación del pedido y avisos de cambio de estado.
// Para enviarlos a cualquier correo, Resend necesita un dominio verificado
// (ORDER_EMAIL_FROM con ese dominio). Con onboarding@resend.dev solo llegan al dueño de la cuenta.
// ---------------------------------------------------------------------------

export type EmailResult = { ok: true } | { ok: false; reason: "sin-clave" | "error"; message?: string };

/** Código de la verificación en dos pasos del superadministrador. */
export async function sendAdminCodeEmail(to: string, code: string): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: "sin-clave" };
  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.ORDER_EMAIL_FROM ?? `${store.name} <onboarding@resend.dev>`,
    to,
    subject: `Tu código para entrar al panel de ${store.name}`,
    html: `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#111;padding:24px">
      <h1 style="font-size:18px">Código para entrar al panel</h1>
      <p style="font-size:34px;font-weight:bold;letter-spacing:8px;margin:20px 0">${code}</p>
      <p style="font-size:14px;line-height:1.6">Vence en 10 minutos. No lo compartas con nadie.</p>
      <p style="font-size:13px;line-height:1.6;color:#666">Si no fuiste tú, alguien pudo entrar a tu cuenta de la tienda: cambia tu contraseña.</p>
    </div>`,
  });
  if (error) {
    console.error("Error enviando el código del panel", error);
    return { ok: false, reason: "error", message: error.message };
  }
  return { ok: true };
}

const statusCopy: Record<string, { subject: string; title: string; body: string }> = {
  pagado: {
    subject: "¡Pago verificado! Estamos preparando tu pedido",
    title: "Pago verificado",
    body: "Confirmamos tu pago. Ya estamos alistando tu pedido con mucho cuidado para enviártelo lo antes posible.",
  },
  enviado: {
    subject: "Tu pedido va en camino 🚚",
    title: "Tu pedido va en camino",
    body: "Tu pedido ya salió y va rumbo a tu dirección. Pronto lo tendrás en tus manos.",
  },
  entregado: {
    subject: "Tu pedido fue entregado",
    title: "Pedido entregado",
    body: "Tu pedido fue entregado. ¡Esperamos que disfrutes tu nueva pieza de colección! Si tienes alguna duda, escríbenos por WhatsApp.",
  },
  cancelado: {
    subject: "Tu pedido fue cancelado",
    title: "Pedido cancelado",
    body: "Tu pedido fue cancelado. Si crees que se trata de un error o quieres más información, escríbenos por WhatsApp y con gusto te ayudamos.",
  },
  pendiente: {
    subject: "Estamos verificando tu pago",
    title: "Verificando tu pago",
    body: "Tu pedido volvió a quedar en verificación de pago. Te avisaremos apenas lo confirmemos.",
  },
};

function customerLayout(order: Order, title: string, intro: string, extra = "") {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const steps = ["pendiente", "pagado", "enviado", "entregado"];
  const current = steps.indexOf(order.status);
  const stepLabels = ["Recibido", "Pago verificado", "Enviado", "Entregado"];
  const timeline =
    order.status === "cancelado"
      ? ""
      : `<table style="width:100%;margin:20px 0;border-collapse:collapse;font-size:11px;text-align:center"><tr>${stepLabels
          .map(
            (l, i) =>
              `<td style="padding:8px 4px;border-top:3px solid ${i <= current ? "#111" : "#ddd"};color:${i <= current ? "#111" : "#999"};font-weight:${i === current ? "bold" : "normal"}">${l}</td>`,
          )
          .join("")}</tr></table>`;
  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.name)} × ${i.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${formatCOP(i.price * i.quantity)}</td>
      </tr>`,
    )
    .join("");
  const track = site ? `${site}/pedido?n=${order.order_number}` : "";
  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#111">
    <div style="background:#111;color:#fff;padding:24px;text-align:center">
      ${site ? `<img src="${site}/brand/logo-white.png" alt="${esc(store.name)}" height="48" style="height:48px">` : `<strong style="letter-spacing:3px">${esc(store.name.toUpperCase())}</strong>`}
    </div>
    <div style="padding:28px 24px;border:1px solid #eee">
      <p style="margin:0;font-size:12px;letter-spacing:2px;color:#666">PEDIDO #${order.order_number}</p>
      <h1 style="margin:6px 0 14px;font-size:22px">${esc(title)}</h1>
      <p style="font-size:14px;line-height:1.6;margin:0">Hola ${esc(order.customer_name.split(" ")[0])}, ${intro}</p>
      ${extra}
      ${timeline}
      <table style="width:100%;font-size:14px;border-collapse:collapse">
        ${rows}
        <tr><td style="padding:12px 0"><strong>TOTAL</strong></td><td style="padding:12px 0;text-align:right"><strong>${formatCOP(order.total)}</strong></td></tr>
      </table>
      <p style="font-size:13px;color:#666;margin-top:16px">Envío a: ${esc(order.city)}, ${esc(order.department)}</p>
      ${track ? `<p style="margin:24px 0"><a href="${track}" style="display:inline-block;background:#111;color:#fff;padding:13px 22px;text-decoration:none;font-size:12px;letter-spacing:2px">VER EL ESTADO DE MI PEDIDO</a></p><p style="font-size:12px;color:#666">Para consultarlo te pediremos tu número de pedido y tu cédula.</p>` : ""}
      <p style="font-size:13px">¿Dudas? <a href="https://wa.me/${store.whatsapp}">Escríbenos por WhatsApp</a> · <a href="${store.instagram}">Instagram</a></p>
    </div>
    <p style="font-size:11px;color:#999;text-align:center">${esc(store.name)} · ${esc(store.slogan)}</p>
  </div>`;
}

async function sendToCustomer(order: Order, subject: string, html: string): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: "sin-clave" };
  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.ORDER_EMAIL_FROM ?? `${store.name} <onboarding@resend.dev>`,
    to: order.email,
    replyTo: adminEmail(),
    subject,
    html,
  });
  if (error) {
    console.error("Error enviando correo al cliente", order.order_number, error);
    return { ok: false, reason: "error", message: error.message };
  }
  return { ok: true };
}

/** Confirmación al cliente apenas hace el pedido. */
export function sendOrderConfirmationEmail(order: Order) {
  const method = paymentMethods.find((m) => m.id === order.payment_method)?.name ?? order.payment_method;
  return sendToCustomer(
    order,
    `Recibimos tu pedido #${order.order_number} — ${store.name}`,
    customerLayout(
      order,
      "¡Gracias por tu compra!",
      `recibimos tu pedido y tu comprobante de pago por ${esc(method)}. Lo estamos verificando y te avisaremos por este medio cuando esté confirmado.`,
    ),
  );
}

/** Aviso al cliente cuando el administrador cambia el estado del pedido. */
export function sendOrderStatusEmail(order: Order, message?: string) {
  const copy = statusCopy[order.status];
  if (!copy) return Promise.resolve<EmailResult>({ ok: true });
  const extra = message
    ? `<div style="margin:18px 0;padding:14px 16px;background:#f4f4f4;font-size:14px;line-height:1.6"><strong>Mensaje de ${esc(store.name)}:</strong><br>${esc(message).replace(/\n/g, "<br>")}</div>`
    : "";
  return sendToCustomer(order, `${copy.subject} — Pedido #${order.order_number}`, customerLayout(order, copy.title, copy.body.charAt(0).toLowerCase() + copy.body.slice(1), extra));
}
