import type { Metadata } from "next";
import CheckoutForm from "./CheckoutForm";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };

export default async function CheckoutPage() {
  const { user, profile } = await getSession();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-14">
      <h1 className="mb-10 text-center text-2xl font-bold uppercase tracking-[0.2em]">Finalizar compra</h1>
      <CheckoutForm
        loggedIn={Boolean(user)}
        defaults={{
          customer_name: profile?.full_name ?? "",
          document_id: profile?.document_id ?? "",
          email: profile?.email ?? user?.email ?? "",
          phone: profile?.phone ?? "",
          department: profile?.department ?? "",
          city: profile?.city ?? "",
          address: profile?.address ?? "",
        }}
      />
    </div>
  );
}
