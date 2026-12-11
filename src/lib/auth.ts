import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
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

/** Corta la ejecución si quien llama no es el superadministrador. */
export async function requireSuperadmin() {
  const session = await getSession();
  if (!session.user) redirect("/cuenta/ingresar?next=/admin");
  if (session.profile?.role !== "superadmin") redirect("/cuenta");
  return session;
}
