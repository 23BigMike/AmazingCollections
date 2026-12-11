import type { Metadata } from "next";
import CatalogView from "@/components/CatalogView";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Tienda" };

export default async function TiendaPage({ searchParams }: PageProps<"/tienda">) {
  const sp = await searchParams;
  const search = typeof sp.buscar === "string" ? sp.buscar : undefined;
  const sort = typeof sp.orden === "string" ? sp.orden : "";
  const products = await getProducts({ search, sort });
  return <CatalogView title="Toda la tienda" products={products} search={search} sort={sort} basePath="/tienda" />;
}
