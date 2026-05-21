"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { EXPENSE_CATEGORIES } from "@/types/database";

const ExpenseSchema = z.object({
  property_id: z.string().uuid(),
  unit_id: z.string().uuid().optional().nullable(),
  expense_date: z.string().min(1),
  amount: z.coerce.number().positive(),
  category: z.enum(EXPENSE_CATEGORIES as readonly [string, ...string[]]),
  vendor: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
});

export async function createExpense(formData: FormData) {
  const parsed = ExpenseSchema.safeParse({
    property_id: formData.get("property_id"),
    unit_id: (formData.get("unit_id") as string) || null,
    expense_date: formData.get("expense_date"),
    amount: formData.get("amount"),
    category: formData.get("category"),
    vendor: (formData.get("vendor") as string) || null,
    description: (formData.get("description") as string) || null,
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("expenses").insert({
    user_id: user.id,
    property_id: parsed.data.property_id,
    unit_id: parsed.data.unit_id || null,
    expense_date: parsed.data.expense_date,
    amount: parsed.data.amount,
    category: parsed.data.category,
    vendor: parsed.data.vendor,
    description: parsed.data.description,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/expenses");
  revalidatePath("/reports");
  redirect("/expenses");
}

export async function deleteExpense(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/expenses");
  revalidatePath("/reports");
}
