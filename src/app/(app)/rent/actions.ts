"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function recordPayment(formData: FormData) {
  const id = String(formData.get("id"));
  const amount = Number(formData.get("amount_paid"));
  const paid_date = String(formData.get("paid_date") || new Date().toISOString().slice(0, 10));
  if (!Number.isFinite(amount) || amount < 0) throw new Error("Invalid amount");

  const supabase = await createClient();

  const { data: existing, error: readErr } = await supabase
    .from("rent_payments")
    .select("amount_due, amount_paid")
    .eq("id", id)
    .single();
  if (readErr) throw new Error(readErr.message);

  const newPaid = Number(existing.amount_paid) + amount;
  const status =
    newPaid >= Number(existing.amount_due)
      ? "paid"
      : newPaid > 0
      ? "partial"
      : "due";

  const { error } = await supabase
    .from("rent_payments")
    .update({
      amount_paid: newPaid,
      paid_date: status === "paid" ? paid_date : null,
      status,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/rent");
  revalidatePath("/dashboard");
}

export async function markLate(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase
    .from("rent_payments")
    .update({ status: "late" })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/rent");
}
