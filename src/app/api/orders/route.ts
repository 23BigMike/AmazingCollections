import { NextResponse } from "next/server";
import { paymentMethods } from "@/config/store";
import { departments } from "@/data/departments";
import { sendNewOrderEmail, sendOrderConfirmationEmail } from "@/lib/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { detectReceipt } from "@/lib/receipt";
import { isHuman } from "@/lib/turnstile";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { Order, OrderItem, Product } from "@/lib/types";

const MAX_RECEIPT = 4 * 1024 * 1024;

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSupabaseConfigured || !(process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)) {
    return fail("La tienda aún no está recibiendo pedidos en línea. Escríbenos por WhatsApp.", 503);
  }

  const form = await request.formData().catch(() => null);
  if (!form) return fail("Formulario inválido.");

  const text = (key: string, max = 200) => String(form.get(key) ?? "").trim().slice(0, max);
  const data = {
    customer_name: text("customer_name"),
    document_id: text("document_id", 20).replace(/[^\dA-Za-z]/g, ""),
    email: text("email").toLowerCase(),
    phone: text("phone", 20).replace(/[^\d+]/g, ""),
    department: text("department"),
    city: text("city"),
    address: text("address", 300),
    notes: text("notes", 500) || null,
    payment_method: text("payment_method"),
  };

  if (!data.customer_name || !data.document_id || !data.phone || !data.city || !data.address) {
    return fail("Completa todos tus datos.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return fail("Revisa tu correo electrónico.");
  if (!departments.includes(data.department)) return fail("Selecciona un departamento válido.");
  if (!paymentMethods.some((m) => m.id === data.payment_method)) return fail("Selecciona un medio de pago.");
  if (form.get("accept_privacy") !== "on") return fail("Debes autorizar el tratamiento de datos personales.");

  // Productos del carrito: los precios se toman de la base de datos, nunca del navegador.
  let requested: { productId: string; quantity: number }[];
  try {
    requested = JSON.parse(String(form.get("items") ?? "[]"));
  } catch {
    return fail("Carrito inválido.");
  }
  requested = requested
    .filter((i) => typeof i?.productId === "string")
    .map((i) => ({ productId: i.productId, quantity: Math.floor(Number(i.quantity)) }))
    .filter((i) => i.quantity > 0 && i.quantity <= 99);
  if (requested.length === 0 || requested.length > 50) return fail("Tu carrito está vacío.");

  const receipt = form.get("receipt");
  if (!(receipt instanceof File) || receipt.size === 0) return fail("Sube el comprobante de pago.");
  if (receipt.size > MAX_RECEIPT) return fail("El comprobante no puede pesar más de 4 MB.");
  const buffer = Buffer.from(await receipt.arrayBuffer());
  const format = detectReceipt(buffer);
  if (!format) return fail("El comprobante debe ser una imagen (JPG, PNG) o un PDF.");
  const { ext, type: receiptType } = format;

  const ip = await clientIp();
  if (!(await isHuman(text("turnstile", 2048), ip))) {
    return fail("No pudimos confirmar que no eres un robot. Intenta de nuevo o escríbenos por WhatsApp.", 403);
  }

  const admin = createAdminClient();
  const ids = [...new Set(requested.map((i) => i.productId))];
  const { data: rows, error: productsError } = await admin.from("products").select("*").in("id", ids).eq("active", true);
  if (productsError) return fail("No pudimos verificar los productos. Intenta de nuevo.", 500);
  const products = new Map((rows as Product[]).map((p) => [p.id, p]));

  const items: OrderItem[] = [];
  for (const r of requested) {
    const p = products.get(r.productId);
    if (!p || p.price == null) return fail("Uno de los productos de tu carrito ya no está disponible. Revisa tu carrito.");
    if (p.stock != null && p.stock < r.quantity) return fail(`Solo quedan ${p.stock} unidades de "${p.name}".`);
    items.push({ product_id: p.id, slug: p.slug, name: p.name, price: p.price, quantity: r.quantity, image: p.images[0] ?? null });
  }
  const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);

  // Usuario con sesión (opcional): el pedido queda en su perfil.
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();

  // Freno a pedidos falsos. Varias personas pueden compartir una IP (datos móviles), por eso ese límite es más alto.
  // Si la base de datos no puede contar, el pedido sigue: es peor perder una venta.
  const limits = await Promise.all([
    rateLimit("pedido-ip", ip, 8, 3600),
    rateLimit("pedido-cedula", data.document_id, 4, 3600),
    rateLimit("pedido-correo", data.email, 4, 3600),
  ]);
  if (limits.includes("limite")) return fail("Recibimos varios pedidos tuyos en poco tiempo. Espera una hora o escríbenos por WhatsApp.", 429);

  const now = new Date();
  const receiptPath = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await admin.storage.from("receipts").upload(receiptPath, buffer, { contentType: receiptType });
  if (uploadError) return fail("No pudimos subir el comprobante. Intenta de nuevo.", 500);

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({ ...data, user_id: user?.id ?? null, items, subtotal, shipping: 0, total: subtotal, receipt_path: receiptPath })
    .select("*")
    .single();
  if (orderError || !order) {
    await admin.storage.from("receipts").remove([receiptPath]);
    return fail("No pudimos registrar tu pedido. Intenta de nuevo.", 500);
  }

  // Descuenta inventario de los productos que lo manejan.
  for (const i of items) {
    const p = products.get(i.product_id)!;
    if (p.stock != null) await admin.from("products").update({ stock: Math.max(0, p.stock - i.quantity) }).eq("id", p.id);
  }

  // Guarda los datos en el perfil del cliente para su próxima compra.
  if (user) {
    const { customer_name, document_id, phone, department, city, address } = data;
    await admin.from("profiles").update({ full_name: customer_name, document_id, phone, department, city, address }).eq("id", user.id);
  }

  try {
    await sendNewOrderEmail(order as Order, { filename: `comprobante-pedido-${order.order_number}.${ext}`, content: buffer });
  } catch (err) {
    console.error("No se pudo enviar el correo del pedido", err);
  }
  // Confirmación por correo al cliente: solo si CUSTOMER_EMAILS=on (requiere dominio verificado en Resend).
  if (process.env.CUSTOMER_EMAILS === "on") {
    try {
      await sendOrderConfirmationEmail(order as Order);
    } catch (err) {
      console.error("No se pudo enviar la confirmación al cliente", err);
    }
  }

  return NextResponse.json({ orderNumber: order.order_number });
}
