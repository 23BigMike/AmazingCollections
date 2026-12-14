"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { categories, orderStatuses } from "@/config/store";
import { requireSuperadmin } from "@/lib/auth";
import { sendOrderStatusEmail } from "@/lib/email";
import type { Order } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

export async function updateOrder(form: FormData) {
  await requireSuperadmin();
  const id = String(form.get("id"));
  const status = String(form.get("status"));
  if (!orderStatuses.some((s) => s.id === status)) return;
  const supabase = await createClient();
  const { data: before } = await supabase.from("orders").select("status").eq("id", id).maybeSingle();
  const { data: order } = await supabase
    .from("orders")
    .update({ status, admin_notes: String(form.get("admin_notes") ?? "").slice(0, 2000) || null })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  revalidatePath("/admin", "layout");
  revalidatePath(`/admin/pedidos/${id}`);

  // Si cambió el estado y se pidió avisar, se le envía el correo al cliente.
  const message = String(form.get("customer_message") ?? "").trim().slice(0, 1000);
  const changed = !!order && !!before && before.status !== status;
  // Correos al cliente: solo si CUSTOMER_EMAILS=on (requiere dominio verificado en Resend).
  if (changed && process.env.CUSTOMER_EMAILS === "on" && form.get("notify") === "on") {
    const result = await sendOrderStatusEmail(order as Order, message || undefined);
    if (result.ok) redirect(`/admin/pedidos/${id}?guardado=estado&correo=enviado`);
    redirect(`/admin/pedidos/${id}?correo=${result.ok ? "enviado" : result.reason}`);
  }
  redirect(`/admin/pedidos/${id}?guardado=${changed ? "estado" : "1"}`);
}

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

const intOrNull = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").replace(/[^\d]/g, "");
  return s === "" ? null : Number(s);
};

export async function saveProduct(_: unknown, form: FormData) {
  await requireSuperadmin();
  const id = String(form.get("id") ?? "");
  const name = String(form.get("name") ?? "").trim();
  const category = String(form.get("category") ?? "");
  if (!name) return { error: "El nombre es obligatorio." };
  if (!categories.some((c) => c.slug === category)) return { error: "Selecciona una categoría." };

  let images: string[] = [];
  try {
    images = JSON.parse(String(form.get("images") ?? "[]")).filter((x: unknown) => typeof x === "string");
  } catch {}

  const values = {
    name,
    slug: slugify(String(form.get("slug") || name)),
    category,
    line: String(form.get("line") ?? "").trim() || null,
    description: String(form.get("description") ?? "").trim(),
    price: intOrNull(form.get("price")),
    compare_at_price: intOrNull(form.get("compare_at_price")),
    stock: intOrNull(form.get("stock")),
    sort_order: intOrNull(form.get("sort_order")) ?? 0,
    featured: form.get("featured") === "on",
    active: form.get("active") === "on",
    images,
  };

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("products").update(values).eq("id", id)
    : await supabase.from("products").insert(values);
  if (error) {
    return { error: error.code === "23505" ? "Ya existe un producto con esa URL (slug)." : `Error: ${error.message}` };
  }
  revalidatePath("/", "layout");
  redirect("/admin/productos?guardado=1");
}
