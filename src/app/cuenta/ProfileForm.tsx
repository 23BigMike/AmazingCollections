"use client";
import { useActionState } from "react";
import { departments } from "@/data/departments";
import type { Profile } from "@/lib/types";
import { updateProfile } from "./actions";

export default function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  const p = profile;
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <F name="full_name" label="Nombre completo" value={p?.full_name} className="sm:col-span-2" />
      <F name="document_id" label="Cédula" value={p?.document_id} />
      <F name="phone" label="Celular" value={p?.phone} />
      <div>
        <label className="label" htmlFor="department">Departamento</label>
        <select id="department" name="department" defaultValue={p?.department ?? ""} className="input">
          <option value="">Selecciona…</option>
          {departments.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>
      <F name="city" label="Ciudad" value={p?.city} />
      <F name="address" label="Dirección" value={p?.address} className="sm:col-span-2" />
      <div className="flex items-center gap-4 sm:col-span-2">
        <button className="btn-dark" disabled={pending}>{pending ? "Guardando…" : "Guardar datos"}</button>
        {state && <span className={`text-sm ${state.ok ? "text-green-700" : "text-sale"}`}>{state.message}</span>}
      </div>
    </form>
  );
}

function F({ name, label, value, className = "" }: { name: string; label: string; value?: string | null; className?: string }) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} defaultValue={value ?? ""} className="input" />
    </div>
  );
}
