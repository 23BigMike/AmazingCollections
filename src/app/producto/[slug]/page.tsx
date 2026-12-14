import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import AddToCart from "@/components/AddToCart";
import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import { categoryName, store, whatsappLink } from "@/config/store";
import { formatCOP } from "@/lib/format";
import { getProductBySlug, getProducts } from "@/lib/products";
import type { Product } from "@/lib/types";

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

// Página de producto con la estructura de Mattelsa: fotos en cuadrícula a la izquierda y,
// a la derecha, una columna que se queda fija mientras bajas con precio, compra, beneficios y acordeones.
export default async function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const related = (await getProducts({ category: product.category })).filter((p) => p.id !== product.id).slice(0, 8);

  return (
    <div>
      <div className="md:grid md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ProductGallery images={product.images} name={product.name} />

        <div className="md:sticky md:top-20 md:self-start">
          {product.line && (
            <p className="bg-ink px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-paper md:px-10">
              {product.line}
            </p>
          )}

          <div className="px-4 md:pl-10 md:pr-12 lg:pr-20">
            <nav className="mb-2 mt-5 truncate text-[11px] uppercase tracking-[0.14em] text-muted">
              <Link href="/" className="hover:text-ink">Inicio</Link> /{" "}
              <Link href={`/coleccion/${product.category}`} className="hover:text-ink">{categoryName(product.category)}</Link>
            </nav>
            <h1 className="text-base font-bold uppercase leading-snug tracking-[0.06em] md:text-lg">{product.name}</h1>
            <Prices product={product} />
            <p className="mt-2 text-xs text-muted">{store.shippingNote}</p>

            <div className="my-6 border-t border-line" />
            <AddToCart product={product} />

            <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-6">
              <Perk icon={<TruckIcon />} title="Envíos a toda Colombia">El costo se confirma según tu ciudad.</Perk>
              <Perk icon={<QrIcon />} title="Métodos de pago">Nequi, Bancolombia o Bre-B, con QR o llave.</Perk>
              <Perk icon={<CheckIcon />} title="Pedido confirmado">Verificamos tu pago y te avisamos.</Perk>
              <Perk icon={<ChatIcon />} title="Asesoría">
                Escríbenos al{" "}
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="underline">
                  {store.whatsappDisplay}
                </a>
                .
              </Perk>
            </ul>
          </div>

          <div className="mt-8 border-t border-line">
            <Section title="Sobre el producto" open>
              <div className="space-y-3">
                {product.description.split("\n").filter(Boolean).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <p className="mb-2 mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-ink">Especificaciones</p>
              <dl className="grid grid-cols-2 gap-y-1.5 text-xs">
                <dt className="font-semibold text-ink">Colección</dt>
                <dd>{categoryName(product.category)}</dd>
                {product.line && (
                  <>
                    <dt className="font-semibold text-ink">Línea</dt>
                    <dd>{product.line}</dd>
                  </>
                )}
                {product.stock != null && (
                  <>
                    <dt className="font-semibold text-ink">Disponibles</dt>
                    <dd>{product.stock}</dd>
                  </>
                )}
              </dl>
            </Section>
            <Section title="Envíos">
              <ul className="list-disc space-y-2 pl-5">
                <li>Hacemos envíos a toda Colombia. {store.shippingNote}</li>
                <li>Cuando despachemos tu pedido te compartimos el número de guía.</li>
                <li>Puedes consultar su estado en <Link href="/pedido" className="underline">Consultar mi pedido</Link>.</li>
              </ul>
            </Section>
            <Section title="Cambios y garantía">
              <p>
                Si tu producto llega con algún defecto de fábrica, escríbenos dentro de los 5 días siguientes a la entrega
                con fotos del producto y de su empaque, y te ayudamos con el cambio.{" "}
                <Link href="/envios-y-cambios" className="underline">Ver condiciones</Link>.
              </p>
            </Section>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 md:mt-24">
          <h2 className="mb-6 text-center text-sm font-bold uppercase tracking-[0.24em] md:mb-8">Esto te puede gustar</h2>
          <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 md:scroll-px-8 md:gap-4 md:px-8">
            {related.map((p) => (
              <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[24%]">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/** Precio con el anterior tachado y la etiqueta de descuento, como en Mattelsa. */
function Prices({ product }: { product: Product }) {
  if (product.price == null) return <p className="mt-3 text-base text-muted">Precio próximamente</p>;
  const before = product.compare_at_price;
  const onSale = before != null && before > product.price;
  return (
    <div className="mt-3 flex flex-wrap items-baseline gap-2">
      {onSale && <s className="text-sm text-muted">{formatCOP(before)}</s>}
      <span className={`text-lg font-semibold ${onSale ? "text-sale" : ""}`}>{formatCOP(product.price)}</span>
      {onSale && (
        <span className="bg-sale px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
          {Math.round((1 - product.price / before) * 100)}% off
        </span>
      )}
    </div>
  );
}

function Perk({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 shrink-0 text-ink">{icon}</span>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.12em]">{title}</p>
        <p className="mt-1 text-xs leading-snug text-muted">{children}</p>
      </div>
    </li>
  );
}

function Section({ title, open = false, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-4 text-[12px] font-bold uppercase tracking-[0.16em] md:pl-10 md:pr-12 lg:pr-20 [&::-webkit-details-marker]:hidden">
        {title}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4 transition group-open:rotate-180" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="px-4 pb-6 text-sm leading-relaxed text-ink/75 md:pl-10 md:pr-12 lg:pr-20">{children}</div>
    </details>
  );
}

const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, className: "h-6 w-6", "aria-hidden": true } as const;
const TruckIcon = () => (
  <svg {...svg}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></svg>
);
const QrIcon = () => (
  <svg {...svg}><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" /></svg>
);
const CheckIcon = () => (
  <svg {...svg}><circle cx="12" cy="12" r="8.5" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>
);
const ChatIcon = () => (
  <svg {...svg}><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9.5h8M8 12.5h5" /></svg>
);
