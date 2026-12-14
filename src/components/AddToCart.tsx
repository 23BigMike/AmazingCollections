"use client";
import { useState } from "react";
import { whatsappLink } from "@/config/store";
import { isAvailable } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useCart } from "@/store/cart";
import { WhatsAppIcon } from "./icons";

export default function AddToCart({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const available = isAvailable(product);
  const max = product.stock ?? 99;
  // El enlace hace que WhatsApp muestre la foto, el nombre y la descripción del producto.
  const url = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/producto/${product.slug}`;
  const ask = whatsappLink(`¡Hola! Me interesa este producto:\n*${product.name}*\n${url}\n\n¿Me das más información?`);

  return (
    <div className="space-y-3">
      {available ? (
        <>
          <div className="flex items-center gap-3">
            <span className="label mb-0">Cantidad</span>
            <div className="flex items-center border border-line">
              <button className="px-4 py-2" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Menos">−</button>
              <span className="w-10 text-center text-sm">{qty}</span>
              <button className="px-4 py-2" onClick={() => setQty(Math.min(max, qty + 1))} aria-label="Más">+</button>
            </div>
            {product.stock != null && product.stock <= 3 && (
              <span className="text-xs text-sale">¡Solo quedan {product.stock}!</span>
            )}
          </div>
          <button
            className="btn-dark w-full"
            onClick={() =>
              add(
                {
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: product.price!,
                  image: product.images[0] ?? null,
                  maxStock: product.stock,
                },
                qty,
              )
            }
          >
            Agregar al carrito
          </button>
        </>
      ) : (
        <button className="btn-dark w-full" disabled>
          {product.stock === 0 ? "Agotado" : "Precio próximamente"}
        </button>
      )}
      <a href={ask} target="_blank" rel="noopener noreferrer" className="btn-light w-full">
        <WhatsAppIcon className="h-4 w-4" /> Preguntar por WhatsApp
      </a>
    </div>
  );
}
