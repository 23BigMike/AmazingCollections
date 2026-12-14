import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HideOnAdmin from "@/components/HideOnAdmin";
import WhatsAppButton from "@/components/WhatsAppButton";
import { store } from "@/config/store";
import "./globals.css";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: `${store.name} — ${store.slogan}`, template: `%s · ${store.name}` },
  description:
    "Figuras coleccionables de Marvel, DC, Transformers y Funko Pop! en Colombia. Paga con Nequi, Bancolombia o Bre-B.",
  openGraph: { siteName: store.name, locale: "es_CO", type: "website", images: ["/brand/logo-circle.png"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${montserrat.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <HideOnAdmin>
          <Header />
        </HideOnAdmin>
        <main className="flex-1">{children}</main>
        <HideOnAdmin>
          <Footer />
          <CartDrawer />
          <WhatsAppButton />
        </HideOnAdmin>
      </body>
    </html>
  );
}
