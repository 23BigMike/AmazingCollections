import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "./AuthForm";

export const metadata: Metadata = { title: "Ingresar", robots: { index: false } };

export default function IngresarPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Suspense>
        <AuthForm />
      </Suspense>
    </div>
  );
}
