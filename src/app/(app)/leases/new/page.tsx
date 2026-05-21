import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";
import { createLease } from "../actions";

export default async function NewLeasePage() {
  const supabase = await createClient();

  const [{ data: units }, { data: tenants }] = await Promise.all([
    supabase
      .from("units")
      .select("id, unit_number, market_rent, properties(id, name)")
      .order("unit_number"),
    supabase.from("tenants").select("id, full_name").order("full_name"),
  ]);

  const needsUnits = !units || units.length === 0;
  const needsTenants = !tenants || tenants.length === 0;

  if (needsUnits || needsTenants) {
    return (
      <div>
        <PageHeader title="New lease" />
        <EmptyState
          title="Add a unit and a tenant first"
          description={`You need ${needsUnits ? "at least one unit" : ""}${needsUnits && needsTenants ? " and " : ""}${needsTenants ? "at least one tenant" : ""} before you can create a lease.`}
          action={
            <div className="flex items-center justify-center gap-2">
              {needsUnits && (
                <Link href="/properties/new" className="btn-primary">Add property</Link>
              )}
              {needsTenants && (
                <Link href="/tenants/new" className="btn-secondary">Add tenant</Link>
              )}
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="New lease" description="We'll generate the full rent schedule from this." />
      <form action={createLease} className="card p-6 space-y-5">
        <div>
          <label className="label">Unit</label>
          <select name="unit_id" required className="input" defaultValue="">
            <option value="" disabled>Select a unit</option>
            {units!.map((u: any) => (
              <option key={u.id} value={u.id}>
                {u.properties?.name} · {u.unit_number}
                {u.market_rent ? ` — $${u.market_rent}/mo market` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Tenant</label>
          <select name="tenant_id" required className="input" defaultValue="">
            <option value="" disabled>Select a tenant</option>
            {tenants!.map((t) => (
              <option key={t.id} value={t.id}>{t.full_name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Start date</label>
            <input name="start_date" type="date" required className="input" />
          </div>
          <div>
            <label className="label">End date</label>
            <input name="end_date" type="date" required className="input" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">Monthly rent</label>
            <input name="monthly_rent" type="number" step="0.01" required className="input" />
          </div>
          <div>
            <label className="label">Security deposit</label>
            <input name="security_deposit" type="number" step="0.01" className="input" />
          </div>
          <div>
            <label className="label">Rent due day</label>
            <input name="rent_due_day" type="number" min={1} max={28} defaultValue={1} required className="input" />
          </div>
        </div>

        <div>
          <label className="label">Notes</label>
          <textarea name="notes" rows={3} className="input" />
        </div>

        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-gray-500">A rent payment will be created for each month of the lease.</p>
          <div className="flex gap-3">
            <Link href="/leases" className="btn-ghost">Cancel</Link>
            <button type="submit" className="btn-primary">Create lease</button>
          </div>
        </div>
      </form>
    </div>
  );
}
