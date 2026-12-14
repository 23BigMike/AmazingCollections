"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Botón oficial de Google (Google Identity Services). El ingreso ocurre en esta misma página,
// así que Google le muestra al cliente la dirección de la tienda y no la de Supabase.
// Necesita NEXT_PUBLIC_GOOGLE_CLIENT_ID (el "ID de cliente" de Google Cloud, no es secreto).
export const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

type CredentialResponse = { credential?: string };
type GoogleId = {
  initialize: (o: Record<string, unknown>) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const SCRIPT = "https://accounts.google.com/gsi/client";
let loading: Promise<void> | null = null;
function loadScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      reject(new Error("gsi"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export default function GoogleButton({
  text,
  onSignedIn,
  onError,
}: {
  text: "continue_with" | "signup_with";
  onSignedIn: (userId: string) => void;
  onError: (message: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  // Las funciones cambian en cada render; se guardan para que el botón no se vuelva a dibujar por eso.
  const handlers = useRef({ onSignedIn, onError });
  useEffect(() => {
    handlers.current = { onSignedIn, onError };
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadScript();
        if (cancelled || !box.current || !window.google) return;
        // El nonce evita que alguien reutilice un ingreso ajeno: Google firma el hash y Supabase lo comprueba.
        const nonce = crypto.randomUUID();
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          nonce: await sha256(nonce),
          ux_mode: "popup",
          use_fedcm_for_button: true,
          callback: async ({ credential }: CredentialResponse) => {
            if (!credential) return handlers.current.onError("No pudimos ingresar con Google. Intenta de nuevo.");
            const { data, error } = await createClient().auth.signInWithIdToken({ provider: "google", token: credential, nonce });
            if (error || !data.user) return handlers.current.onError("No pudimos ingresar con Google. Intenta de nuevo.");
            handlers.current.onSignedIn(data.user.id);
          },
        });
        box.current.innerHTML = "";
        window.google.accounts.id.renderButton(box.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "rectangular",
          text,
          logo_alignment: "center",
          locale: "es",
          width: Math.min(400, Math.max(200, Math.round(box.current.parentElement?.clientWidth ?? 320))),
        });
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [text]);

  if (failed) return <p className="text-center text-xs text-sale">No pudimos cargar el botón de Google. Recarga la página.</p>;
  return <div ref={box} className="flex min-h-[44px] justify-center" />;
}
