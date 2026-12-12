import type { Metadata } from "next";
import CatalogView, { catalogParams } from "@/components/CatalogView";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Tienda" };

export default async function TiendaPage({ searchParams }: PageProps<"/tienda">) {
  const params = catalogParams(await searchParams);
  const products = await getProducts({ search: params.buscar, sort: params.orden });
  return <CatalogView title="Toda la tienda" products={products} params={params} basePath="/tienda" />;
}
