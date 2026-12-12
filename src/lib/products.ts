import "server-only";
import catalog from "@/data/catalog.json";
import productImages from "@/data/product-images.json";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

// Catálogo local: se usa mientras Supabase no esté configurado, para poder ver el sitio.
const localProducts: Product[] = catalog.map((p, i) => ({
  id: p.slug,
  slug: p.slug,
  name: p.name,
  category: p.category,
  line: p.line,
  description: p.description,
  price: null,
  compare_at_price: null,
  stock: null,
  images: (productImages as Record<string, string[]>)[p.slug] ?? [],
  featured: p.featured,
  active: true,
  sort_order: i,
}));

type Filter = { category?: string; featured?: boolean; search?: string; sort?: string };

export async function getProducts(filter: Filter = {}): Promise<Product[]> {
  let list: Product[];
  if (!isSupabaseConfigured) {
    list = localProducts;
  } else {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("active", true)
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) throw new Error(`No se pudieron cargar los productos: ${error.message}`);
    list = data as Product[];
  }

  if (filter.category) list = list.filter((p) => p.category === filter.category);
  if (filter.featured) list = list.filter((p) => p.featured);
  if (filter.search) {
    const s = normalize(filter.search);
    list = list.filter((p) => normalize(`${p.name} ${p.line ?? ""} ${p.category}`).includes(s));
  }
  const byPrice = (a: Product, b: Product) => (a.price ?? Infinity) - (b.price ?? Infinity);
  if (filter.sort === "precio-asc") list = [...list].sort(byPrice);
  if (filter.sort === "precio-desc") list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  if (filter.sort === "nuevos") list = [...list].sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
  if (filter.sort === "nombre") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "es"));
  return list;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured) return localProducts.find((p) => p.slug === slug) ?? null;
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("slug", slug).eq("active", true).maybeSingle();
  return (data as Product) ?? null;
}

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
