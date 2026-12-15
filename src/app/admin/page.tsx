import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { formatCOP, formatDate } from "@/lib/format";
import { requireSuperadmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Order, Product } from "@/lib/types";
import SalesChart, { type Day } from "./SalesChart";
import { Card, PageHeader, Stat } from "./ui";

export const metadata: Metadata = { title: "Resumen" };

// Ventas = pedidos con pago verificado (pagado, enviado o entregado).
const SOLD = ["pagado", "enviado", "entregado"];
const LOW_STOCK = 2;

// Hora actual (fuera del componente: el panel se calcula en cada visita).
const now = () => Date.now();

// Colombia no tiene horario de verano: siempre UTC−5.
const bogotaDay = (iso: string | Date) => new Date(new Date(iso).getTime() - 5 * 3600_000).toISOString().slice(0, 10);
const dayLabel = (key: string) =>
  new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${key}T00:00:00Z`));

export default async function AdminDashboard() {
  await requireSuperadmin();
  const supabase = await createClient();
  const since = new Date(now() - 62 * 86400_000).toISOString();
  const [{ data: recentRows }, { data: productRows }, { data: soldRows }, { data: openRows }] = await Promise.all([
    supabase.from("orders").select("*").gte("created_at", since).order("created_at", { ascending: false }),
    supabase.from("products").select("*").order("name"),
    supabase.from("orders").select("items, status").in("status", SOLD),
    // Pendientes de cualquier fecha: por revisar el pago o por enviar (los más antiguos primero).
    supabase.from("orders").select("*").in("status", ["pendiente", "pagado"]).order("created_at"),
  ]);
  const recent = (recentRows ?? []) as Order[];
  const products = (productRows ?? []) as Product[];

  // Este mes y el anterior (según el calendario de Colombia).
  const today = bogotaDay(new Date());
  const month = today.slice(0, 7);
  const prev = new Date(`${month}-01T00:00:00Z`);
  prev.setUTCMonth(prev.getUTCMonth() - 1);
  const prevMonth = prev.toISOString().slice(0, 7);

  const inMonth = (o: Order, m: string) => bogotaDay(o.created_at).startsWith(m);
  const soldThis = recent.filter((o) => SOLD.includes(o.status) && inMonth(o, month));
  const soldPrev = recent.filter((o) => SOLD.includes(o.status) && inMonth(o, prevMonth));
  const revenue = soldThis.reduce((n, o) => n + o.total, 0);
  const revenuePrev = soldPrev.reduce((n, o) => n + o.total, 0);
  const ordersThis = recent.filter((o) => o.status !== "cancelado" && inMonth(o, month)).length;
  const avg = soldThis.length ? Math.round(revenue / soldThis.length) : 0;

  const open = (openRows ?? []) as Order[];
  const pending = open.filter((o) => o.status === "pendiente");
  const toShip = open.filter((o) => o.status === "pagado");
  const pendingValue = pending.reduce((n, o) => n + o.total, 0);

  // Últimos 30 días.
  const days: Day[] = [];
  for (let i = 29; i >= 0; i--) {
    const key = bogotaDay(new Date(now() - i * 86400_000));
    days.push({ date: key, label: dayLabel(key), total: 0, orders: 0 });
  }
  const byDay = new Map(days.map((d) => [d.date, d]));
  for (const o of recent) {
    const d = byDay.get(bogotaDay(o.created_at));
    if (d && SOLD.includes(o.status)) {
      d.total += o.total;
      d.orders += 1;
    }
  }
  const total30 = days.reduce((n, d) => n + d.total, 0);

  // Más vendidos (todas las ventas verificadas).
  const units = new Map<string, { name: string; slug: string; image: string | null; qty: number; total: number }>();
  for (const o of (soldRows ?? []) as Pick<Order, "items" | "status">[]) {
    for (const i of o.items) {
      const u = units.get(i.product_id) ?? { name: i.name, slug: i.slug, image: i.image, qty: 0, total: 0 };
      u.qty += i.quantity;
      u.total += i.price * i.quantity;
      units.set(i.product_id, u);
    }
  }
  const top = [...units.entries()].sort((a, b) => b[1].qty - a[1].qty).slice(0, 5);

  const active = products.filter((p) => p.active);
  const soldOut = active.filter((p) => p.stock === 0);
  const low = active.filter((p) => p.stock != null && p.stock > 0 && p.stock <= LOW_STOCK);
  const noPrice = active.filter((p) => p.price == null);

  const change = revenuePrev > 0 ? Math.round(((revenue - revenuePrev) / revenuePrev) * 100) : null;
  const monthName = new Intl.DateTimeFormat("es-CO", { month: "long", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));

  return (
    <div className="space-y-6">
      <PageHeader title="Resumen" subtitle={`Así va la tienda en ${monthName}.`} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat
          label="Ventas del mes"
          value={formatCOP(revenue)}
          hint={change == null ? "Pagos verificados" : `${change >= 0 ? "+" : ""}${change} % frente al mes anterior`}
        />
        <Stat label="Pedidos del mes" value={String(ordersThis)} hint="Sin contar cancelados" />
        <Stat label="Ticket promedio" value={formatCOP(avg)} hint="Por pedido verificado" />
        <Stat
          label="Pagos por verificar"
          value={String(pending.length)}
          hint={pending.length ? `${formatCOP(pendingValue)} esperando revisión` : "Todo al día"}
          href="/admin/pedidos?estado=pendiente"
          tone={pending.length ? "warning" : undefined}
        />
      </div>

      <Card title="Ventas de los últimos 30 días" action={<span className="text-[13px] font-semibold">{formatCOP(total30)}</span>}>
        <SalesChart days={days} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Necesitan tu atención"
          action={<Link href="/admin/pedidos" className="text-xs text-muted hover:text-ink">Ver pedidos →</Link>}
          padded={false}
        >
          {pending.length + toShip.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No hay pedidos pendientes. ¡Todo al día!</p>
          ) : (
            <ul className="divide-y divide-line">
              {[...pending, ...toShip].slice(0, 8).map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/pedidos/${o.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-mist/60">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">#{o.order_number} · {o.customer_name}</p>
                      <p className="text-xs text-muted">
                        {o.status === "pendiente" ? "Revisar comprobante" : "Pago verificado: falta enviarlo"} · {formatDate(o.created_at)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold">{formatCOP(o.total)}</span>
                    <StatusBadge status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Inventario"
          action={<Link href="/admin/productos" className="text-xs text-muted hover:text-ink">Ver productos →</Link>}
          padded={false}
        >
          <ul className="divide-y divide-line text-sm">
            {[
              { label: "Agotados", n: soldOut.length, href: "/admin/productos?estado=agotado", note: "No se pueden comprar" },
              { label: `Quedan ${LOW_STOCK} o menos`, n: low.length, href: "/admin/productos?estado=pocas", note: "Conviene reponer" },
              { label: "Sin precio", n: noPrice.length, href: "/admin/productos?estado=sin-precio", note: "Salen como “Precio próximamente”" },
              { label: "Visibles en la tienda", n: active.length, href: "/admin/productos?estado=visible", note: `${products.length - active.length} ocultos` },
            ].map((r) => (
              <li key={r.label}>
                <Link href={r.href} className="flex items-center gap-3 px-5 py-3 hover:bg-mist/60">
                  <div className="flex-1">
                    <p className="font-medium">{r.label}</p>
                    <p className="text-xs text-muted">{r.note}</p>
                  </div>
                  <span className="text-lg font-bold">{r.n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Más vendidos" padded={false}>
        {top.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">Aquí verás tus productos más vendidos cuando verifiques los primeros pagos.</p>
        ) : (
          <ul className="divide-y divide-line">
            {top.map(([id, u], i) => (
              <li key={id} className="flex items-center gap-4 px-5 py-3 text-sm">
                <span className="w-4 text-muted">{i + 1}</span>
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded bg-tile">
                  {u.image && <Image src={u.image} alt="" fill sizes="44px" className="object-contain p-1 mix-blend-multiply" />}
                </div>
                <Link href={`/producto/${u.slug}`} target="_blank" className="min-w-0 flex-1 truncate font-medium hover:underline">{u.name}</Link>
                <span className="text-muted">{u.qty} und.</span>
                <span className="w-28 text-right font-semibold">{formatCOP(u.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
