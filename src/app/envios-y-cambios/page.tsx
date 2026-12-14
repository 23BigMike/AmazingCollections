import type { Metadata } from "next";
import { store, whatsappLink } from "@/config/store";

export const metadata: Metadata = { title: "Envíos y cambios" };

// Texto base: ajústalo con tus condiciones reales (tiempos, transportadora, garantías).
export default function EnviosPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 text-sm leading-relaxed text-ink/75 md:px-8">
      <h1 className="mb-8 text-2xl font-bold uppercase tracking-[0.16em] text-ink">Envíos y cambios</h1>
      <h2 className="mb-2 font-bold uppercase tracking-wider text-ink">Cómo comprar</h2>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Agrega tus productos al carrito y llena tus datos de envío.</li>
        <li>Paga escaneando el QR de Nequi, Bancolombia o Bre-B (o con la llave Bre-B desde cualquier banco).</li>
        <li>Sube la captura del comprobante y confirma tu pedido.</li>
        <li>Verificamos el pago y te avisamos por WhatsApp o correo.</li>
      </ol>
      <h2 className="mb-2 mt-8 font-bold uppercase tracking-wider text-ink">Envíos</h2>
      <p>
        Hacemos envíos a toda Colombia. {store.shippingNote} Cuando despachemos tu pedido te compartiremos el número de
        guía.
      </p>
      <h2 className="mb-2 mt-8 font-bold uppercase tracking-wider text-ink">Cambios y garantía</h2>
      <p>
        Si tu producto llega con algún defecto de fábrica, escríbenos dentro de los 5 días siguientes a la entrega
        con fotos del producto y de su empaque, y te ayudamos con el cambio.
      </p>
      <p className="mt-8">
        ¿Dudas?{" "}
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
          Escríbenos por WhatsApp
        </a>
        .
      </p>
    </article>
  );
}
