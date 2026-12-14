"use client";
import Image from "next/image";
import { useActionState, useState } from "react";
import { categories } from "@/config/store";
import { formatCOP } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";
import { saveProduct } from "../../actions";
import { Card, adminBtn, adminInput } from "../../ui";

const label = "mb-1.5 block text-[13px] font-medium";
const help = "mt-1 text-xs text-muted";
const digits = (s: string) => (s.replace(/[^\d]/g, "") ? Number(s.replace(/[^\d]/g, "")) : null);

export default function ProductForm({ product }: { product: Product | null }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [price, setPrice] = useState(product?.price != null ? String(product.price) : "");
  const [before, setBefore] = useState(product?.compare_at_price != null ? String(product.compare_at_price) : "");

  const p = digits(price);
  const b = digits(before);
  const discount = p != null && b != null && b > p ? Math.round((1 - p / b) * 100) : null;

  // Las fotos se suben directo desde el navegador a Supabase Storage (bucket "products").
  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    const supabase = createClient();
    const uploaded: string[] = [];
    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("products").upload(path, file, { contentType: file.type });
      if (error) {
        setUploadError(`No se pudo subir ${file.name}: ${error.message}`);
        continue;
      }
      uploaded.push(supabase.storage.from("products").getPublicUrl(path).data.publicUrl);
    }
    setImages((prev) => [...prev, ...uploaded]);
    setUploading(false);
  }

  const move = (i: number, d: number) =>
    setImages((prev) => {
      const next = [...prev];
      const j = i + d;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <form action={action}>
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card title="Información">
            <div className="space-y-4">
              <div>
                <label className={label} htmlFor="name">Nombre</label>
                <input id="name" name="name" required defaultValue={product?.name} className={adminInput} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="category">Categoría</label>
                  <select id="category" name="category" defaultValue={product?.category ?? ""} required className={adminInput}>
                    <option value="" disabled>Selecciona…</option>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="line">Línea / marca</label>
                  <input id="line" name="line" defaultValue={product?.line ?? ""} placeholder="Marvel Legends Series" className={adminInput} />
                  <p className={help}>Si empieza por “Marvel Legends”, sale en esa vitrina del inicio.</p>
                </div>
              </div>
              <div>
                <label className={label} htmlFor="description">Descripción</label>
                <textarea id="description" name="description" rows={8} defaultValue={product?.description ?? ""} className={adminInput} />
                <p className={help}>Deja una línea en blanco para separar párrafos.</p>
              </div>
            </div>
          </Card>

          <Card title="Fotos" action={<span className="text-xs text-muted">La primera es la principal</span>}>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((src, i) => (
                <div key={src} className="group relative aspect-square overflow-hidden rounded-md border border-line bg-tile">
                  <Image src={src} alt="" fill sizes="160px" className="object-contain p-2 mix-blend-multiply" />
                  {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-paper">Principal</span>}
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-paper/95 text-xs opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
                    <button type="button" onClick={() => move(i, -1)} className="px-2.5 py-1.5 disabled:opacity-30" disabled={i === 0} aria-label="Mover antes">←</button>
                    <button type="button" onClick={() => setImages(images.filter((x) => x !== src))} className="px-2 py-1.5 font-medium text-sale">Quitar</button>
                    <button type="button" onClick={() => move(i, 1)} className="px-2.5 py-1.5 disabled:opacity-30" disabled={i === images.length - 1} aria-label="Mover después">→</button>
                  </div>
                </div>
              ))}
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-neutral-400 text-center text-xs text-muted hover:border-ink hover:text-ink">
                <span className="text-xl leading-none">+</span>
                {uploading ? "Subiendo…" : "Agregar fotos"}
                <input type="file" accept="image/*" multiple onChange={onFiles} className="sr-only" disabled={uploading} />
              </label>
            </div>
            {uploadError && <p className="mt-3 text-sm text-sale">{uploadError}</p>}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Estado">
            <div className="text-sm">
              <label className="flex items-start gap-2.5">
                <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="mt-0.5 h-4 w-4 accent-current" />
                <span>
                  Visible en la tienda
                  <span className="block text-xs text-muted">Si lo quitas, nadie lo ve ni lo puede comprar.</span>
                </span>
              </label>
{/* "Destacado" ya no se usa en la tienda: se conserva el valor que tenga el producto. */}
              {product?.featured && <input type="hidden" name="featured" value="on" />}
            </div>
          </Card>

          <Card title="Precio">
            <div className="space-y-4">
              <div>
                <label className={label} htmlFor="price">Precio de venta (COP)</label>
                <input id="price" name="price" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Ej: 189900" className={adminInput} />
                <p className={help}>{p != null ? formatCOP(p) : "Vacío = “Precio próximamente” y no se puede comprar."}</p>
              </div>
              <div>
                <label className={label} htmlFor="compare_at_price">Precio anterior (para oferta)</label>
                <input id="compare_at_price" name="compare_at_price" inputMode="numeric" value={before} onChange={(e) => setBefore(e.target.value)} placeholder="Opcional" className={adminInput} />
                <p className={help}>{discount != null ? `Se mostrará tachado con ${discount} % de descuento.` : "Debe ser mayor al precio de venta."}</p>
              </div>
            </div>
          </Card>

          <Card title="Inventario">
            <label className={label} htmlFor="stock">Unidades disponibles</label>
            <input id="stock" name="stock" inputMode="numeric" defaultValue={product?.stock ?? ""} placeholder="Vacío = sin control" className={adminInput} />
            <p className={help}>Se descuentan solas con cada pedido. En 0 sale como agotado.</p>
          </Card>

          <Card title="Avanzado">
            <div className="space-y-4">
              <div>
                <label className={label} htmlFor="sort_order">Orden en la tienda</label>
                <input id="sort_order" name="sort_order" inputMode="numeric" defaultValue={product?.sort_order ?? 0} className={adminInput} />
                <p className={help}>Los números menores salen primero en “Destacados”.</p>
              </div>
              <div>
                <label className={label} htmlFor="slug">URL del producto</label>
                <input id="slug" name="slug" defaultValue={product?.slug ?? ""} placeholder="Se genera con el nombre" className={adminInput} />
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Barra para guardar, siempre visible */}
      <div className="sticky bottom-0 -mx-4 mt-6 flex items-center justify-end gap-3 border-t border-line bg-mist/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        {state?.error && <p className="mr-auto text-sm text-sale">{state.error}</p>}
        <button className={adminBtn} disabled={pending || uploading}>{pending ? "Guardando…" : "Guardar producto"}</button>
      </div>
    </form>
  );
}
