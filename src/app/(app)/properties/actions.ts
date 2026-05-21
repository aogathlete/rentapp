"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const PropertySchema = z.object({
  name: z.string().min(1, "Name is required"),
  address_line1: z.string().min(1),
  address_line2: z.string().optional().nullable(),
  city: z.string().min(1),
  state: z.string().min(1).max(40),
  postal_code: z.string().min(1),
  property_type: z.enum(["single_family", "duplex", "triplex", "fourplex", "multifamily", "condo", "townhouse", "other"]),
  purchase_date: z.string().optional().nullable(),
  purchase_price: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const UnitSchema = z.object({
  property_id: z.string().uuid(),
  unit_number: z.string().min(1),
  bedrooms: z.string().optional().nullable(),
  bathrooms: z.string().optional().nullable(),
  square_feet: z.string().optional().nullable(),
  market_rent: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

function toNumOrNull(v: FormDataEntryValue | null) {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function toStrOrNull(v: FormDataEntryValue | null) {
  if (v == null) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

export async function createProperty(formData: FormData) {
  const parsed = PropertySchema.safeParse({
    name: formData.get("name"),
    address_line1: formData.get("address_line1"),
    address_line2: toStrOrNull(formData.get("address_line2")),
    city: formData.get("city"),
    state: formData.get("state"),
    postal_code: formData.get("postal_code"),
    property_type: formData.get("property_type") ?? "single_family",
    purchase_date: toStrOrNull(formData.get("purchase_date")),
    purchase_price: toStrOrNull(formData.get("purchase_price")),
    notes: toStrOrNull(formData.get("notes")),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("properties")
    .insert({
      ...parsed.data,
      purchase_price: parsed.data.purchase_price ? Number(parsed.data.purchase_price) : null,
      user_id: user.id,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  // Auto-create a "Main" unit for single-family properties
  if (parsed.data.property_type === "single_family") {
    await supabase.from("units").insert({
      property_id: data.id,
      unit_number: "Main",
    });
  }

  revalidatePath("/properties");
  revalidatePath("/dashboard");
  redirect(`/properties/${data.id}`);
}

export async function deleteProperty(formData: FormData) {
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase.from("properties").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/properties");
  revalidatePath("/dashboard");
  redirect("/properties");
}

export async function createUnit(formData: FormData) {
  const parsed = UnitSchema.safeParse({
    property_id: formData.get("property_id"),
    unit_number: formData.get("unit_number"),
    bedrooms: toStrOrNull(formData.get("bedrooms")),
    bathrooms: toStrOrNull(formData.get("bathrooms")),
    square_feet: toStrOrNull(formData.get("square_feet")),
    market_rent: toStrOrNull(formData.get("market_rent")),
    notes: toStrOrNull(formData.get("notes")),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");

  const supabase = await createClient();
  const { error } = await supabase.from("units").insert({
    property_id: parsed.data.property_id,
    unit_number: parsed.data.unit_number,
    bedrooms: toNumOrNull(parsed.data.bedrooms ?? null),
    bathrooms: toNumOrNull(parsed.data.bathrooms ?? null),
    square_feet: toNumOrNull(parsed.data.square_feet ?? null),
    market_rent: toNumOrNull(parsed.data.market_rent ?? null),
    notes: parsed.data.notes,
  });
  if (error) throw new Error(error.message);

  revalidatePath(`/properties/${parsed.data.property_id}`);
  redirect(`/properties/${parsed.data.property_id}`);
}

export async function deleteUnit(formData: FormData) {
  const id = String(formData.get("id"));
  const property_id = String(formData.get("property_id"));
  const supabase = await createClient();
  const { error } = await supabase.from("units").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/properties/${property_id}`);
  redirect(`/properties/${property_id}`);
}
