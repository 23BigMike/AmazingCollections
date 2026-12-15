import "server-only";

/** Verificación anti-robots de Cloudflare. Está apagada mientras falte alguna de las dos claves. */
export async function isHuman(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, ...(ip === "local" ? {} : { remoteip: ip }) }),
      signal: AbortSignal.timeout(8000),
    });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch (err) {
    // Si Cloudflare está caído no se pierden ventas: sigue activo el límite de pedidos.
    console.error("Cloudflare Turnstile no respondió", err);
    return true;
  }
}
