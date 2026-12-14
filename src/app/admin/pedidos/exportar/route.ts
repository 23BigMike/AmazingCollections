import { paymentMethods, statusLabel } from "@/config/store";
import { requireSuperadmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

/** Descarga los pedidos en CSV (se abre directo en Excel; separado por ";" como usa Excel en español). */
export async function GET(request: Request) {
  await requireSuperadmin();
  const estado = new URL(request.url).searchParams.get("estado");
  const supabase = await createClient();
  let query = supabase.from("orders").select("*").order("created_at", { ascending: false });
  if (estado) query = query.eq("status", estado);
  const { data, error } = await query;
  if (error) return new Response("No se pudieron cargar los pedidos.", { status: 500 });

  // Evita que Excel interprete como fórmula un texto que empiece por = + - @.
  const cell = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const date = (iso: string) =>
    new Intl.DateTimeFormat("es-CO", { dateStyle: "short", timeStyle: "short", timeZone: "America/Bogota" }).format(new Date(iso));

  const header = ["Pedido", "Fecha", "Estado", "Cliente", "Cédula", "Correo", "Celular", "Departamento", "Ciudad", "Dirección", "Productos", "Unidades", "Total", "Medio de pago", "Notas del cliente", "Notas internas"];
  const rows = ((data ?? []) as Order[]).map((o) => [
    o.order_number,
    date(o.created_at),
    statusLabel(o.status),
    o.customer_name,
    o.document_id,
    o.email,
    o.phone,
    o.department,
    o.city,
    o.address,
    o.items.map((i) => `${i.name} x${i.quantity}`).join(" | "),
    o.items.reduce((n, i) => n + i.quantity, 0),
    o.total,
    paymentMethods.find((m) => m.id === o.payment_method)?.name ?? o.payment_method,
    o.notes,
    o.admin_notes,
  ]);

  const csv = "﻿" + [header, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
  const today = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pedidos-${estado ?? "todos"}-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
