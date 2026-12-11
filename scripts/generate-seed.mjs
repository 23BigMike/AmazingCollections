// Genera supabase/seed.sql con el catálogo inicial (src/data/catalog.json + product-images.json).
// Uso: node scripts/generate-seed.mjs
// Al ejecutarlo en Supabase solo inserta productos nuevos; no toca precios ya puestos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/catalog.json'), 'utf8'));
const images = JSON.parse(fs.readFileSync(path.join(root, 'src/data/product-images.json'), 'utf8'));

const q = (s) => (s == null ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const arr = (a) => `array[${a.map(q).join(', ')}]::text[]`;

const rows = catalog.map((p, i) =>
  `  (${q(p.slug)}, ${q(p.name)}, ${q(p.category)}, ${q(p.line)}, ${q(p.description)}, ${arr(images[p.slug] ?? [])}, ${p.featured}, ${i})`,
);

const sql = `-- Catálogo inicial de Amazing Collections (generado por scripts/generate-seed.mjs).
-- Ejecutar en Supabase > SQL Editor después de schema.sql.
insert into public.products (slug, name, category, line, description, images, featured, sort_order)
values
${rows.join(',\n')}
on conflict (slug) do nothing;
`;
fs.writeFileSync(path.join(root, 'supabase/seed.sql'), sql);
console.log(`seed.sql con ${rows.length} productos`);
