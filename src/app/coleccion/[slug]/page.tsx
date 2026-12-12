import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogView, { catalogParams } from "@/components/CatalogView";
import { categories } from "@/config/store";
import { getProducts } from "@/lib/products";

export async function generateMetadata({ params }: PageProps<"/coleccion/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  return { title: category?.name ?? "Colección", description: category?.description };
}

export default async function ColeccionPage({ params, searchParams }: PageProps<"/coleccion/[slug]">) {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const query = catalogParams(await searchParams);
  const products = await getProducts({ category: slug, sort: query.orden });
  return (
    <CatalogView
      title={category.name}
      description={category.description}
      products={products}
      params={query}
      basePath={`/coleccion/${slug}`}
    />
  );
}
