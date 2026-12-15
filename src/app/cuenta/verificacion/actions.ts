"use server";
import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession, getSessionId } from "@/lib/auth";
import { sendAdminCodeEmail } from "@/lib/email";
import { fingerprint, rateLimit } from "@/lib/rate-limit";
import { safeNext } from "@/lib/redirect";
import { createAdminClient } from "@/lib/supabase/server";

export type CodeState = { sent: boolean; error?: string; info?: string };

async function currentAdmin() {
  const [{ user, profile }, sessionId] = await Promise.all([getSession(), getSessionId()]);
  if (!user?.email || !sessionId) redirect("/cuenta/ingresar?next=/admin");
  if (profile?.role !== "superadmin") redirect("/cuenta");
  return { userId: user.id, email: user.email, sessionId };
}

// El código solo sirve para la sesión que lo pidió.
const hash = (sessionId: string, code: string) => fingerprint(`codigo:${sessionId}:${code}`);

export async function adminCode(prev: CodeState, form: FormData): Promise<CodeState> {
  const { userId, email, sessionId } = await currentAdmin();
  const admin = createAdminClient();

  if (form.get("intent") === "enviar") {
    // Se revisa antes de contar: sin la clave no sale ningún correo y el intento no debe gastar el límite.
    if (!process.env.RESEND_API_KEY) return { ...prev, error: "Falta configurar RESEND_API_KEY para enviar el código." };
    const recent = await rateLimit("codigo-sesion", sessionId, 1, 45);
    if (recent === "sin-servicio") return { ...prev, error: "Falta ejecutar en Supabase el SQL de la verificación en dos pasos." };
    if (recent === "limite") return { sent: true, error: "Acabamos de enviarte un código. Espera un minuto para pedir otro." };
    if ((await rateLimit("codigo-cuenta", userId, 6, 3600)) !== "ok") {
      return { ...prev, error: "Se pidieron demasiados códigos. Espera una hora e intenta de nuevo." };
    }
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const { error } = await admin.from("admin_codes").insert({ user_id: userId, session_id: sessionId, code_hash: hash(sessionId, code) });
    if (error) {
      console.error("No se pudo guardar el código", error.message);
      return { ...prev, error: "No pudimos crear el código. Intenta de nuevo." };
    }
    const result = await sendAdminCodeEmail(email, code);
    if (!result.ok) return { ...prev, error: "No pudimos enviar el correo. Intenta de nuevo en un minuto." };
    return { sent: true, info: "Código enviado. Si no lo ves, revisa la carpeta de spam." };
  }

  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { sent: true, error: "Escribe los 6 números del código." };
  const { data, error } = await admin.rpc("check_admin_code", { p_user: userId, p_session: sessionId, p_hash: hash(sessionId, code) });
  if (error) {
    console.error("No se pudo revisar el código", error.message);
    return { sent: true, error: "No pudimos verificar el código. Intenta de nuevo." };
  }
  if (data === "vencido") return { sent: true, error: "El código venció o tuvo demasiados intentos. Pide uno nuevo." };
  if (data !== "ok") return { sent: true, error: "El código no es correcto. Usa el del correo más reciente." };
  revalidatePath("/admin", "layout");
  redirect(safeNext(String(form.get("next") ?? ""), "/admin"));
}
