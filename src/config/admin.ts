import "server-only";

// Correo del administrador. Vive solo en el servidor (variable ORDER_EMAIL_TO en .env.local y en Vercel):
// nunca se escribe en el código, así no aparece en el navegador ni en GitHub.
export const adminEmail = () => process.env.ORDER_EMAIL_TO || undefined;
