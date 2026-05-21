import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";
import { StatusBadge, leaseStatusVariant } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { endLease } from "./actions";

export default async function LeasesPage() {
  const supabase = await createClient();
  const { data: leases } = await supabase
    .from("leases")
    .select(
      "id, start_date, end_date, monthly_rent, status, tenants(full_name), units(unit_number, properties(name))"
    )
    .order("start_date", { ascending: false });

  return (
    <div>
      <PageHeader
        title="Leases"
        description="All lease agreements with auto-generated rent schedules."
        action={
          <Link href="/leases/new" className="btn-primary">
            <Plus className="w-4 h-4" /> New lease
          </Link>
        }
      />

      {!leases || leases.length === 0 ? (
        <EmptyState
          title="No leases yet"
          description="Create a lease and we'll generate the rent schedule automatically. You need at least one property, unit, and tenant first."
          action={
            <Link href="/leases/new" className="btn-primary">
              <Plus className="w-4 h-4" /> New lease
            </Link>
          }
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="table-base">
            <thead>
              <tr>
                <th>Tenant</th>
                <th>Unit</th>
                <th>Term</th>
                <th>Rent</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {leases.map((l: any) => (
                <tr key={l.id}>
                  <td className="font-medium">{l.tenants?.full_name}</td>
                  <td>
                    {l.units?.properties?.name} · {l.units?.unit_number}
                  </td>
                  <td className="text-xs text-gray-600">
                    {formatDate(l.start_date)} – {formatDate(l.end_date)}
                  </td>
                  <td>{formatCurrency(l.monthly_rent)}/mo</td>
                  <td>
                    <StatusBadge variant={leaseStatusVariant(l.status)}>
                      {l.status}
                    </StatusBadge>
                  </td>
                  <td className="text-right">
                    {l.status === "active" && (
                      <form action={endLease}>
                        <input type="hidden" name="id" value={l.id} />
                        <button type="submit" className="text-xs text-red-700 hover:underline">
                          Terminate
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
