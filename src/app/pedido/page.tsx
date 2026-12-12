import type { Metadata } from "next";
import TrackForm from "./TrackForm";

export const metadata: Metadata = { title: "Consultar mi pedido" };

export default async function PedidoPage({ searchParams }: PageProps<"/pedido">) {
  const { n } = await searchParams;
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 md:px-8">
      <p className="eyebrow text-center">Seguimiento</p>
      <h1 className="mb-3 mt-2 text-center text-2xl font-bold uppercase tracking-[0.18em]">Consulta tu pedido</h1>
      <p className="mb-10 text-center text-sm text-muted">
        Escribe el número de pedido que recibiste al comprar y la cédula con la que hiciste la compra.
      </p>
      <TrackForm defaultNumber={typeof n === "string" ? n.replace(/\D/g, "") : ""} />
    </div>
  );
}
