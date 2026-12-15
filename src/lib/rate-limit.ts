import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/server";

/** Huella con la clave secreta: en la base de datos no quedan IP, cédulas ni códigos legibles. */
export function fingerprint(text: string) {
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createHmac("sha256", secret).update(text).digest("hex");
}

/** IP de quien hace la petición (en Vercel este encabezado no se puede falsificar). */
export async function clientIp() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  // En IPv6 cada persona tiene millones de direcciones: se cuenta su red (/64).
  return ip.includes(":") && !ip.includes(".") ? ip.split(":").slice(0, 4).join(":") : ip;
}

/**
 * Cuenta un intento y dice si todavía está dentro del límite (`max` intentos en `seconds`).
 * "sin-servicio": la base de datos no respondió (o falta ejecutar el SQL); quien llama decide qué hacer.
 */
export async function rateLimit(name: string, id: string, max: number, seconds: number) {
  const { data, error } = await createAdminClient().rpc("hit_rate_limit", {
    p_key: `${name}:${fingerprint(id)}`,
    p_max: max,
    p_seconds: seconds,
  });
  if (error) {
    console.error("No se pudo revisar el límite", name, error.message);
    return "sin-servicio" as const;
  }
  return data ? ("ok" as const) : ("limite" as const);
}
