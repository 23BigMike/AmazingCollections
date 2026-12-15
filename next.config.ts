import type { NextConfig } from "next";

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : "";
const google = "https://accounts.google.com/gsi/";
const cloudflare = "https://challenges.cloudflare.com"; // anti-robots del checkout
const isDev = process.env.NODE_ENV === "development";

// De dónde puede cargar cosas el sitio. Si se agrega un servicio externo nuevo (mapas, analítica…), va aquí.
const csp = [
  "default-src 'self'",
  // 'unsafe-inline': lo necesitan Next.js y el script del tema. 'unsafe-eval': solo en desarrollo.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} ${google}client ${cloudflare}`,
  `style-src 'self' 'unsafe-inline' ${google}style`,
  `img-src 'self' data: blob: ${supabase}`,
  "font-src 'self'",
  `connect-src 'self' ${supabase} ${google}${isDev ? " ws:" : ""}`,
  `frame-src ${google} ${cloudflare}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Nadie puede mostrar la tienda ni el panel dentro de un marco en otro sitio.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // "allow-popups": la ventana de ingreso con Google la necesita.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // Modelo de renderizado clásico: cada página con datos de Supabase se genera al pedirla.
  cacheComponents: false,
  partialPrefetching: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
  experimental: {
    serverActions: { bodySizeLimit: "5mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
