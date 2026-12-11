import { statusLabel } from "@/config/store";

const statusColor: Record<string, string> = {
  pendiente: "bg-amber-100 text-amber-900",
  pagado: "bg-blue-100 text-blue-900",
  enviado: "bg-violet-100 text-violet-900",
  entregado: "bg-green-100 text-green-900",
  cancelado: "bg-neutral-200 text-neutral-600",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`whitespace-nowrap px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${statusColor[status] ?? "bg-mist"}`}>
      {statusLabel(status)}
    </span>
  );
}
