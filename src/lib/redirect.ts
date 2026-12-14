// A dónde llevar a alguien después de iniciar sesión.

/** Solo rutas internas ("/algo"), nunca a otro sitio. Si no hay una válida, la página principal. */
export function safeNext(raw: string | null | undefined, fallback = "/") {
  return raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\") ? raw : fallback;
}

/**
 * El superadministrador va al panel, salvo que venga de una página que lo necesite
 * (el propio panel o crear una nueva contraseña). Los clientes vuelven a donde estaban.
 */
export function afterLogin(next: string, role: string | null | undefined) {
  if (role === "superadmin" && !next.startsWith("/admin") && !next.startsWith("/cuenta/nueva-clave")) return "/admin";
  return next;
}
