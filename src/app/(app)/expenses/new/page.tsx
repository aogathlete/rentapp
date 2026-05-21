import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";
import { EXPENSE_CATEGORIES } from "@/types/database";
import { createExpense } from "../actions";

export default async function NewExpensePage() {
  const supabase = await createClient();

  const [{ data: properties }, { data: units }] = await Promise.all([
    supabase.from("properties").select("id, name").order("name"),
    supabase.from("units").select("id, unit_number, property_id").order("unit_number"),
  ]);

  if (!properties || properties.length === 0) {
    return (
      <div>
        <PageHeader title="Log expense" />
        <EmptyState
          title="Add a property first"
          description="Every expense is associated with a property for Schedule E reporting."
          action={
            <Link href="/properties/new" className="btn-primary">Add property</Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Log expense" description="Categorize for IRS Schedule E reporting." />
      <form action={createExpense} className="card p-6 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Property</label>
            <select name="property_id" required defaultValue="" className="input">
              <option value="" disabled>Select property</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Unit (optional)</label>
            <select name="unit_id" defaultValue="" className="input">
              <option value="">— Property-level —</option>
              {(units ?? []).map((u: any) => (
                <option key={u.id} value={u.id} data-property={u.property_id}>
                  {u.unit_number}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Date</label>
            <input
              name="expense_date"
              type="date"
              required
              defaultValue={new Date().toISOString().slice(0, 10)}
              className="input"
            />
          </div>
          <div>
            <label className="label">Amount</label>
            <input name="amount" type="number" step="0.01" required className="input" />
          </div>
          <div>
            <label className="label">Category</label>
            <select name="category" required defaultValue="Repairs" className="input">
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Vendor</label>
          <input name="vendor" className="input" placeholder="e.g. Home Depot" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea name="description" rows={2} className="input" placeholder="What was this for?" />
        </div>

        <div className="flex justify-end gap-3">
          <Link href="/expenses" className="btn-ghost">Cancel</Link>
          <button type="submit" className="btn-primary">Log expense</button>
        </div>
      </form>
    </div>
  );
}
