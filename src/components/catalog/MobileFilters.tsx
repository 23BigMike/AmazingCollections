"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CloseIcon } from "@/components/icons";

/** Botón "Filtrar" y panel lateral para celular. El panel se cierra solo al aplicar un filtro. */
export default function MobileFilters({ active, children }: { active: number; children: React.ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const url = `${pathname}?${params.toString()}`;
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === url;

  return (
    <>
      <button
        onClick={() => setOpenAt(url)}
        className="flex h-11 w-full items-center justify-center gap-2 border border-ink px-4 text-[11px] font-semibold uppercase tracking-[0.16em] lg:hidden"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-4 w-4" aria-hidden>
          <path d="M4 6h16M7 12h10M10 18h4" />
        </svg>
        Filtrar{active > 0 && ` (${active})`}
      </button>

      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div className={`absolute inset-0 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpenAt(null)} />
        <aside
          className={`absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-paper transition-transform duration-300 ${
            open ? "translate-x-0" : "invisible -translate-x-full"
          }`}
          aria-label="Filtros"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <span className="text-sm font-bold uppercase tracking-[0.2em]">Filtrar</span>
            <button onClick={() => setOpenAt(null)} aria-label="Cerrar filtros">
              <CloseIcon className="h-6 w-6" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-2">{children}</div>
        </aside>
      </div>
    </>
  );
}
