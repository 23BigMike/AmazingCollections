"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { store } from "@/config/store";
import { formatCOP } from "@/lib/format";
import { cartTotal, useCart, useMounted } from "@/store/cart";
import { CloseIcon } from "./icons";

export default function CartDrawer() {
  const { items: stored, open, setOpen, setQuantity, remove } = useCart();
  const mounted = useMounted();
  const items = mounted ? stored : [];
  const total = cartTotal(items);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
      <aside
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper transition-transform duration-300 ${
          open ? "translate-x-0 shadow-2xl" : "invisible translate-x-full"
        }`}
        role="dialog"
        aria-label="Carrito de compras"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-5">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Tu carrito</h2>
          <button onClick={() => setOpen(false)} aria-label="Cerrar carrito">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
            <Image src="/brand/mascota-frente.webp" alt="" width={140} height={120} className="rounded-full" />
            <p className="text-sm text-muted">Tu carrito está vacío.</p>
            <Link href="/tienda" onClick={() => setOpen(false)} className="btn-dark">
              Ver colección
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-4 py-5">
                  <Link href={`/producto/${item.slug}`} onClick={() => setOpen(false)} className="relative h-28 w-24 shrink-0 bg-tile">
                    {item.image && <Image src={item.image} alt={item.name} fill sizes="96px" className="object-contain p-1 mix-blend-multiply" />}
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <p className="text-[13px] font-semibold leading-snug">{item.name}</p>
                    <p className="mt-1 text-sm">{formatCOP(item.price)}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-line">
                        <button className="px-3 py-1.5" onClick={() => setQuantity(item.productId, item.quantity - 1)} aria-label="Quitar uno">
                          −
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button className="px-3 py-1.5" onClick={() => setQuantity(item.productId, item.quantity + 1)} aria-label="Agregar uno">
                          +
                        </button>
                      </div>
                      <button onClick={() => remove(item.productId)} className="text-[11px] uppercase tracking-widest text-muted underline">
                        Eliminar
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line p-5">
              <div className="flex justify-between text-sm font-semibold uppercase tracking-[0.14em]">
                <span>Subtotal</span>
                <span>{formatCOP(total)}</span>
              </div>
              <p className="mt-2 text-xs text-muted">{store.shippingNote}</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn-dark mt-5 w-full">
                Finalizar compra
              </Link>
              <button onClick={() => setOpen(false)} className="mt-3 w-full text-center text-[11px] uppercase tracking-[0.18em] underline">
                Seguir comprando
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
