"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const icons = {
  resumen: "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z",
  pedidos: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
  productos: "M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10",
  clientes: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c.8-3.5 3.6-6 7-6s6.2 2.5 7 6M16 3.5a4 4 0 0 1 0 7.5M18 15c2 .8 3.4 2.9 4 6",
} as const;

const links = [
  { href: "/admin", label: "Resumen", icon: icons.resumen },
  { href: "/admin/pedidos", label: "Pedidos", icon: icons.pedidos, badge: true },
  { href: "/admin/productos", label: "Productos", icon: icons.productos },
  { href: "/admin/clientes", label: "Clientes", icon: icons.clientes },
];

/** Menú del panel. `pending` = pagos por verificar (se muestra junto a "Pedidos"). */
export default function AdminNav({ pending, mobile = false }: { pending: number; mobile?: boolean }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  if (mobile) {
    return (
      <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-[13px] font-medium ${isActive(l.href) ? "bg-white/15 text-white" : "text-white/70"}`}
          >
            {l.label}
            {l.badge && pending > 0 && <span className="rounded-full bg-amber-400 px-1.5 text-[10px] font-bold text-black">{pending}</span>}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav className="space-y-1">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-medium transition ${
            isActive(l.href) ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" className="h-[18px] w-[18px]" aria-hidden>
            <path d={l.icon} />
          </svg>
          <span className="flex-1">{l.label}</span>
          {l.badge && pending > 0 && (
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-black" title="Pagos por verificar">
              {pending}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
