"use client";
import Image from "next/image";
import { useState } from "react";
import { paymentMethods, type PaymentMethodId } from "@/config/store";
import { formatCOP } from "@/lib/format";

/** Selector de medio de pago con su QR, la llave para copiar y los pasos. */
export default function PaymentPanel({
  method,
  onChange,
  total,
}: {
  method: PaymentMethodId;
  onChange: (id: PaymentMethodId) => void;
  total: number;
}) {
  const payment = paymentMethods.find((m) => m.id === method)!;

  return (
    <div>
      <div role="radiogroup" aria-label="Medio de pago" className="grid grid-cols-3 gap-2 sm:gap-3">
        {paymentMethods.map((m) => (
          <button
            type="button"
            role="radio"
            aria-checked={method === m.id}
            key={m.id}
            onClick={() => onChange(m.id)}
            className={`border px-2 py-4 text-xs font-semibold uppercase tracking-[0.12em] transition sm:text-sm sm:tracking-[0.14em] ${
              method === m.id ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-6 border border-line p-5 sm:grid-cols-[auto_1fr] sm:p-6">
        <div className="mx-auto flex w-full max-w-[15rem] flex-col items-center gap-3 sm:w-56">
          <div className="relative aspect-square w-full rounded-md bg-white p-2 shadow-sm ring-1 ring-line">
            {payment.qr ? (
              <Image src={payment.qr} alt={`Código QR de ${payment.name}`} fill sizes="240px" className="object-contain p-2" />
            ) : (
              <span className="flex h-full items-center justify-center px-4 text-center text-xs text-neutral-500">
                El QR de {payment.name} estará disponible muy pronto
              </span>
            )}
          </div>
          {payment.qr && (
            <a href={payment.qr} download={`amazing-collections-${payment.id}-qr.png`} className="btn-light w-full gap-2 text-[11px]">
              <DownloadIcon /> Descargar QR
            </a>
          )}
        </div>

        <div className="space-y-4 text-sm">
          <div>
            <p className="eyebrow">Valor a transferir</p>
            <div className="mt-1 flex items-center gap-3">
              <p className="text-2xl font-bold">{formatCOP(total)}</p>
              <CopyButton value={String(Math.round(total))} label="Copiar valor" />
            </div>
          </div>

          {(payment.account || payment.holder) && (
            <dl className="divide-y divide-line border-y border-line">
              {payment.account && (
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <dt className="text-xs text-muted">{payment.accountLabel}</dt>
                    <dd className="font-semibold">{/^\d{10}$/.test(payment.account) ? payment.account.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3") : payment.account}</dd>
                  </div>
                  <CopyButton value={payment.account} label={`Copiar ${payment.accountLabel.toLowerCase()}`} />
                </div>
              )}
              {payment.holder && (
                <div className="py-2.5">
                  <dt className="text-xs text-muted">A nombre de</dt>
                  <dd className="font-semibold">{payment.holder}</dd>
                </div>
              )}
            </dl>
          )}

          <ol className="list-decimal space-y-1.5 pl-5 text-ink/75">
            <li>
              <span className="hidden md:inline">Abre tu app de {payment.app} en el celular y escanea el QR.</span>
              <span className="md:hidden">
                Toca <strong>Descargar QR</strong> y en tu app de {payment.app} elige pagar con QR desde la galería
                {payment.account ? <>, o copia la llave</> : null}.
              </span>
            </li>
            <li>
              Transfiere el valor exacto: <strong>{formatCOP(total)}</strong>.
            </li>
            <li>Toma una captura del comprobante y súbela aquí abajo.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className="shrink-0 border border-line px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] transition hover:border-ink"
    >
      <span aria-live="polite">{copied ? "Copiado ✓" : "Copiar"}</span>
    </button>
  );
}

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
