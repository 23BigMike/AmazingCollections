import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, hasSecondStep } from "@/lib/auth";
import { safeNext } from "@/lib/redirect";
import TwoStepForm from "./TwoStepForm";

export const metadata: Metadata = { title: "Verificación en dos pasos", robots: { index: false } };

// Segundo paso del superadministrador: un código de 6 dígitos que llega a su correo.
export default async function VerificacionPage({ searchParams }: PageProps<"/cuenta/verificacion">) {
  const { next: raw } = await searchParams;
  const next = safeNext(typeof raw === "string" ? raw : null, "/admin");
  const { user, profile } = await getSession();
  if (!user) redirect(`/cuenta/ingresar?next=${encodeURIComponent(next)}`);
  if (profile?.role !== "superadmin") redirect("/cuenta");
  if (await hasSecondStep()) redirect(next);

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <TwoStepForm email={user.email ?? ""} next={next} />
    </div>
  );
}
