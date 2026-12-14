"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { afterLogin, safeNext } from "@/lib/redirect";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import GoogleButton, { googleClientId } from "./GoogleButton";

type Mode = "login" | "register" | "reset";

const messages: Record<string, string> = {
  "Invalid login credentials": "Correo o contraseña incorrectos.",
  "Email not confirmed":
    "Confirma tu correo: te enviamos un enlace al registrarte.",
  "User already registered":
    "Ya existe una cuenta con ese correo. Ingresa con tu contraseña.",
};

export default function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  // A dónde volver al terminar: la página de donde vino, o la principal.
  const next = safeNext(params.get("next"));
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    params.get("error") === "google"
      ? "No pudimos ingresar con Google. Intenta de nuevo."
      : params.get("error")
        ? "El enlace no es válido o ya expiró."
        : null,
  );
  const [info, setInfo] = useState<string | null>(null);

  if (!isSupabaseConfigured) {
    return (
      <p className="text-center text-sm text-muted">
        Las cuentas de cliente estarán disponibles muy pronto.
      </p>
    );
  }

  // Google: lleva a la ventana de Google y vuelve por /auth/callback. Si la cuenta no existe, se crea sola.
  async function withGoogle() {
    setError(null);
    setLoading(true);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      setError("No pudimos abrir Google. Intenta de nuevo.");
      setLoading(false);
    }
  }

  // Botón oficial de Google: ya se ingresó en esta página; falta llevarlo a donde corresponde.
  async function onGoogleSignedIn(userId: string) {
    const { data: profile } = await createClient()
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();
    router.replace(afterLogin(next, profile?.role));
    router.refresh();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim().toLowerCase();
    const password = String(form.get("password") ?? "");
    const supabase = createClient();
    const callback = (to: string) =>
      `${window.location.origin}/auth/callback?next=${encodeURIComponent(to)}`;

    let err: { message: string } | null = null;
    if (mode === "login") {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      err = error;
      if (!err && data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();
        router.replace(afterLogin(next, profile?.role));
        router.refresh();
        return;
      }
    } else if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: String(form.get("full_name") ?? "").trim() },
          emailRedirectTo: callback(next),
        },
      });
      err = error;
      if (!err && data.session) {
        router.replace(next);
        router.refresh();
        return;
      }
      if (!err)
        setInfo(
          "¡Listo! Te enviamos un correo para confirmar tu cuenta. Revisa también la carpeta de spam.",
        );
    } else {
      ({ error: err } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: callback("/cuenta/nueva-clave"),
      }));
      if (!err)
        setInfo(
          "Si el correo está registrado, te llegará un enlace para crear una nueva contraseña.",
        );
    }
    if (err) setError(messages[err.message] ?? err.message);
    setLoading(false);
  }

  return (
    <div>
      <h1 className="mb-8 text-center text-xl font-bold uppercase tracking-[0.2em]">
        {mode === "login"
          ? "Ingresar"
          : mode === "register"
            ? "Crear cuenta"
            : "Recuperar contraseña"}
      </h1>
      {mode !== "reset" && (
        <div className="mb-8 grid grid-cols-2 border border-line">
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`py-3 text-[11px] font-semibold uppercase tracking-[0.18em] ${mode === m ? "bg-ink text-paper" : ""}`}
            >
              {m === "login" ? "Ya tengo cuenta" : "Soy nuevo"}
            </button>
          ))}
        </div>
      )}
      {mode !== "reset" && (
        <>
          {googleClientId ? (
            <GoogleButton
              key={mode}
              text={mode === "register" ? "signup_with" : "continue_with"}
              onSignedIn={onGoogleSignedIn}
              onError={setError}
            />
          ) : (
            <button
              type="button"
              onClick={withGoogle}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 border border-line bg-white py-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-neutral-50 disabled:opacity-60"
            >
              <GoogleLogo />
              {mode === "register"
                ? "Crear cuenta con Google"
                : "Continuar con Google"}
            </button>
          )}
          <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-muted">
            <span className="h-px flex-1 bg-line" /> o con tu correo{" "}
            <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label className="label" htmlFor="full_name">
              Nombre completo
            </label>
            <input
              id="full_name"
              name="full_name"
              required
              className="input"
              autoComplete="name"
            />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">
            Correo electrónico
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="input"
            autoComplete="email"
          />
        </div>
        {mode !== "reset" && (
          <div>
            <label className="label" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              className="input"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
            />
            {mode === "register" && (
              <p className="mt-1 text-xs text-muted">Mínimo 8 caracteres.</p>
            )}
          </div>
        )}
        {error && <p className="text-sm text-sale">{error}</p>}
        {info && <p className="text-sm text-green-700">{info}</p>}
        <button className="btn-dark w-full" disabled={loading}>
          {loading
            ? "Un momento…"
            : mode === "login"
              ? "Ingresar"
              : mode === "register"
                ? "Crear cuenta"
                : "Enviar enlace"}
        </button>
      </form>
      <div className="mt-6 text-center text-xs">
        {mode === "login" ? (
          <button onClick={() => setMode("reset")} className="underline">
            ¿Olvidaste tu contraseña?
          </button>
        ) : mode === "reset" ? (
          <button onClick={() => setMode("login")} className="underline">
            Volver a ingresar
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Logo oficial de Google ("G" de colores), como piden sus normas para botones de ingreso. */
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
