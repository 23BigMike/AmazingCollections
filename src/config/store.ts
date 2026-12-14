// Datos generales de la tienda. Cambia aquí y se actualiza en todo el sitio.
export const store = {
  name: "Amazing Collections",
  slogan: "Del multiverso a tu colección.",
  whatsapp: "573012711443",
  whatsappDisplay: "301 271 1443",
  instagram: "https://www.instagram.com/amazingcollections_/",
  instagramHandle: "@amazingcollections_",
  announcement: "Envíos a toda Colombia · Paga con Nequi, Bancolombia o Bre-B",
  shippingNote: "El costo del envío se confirma por WhatsApp según tu ciudad.",
};

export const categories = [
  { slug: "marvel", name: "Marvel", description: "Marvel Legends, Spider-Man, Iron Man y más héroes de Marvel." },
  { slug: "dc", name: "DC", description: "Batman, Raven y los héroes de DC Multiverse." },
  { slug: "transformers", name: "Transformers", description: "Autobots y Decepticons de la línea Studio Series." },
  { slug: "funko", name: "Funko Pop!", description: "Funko Pop! de tus personajes favoritos." },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

export const categoryName = (slug: string) =>
  categories.find((c) => c.slug === slug)?.name ?? slug;

// Medios de pago. Los QR están en /public/payments. `account` es la llave o número que el
// cliente puede copiar para pagar sin escanear (déjalo en "" si no quieres mostrarlo).
export const paymentMethods = [
  {
    id: "nequi",
    name: "Nequi",
    app: "Nequi",
    qr: "/payments/nequi-qr.png" as string | null,
    account: "3226368788" as string,
    accountLabel: "Número Nequi",
    holder: "Miguel Narvaez",
  },
  {
    id: "bancolombia",
    name: "Bancolombia",
    app: "Bancolombia",
    qr: "/payments/bancolombia-qr.png" as string | null,
    account: "@narvaez4041" as string,
    accountLabel: "Llave Bre-B",
    holder: "Miguel Narvaez",
  },
  {
    id: "breb",
    name: "Bre-B",
    app: "banco o billetera (Nequi, Bancolombia, Daviplata, Nu…)",
    qr: "/payments/breb-qr.png" as string | null,
    account: "3226368788" as string,
    accountLabel: "Llave Bre-B",
    holder: "Miguel Narvaez",
  },
] as const;

export type PaymentMethodId = (typeof paymentMethods)[number]["id"];

export const orderStatuses = [
  { id: "pendiente", label: "Pendiente de verificación" },
  { id: "pagado", label: "Pago verificado" },
  { id: "enviado", label: "Enviado" },
  { id: "entregado", label: "Entregado" },
  { id: "cancelado", label: "Cancelado" },
] as const;

export type OrderStatus = (typeof orderStatuses)[number]["id"];

export const statusLabel = (id: string) => orderStatuses.find((s) => s.id === id)?.label ?? id;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${store.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
