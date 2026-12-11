"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { paymentMethods, store, type PaymentMethodId } from "@/config/store";
import { departments } from "@/data/departments";
import { formatCOP } from "@/lib/format";
import { cartTotal, useCart, useMounted } from "@/store/cart";

type Defaults = Record<"customer_name" | "document_id" | "email" | "phone" | "department" | "city" | "address", string>;

const MAX_BYTES = 4 * 1024 * 1024;

// Reduce el tamaño de las capturas de pantalla antes de subirlas.
async function compressImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
  return blob && blob.size < file.size ? blob : file;
}

export default function CheckoutForm({ defaults, loggedIn }: { defaults: Defaults; loggedIn: boolean }) {
  const router = useRouter();
  const mounted = useMounted();
  const { items: stored, clear } = useCart();
  const items = mounted ? stored : [];
  const total = cartTotal(items);
  const [method, setMethod] = useState<PaymentMethodId>("nequi");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const payment = paymentMethods.find((m) => m.id === method)!;

  if (mounted && items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-muted">Tu carrito está vacío.</p>
        <Link href="/tienda" className="btn-dark mt-6">Ir a la tienda</Link>
      </div>
    );
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setReceipt(file);
    setPreview(file && file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!receipt) return setError("Sube la captura o el comprobante de tu transferencia.");
    setSending(true);
    try {
      const data = new FormData(e.currentTarget);
      const blob = await compressImage(receipt);
      if (blob.size > MAX_BYTES) throw new Error("El comprobante pesa más de 4 MB. Sube una captura más liviana.");
      const ext = blob.type === "image/jpeg" ? "jpg" : (receipt.name.split(".").pop() ?? "jpg");
      data.set("receipt", blob, `comprobante.${ext}`);
      data.set("payment_method", method);
      data.set("items", JSON.stringify(items.map((i) => ({ productId: i.productId, quantity: i.quantity }))));

      const res = await fetch("/api/orders", { method: "POST", body: data });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "No pudimos registrar tu pedido. Intenta de nuevo.");
      clear();
      router.push(`/checkout/gracias?pedido=${json.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error.");
      setSending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-10">
        <section>
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em]">1. Tus datos</h2>
            {!loggedIn && (
              <Link href="/cuenta/ingresar?next=/checkout" className="text-xs underline">
                ¿Tienes cuenta? Ingresa
              </Link>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="customer_name" label="Nombre completo" defaultValue={defaults.customer_name} autoComplete="name" className="sm:col-span-2" />
            <Field name="document_id" label="Cédula" defaultValue={defaults.document_id} inputMode="numeric" />
            <Field name="phone" label="Celular / WhatsApp" defaultValue={defaults.phone} type="tel" autoComplete="tel" />
            <Field name="email" label="Correo electrónico" defaultValue={defaults.email} type="email" autoComplete="email" className="sm:col-span-2" />
          </div>
        </section>

        <section>
          <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.2em]">2. Dirección de envío</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="department">Departamento</label>
              <select id="department" name="department" required defaultValue={defaults.department} className="input">
                <option value="" disabled>Selecciona…</option>
                {departments.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <Field name="city" label="Ciudad o municipio" defaultValue={defaults.city} autoComplete="address-level2" />
            <Field name="address" label="Dirección (barrio, apto, casa)" defaultValue={defaults.address} autoComplete="street-address" className="sm:col-span-2" />
            <div className="sm:col-span-2">
              <label className="label" htmlFor="notes">Notas del pedido (opcional)</label>
              <textarea id="notes" name="notes" rows={3} maxLength={500} className="input" placeholder="Indicaciones para la entrega, horario, etc." />
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.2em]">3. Pago</h2>
          <div className="grid grid-cols-2 gap-3">
            {paymentMethods.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`border px-4 py-4 text-sm font-semibold uppercase tracking-[0.14em] transition ${
                  method === m.id ? "border-ink bg-ink text-white" : "border-line hover:border-ink"
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-col items-center gap-5 border border-line p-6 sm:flex-row sm:items-start">
            <div className="relative flex h-48 w-48 shrink-0 items-center justify-center bg-mist">
              {payment.qr ? (
                <Image src={payment.qr} alt={`QR ${payment.name}`} fill sizes="192px" className="object-contain p-2" />
              ) : (
                <span className="px-4 text-center text-xs text-muted">El QR de {payment.name} estará disponible muy pronto</span>
              )}
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-semibold">Paga con {payment.name}</p>
              <ol className="list-decimal space-y-1.5 pl-5 text-neutral-700">
                <li>Abre tu app de {payment.name} y escanea el código QR.</li>
                <li>
                  Transfiere el valor exacto: <strong>{formatCOP(total)}</strong>.
                </li>
                <li>Toma una captura del comprobante y súbela aquí abajo.</li>
              </ol>
              {payment.account && (
                <p className="pt-2 text-neutral-700">
                  Cuenta: <strong>{payment.account}</strong> {payment.holder && `· ${payment.holder}`}
                </p>
              )}
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer flex-col items-center gap-3 border border-dashed border-neutral-400 p-6 text-center hover:border-ink">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Vista previa del comprobante" className="max-h-56 object-contain" />
            ) : (
              <span className="text-sm font-semibold">{receipt ? receipt.name : "Subir captura del comprobante"}</span>
            )}
            <span className="text-xs text-muted">Imagen (JPG, PNG) o PDF · máximo 4 MB</span>
            <input type="file" accept="image/*,application/pdf" onChange={onFile} className="sr-only" />
          </label>
        </section>
      </div>

      <aside className="h-fit space-y-5 bg-mist p-6 lg:sticky lg:top-28">
        <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Resumen del pedido</h2>
        <ul className="divide-y divide-line">
          {items.map((i) => (
            <li key={i.productId} className="flex gap-3 py-3">
              <div className="relative h-16 w-14 shrink-0 bg-white">
                {i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-contain p-1" />}
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white">
                  {i.quantity}
                </span>
              </div>
              <p className="flex-1 text-xs leading-snug">{i.name}</p>
              <p className="text-xs font-semibold">{formatCOP(i.price * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <div className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCOP(total)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Envío</span>
            <span>Por confirmar</span>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
            <span>Total a pagar</span>
            <span>{formatCOP(total)}</span>
          </div>
          <p className="text-xs text-muted">{store.shippingNote}</p>
        </div>

        <label className="flex items-start gap-2 text-xs leading-relaxed">
          <input type="checkbox" name="accept_privacy" required className="mt-0.5" />
          <span>
            Autorizo el tratamiento de mis datos personales según la{" "}
            <Link href="/politica-de-privacidad" target="_blank" className="underline">política de privacidad</Link>.
          </span>
        </label>

        {error && <p className="border border-sale bg-white p-3 text-xs text-sale">{error}</p>}
        <button className="btn-dark w-full" disabled={sending || !mounted}>
          {sending ? "Enviando pedido…" : "Confirmar pedido"}
        </button>
      </aside>
    </form>
  );
}

function Field({
  name,
  label,
  className = "",
  ...rest
}: { name: string; label: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} required maxLength={200} className="input" {...rest} />
    </div>
  );
}
