import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { whatsappLink } from "@/config/store";

export const metadata: Metadata = { title: "¡Gracias por tu compra!", robots: { index: false } };

export default async function GraciasPage({ searchParams }: PageProps<"/checkout/gracias">) {
  const { pedido } = await searchParams;
  const number = typeof pedido === "string" ? pedido.replace(/\D/g, "") : "";

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <Image src="/brand/mascota-frente.webp" alt="" width={200} height={168} className="rounded-full" />
      <p className="eyebrow mt-8">Pedido recibido</p>
      <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.18em]">¡Gracias por tu compra!</h1>
      {number && <p className="mt-4 text-lg">Tu número de pedido es <strong>#{number}</strong></p>}
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Vamos a verificar tu comprobante de pago y te confirmaremos el pedido y el costo del envío por WhatsApp o
        correo electrónico.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Guarda tu número de pedido: con él y tu cédula puedes{" "}
        <Link href={number ? `/pedido?n=${number}` : "/pedido"} className="font-semibold text-ink underline">
          consultar el estado de tu pedido
        </Link>{" "}
        cuando quieras.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href={whatsappLink(`¡Hola! Acabo de hacer el pedido #${number} en la tienda.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-dark"
        >
          Escribir por WhatsApp
        </a>
        <Link href="/tienda" className="btn-light">Seguir comprando</Link>
      </div>
    </div>
  );
}
