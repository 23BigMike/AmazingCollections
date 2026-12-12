import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { InstagramIcon } from "@/components/icons";
import { categories, store } from "@/config/store";
import { getProducts } from "@/lib/products";

const categoryImages: Record<string, string> = {
  marvel: "/products/iron-man-mark-iii-marvel-legends/01.webp",
  dc: "/products/batman-arkham-knight-dc-multiverse-mcfarlane/01.webp",
  transformers: "/products/nemesis-prime-studio-series/01.webp",
  funko: "/products/funko-pop-symbiote-suit-spider-man-1444/01.webp",
};

export default async function Home() {
  const featured = await getProducts({ featured: true });

  return (
    <>
      {/* Banner principal */}
      <section className="relative overflow-hidden bg-black text-white">
        {/* Brillo suave detrás del banner */}
        <div className="pointer-events-none absolute -right-40 top-1/2 h-[520px] w-[720px] -translate-y-1/2 rounded-full bg-[#5865a8]/25 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 md:px-8 md:py-16 lg:grid-cols-[1fr_1.55fr] lg:gap-14">
          <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
            <Image
              src="/brand/logo-slogan-white.png"
              alt={store.name}
              width={420}
              height={210}
              priority
              className="h-auto w-56 md:w-72 lg:w-80"
            />
            <div className="my-6 h-px w-16 bg-white/30" />
            <p className="max-w-sm text-sm leading-relaxed text-neutral-300">
              Figuras de colección originales de Marvel Legends, McFarlane Toys, S.H.Figuarts, Transformers y más.
              Envíos a toda Colombia.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link href="/tienda" className="btn bg-white text-black hover:bg-[#e5e5e5]">
                Comprar ahora
              </Link>
              <Link href="#colecciones" className="btn border border-white/60 text-white hover:border-white hover:bg-white hover:text-black">
                Ver colecciones
              </Link>
            </div>
          </div>

          <Link
            href="/tienda"
            aria-label="Ver la tienda"
            className="group relative order-1 block aspect-[16/9] w-full overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 lg:order-2"
          >
            <Image
              src="/brand/banner-principal.webp"
              alt="Marvel Legends, McFarlane Toys, S.H.Figuarts y Hot Wheels en Amazing Collections"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover transition duration-700 group-hover:scale-[1.02]"
            />
          </Link>
        </div>
      </section>

      {/* Colecciones */}
      <section id="colecciones" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-8">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-lg font-bold uppercase tracking-[0.2em] md:text-xl">Colecciones</h2>
          <Link href="/tienda" className="text-[11px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4">
            Ver todo
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {categories.map((c) => (
            <Link key={c.slug} href={`/coleccion/${c.slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-tile">
              <Image
                src={categoryImages[c.slug]}
                alt={c.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-contain p-6 mix-blend-multiply transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-16">
                <h3 className="text-base font-bold uppercase tracking-[0.2em] text-white md:text-lg">{c.name}</h3>
                <span className="mt-1 inline-block text-[11px] uppercase tracking-[0.18em] text-white/80 underline underline-offset-4">
                  Comprar
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Destacados */}
      <section className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-8 text-center">
          <p className="eyebrow">Recién llegados</p>
          <h2 className="mt-2 text-lg font-bold uppercase tracking-[0.2em] md:text-xl">Lo más buscado</h2>
        </div>
        <ProductGrid products={featured.slice(0, 8)} />
        <div className="mt-12 text-center">
          <Link href="/tienda" className="btn-light">
            Ver toda la tienda
          </Link>
        </div>
      </section>

      {/* Banner Transformers */}
      <section className="mx-auto mt-20 grid max-w-7xl overflow-hidden md:grid-cols-2">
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
          <Link href="/coleccion/transformers" className="btn w-fit bg-paper text-ink hover:bg-neutral-200">
            Ver Transformers
          </Link>
        </div>
      </section>

      {/* Mascota */}
      <section className="mt-20 bg-accent text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 md:grid-cols-2 md:px-8">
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
            <a href={store.instagram} target="_blank" rel="noopener noreferrer" className="btn w-fit bg-paper text-ink hover:bg-neutral-200">
              <InstagramIcon className="h-4 w-4" /> {store.instagramHandle}
            </a>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="mx-auto grid max-w-7xl gap-8 px-4 pt-16 text-center md:grid-cols-3 md:px-8">
        {[
          ["Envíos a toda Colombia", "Te confirmamos el costo y la guía por WhatsApp."],
          ["Paga con Nequi o Bancolombia", "Escanea el QR, sube tu comprobante y listo."],
          ["Asesoría personalizada", `Escríbenos al ${store.whatsappDisplay} y te ayudamos.`],
        ].map(([title, text]) => (
          <div key={title} className="border border-line px-6 py-8">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.2em]">{title}</h3>
            <p className="mt-2 text-sm text-muted">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
