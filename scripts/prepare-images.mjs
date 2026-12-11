// Convierte las imágenes originales (carpeta "Imagenes Amazing") a WebP optimizado
// dentro de /public. Uso:
//   node scripts/prepare-images.mjs "C:/Users/<usuario>/Documents/Imagenes Amazing/Amazing Collections"
//
// - Productos: scripts/image-groups.json agrupa las fotos de cada carpeta por producto
//   (nombre exacto de cada archivo; la primera foto es la principal).
// - Logos: genera versiones negra y blanca con fondo transparente.
// - Mascota: recorta la vista frontal del render 3D.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.argv[2];
if (!root) {
  console.error('Indica la carpeta de origen de las imágenes.');
  process.exit(1);
}
const pub = path.join(here, '..', 'public');
const groups = JSON.parse(fs.readFileSync(path.join(here, 'image-groups.json'), 'utf8'));
const listDir = (dir) => fs.readdirSync(path.join(root, dir)).sort();

// ---------- Productos ----------
const manifest = {};
for (const [folder, products] of Object.entries(groups)) {
    for (const [slug, indices] of Object.entries(products)) {
    const outDir = path.join(pub, 'products', slug);
    fs.mkdirSync(outDir, { recursive: true });
    manifest[slug] = [];
    for (let i = 0; i < indices.length; i++) {
      if (!fs.existsSync(path.join(root, folder, indices[i]))) throw new Error(`No existe: ${folder}/${indices[i]}`);
      const name = `${String(i + 1).padStart(2, '0')}.webp`;
      await sharp(path.join(root, folder, indices[i]))
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .webp({ quality: 82 })
        .toFile(path.join(outDir, name));
      manifest[slug].push(`/products/${slug}/${name}`);
    }
  }
}
fs.writeFileSync(
  path.join(here, '..', 'src', 'data', 'product-images.json'),
  JSON.stringify(manifest, null, 2) + '\n',
);

// ---------- Logos ----------
const logos = listDir('logos');
const brandDir = path.join(pub, 'brand');
fs.mkdirSync(brandDir, { recursive: true });

// Toma un logo blanco sobre negro y genera una versión de un solo color con transparencia.
async function recolor(file, rgb, out, trim = true) {
  let img = sharp(path.join(root, 'logos', file)).flatten({ background: '#000000' });
  if (trim) img = img.trim({ threshold: 20 });
  const { data, info } = await img.greyscale().raw().toBuffer({ resolveWithObject: true });
  const px = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    px[i * 4] = rgb[0];
    px[i * 4 + 1] = rgb[1];
    px[i * 4 + 2] = rgb[2];
    px[i * 4 + 3] = data[i * info.channels];
  }
  await sharp(px, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extend({ top: 8, bottom: 8, left: 8, right: 8, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(brandDir, out));
}
const find = (needle) => logos.find((f) => f.includes(needle));
await recolor(find('(59).png'), [0, 0, 0], 'logo-black.png');
await recolor(find('(59).png'), [255, 255, 255], 'logo-white.png');
await recolor(find('(58)'), [0, 0, 0], 'logo-slogan-black.png');
await recolor(find('(58)'), [255, 255, 255], 'logo-slogan-white.png');
await recolor(find('(56)'), [0, 0, 0], 'monogram-black.png');
await recolor(find('(56)'), [255, 255, 255], 'monogram-white.png');
await sharp(path.join(root, 'logos', find('modified')))
  .resize(512, 512)
  .png()
  .toFile(path.join(brandDir, 'logo-circle.png'));

// ---------- Mascota ----------
const mascots = listDir('Mascota');
const render = mascots.find((f) => f.startsWith('ChatGPT'));
const meta = await sharp(path.join(root, 'Mascota', render)).metadata();
await sharp(path.join(root, 'Mascota', render))
  .webp({ quality: 85 })
  .toFile(path.join(brandDir, 'mascota-vistas.webp'));
await sharp(path.join(root, 'Mascota', render))
  .extract({ left: 0, top: 0, width: Math.floor(meta.width / 2), height: Math.floor(meta.height / 2) })
  .webp({ quality: 88 })
  .toFile(path.join(brandDir, 'mascota.webp'));
await sharp(path.join(root, 'Mascota', render))
  .extract({ left: Math.floor(meta.width / 2), top: Math.floor(meta.height / 2), width: Math.floor(meta.width / 2), height: Math.floor(meta.height / 2) })
  .webp({ quality: 88 })
  .toFile(path.join(brandDir, 'mascota-frente.webp'));

// Ícono de la pestaña del navegador (monograma "A" en blanco sobre negro).
await sharp(path.join(root, 'logos', find('(56)')))
  .trim({ threshold: 20 })
  .resize(220, 220, { fit: 'contain', background: '#000000' })
  .extend({ top: 18, bottom: 18, left: 18, right: 18, background: '#000000' })
  .png()
  .toFile(path.join(here, '..', 'src', 'app', 'icon.png'));

console.log(`Listo: ${Object.keys(manifest).length} productos, ${Object.values(manifest).flat().length} imágenes.`);
