import sharp from "sharp";
import { getProductBySlug } from "@/lib/products";

// Imagen de vista previa al compartir el enlace (WhatsApp, Facebook, etc.). WhatsApp no siempre
// muestra fotos .webp, así que se entrega la foto principal como JPG sobre fondo blanco.
export const alt = "Producto de Amazing Collections";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const canvas = sharp({ create: { ...size, channels: 3, background: "#ffffff" } });
  const src = product?.images[0];
  if (!src) return new Response(new Uint8Array(await canvas.jpeg().toBuffer()), { headers: { "content-type": contentType } });

  const res = await fetch(src.startsWith("http") ? src : `${site}${src}`);
  const photo = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize({ width: 1100, height: 580, fit: "inside" })
    .flatten({ background: "#ffffff" })
    .toBuffer();
  const out = await canvas.composite([{ input: photo, gravity: "center" }]).jpeg({ quality: 82 }).toBuffer();
  return new Response(new Uint8Array(out), { headers: { "content-type": contentType } });
}
