import { statusLabel } from "@/config/store";

const steps = [
  { id: "pendiente", label: "Pedido recibido", help: "Estamos verificando tu pago." },
  { id: "pagado", label: "Pago verificado", help: "Estamos preparando tu pedido." },
  { id: "enviado", label: "Enviado", help: "Tu pedido va en camino." },
  { id: "entregado", label: "Entregado", help: "¡Disfruta tu colección!" },
];

/** Línea de tiempo del estado de un pedido, para el cliente. */
export default function OrderTimeline({ status }: { status: string }) {
  if (status === "cancelado") {
    return (
      <p className="border border-line bg-mist p-4 text-sm">
        Este pedido fue <strong>{statusLabel(status).toLowerCase()}</strong>. Si tienes dudas, escríbenos por WhatsApp.
      </p>
    );
  }
  const current = Math.max(0, steps.findIndex((s) => s.id === status));
  return (
    <ol className="grid gap-4 sm:grid-cols-4 sm:gap-2">
      {steps.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s.id} className="flex gap-3 sm:flex-col sm:gap-2">
            <div className="flex items-center sm:w-full">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  done ? "bg-ink text-white" : "border border-line text-muted"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              {i < steps.length - 1 && <span className={`ml-2 hidden h-px flex-1 sm:block ${i < current ? "bg-ink" : "bg-line"}`} />}
            </div>
            <div>
              <p className={`text-[11px] font-bold uppercase tracking-[0.14em] ${done ? "" : "text-muted"}`}>{s.label}</p>
              {i === current && <p className="mt-0.5 text-xs text-muted">{s.help}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
