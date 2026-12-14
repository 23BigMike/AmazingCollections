import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSuperadmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { PageHeader, adminBtnLight } from "../../ui";
import ProductForm from "./ProductForm";

export const metadata: Metadata = { title: "Producto" };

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
    <div>
      <Link href="/admin/productos" className="text-[13px] text-muted hover:text-ink">← Productos</Link>
      <div className="mt-2">
        <PageHeader
          title={product ? product.name : "Nuevo producto"}
          actions={
            product?.active && (
              <Link href={`/producto/${product.slug}`} target="_blank" className={adminBtnLight}>Ver en la tienda ↗</Link>
            )
          }
        />
      </div>
      <ProductForm product={product} />
    </div>
  );
}
