"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type Mode = "login" | "register" | "reset";

const messages: Record<string, string> = {
  "Invalid login credentials": "Correo o contraseña incorrectos.",
  "Email not confirmed": "Confirma tu correo: te enviamos un enlace al registrarte.",
  "User already registered": "Ya existe una cuenta con ese correo. Ingresa con tu contraseña.",
};

export default function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("next") ?? "/cuenta";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/cuenta";
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error") ? "El enlace no es válido o ya expiró." : null);
  const [info, setInfo] = useState<string | null>(null);

  if (!isSupabaseConfigured) {
    return <p className="text-center text-sm text-muted">Las cuentas de cliente estarán disponibles muy pronto.</p>;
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
    const callback = (to: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(to)}`;

    let err: { message: string } | null = null;
    if (mode === "login") {
      ({ error: err } = await supabase.auth.signInWithPassword({ email, password }));
      if (!err) {
        router.replace(next);
        router.refresh();
        return;
      }
    } else if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: String(form.get("full_name") ?? "").trim() }, emailRedirectTo: callback(next) },
      });
      err = error;
      if (!err && data.session) {
        router.replace(next);
        router.refresh();
        return;
      }
      if (!err) setInfo("¡Listo! Te enviamos un correo para confirmar tu cuenta. Revisa también la carpeta de spam.");
    } else {
      ({ error: err } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: callback("/cuenta/nueva-clave") }));
      if (!err) setInfo("Si el correo está registrado, te llegará un enlace para crear una nueva contraseña.");
    }
    if (err) setError(messages[err.message] ?? err.message);
    setLoading(false);
  }

  return (
    <div>
      <h1 className="mb-8 text-center text-xl font-bold uppercase tracking-[0.2em]">
        {mode === "login" ? "Ingresar" : mode === "register" ? "Crear cuenta" : "Recuperar contraseña"}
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
      <form onSubmit={onSubmit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label className="label" htmlFor="full_name">Nombre completo</label>
            <input id="full_name" name="full_name" required className="input" autoComplete="name" />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Correo electrónico</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" />
        </div>
        {mode !== "reset" && (
          <div>
            <label className="label" htmlFor="password">Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              className="input"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
            {mode === "register" && <p className="mt-1 text-xs text-muted">Mínimo 8 caracteres.</p>}
          </div>
        )}
        {error && <p className="text-sm text-sale">{error}</p>}
        {info && <p className="text-sm text-green-700">{info}</p>}
        <button className="btn-dark w-full" disabled={loading}>
          {loading ? "Un momento…" : mode === "login" ? "Ingresar" : mode === "register" ? "Crear cuenta" : "Enviar enlace"}
        </button>
      </form>
      <div className="mt-6 text-center text-xs">
        {mode === "login" ? (
          <button onClick={() => setMode("reset")} className="underline">¿Olvidaste tu contraseña?</button>
        ) : mode === "reset" ? (
          <button onClick={() => setMode("login")} className="underline">Volver a ingresar</button>
        ) : null}
      </div>
    </div>
  );
}
