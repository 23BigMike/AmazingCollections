"use client";
import Image from "next/image";
import { useActionState, useState } from "react";
import { categories } from "@/config/store";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";
import { saveProduct } from "../../actions";

export default function ProductForm({ product }: { product: Product | null }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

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
    <form action={action} className="space-y-8">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="name">Nombre</label>
          <input id="name" name="name" required defaultValue={product?.name} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="category">Categoría</label>
          <select id="category" name="category" defaultValue={product?.category ?? ""} required className="input">
            <option value="" disabled>Selecciona…</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="line">Línea / marca</label>
          <input id="line" name="line" defaultValue={product?.line ?? ""} placeholder="Marvel Legends Series" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="price">Precio (COP)</label>
          <input id="price" name="price" inputMode="numeric" defaultValue={product?.price ?? ""} placeholder="Ej: 189900 — vacío = precio próximamente" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="compare_at_price">Precio anterior (opcional, para oferta)</label>
          <input id="compare_at_price" name="compare_at_price" inputMode="numeric" defaultValue={product?.compare_at_price ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="stock">Unidades disponibles</label>
          <input id="stock" name="stock" inputMode="numeric" defaultValue={product?.stock ?? ""} placeholder="Vacío = sin control de inventario" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="sort_order">Orden en la tienda</label>
          <input id="sort_order" name="sort_order" inputMode="numeric" defaultValue={product?.sort_order ?? 0} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="slug">URL del producto (opcional)</label>
          <input id="slug" name="slug" defaultValue={product?.slug ?? ""} placeholder="Se genera con el nombre" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="description">Descripción</label>
          <textarea id="description" name="description" rows={8} defaultValue={product?.description ?? ""} className="input" />
          <p className="mt-1 text-xs text-muted">Deja una línea en blanco para separar párrafos.</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={product?.active ?? true} /> Visible en la tienda
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} /> Destacado en el inicio
        </label>
      </div>

      <div>
        <p className="label">Fotos (la primera es la principal)</p>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {images.map((src, i) => (
            <div key={src} className="group relative aspect-[3/4] bg-tile">
              <Image src={src} alt="" fill sizes="150px" className="object-contain p-1 mix-blend-multiply" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-paper/90 text-xs">
                <button type="button" onClick={() => move(i, -1)} className="px-2 py-1" aria-label="Mover a la izquierda">←</button>
                <button type="button" onClick={() => setImages(images.filter((x) => x !== src))} className="px-2 py-1 text-sale">Quitar</button>
                <button type="button" onClick={() => move(i, 1)} className="px-2 py-1" aria-label="Mover a la derecha">→</button>
              </div>
            </div>
          ))}
          <label className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center border border-dashed border-neutral-400 text-center text-xs hover:border-ink">
            {uploading ? "Subiendo…" : "+ Agregar fotos"}
            <input type="file" accept="image/*" multiple onChange={onFiles} className="sr-only" disabled={uploading} />
          </label>
        </div>
        {uploadError && <p className="mt-2 text-sm text-sale">{uploadError}</p>}
      </div>

      {state?.error && <p className="text-sm text-sale">{state.error}</p>}
      <button className="btn-dark" disabled={pending || uploading}>{pending ? "Guardando…" : "Guardar producto"}</button>
    </form>
  );
}
