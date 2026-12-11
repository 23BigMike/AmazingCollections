// Datos generales de la tienda. Cambia aquí y se actualiza en todo el sitio.
export const store = {
  name: "Amazing Collections",
  slogan: "Del multiverso a tu colección.",
  whatsapp: "573012711443",
  whatsappDisplay: "301 271 1443",
  instagram: "https://www.instagram.com/amazingcollections_/",
  instagramHandle: "@amazingcollections_",
  adminEmail: "miguemontu23@gmail.com",
  announcement: "Envíos a toda Colombia · Paga con Nequi o Bancolombia",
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

// Medios de pago. Cuando tengas los QR, guárdalos en /public/payments con estos nombres
// y cambia `qr` de null a la ruta (por ejemplo "/payments/nequi-qr.png").
export const paymentMethods = [
  {
    id: "nequi",
    name: "Nequi",
    qr: null as string | null,
    account: "", // número de Nequi, opcional
    holder: "",
  },
  {
    id: "bancolombia",
    name: "Bancolombia",
    qr: null as string | null,
    account: "", // número de cuenta, opcional
    holder: "",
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
