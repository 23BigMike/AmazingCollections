import Image from "next/image";
import Link from "next/link";
import { categories, store, whatsappLink } from "@/config/store";
import { InstagramIcon, WhatsAppIcon } from "./icons";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-transparent bg-black text-white md:mt-24 dark:border-line">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-5 py-12 md:grid-cols-4 md:gap-12 md:px-8 md:py-16">
        <div className="col-span-2 flex justify-center border-b border-white/10 pb-8 md:col-span-1 md:block md:border-0 md:pb-0">
          <Image src="/brand/logo-slogan-white.png" alt={store.name} width={220} height={110} className="h-auto w-40 md:w-48" />
        </div>
        <div>
          <h3 className="mb-5 text-[11px] font-bold uppercase tracking-[0.24em] text-neutral-400">Colecciones</h3>
          <ul className="space-y-3 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/coleccion/${c.slug}`} className="hover:underline">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-5 text-[11px] font-bold uppercase tracking-[0.24em] text-neutral-400">Ayuda</h3>
          <ul className="space-y-3 text-sm">
            <li><Link href="/pedido" className="hover:underline">Consultar mi pedido</Link></li>
            <li><Link href="/cuenta" className="hover:underline">Mi cuenta</Link></li>
            <li><Link href="/envios-y-cambios" className="hover:underline">Envíos y cambios</Link></li>
            <li><Link href="/politica-de-privacidad" className="hover:underline">Política de privacidad</Link></li>
          </ul>
        </div>
        <div className="col-span-2 border-t border-white/10 pt-8 md:col-span-1 md:border-0 md:pt-0">
          <h3 className="mb-5 text-[11px] font-bold uppercase tracking-[0.24em] text-neutral-400">Contáctanos</h3>
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm md:block md:space-y-3">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:underline">
                <WhatsAppIcon className="h-4 w-4" /> {store.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={store.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:underline">
                <InstagramIcon className="h-4 w-4" /> {store.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-6 text-center text-[11px] uppercase tracking-[0.2em] text-neutral-500">
        © {new Date().getFullYear()} {store.name} · Colombia
      </div>
    </footer>
  );
}
