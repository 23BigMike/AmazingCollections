"use client";
import { usePathname } from "next/navigation";

/** Oculta lo propio de la tienda (menú, pie, carrito, WhatsApp) dentro del panel de administrador. */
export default function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return pathname.startsWith("/admin") ? null : children;
}
