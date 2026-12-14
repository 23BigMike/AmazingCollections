import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { store } from "@/config/store";
import { requireSuperadmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../cuenta/actions";
import AdminNav from "./AdminNav";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel" }, robots: { index: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { user } = await requireSuperadmin();
  const supabase = await createClient();
  const { count } = await supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pendiente");
  const pending = count ?? 0;

  const brand = (
    <Link href="/admin" className="flex items-center gap-2.5">
      <Image src="/brand/mascota-logo.png" alt="" width={53} height={60} className="h-8 w-auto" />
      <span className="leading-tight">
        <span className="block text-[13px] font-bold uppercase tracking-[0.12em]">{store.name}</span>
        <span className="block text-[10px] uppercase tracking-[0.2em] text-white/60">Panel</span>
      </span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-mist lg:flex">
      {/* Barra lateral (computador) */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-accent px-3 py-5 text-white lg:flex">
        <div className="mb-8 px-2">{brand}</div>
        <AdminNav pending={pending} />
        <div className="mt-auto space-y-1 border-t border-white/15 pt-4 text-[13px]">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 text-white/70 hover:bg-white/10 hover:text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-[18px] w-[18px]" aria-hidden><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" /></svg>
            Ver tienda
          </Link>
          <ThemeToggle withLabel className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-white/70 hover:bg-white/10 hover:text-white [&_svg]:h-[18px] [&_svg]:w-[18px]" />
          <form action={signOut}>
            <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-white/70 hover:bg-white/10 hover:text-white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-[18px] w-[18px]" aria-hidden><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" /></svg>
              Cerrar sesión
            </button>
          </form>
          <p className="truncate px-3 pt-2 text-[11px] text-white/50" title={user.email}>{user.email}</p>
        </div>
      </aside>

      {/* Encabezado (celular) */}
      <header className="sticky top-0 z-30 bg-accent text-white lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          {brand}
          <div className="flex items-center gap-3 text-[12px]">
            <Link href="/" target="_blank" className="text-white/80">Ver tienda</Link>
            <form action={signOut}>
              <button className="text-white/80">Salir</button>
            </form>
          </div>
        </div>
        <AdminNav pending={pending} mobile />
      </header>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
