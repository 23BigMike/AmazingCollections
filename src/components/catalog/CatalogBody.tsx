"use client";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";
import MobileFilters from "./MobileFilters";

const KEY = "catalog-dense";

/**
 * Barra "VER ■■□ … Filtrar" y cuadrícula del catálogo, como la de Mattelsa.
 * "VER" cambia entre la vista normal (4 columnas / 2 en celular) y la compacta
 * (6 columnas / 3 en celular, solo fotos). La elección se recuerda en el navegador.
 */
export default function CatalogBody({ products, panel, active, chips }: { products: Product[]; panel: React.ReactNode; active: number; chips?: React.ReactNode }) {
  const [dense, setDense] = useState(false);

  useEffect(() => {
    // Se lee después de montar para no romper la hidratación (en el servidor no hay localStorage).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (localStorage.getItem(KEY) === "1") setDense(true);
  }, []);

  const toggle = () => {
    const next = !dense;
    setDense(next);
    localStorage.setItem(KEY, next ? "1" : "0");
  };

  return (
    <>
      <div className="flex items-center justify-between px-4 pb-5 pt-6 md:px-6 md:pb-6 md:pt-8">
        <button type="button" onClick={toggle} className="flex items-center gap-2 md:gap-3" aria-label={dense ? "Ver fotos más grandes" : "Ver más productos por fila"}>
          <span className="text-[11px] uppercase md:text-xs">Ver</span>
          <span className="flex items-center gap-0.5">
            <span className="h-2 w-2 border border-ink bg-ink" />
            <span className="h-2 w-2 border border-ink bg-ink" />
            <span className={`h-2 w-2 border border-ink ${dense ? "bg-ink" : ""}`} />
          </span>
        </button>
        <MobileFilters active={active}>{panel}</MobileFilters>
      </div>

      {chips}

      {products.length === 0 ? (
        <p className="py-20 text-center text-sm text-muted">No encontramos productos con esos filtros.</p>
      ) : (
        <div className={`grid gap-x-px px-1.5 ${dense ? "grid-cols-3 gap-y-px lg:grid-cols-6" : "grid-cols-2 gap-y-8 lg:grid-cols-4"}`}>
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} variant="shelf" hideInfo={dense} />
          ))}
        </div>
      )}
    </>
  );
}
