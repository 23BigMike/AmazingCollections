"use client";
import { useActionState } from "react";
import { signOut } from "../actions";
import { adminCode } from "./actions";

export default function TwoStepForm({ email, next }: { email: string; next: string }) {
  const [state, action, pending] = useActionState(adminCode, { sent: false });

  return (
    <div>
      <h1 className="mb-4 text-center text-xl font-bold uppercase tracking-[0.2em]">Verificación en dos pasos</h1>
      <p className="mb-6 text-center text-sm text-muted">
        {state.sent ? (
          <>
            Escribe el código de 6 dígitos que enviamos a
            {/* En su propia línea y sin partirse. */}
            <strong className="mt-1 block whitespace-nowrap text-ink">{email}</strong>
          </>
        ) : (
          <>
            Para entrar al panel te enviaremos un código de 6 dígitos a <strong className="break-all text-ink">{email}</strong>.
          </>
        )}
      </p>

      {state.sent && (
        <form action={action} className="mb-4 space-y-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label className="label" htmlFor="code">Código de 6 dígitos</label>
            <input
              id="code"
              name="code"
              required
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{3} ?[0-9]{3}"
              maxLength={7}
              title="6 números"
              className="input text-center text-lg tracking-[0.4em]"
            />
          </div>
          <button className="btn-dark w-full" disabled={pending}>{pending ? "Un momento…" : "Verificar"}</button>
        </form>
      )}

      {state.error && <p role="alert" className="mb-4 text-center text-sm text-sale">{state.error}</p>}
      {state.info && <p role="status" className="mb-4 text-center text-sm text-green-700 dark:text-green-400">{state.info}</p>}

      <form action={action}>
        <input type="hidden" name="intent" value="enviar" />
        <button className={`${state.sent ? "btn-light" : "btn-dark"} w-full`} disabled={pending}>
          {pending ? "Un momento…" : state.sent ? "Enviar otro código" : "Enviar código a mi correo"}
        </button>
      </form>

      <form action={signOut} className="mt-6 text-center text-xs">
        <button className="underline">Cerrar sesión</button>
      </form>
    </div>
  );
}
