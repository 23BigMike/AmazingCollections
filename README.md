# Amazing Collections

Tienda en línea de figuras coleccionables (Marvel, DC, Transformers y Funko Pop!).
*Del multiverso a tu colección.*

**Tecnología:** Next.js 16 (React) · Tailwind CSS · Supabase (base de datos, cuentas y archivos) · Resend (correos) · Vercel (hosting).

## Qué incluye

- **Tienda:** inicio, colecciones por categoría, buscador, orden por precio y página de producto con galería.
- **Carrito lateral y checkout:** el cliente llena sus datos, paga con el QR de Nequi o Bancolombia y sube la captura del comprobante.
- **Correo por cada pedido:** llega al correo que pongas en `ORDER_EMAIL_TO` con los datos del cliente, los productos y el comprobante adjunto.
- **Cuentas de cliente** (opcionales): registro, ingreso, recuperar contraseña, historial de pedidos y datos de envío guardados.
- **Panel de superadministrador** (`/admin`): pedidos con su comprobante y cambio de estado, productos (precio, stock, fotos y descripción) y clientes.
- **Botón de WhatsApp** flotante y enlaces "Preguntar por WhatsApp" en cada producto.

## Trabajar en local

```bash
npm install
npm run dev        # http://localhost:3000
```

Sin `.env.local` el sitio muestra el catálogo local (`src/data/catalog.json`), pero no recibe pedidos.

## Configuración (una sola vez)

### 1. Supabase

1. En supabase.com crea un **proyecto nuevo** (por ejemplo `amazing-collections`), en la región São Paulo.
2. En **SQL Editor** ejecuta completo `supabase/schema.sql`, y después `supabase/seed.sql`, que carga los 15 productos.
3. En **Authentication → URL Configuration** pon como *Site URL* la dirección de Vercel y agrega
   `https://TU-DOMINIO/auth/callback` y `http://localhost:3000/auth/callback` a *Redirect URLs*.
4. En **Project Settings → API Keys** copia la URL, la *publishable key* y la *secret key*.
5. Crea tu cuenta en la tienda (`/cuenta/ingresar`) y vuélvete superadministrador ejecutando en **SQL Editor**
   (con tu correo; esta línea no se guarda en el proyecto, así tu correo no queda público):
   `update public.profiles set role = 'superadmin' where lower(email) = lower('TU-CORREO');`
6. Entra a `/admin`: en cada ingreso se envía un código de 6 dígitos al correo del superadministrador (por Resend, así que esa cuenta
   de Resend debe ser del mismo correo mientras no haya dominio propio). Sin el código, ni el panel ni la base de datos muestran nada.

### 2. Resend (correos de pedidos)

Crea una cuenta en resend.com **con el correo donde quieres recibir los pedidos** y genera una API key. Mientras no tengas dominio
propio, Resend solo permite enviar correos al dueño de la cuenta, que es justo quien debe recibir los pedidos.

### 3. Variables de entorno

Copia `.env.example` como `.env.local` y llena los valores. En Vercel ponlos en **Settings → Environment Variables**.

**Anti-robots del checkout (opcional, gratis):** en dash.cloudflare.com → Turnstile crea un widget con el dominio de la tienda y pon las dos
claves (`NEXT_PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY`). Sin ellas sigue activo el límite de pedidos por hora.

### 4. Vercel

En vercel.com elige **Add New → Project**, importa este repositorio de GitHub, agrega las variables y haz clic en Deploy.
Cada `git push` a `main` vuelve a publicar el sitio.

## Tareas comunes

- **Poner precios:** `/admin/productos` → Editar. Un producto sin precio aparece como "Precio próximamente" y no se puede comprar.
- **QR de pago:** guarda las imágenes en `public/payments/` y pon su ruta en `src/config/store.ts` (`paymentMethods`).
- **Datos de la tienda** (WhatsApp, Instagram, anuncio superior): `src/config/store.ts`.
- **Regenerar imágenes** desde la carpeta original:
  `node scripts/prepare-images.mjs "C:/Users/montu/Documents/Imagenes Amazing/Amazing Collections"`.
  La agrupación de fotos por producto está en `scripts/image-groups.json`.
- Los productos nuevos se pueden crear directamente desde el panel, con fotos incluidas.
