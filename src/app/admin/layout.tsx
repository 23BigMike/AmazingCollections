import type { Metadata } from "next";
import Link from "next/link";
import { requireSuperadmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Administrador", robots: { index: false } };

const links = [
  { href: "/admin", label: "Pedidos" },
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/clientes", label: "Clientes" },
];

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { user } = await requireSuperadmin();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Panel de superadministrador</p>
          <p className="text-xs text-muted">{user.email}</p>
        </div>
        <nav className="flex gap-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="border border-line px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] hover:border-ink">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      {children}
    </div>
  );
}
