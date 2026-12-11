"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function NuevaClavePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    setLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    if (error) {
      setError("No se pudo cambiar la contraseña. Pide un nuevo enlace.");
      setLoading(false);
      return;
    }
    router.replace("/cuenta");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-8 text-center text-xl font-bold uppercase tracking-[0.2em]">Nueva contraseña</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="password">Nueva contraseña</label>
          <input id="password" name="password" type="password" minLength={8} required className="input" autoComplete="new-password" />
        </div>
        {error && <p className="text-sm text-sale">{error}</p>}
        <button className="btn-dark w-full" disabled={loading}>Guardar</button>
      </form>
    </div>
  );
}
