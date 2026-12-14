"use client";
import { useState } from "react";
import { formatCOP } from "@/lib/format";

export type Day = { date: string; label: string; total: number; orders: number };

const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString("es-CO", { maximumFractionDigits: 1 })} M` : n >= 1000 ? `${Math.round(n / 1000)} mil` : String(n);

/** Escala "redonda" para el eje: 1, 2 o 5 × 10ⁿ. */
function niceMax(v: number) {
  if (v <= 0) return 100_000;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

/** Ventas verificadas por día. Una sola serie: barras finas, detalle al pasar el mouse y tabla para lectores de pantalla. */
export default function SalesChart({ days }: { days: Day[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...days.map((d) => d.total)));
  const ticks = [max, max / 2, 0];
  const empty = days.every((d) => d.total === 0);
  const h = hover != null ? days[hover] : null;

  return (
    <div>
      <div className="relative flex h-56 gap-3">
        {/* Eje Y */}
        <div className="flex w-12 shrink-0 flex-col justify-between pb-6 text-right text-[11px] text-muted">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-1/2">{compact(t)}</span>
          ))}
        </div>

        <div className="relative flex-1">
          {/* Líneas guía */}
          <div className="pointer-events-none absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between">
            {ticks.map((t) => (
              <span key={t} className="h-px w-full bg-line" />
            ))}
          </div>

          {/* Barras */}
          <div className="absolute inset-x-0 bottom-6 top-0 flex items-end gap-0.5" onMouseLeave={() => setHover(null)}>
            {days.map((d, i) => (
              <button
                key={d.date}
                type="button"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="flex h-full min-w-0 flex-1 items-end justify-center outline-none"
                aria-label={`${d.label}: ${formatCOP(d.total)}, ${d.orders} pedidos`}
              >
                <span
                  className={`block w-full max-w-6 rounded-t-[4px] transition-opacity ${
                    d.total > 0 ? "bg-[#5217e5] dark:bg-[#8b6cf0]" : ""
                  } ${hover != null && hover !== i ? "opacity-40" : ""}`}
                  style={{ height: d.total > 0 ? `max(2px, ${(d.total / max) * 100}%)` : 0 }}
                />
              </button>
            ))}
          </div>

          {/* Fechas */}
          <div className="absolute inset-x-0 bottom-0 flex justify-between text-[11px] text-muted">
            <span>{days[0]?.label}</span>
            <span>{days[Math.floor(days.length / 2)]?.label}</span>
            <span>{days[days.length - 1]?.label}</span>
          </div>

          {/* Detalle al pasar el mouse */}
          {h && hover != null && (
            <div
              className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-paper px-3 py-2 text-xs shadow-lg"
              style={{ left: `${((hover + 0.5) / days.length) * 100}%` }}
            >
              <p className="text-muted">{h.label}</p>
              <p className="mt-0.5 font-semibold">{formatCOP(h.total)}</p>
              <p className="text-muted">{h.orders} {h.orders === 1 ? "pedido" : "pedidos"}</p>
            </div>
          )}

          {empty && (
            <p className="absolute inset-0 flex items-center justify-center pb-6 text-sm text-muted">Aún no hay ventas verificadas en estos días.</p>
          )}
        </div>
      </div>

      <table className="sr-only">
        <caption>Ventas verificadas por día</caption>
        <thead>
          <tr><th>Día</th><th>Ventas</th><th>Pedidos</th></tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}><td>{d.label}</td><td>{formatCOP(d.total)}</td><td>{d.orders}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
