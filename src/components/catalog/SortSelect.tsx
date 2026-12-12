"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { sortOptions } from "@/lib/filters";

export default function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const value = params.get("orden") ?? "";

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = new URLSearchParams(params.toString());
    if (e.target.value) next.set("orden", e.target.value);
    else next.delete("orden");
    const q = next.toString();
    router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }

  return (
    <label className="flex w-full items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] lg:w-auto">
      <span className="hidden text-muted lg:inline">Ordenar por</span>
      <select
        value={value}
        onChange={onChange}
        aria-label="Ordenar por"
        className="h-11 w-full cursor-pointer border border-ink bg-paper pl-3 pr-8 text-center lg:h-auto lg:w-auto lg:border-line lg:py-2 lg:text-left text-[11px] font-semibold uppercase tracking-[0.12em] outline-none focus:border-ink"
      >
        {sortOptions.map((o) => (
          <option key={o.id} value={o.id}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
