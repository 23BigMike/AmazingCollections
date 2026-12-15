"use server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createAdminClient } from "@/lib/supabase/server";
import type { OrderItem } from "@/lib/types";

export type TrackedOrder = {
  order_number: number;
  status: string;
  created_at: string;
  city: string;
  department: string;
  payment_method: string;
  total: number;
  items: Pick<OrderItem, "name" | "quantity" | "price" | "image">[];
};

type State = { order?: TrackedOrder; error?: string } | null;

// Consulta pública: exige número de pedido Y cédula, y no devuelve dirección, teléfono ni correo.
export async function trackOrder(_: State, form: FormData): Promise<State> {
  const number = String(form.get("order_number") ?? "").replace(/\D/g, "");
  const documentId = String(form.get("document_id") ?? "").replace(/[^\dA-Za-z]/g, "");
  if (!number || !documentId) return { error: "Escribe tu número de pedido y tu cédula." };
  if (!isSupabaseConfigured) return { error: "La consulta de pedidos no está disponible en este momento." };

  // Evita que alguien pruebe cédulas o números de pedido en cadena.
  const limits = await Promise.all([
    rateLimit("consulta-ip", await clientIp(), 20, 600),
    rateLimit("consulta-pedido", number, 20, 600),
  ]);
  if (limits.includes("limite")) return { error: "Hiciste muchas consultas seguidas. Espera unos minutos e intenta de nuevo." };

  const { data } = await createAdminClient()
    .from("orders")
    .select("order_number, status, created_at, city, department, payment_method, total, items")
    .eq("order_number", Number(number))
    .eq("document_id", documentId)
    .maybeSingle();

  if (!data) return { error: "No encontramos un pedido con esos datos. Revisa el número de pedido y la cédula." };
  const items = (data.items as OrderItem[]).map(({ name, quantity, price, image }) => ({ name, quantity, price, image }));
  return { order: { ...(data as TrackedOrder), items } };
}
