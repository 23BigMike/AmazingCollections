"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { categories, store } from "@/config/store";
import { cartCount, useCart, useMounted } from "@/store/cart";
import ThemeToggle from "./ThemeToggle";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from "./icons";

export default function Header() {
  const pathname = usePathname();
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
      <div className="bg-black px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-white dark:border-b dark:border-line">
        {store.announcement}
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20 md:px-8">
          <div className="flex flex-1 items-center gap-6">
            <button className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Abrir menú">
              <MenuIcon className="h-6 w-6" />
            </button>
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
            <Image src="/brand/logo-black.png" alt={store.name} width={150} height={60} priority className="h-11 w-auto md:h-14 dark:hidden" />
            <Image src="/brand/logo-white.png" alt={store.name} width={150} height={60} priority className="hidden h-11 w-auto md:h-14 dark:block" />
          </Link>

          <div className="flex flex-1 items-center justify-end gap-4 md:gap-5">
            <ThemeToggle />
            <button onClick={() => setSearchPath(searchOpen ? null : pathname)} aria-label="Buscar">
              <SearchIcon />
            </button>
            <Link href="/cuenta" aria-label="Mi cuenta">
              <UserIcon />
            </Link>
            <button onClick={() => setOpen(true)} aria-label="Abrir carrito" className="relative">
              <BagIcon />
              {count > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-paper">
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
          className={`absolute inset-y-0 left-0 flex w-[82%] max-w-sm flex-col bg-paper transition-transform duration-300 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-line p-4">
            <Image src="/brand/logo-black.png" alt={store.name} width={110} height={44} className="h-10 w-auto dark:hidden" />
            <Image src="/brand/logo-white.png" alt={store.name} width={110} height={44} className="hidden h-10 w-auto dark:block" />
            <button onClick={() => setMenuOpen(false)} aria-label="Cerrar menú">
              <CloseIcon className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex flex-col">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="border-b border-line px-5 py-4 text-sm font-semibold uppercase tracking-[0.16em]">
                {n.label}
              </Link>
            ))}
            <Link href="/cuenta" className="border-b border-line px-5 py-4 text-sm font-semibold uppercase tracking-[0.16em]">
              Mi cuenta
            </Link>
            <Link href="/pedido" className="border-b border-line px-5 py-4 text-sm font-semibold uppercase tracking-[0.16em]">
              Consultar mi pedido
            </Link>
          </nav>
        </aside>
      </div>
    </>
  );
}
