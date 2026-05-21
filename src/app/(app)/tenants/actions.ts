"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const TenantSchema = z.object({
  full_name: z.string().min(1),
  email: z.string().email().optional().nullable().or(z.literal("")),
  phone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function createTenant(formData: FormData) {
  const raw = {
    full_name: String(formData.get("full_name") ?? ""),
    email: (formData.get("email") as string) || null,
    phone: (formData.get("phone") as string) || null,
    notes: (formData.get("notes") as string) || null,
  };
  const parsed = TenantSchema.safeParse(raw);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("tenants").insert({
    user_id: user.id,
    full_name: parsed.data.full_name,
    email: raw.email || null,
    phone: raw.phone,
    notes: raw.notes,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/tenants");
  redirect("/tenants");
}

export async function deleteTenant(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase.from("tenants").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/tenants");
  redirect("/tenants");
}
