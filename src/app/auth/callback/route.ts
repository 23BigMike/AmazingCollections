import { NextResponse, type NextRequest } from "next/server";
import { afterLogin, safeNext } from "@/lib/redirect";
import { createClient } from "@/lib/supabase/server";

// Enlaces de los correos de Supabase (confirmar cuenta, recuperar contraseña) y regreso del ingreso con Google.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      return NextResponse.redirect(`${origin}${afterLogin(next, profile?.role)}`);
    }
  }
  // Si Google devolvió un error (por ejemplo, el cliente canceló), se explica en la página de ingreso.
  const reason = searchParams.has("error") ? "google" : "enlace";
  return NextResponse.redirect(`${origin}/cuenta/ingresar?error=${reason}${next !== "/" ? `&next=${encodeURIComponent(next)}` : ""}`);
}
