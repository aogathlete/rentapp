import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";
import { createMaintenance } from "../actions";

export default async function NewMaintenancePage() {
  const supabase = await createClient();
  const { data: units } = await supabase
    .from("units")
    .select("id, unit_number, properties(name)")
    .order("unit_number");

  if (!units || units.length === 0) {
    return (
      <div>
        <PageHeader title="New work order" />
        <EmptyState
          title="Add a property and unit first"
          description="Work orders are linked to a specific unit."
          action={
            <Link href="/properties/new" className="btn-primary">
              Add property
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="New work order" />
      <form action={createMaintenance} className="card p-6 space-y-5">
        <div>
          <label className="label">Unit</label>
          <select name="unit_id" required defaultValue="" className="input">
            <option value="" disabled>Select a unit</option>
            {units.map((u: any) => (
              <option key={u.id} value={u.id}>
                {u.properties?.name} · {u.unit_number}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Title</label>
          <input name="title" required className="input" placeholder="e.g. Water heater leaking" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea name="description" rows={3} className="input" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Priority</label>
            <select name="priority" defaultValue="medium" className="input">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div>
            <label className="label">Vendor</label>
            <input name="vendor" className="input" placeholder="optional" />
          </div>
          <div>
            <label className="label">Estimated cost</label>
            <input name="cost" type="number" step="0.01" className="input" />
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Link href="/maintenance" className="btn-ghost">Cancel</Link>
          <button type="submit" className="btn-primary">Create work order</button>
        </div>
      </form>
    </div>
  );
}
