// Recorta la mascota de frente de la hoja de vistas, le quita el fondo morado y la guarda
// como logo del encabezado: public/brand/mascota-logo.png
// Uso: node scripts/mascot-logo.mjs "<ruta a la imagen de vistas de la mascota>"
import sharp from "sharp";

const src = process.argv[2];
if (!src) throw new Error("Falta la ruta de la imagen de la mascota");
const meta = await sharp(src).metadata();
// Cuadrante inferior derecho = vista de frente
const region = { left: Math.round(meta.width * 0.6), top: Math.round(meta.height * 0.5), width: Math.round(meta.width * 0.4), height: Math.round(meta.height * 0.5) };
const { data, info } = await sharp(src).extract(region).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

// Color de fondo: promedio de las esquinas superiores
const px = (x, y) => { const i = (y * info.width + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
const corners = [px(3, 3), px(info.width - 4, 3)];
const bg = [0, 1, 2].map((k) => corners.reduce((s, c) => s + c[k], 0) / corners.length);

// Quita el fondo: distancia de color al morado, con borde suave
let minX = info.width, minY = info.height, maxX = 0, maxY = 0;
for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
  const i = (y * info.width + x) * 4;
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  // "morado-ness": el fondo y su sombra tienen poco verde y el rojo alto respecto al azul de la mascota
  const d = Math.hypot(r - bg[0], g - bg[1], b - bg[2]);
  const shadow = g < 30 && r > g + 25 && b > 120 && r > 40; // sombra morada bajo la figura
  let a = d < 55 ? 0 : d < 95 ? (d - 55) / 40 : 1;
  if (shadow && d < 140) a = 0;
  data[i + 3] = Math.round(a * 255);
  if (a > 0.5) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
}
const pad = 4;
await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .extract({ left: Math.max(0, minX - pad), top: Math.max(0, minY - pad), width: Math.min(info.width, maxX + pad) - Math.max(0, minX - pad), height: Math.min(info.height, maxY + pad) - Math.max(0, minY - pad) })
  .resize({ height: 240 })
  .png({ compressionLevel: 9 })
  .toFile("public/brand/mascota-logo.png")
  .then((o) => console.log("mascota-logo.png", o.width + "x" + o.height, Math.round(o.size / 1024) + "KB"));

// Ícono de la pestaña del navegador y del celular: mascota de frente sobre el morado de la marca.
async function icon(size, radius, file) {
  const mascot = await sharp("public/brand/mascota-logo.png").resize({ height: Math.round(size * 0.92) }).toBuffer();
  const meta = await sharp(mascot).metadata();
  const bgSvg = `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#5217e5"/></svg>`;
  await sharp(Buffer.from(bgSvg))
    .composite([{ input: mascot, left: Math.round((size - meta.width) / 2), top: Math.round(size * 0.06) }])
    .png()
    .toFile(file);
  console.log(file, size + "x" + size);
}
await icon(512, 112, "src/app/icon.png");
await icon(180, 0, "src/app/apple-icon.png"); // el iPhone le pone sus propias esquinas
