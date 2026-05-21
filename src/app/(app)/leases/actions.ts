"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const LeaseSchema = z.object({
  unit_id: z.string().uuid(),
  tenant_id: z.string().uuid(),
  start_date: z.string().min(1),
  end_date: z.string().min(1),
  monthly_rent: z.coerce.number().positive(),
  security_deposit: z.coerce.number().nonnegative().optional().nullable(),
  rent_due_day: z.coerce.number().int().min(1).max(28).default(1),
  notes: z.string().optional().nullable(),
});

function addMonths(date: Date, n: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
}

function dueDateForMonth(year: number, month: number, dueDay: number): Date {
  // month is 0-indexed; clamp to last day if needed (we restrict 1-28 so safe)
  return new Date(year, month, dueDay);
}

export async function createLease(formData: FormData) {
  const parsed = LeaseSchema.safeParse({
    unit_id: formData.get("unit_id"),
    tenant_id: formData.get("tenant_id"),
    start_date: formData.get("start_date"),
    end_date: formData.get("end_date"),
    monthly_rent: formData.get("monthly_rent"),
    security_deposit: formData.get("security_deposit") || null,
    rent_due_day: formData.get("rent_due_day") || 1,
    notes: (formData.get("notes") as string) || null,
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const start = new Date(parsed.data.start_date);
  const end = new Date(parsed.data.end_date);
  if (end <= start) throw new Error("End date must be after start date");

  // Create lease
  const { data: lease, error } = await supabase
    .from("leases")
    .insert({
      user_id: user.id,
      unit_id: parsed.data.unit_id,
      tenant_id: parsed.data.tenant_id,
      start_date: parsed.data.start_date,
      end_date: parsed.data.end_date,
      monthly_rent: parsed.data.monthly_rent,
      security_deposit: parsed.data.security_deposit ?? null,
      rent_due_day: parsed.data.rent_due_day,
      notes: parsed.data.notes,
      status: "active",
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  // Generate rent schedule for the duration of the lease
  const payments: any[] = [];
  let cursor = dueDateForMonth(start.getFullYear(), start.getMonth(), parsed.data.rent_due_day);
  // If the due day already passed in the start month, still create that month's payment
  // (some lease starts mid-month — first payment usually on next due day, but include this month for clarity)
  while (cursor <= end) {
    payments.push({
      user_id: user.id,
      lease_id: lease.id,
      due_date: cursor.toISOString().slice(0, 10),
      amount_due: parsed.data.monthly_rent,
      amount_paid: 0,
      status: "due",
    });
    cursor = addMonths(cursor, 1);
  }

  if (payments.length) {
    const { error: insertErr } = await supabase.from("rent_payments").insert(payments);
    if (insertErr) throw new Error(insertErr.message);
  }

  revalidatePath("/leases");
  revalidatePath("/rent");
  revalidatePath("/dashboard");
  redirect("/leases");
}

export async function endLease(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase
    .from("leases")
    .update({ status: "terminated" })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/leases");
  redirect("/leases");
}
