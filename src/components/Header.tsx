"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { categories, store, whatsappLink } from "@/config/store";
import { cartCount, useCart, useMounted } from "@/store/cart";
import ThemeToggle from "./ThemeToggle";
import { BagIcon, ChevronIcon, CloseIcon, InstagramIcon, MenuIcon, SearchIcon, UserIcon, WhatsAppIcon } from "./icons";

export default function Header() {
  const pathname = usePathname();
  // "Mi cuenta" recuerda la página actual: si hay que ingresar, al terminar se vuelve aquí.
  const accountHref = pathname.startsWith("/cuenta") ? "/cuenta" : `/cuenta?desde=${encodeURIComponent(pathname)}`;
  const router = useRouter();
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  // Menú y buscador se guardan con la ruta en la que se abrieron: al navegar se cierran solos.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [searchPath, setSearchPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const searchOpen = searchPath === pathname;
  const setMenuOpen = (open: boolean) => setMenuPath(open ? pathname : null);
  const [query, setQuery] = useState("");
  const mounted = useMounted();

  const count = mounted ? cartCount(items) : 0;
  const nav = [{ href: "/tienda", label: "Ver todo" }, ...categories.map((c) => ({ href: `/coleccion/${c.slug}`, label: c.name }))];

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearchPath(null);
    if (query.trim()) router.push(`/tienda?buscar=${encodeURIComponent(query.trim())}`);
  }

  return (
    <>
      <div className="bg-black px-4 py-2 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-white sm:text-[11px] sm:tracking-[0.2em] dark:border-b dark:border-line">
        <span className="sm:hidden">{store.announcement.split(" · ")[0]}</span>
        <span className="hidden sm:inline">{store.announcement}</span>
      </div>
      <header className="sticky top-0 z-40 bg-accent text-white shadow-[0_1px_0_rgba(255,255,255,0.08)]">
        <div className="flex h-16 items-center justify-between gap-4 px-4 md:h-20 md:px-12">
          <div className="flex flex-1 items-center gap-6">
            <div className="flex items-center gap-4 lg:hidden">
              <button onClick={() => setMenuOpen(true)} aria-label="Abrir menú">
                <MenuIcon className="h-6 w-6" />
              </button>
              <button onClick={() => setSearchPath(searchOpen ? null : pathname)} aria-label="Buscar">
                <SearchIcon />
              </button>
            </div>
            <nav className="hidden items-center gap-6 lg:flex">
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.16em] transition hover:opacity-60 ${
                    pathname === n.href ? "underline underline-offset-8" : ""
                  }`}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link href="/" aria-label={`${store.name} — inicio`} className="shrink-0">
            <Image src="/brand/mascota-logo.png" alt={store.name} width={106} height={120} priority className="h-[52px] w-auto transition duration-300 hover:-rotate-6 hover:scale-105 md:h-[68px]" />
          </Link>

          <div className="flex flex-1 items-center justify-end gap-4 md:gap-5">
            <ThemeToggle className="hidden lg:block" />
            <button onClick={() => setSearchPath(searchOpen ? null : pathname)} aria-label="Buscar" className="hidden lg:block">
              <SearchIcon />
            </button>
            <Link href={accountHref} aria-label="Mi cuenta">
              <UserIcon />
            </Link>
            <button onClick={() => setOpen(true)} aria-label="Abrir carrito" className="relative">
              <BagIcon />
              {count > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-accent">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <form onSubmit={submitSearch} className="border-t border-line bg-paper px-4 py-4 md:px-8">
            <div className="mx-auto flex max-w-3xl items-center gap-3">
              <SearchIcon className="h-5 w-5 text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Busca tu personaje: Spider-Man, Batman, Bumblebee…"
                className="w-full bg-transparent py-2 text-sm outline-none"
              />
              <button className="btn-dark px-5 py-2.5">Buscar</button>
            </div>
          </form>
        )}
      </header>

      {/* Menú móvil */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`}>
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity ${menuOpen ? "opacity-100" : "opacity-0"}`}
          onClick={() => setMenuOpen(false)}
        />
        <aside
          className={`absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-paper transition-transform duration-300 ${
            menuOpen ? "translate-x-0" : "invisible -translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between bg-accent px-5 py-3 text-white">
            <Image src="/brand/mascota-logo.png" alt={store.name} width={53} height={60} className="h-12 w-auto" />
            <button onClick={() => setMenuOpen(false)} aria-label="Cerrar menú">
              <CloseIcon className="h-6 w-6" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <p className="px-5 pb-2 pt-6 text-[10px] font-bold uppercase tracking-[0.24em] text-muted">Tienda</p>
            <nav className="flex flex-col border-t border-line">
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`flex items-center justify-between border-b border-line px-5 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] ${pathname === n.href ? "bg-mist" : ""}`}
                >
                  {n.label}
                  <ChevronIcon className="h-4 w-4 text-muted" />
                </Link>
              ))}
            </nav>
            <p className="px-5 pb-2 pt-8 text-[10px] font-bold uppercase tracking-[0.24em] text-muted">Ayuda</p>
            <nav className="flex flex-col border-t border-line text-sm">
              {[
                [accountHref, "Mi cuenta"],
                ["/pedido", "Consultar mi pedido"],
                ["/envios-y-cambios", "Envíos y cambios"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="border-b border-line px-5 py-3.5">
                  {label}
                </Link>
              ))}
              <ThemeToggle withLabel className="flex w-full items-center justify-between border-b border-line px-5 py-3.5 text-left" />
            </nav>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-line p-4">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 border border-line py-3 text-[11px] font-semibold uppercase tracking-[0.12em]">
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp
            </a>
            <a href={store.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 border border-line py-3 text-[11px] font-semibold uppercase tracking-[0.12em]">
              <InstagramIcon className="h-4 w-4" /> Instagram
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
