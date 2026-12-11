export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** false mientras no se hayan configurado las variables de Supabase (el sitio usa el catálogo local). */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);
