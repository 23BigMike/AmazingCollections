import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSuperadmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import ProductForm from "./ProductForm";

export default async function AdminProductPage({ params }: PageProps<"/admin/productos/[id]">) {
  await requireSuperadmin();
  const { id } = await params;
  let product: Product | null = null;
  if (id !== "nuevo") {
    const supabase = await createClient();
    const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    product = data as Product;
  }
  return (
    <div className="max-w-4xl">
      <Link href="/admin/productos" className="text-[11px] uppercase tracking-[0.16em] text-muted hover:text-ink">← Volver a productos</Link>
      <h1 className="mb-8 mt-3 text-xl font-bold uppercase tracking-[0.16em]">{product ? "Editar producto" : "Nuevo producto"}</h1>
      <ProductForm product={product} />
    </div>
  );
}
