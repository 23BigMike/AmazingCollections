import { formatCOP, formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Order, Profile } from "@/lib/types";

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

export default async function AdminCustomersPage() {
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
  const customers = [...map.values()].sort((a, b) => (b.last ?? "").localeCompare(a.last ?? ""));

  return (
    <div>
      <h1 className="text-xl font-bold uppercase tracking-[0.16em]">Clientes</h1>
      <p className="mb-6 mt-1 text-sm text-muted">{customers.length} clientes · el total comprado cuenta solo pedidos con pago verificado.</p>
      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-mist text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="p-3">Cliente</th>
              <th className="p-3">Celular</th>
              <th className="p-3">Ciudad</th>
              <th className="p-3 text-right">Pedidos</th>
              <th className="p-3 text-right">Total comprado</th>
              <th className="p-3">Último pedido</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {customers.map((c) => (
              <tr key={c.email}>
                <td className="p-3">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted">{c.email} {c.registered ? "· con cuenta" : "· sin cuenta"}</p>
                </td>
                <td className="p-3 text-xs">{c.phone}</td>
                <td className="p-3 text-xs">{c.city}</td>
                <td className="p-3 text-right">{c.orders}</td>
                <td className="p-3 text-right">{formatCOP(c.spent)}</td>
                <td className="p-3 text-xs text-muted">{c.last ? formatDate(c.last) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
