import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { InstagramIcon } from "@/components/icons";
import { categories, store } from "@/config/store";
import { getProducts } from "@/lib/products";
import type { Product } from "@/lib/types";

const categoryImages: Record<string, string> = {
  marvel: "/products/iron-man-mark-iii-marvel-legends/01.webp",
  dc: "/products/batman-arkham-knight-dc-multiverse-mcfarlane/01.webp",
  transformers: "/products/nemesis-prime-studio-series/01.webp",
  funko: "/products/funko-pop-symbiote-suit-spider-man-1444/01.webp",
};

export default async function Home() {
  // Una vitrina por línea. Los productos más nuevos salen primero, así lo que se agregue aparece al inicio.
  const all = await getProducts({ sort: "nuevos" });
  const legends = shelf(all.filter((p) => p.line?.startsWith("Marvel Legends")));
  const funkos = shelf(all.filter((p) => p.category === "funko"));
  const transformers = shelf(all.filter((p) => p.category === "transformers"));

  return (
    <>
      {/* Banner principal (a todo el ancho, como Mattelsa) */}
      <section className="relative isolate overflow-hidden bg-black text-white">
        <Link href="/tienda?personaje=doctor-doom" aria-label="Ver la colección de Doctor Doom" className="absolute inset-0 z-0">
          <Image
            src="/brand/banner-doom-v2.webp"
            alt="Doctor Doom entre humo verde — Avengers: Doomsday"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_15%]"
          />
          {/* Sombra para que el texto se lea sobre la imagen */}
          <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent md:bg-gradient-to-r md:from-black/75 md:via-black/20" />
        </Link>

        <div className="pointer-events-none relative z-10 flex h-[78vh] max-h-[820px] min-h-[480px] items-end px-4 pb-12 md:items-center md:px-12 md:pb-0">
          <div className="pointer-events-auto max-w-md text-center md:text-left mx-auto md:mx-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#9fd88a]">Nuevo · Avengers: Doomsday</p>
            <h1 className="mt-3 text-4xl font-black uppercase tracking-[0.12em] md:text-6xl">Doctor Doom</h1>
            <p className="mt-4 text-sm leading-relaxed text-neutral-200">
              El soberano de Latveria llega a tu colección en Marvel Legends y Funko Pop!.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link href="/tienda?personaje=doctor-doom" className="btn bg-white text-black hover:bg-[#e5e5e5]">
                Comprar ahora
              </Link>
              <Link href="/tienda" className="btn border border-white/60 text-white hover:border-white hover:bg-white hover:text-black">
                Ver toda la tienda
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Marvel Legends: vitrina de borde a borde justo después del banner, como "NEW IN" de Mattelsa */}
      <Shelf eyebrow="Recién llegados" title="Marvel Legends" href="/coleccion/marvel" products={legends} className="pt-8 md:pt-12" />

      {/* Colecciones */}
      <section id="colecciones" className="scroll-mt-24 pt-14 md:pt-20">
        <div className="mb-4 flex items-end justify-between px-4 md:mb-5 md:px-12">
          <h2 className="text-base font-bold uppercase tracking-[0.2em] md:text-lg">Colecciones</h2>
          <Link href="/tienda" className="text-[11px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4">
            Ver todo
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-px px-1 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.slug} href={`/coleccion/${c.slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-tile">
              <Image
                src={categoryImages[c.slug]}
                alt={c.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-contain p-4 pb-12 mix-blend-multiply transition duration-700 group-hover:scale-105 md:p-6 md:pb-16"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-3 pt-12 md:p-5 md:pt-16">
                <h3 className="truncate text-[13px] font-bold uppercase tracking-[0.12em] text-white md:text-lg md:tracking-[0.2em]">{c.name}</h3>
                <span className="mt-1 inline-block text-[10px] uppercase tracking-[0.18em] text-white/80 underline underline-offset-4 md:text-[11px]">
                  Comprar
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Vitrinas de Funko Pop! y Transformers */}
      <Shelf eyebrow="Coleccionables" title="Funko Pop!" href="/coleccion/funko" products={funkos} className="pt-14 md:pt-20" />
      <Shelf eyebrow="Studio Series" title="Transformers" href="/coleccion/transformers" products={transformers} className="pt-14 md:pt-20" />

      {/* Banner Transformers */}
      <section className="mt-14 grid overflow-hidden md:mt-20 md:grid-cols-2">
        <div className="relative aspect-square bg-tile md:aspect-auto">
          <Image
            src="/products/ironhide-studio-series/01.webp"
            alt="Ironhide Transformers Studio Series"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain p-10 mix-blend-multiply"
          />
        </div>
        <div className="flex flex-col justify-center gap-5 bg-black px-8 py-14 text-white dark:bg-mist md:px-14">
          <p className="eyebrow text-neutral-400">Studio Series</p>
          <h2 className="text-2xl font-bold uppercase leading-tight tracking-[0.12em] md:text-4xl">
            Más que robots.
            <br />
            Leyendas que se transforman.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-neutral-300">
            Nemesis Prime, Ironhide, Bumblebee y Sideswipe, con el detalle de las películas y el videojuego.
          </p>
          <Link href="/coleccion/transformers" className="btn w-fit bg-white text-black hover:bg-[#e5e5e5]">
            Ver Transformers
          </Link>
        </div>
      </section>

      {/* Mascota */}
      <section className="bg-accent text-white">
        <div className="grid items-center gap-8 px-4 py-14 md:grid-cols-2 md:px-12">
          <div className="relative mx-auto aspect-[1371/1148] w-full max-w-xl">
            <Image src="/brand/mascota-vistas.webp" alt="Mascota de Amazing Collections" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain" />
          </div>
          <div className="space-y-5">
            <p className="eyebrow text-white/70">La mascota de la tienda</p>
            <h2 className="text-2xl font-bold uppercase tracking-[0.12em] md:text-4xl">El guardián del multiverso</h2>
            <p className="max-w-md text-sm leading-relaxed text-white/85">
              Viaja entre universos buscando las mejores figuras para tu colección. Síguenos en Instagram y entérate
              primero de los nuevos lanzamientos.
            </p>
            <a href={store.instagram} target="_blank" rel="noopener noreferrer" className="btn w-fit bg-white text-black hover:bg-[#e5e5e5]">
              <InstagramIcon className="h-4 w-4" /> {store.instagramHandle}
            </a>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="grid px-4 pt-12 md:grid-cols-3 md:gap-8 md:px-12 md:pt-16">
        {[
          ["M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "Envíos a toda Colombia", "Te confirmamos el costo y la guía por WhatsApp."],
          ["M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2", "Paga con Nequi, Bancolombia o Bre-B", "Escanea el QR, sube tu comprobante y listo."],
          ["M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z", "Asesoría personalizada", `Escríbenos al ${store.whatsappDisplay} y te ayudamos.`],
        ].map(([icon, title, text]) => (
          <div key={title} className="flex items-center gap-4 border-b border-line py-5 last:border-b-0 md:flex-col md:border md:px-6 md:py-8 md:text-center md:last:border-b">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" className="h-8 w-8 shrink-0" aria-hidden>
              <path d={icon} />
            </svg>
            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-[0.16em] md:tracking-[0.2em]">{title}</h3>
              <p className="mt-1 text-[13px] text-muted md:mt-2 md:text-sm">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

/** Hasta 8 productos (2 filas de 4), recortando a filas completas cuando hay 4 o más. */
function shelf(list: Product[]) {
  const n = Math.min(8, list.length);
  return list.slice(0, n >= 4 ? n - (n % 4) : n);
}

/** Vitrina de borde a borde como la de Mattelsa: título a la izquierda, "Ver todo" a la derecha y la cuadrícula de 4. */
function Shelf({ eyebrow, title, href, products, className = "" }: { eyebrow: string; title: string; href: string; products: Product[]; className?: string }) {
  if (products.length === 0) return null;
  return (
    <section className={className}>
      <div className="mb-4 flex items-end justify-between px-4 md:mb-5 md:px-12">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-1 text-base font-bold uppercase tracking-[0.2em] md:text-lg">{title}</h2>
        </div>
        <Link href={href} className="text-[11px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4">
          Ver todo
        </Link>
      </div>
      <div className="px-1">
        <ProductGrid products={products} variant="shelf" />
      </div>
    </section>
  );
}
