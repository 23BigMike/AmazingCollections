"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(_: unknown, form: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/cuenta/ingresar");
  const v = (k: string, max = 200) => String(form.get(k) ?? "").trim().slice(0, max) || null;
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: v("full_name"),
      document_id: v("document_id", 20),
      phone: v("phone", 20),
      department: v("department"),
      city: v("city"),
      address: v("address", 300),
    })
    .eq("id", user.id);
  revalidatePath("/cuenta");
  return error ? { ok: false, message: "No se pudieron guardar los datos." } : { ok: true, message: "Datos guardados." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
