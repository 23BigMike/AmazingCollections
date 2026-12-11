import type { Metadata } from "next";
import { store } from "@/config/store";

export const metadata: Metadata = { title: "Política de privacidad" };

export default function PrivacidadPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 text-sm leading-relaxed text-neutral-700 md:px-8">
      <h1 className="mb-8 text-2xl font-bold uppercase tracking-[0.16em] text-ink">Política de tratamiento de datos personales</h1>
      <p>
        En cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013, {store.name} informa cómo recolecta, usa y
        protege los datos personales de sus clientes.
      </p>
      <h2 className="mb-2 mt-8 font-bold uppercase tracking-wider text-ink">Responsable</h2>
      <p>
        {store.name}. Contacto: WhatsApp {store.whatsappDisplay} · Instagram {store.instagramHandle}.
      </p>
      <h2 className="mb-2 mt-8 font-bold uppercase tracking-wider text-ink">Datos que recolectamos</h2>
      <p>
        Nombre, cédula, correo electrónico, número de celular, dirección de envío y el comprobante de pago que nos
        envías al hacer un pedido.
      </p>
      <h2 className="mb-2 mt-8 font-bold uppercase tracking-wider text-ink">Para qué los usamos</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>Procesar, verificar y enviar tus pedidos.</li>
        <li>Comunicarnos contigo sobre el estado de tu compra.</li>
        <li>Atender solicitudes, cambios y garantías.</li>
        <li>Enviarte novedades, solo si nos lo autorizas.</li>
      </ul>
      <h2 className="mb-2 mt-8 font-bold uppercase tracking-wider text-ink">Tus derechos</h2>
      <p>
        Puedes conocer, actualizar, rectificar y solicitar la eliminación de tus datos, así como revocar esta
        autorización, escribiéndonos por WhatsApp al {store.whatsappDisplay}. Responderemos en los plazos que establece
        la ley.
      </p>
      <h2 className="mb-2 mt-8 font-bold uppercase tracking-wider text-ink">Seguridad</h2>
      <p>
        Tus datos se guardan en servidores con acceso restringido. Los comprobantes de pago solo los puede ver el
        administrador de la tienda. No vendemos ni compartimos tus datos con terceros, salvo con la transportadora
        que entrega tu pedido.
      </p>
    </article>
  );
}
