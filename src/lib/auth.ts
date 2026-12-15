import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function getSession() {
  if (!isSupabaseConfigured) return { user: null, profile: null };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return { user, profile: (profile as Profile) ?? null };
}

/** Identificador de la sesión actual, tomado del token ya verificado. Cambia en cada ingreso. */
export async function getSessionId() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.session_id ?? null;
}

/** true si en esta sesión ya se escribió el código que llega al correo (dura 30 días). */
export async function hasSecondStep() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims.session_id) return false;
  const { data: ok, error } = await createAdminClient().rpc("admin_session_ok", {
    p_user: data.claims.sub,
    p_session: data.claims.session_id,
  });
  if (error) console.error("No se pudo revisar la verificación en dos pasos", error.message);
  return ok === true;
}

/**
 * Corta la ejecución si quien llama no es el superadministrador con la verificación en dos pasos hecha.
 * La base de datos exige lo mismo en is_superadmin() (ver supabase/schema.sql).
 */
export async function requireSuperadmin() {
  const session = await getSession();
  if (!session.user) redirect("/cuenta/ingresar?next=/admin");
  if (session.profile?.role !== "superadmin") redirect("/cuenta");
  if (!(await hasSecondStep())) redirect("/cuenta/verificacion?next=/admin");
  return session;
}
