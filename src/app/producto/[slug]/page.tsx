import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import { Price, ProductGrid } from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import { categoryName, store } from "@/config/store";
import { getProductBySlug, getProducts } from "@/lib/products";

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Producto no encontrado" };
  return {
    title: product.name,
    description: product.description.split("\n")[0].slice(0, 160),
    openGraph: { images: product.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const related = (await getProducts({ category: product.category })).filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <nav className="mb-6 text-[11px] uppercase tracking-[0.16em] text-muted">
        <Link href="/" className="hover:text-ink">Inicio</Link> /{" "}
        <Link href={`/coleccion/${product.category}`} className="hover:text-ink">{categoryName(product.category)}</Link> /{" "}
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-[1.25fr_1fr] md:gap-14">
        <ProductGallery images={product.images} name={product.name} />

        <div className="md:sticky md:top-28 md:self-start">
          <p className="eyebrow">{product.line}</p>
          <h1 className="mt-2 text-xl font-bold uppercase leading-snug tracking-[0.08em] md:text-2xl">{product.name}</h1>
          <Price product={product} className="mt-4 block text-lg font-semibold" />
          <p className="mt-1 text-xs text-muted">{store.shippingNote}</p>

          <div className="my-7 border-t border-line" />
          <AddToCart product={product} />

          <div className="mt-8 space-y-0 border-t border-line">
            <details open className="group border-b border-line py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-bold uppercase tracking-[0.18em]">
                Descripción <span className="transition group-open:rotate-45">+</span>
              </summary>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-neutral-700">
                {product.description.split("\n").filter(Boolean).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </details>
            <details className="group border-b border-line py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[12px] font-bold uppercase tracking-[0.18em]">
                Pagos y envíos <span className="transition group-open:rotate-45">+</span>
              </summary>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-neutral-700">
                <li>Paga escaneando el QR de Nequi o Bancolombia y sube la captura de tu transferencia.</li>
                <li>Verificamos tu pago y te confirmamos el pedido por WhatsApp o correo.</li>
                <li>Hacemos envíos a toda Colombia. {store.shippingNote}</li>
              </ul>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 text-center text-lg font-bold uppercase tracking-[0.2em]">También te puede gustar</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
