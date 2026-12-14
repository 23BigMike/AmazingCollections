import { statusLabel } from "@/config/store";

const statusColor: Record<string, string> = {
  pendiente: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200",
  pagado: "bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-200",
  enviado: "bg-violet-100 text-violet-900 dark:bg-violet-500/20 dark:text-violet-200",
  entregado: "bg-green-100 text-green-900 dark:bg-green-500/20 dark:text-green-200",
  cancelado: "bg-mist text-muted",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${statusColor[status] ?? "bg-mist"}`}>
      {statusLabel(status)}
    </span>
  );
}
