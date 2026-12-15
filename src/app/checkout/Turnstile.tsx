"use client";
import { useEffect, useRef, useState } from "react";

// Verificación anti-robots de Cloudflare: casi siempre es invisible para el cliente.
export const turnstileKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Api = { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void };
declare global {
  interface Window {
    turnstile?: Api;
  }
}

let loading: Promise<void> | null = null;
function loadScript() {
  if (window.turnstile) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      reject(new Error("turnstile"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** Cada permiso sirve para un solo envío: para pedir otro se cambia la `key` del componente. */
export default function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let id: string | undefined;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !box.current || !window.turnstile) return;
        id = window.turnstile.render(box.current, {
          sitekey: turnstileKey,
          language: "es",
          appearance: "interaction-only",
          callback: (token: string) => {
            setFailed(false);
            onToken(token);
          },
          "expired-callback": () => onToken(""),
          "error-callback": () => setFailed(true),
        });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      if (id) window.turnstile?.remove(id);
    };
  }, [onToken]);

  return (
    <div>
      <div ref={box} />
      {failed && (
        <p className="text-xs text-sale">
          No pudimos cargar la verificación de seguridad. Desactiva el bloqueador de anuncios y recarga la página, o haz tu pedido por WhatsApp.
        </p>
      )}
    </div>
  );
}
