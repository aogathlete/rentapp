"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const MaintSchema = z.object({
  unit_id: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  vendor: z.string().optional().nullable(),
  cost: z.coerce.number().nonnegative().optional().nullable(),
});

export async function createMaintenance(formData: FormData) {
  const parsed = MaintSchema.safeParse({
    unit_id: formData.get("unit_id"),
    title: formData.get("title"),
    description: (formData.get("description") as string) || null,
    priority: formData.get("priority") || "medium",
    vendor: (formData.get("vendor") as string) || null,
    cost: formData.get("cost") || null,
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("maintenance_requests").insert({
    user_id: user.id,
    unit_id: parsed.data.unit_id,
    title: parsed.data.title,
    description: parsed.data.description,
    priority: parsed.data.priority,
    vendor: parsed.data.vendor,
    cost: parsed.data.cost ?? null,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/maintenance");
  revalidatePath("/dashboard");
  redirect("/maintenance");
}

export async function updateMaintenanceStatus(formData: FormData) {
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  const supabase = await createClient();
  const update: any = { status };
  if (status === "completed") update.completed_at = new Date().toISOString();
  const { error } = await supabase.from("maintenance_requests").update(update).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/maintenance");
  revalidatePath("/dashboard");
}

export async function deleteMaintenance(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase.from("maintenance_requests").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/maintenance");
  redirect("/maintenance");
}
