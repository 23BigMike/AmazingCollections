import type { Metadata } from "next";
import Link from "next/link";
import { formatCOP, formatDate } from "@/lib/format";
import { requireSuperadmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Order, Profile } from "@/lib/types";
import { PageHeader, Stat, adminBtn, adminBtnLight, adminInput, td, th } from "../ui";

export const metadata: Metadata = { title: "Clientes" };

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type Customer = {
  email: string;
  name: string;
  phone: string;
  city: string;
  registered: boolean;
  orders: number;
  spent: number;
  last: string | null;
};

export default async function AdminCustomersPage({ searchParams }: PageProps<"/admin/clientes">) {
  await requireSuperadmin();
  const sp = await searchParams;
  const buscar = typeof sp.buscar === "string" ? sp.buscar.trim() : "";
  const supabase = await createClient();
  const [{ data: profiles }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("*").eq("role", "customer"),
    supabase.from("orders").select("email, customer_name, phone, city, total, status, created_at"),
  ]);

  // Une clientes registrados y compradores sin cuenta, usando el correo.
  const map = new Map<string, Customer>();
  for (const p of (profiles ?? []) as Profile[]) {
    map.set(p.email.toLowerCase(), {
      email: p.email,
      name: p.full_name ?? "—",
      phone: p.phone ?? "—",
      city: p.city ?? "—",
      registered: true,
      orders: 0,
      spent: 0,
      last: null,
    });
  }
  for (const o of (orders ?? []) as Pick<Order, "email" | "customer_name" | "phone" | "city" | "total" | "status" | "created_at">[]) {
    const key = o.email.toLowerCase();
    const c = map.get(key) ?? { email: o.email, name: o.customer_name, phone: o.phone, city: o.city, registered: false, orders: 0, spent: 0, last: null };
    c.orders += 1;
    if (o.status !== "cancelado" && o.status !== "pendiente") c.spent += o.total;
    if (!c.last || o.created_at > c.last) {
      c.last = o.created_at;
      c.name = o.customer_name;
      c.phone = o.phone;
      c.city = o.city;
    }
    map.set(key, c);
  }
  const everyone = [...map.values()].sort((a, b) => (b.last ?? "").localeCompare(a.last ?? ""));
  const customers = buscar
    ? everyone.filter((c) => normalize(`${c.name} ${c.email} ${c.phone} ${c.city}`).includes(normalize(buscar)))
    : everyone;
  const buyers = everyone.filter((c) => c.orders > 0);
  const repeat = buyers.filter((c) => c.orders > 1).length;
  const registered = everyone.filter((c) => c.registered).length;

  return (
    <div>
      <PageHeader title="Clientes" subtitle="Une las cuentas registradas y quienes compraron sin cuenta, usando el correo." />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat label="Clientes" value={String(everyone.length)} />
        <Stat label="Con cuenta" value={String(registered)} hint={`${everyone.length - registered} compraron sin cuenta`} />
        <Stat label="Han comprado" value={String(buyers.length)} />
        <Stat label="Repiten compra" value={String(repeat)} hint={buyers.length ? `${Math.round((repeat / buyers.length) * 100)} % de los compradores` : undefined} />
      </div>

      <form className="mb-4 flex gap-2" action="/admin/clientes">
        <input name="buscar" defaultValue={buscar} placeholder="Buscar por nombre, correo, celular o ciudad" className={`${adminInput} max-w-md`} />
        <button className={adminBtn}>Buscar</button>
        {buscar && <Link href="/admin/clientes" className={adminBtnLight}>Limpiar</Link>}
      </form>

      <div className="overflow-hidden rounded-lg border border-line bg-paper">
        {customers.length === 0 ? (
          <p className="px-4 py-16 text-center text-sm text-muted">{buscar ? "No hay clientes con esa búsqueda." : "Todavía no hay clientes."}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Cliente</th>
                  <th className={th}>Celular</th>
                  <th className={th}>Ciudad</th>
                  <th className={`${th} text-right`}>Pedidos</th>
                  <th className={`${th} text-right`}>Total comprado</th>
                  <th className={th}>Último pedido</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {customers.map((c) => (
                  <tr key={c.email} className="hover:bg-mist/60">
                    <td className={td}>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-muted">
                        {c.email}
                        <span className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${c.registered ? "bg-green-100 text-green-900 dark:bg-green-500/20 dark:text-green-200" : "bg-mist"}`}>
                          {c.registered ? "Con cuenta" : "Sin cuenta"}
                        </span>
                      </p>
                    </td>
                    <td className={`${td} text-xs`}>
                      {c.phone !== "—" ? (
                        <a href={`https://wa.me/57${c.phone.replace(/\D/g, "").slice(-10)}`} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">{c.phone}</a>
                      ) : "—"}
                    </td>
                    <td className={`${td} text-xs`}>{c.city}</td>
                    <td className={`${td} text-right`}>
                      {c.orders > 0 ? (
                        <Link href={`/admin/pedidos?buscar=${encodeURIComponent(c.email)}`} className="font-medium underline-offset-4 hover:underline">{c.orders}</Link>
                      ) : (
                        <span className="text-muted">0</span>
                      )}
                    </td>
                    <td className={`${td} text-right font-semibold`}>{formatCOP(c.spent)}</td>
                    <td className={`${td} whitespace-nowrap text-xs text-muted`}>{c.last ? formatDate(c.last) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">El total comprado cuenta solo pedidos con pago verificado.</p>
    </div>
  );
}
