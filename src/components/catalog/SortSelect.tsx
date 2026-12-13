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
    <label className="block">
      <span className="mb-3 block text-[11px] font-bold uppercase tracking-[0.2em]">Ordenar por</span>
      <select
        value={value}
        onChange={onChange}
        className="h-11 w-full cursor-pointer border border-line bg-paper px-3 text-[12px] font-semibold uppercase tracking-[0.1em] outline-none focus:border-ink"
      >
        {sortOptions.map((o) => (
          <option key={o.id} value={o.id}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}
