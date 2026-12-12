import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { statusLabel } from "@/config/store";
import { getSession } from "@/lib/auth";
import { formatCOP, formatDate } from "@/lib/format";
import OrderTimeline from "@/components/OrderTimeline";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { signOut } from "./actions";
import ProfileForm from "./ProfileForm";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false } };

export default async function CuentaPage() {
  const { user, profile } = await getSession();
  if (!user) redirect("/cuenta/ingresar");
  // Pedidos hechos sin cuenta con este mismo correo: se asignan a la cuenta (solo si el correo está confirmado).
  if (user.email && user.email_confirmed_at) {
    await createAdminClient()
      .from("orders")
      .update({ user_id: user.id })
      .is("user_id", null)
      .eq("email", user.email.toLowerCase());
  }
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
  const orders = (data ?? []) as Order[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">Mi cuenta</p>
          <h1 className="mt-1 text-2xl font-bold uppercase tracking-[0.14em]">Hola{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}</h1>
          <p className="mt-1 text-sm text-muted">{user.email}</p>
        </div>
        <div className="flex gap-3">
          {profile?.role === "superadmin" && (
            <Link href="/admin" className="btn-dark">Panel de administrador</Link>
          )}
          <form action={signOut}>
            <button className="btn-light">Cerrar sesión</button>
          </form>
        </div>
      </div>

      <section className="mb-14">
        <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.2em]">Mis pedidos</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-muted">
            Aún no tienes pedidos. <Link href="/tienda" className="underline">Ir a la tienda</Link>
          </p>
        ) : (
          <div className="divide-y divide-line border border-line">
            {orders.map((o, idx) => (
              <details key={o.id} open={idx === 0} className="group p-4 text-sm">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">Pedido #{o.order_number}</p>
                    <p className="text-xs text-muted">{formatDate(o.created_at)} · {o.items.reduce((n, i) => n + i.quantity, 0)} productos</p>
                  </div>
                  <span className="bg-mist px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">{statusLabel(o.status)}</span>
                  <span className="font-semibold">{formatCOP(o.total)}</span>
                </summary>
                <div className="mt-5 space-y-4 border-t border-line pt-5">
                  <OrderTimeline status={o.status} />
                  <ul className="text-xs text-muted">
                    {o.items.map((i) => (
                      <li key={i.product_id}>{i.name} × {i.quantity}</li>
                    ))}
                  </ul>
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.2em]">Mis datos de envío</h2>
        <ProfileForm profile={profile} />
      </section>
    </div>
  );
}
