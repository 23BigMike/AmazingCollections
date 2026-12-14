import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/redirect";
import { isSupabaseConfigured, supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";

// Refresca la sesión de Supabase en cada navegación y protege /cuenta y /admin.
export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const path = request.nextUrl.pathname;
  const needsLogin = path.startsWith("/admin") || path === "/cuenta";

  if (needsLogin && !data?.claims) {
    const url = request.nextUrl.clone();
    url.pathname = "/cuenta/ingresar";
    // Desde el ícono de "Mi cuenta" se vuelve a la página donde estaba (o al inicio); en lo demás, a la página pedida.
    const next = path === "/cuenta" ? safeNext(request.nextUrl.searchParams.get("desde")) : path;
    url.search = next === "/" ? "" : `?next=${encodeURIComponent(next)}`;
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|products|brand|payments|icon.png|.*\\.(?:png|jpg|jpeg|webp|svg|ico)$).*)"],
};
