import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogView from "@/components/CatalogView";
import { categories } from "@/config/store";
import { getProducts } from "@/lib/products";

export async function generateMetadata({ params }: PageProps<"/coleccion/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  return { title: category?.name ?? "Colección", description: category?.description };
}

export default async function ColeccionPage({ params, searchParams }: PageProps<"/coleccion/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const sort = typeof sp.orden === "string" ? sp.orden : "";
  const products = await getProducts({ category: slug, sort });
  return (
    <CatalogView
      title={category.name}
      description={category.description}
      products={products}
      activeCategory={slug}
      sort={sort}
      basePath={`/coleccion/${slug}`}
    />
  );
}
