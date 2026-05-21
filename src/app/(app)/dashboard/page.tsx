import Link from "next/link";
import { Building2, Users, FileSignature, Wrench, Plus, AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { StatusBadge, rentStatusVariant } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [
    { count: propertyCount },
    { count: unitCount },
    { count: activeLeases },
    { count: openMaintenance },
    { data: outstanding },
    { data: upcomingRent },
    { data: recentMaintenance },
  ] = await Promise.all([
    supabase.from("properties").select("*", { count: "exact", head: true }),
    supabase.from("units").select("*", { count: "exact", head: true }),
    supabase.from("leases").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase
      .from("maintenance_requests")
      .select("*", { count: "exact", head: true })
      .in("status", ["open", "scheduled", "in_progress"]),
    supabase
      .from("rent_payments")
      .select("amount_due, amount_paid")
      .in("status", ["due", "partial", "late"]),
    supabase
      .from("rent_payments")
      .select("id, due_date, amount_due, amount_paid, status, leases(monthly_rent, tenants(full_name), units(unit_number, properties(name)))")
      .in("status", ["due", "partial", "late"])
      .order("due_date", { ascending: true })
      .limit(8),
    supabase
      .from("maintenance_requests")
      .select("id, title, status, priority, reported_at, units(unit_number, properties(name))")
      .order("reported_at", { ascending: false })
      .limit(5),
  ]);

  const outstandingTotal = (outstanding ?? []).reduce(
    (sum, r) => sum + Number(r.amount_due) - Number(r.amount_paid),
    0
  );

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Your portfolio at a glance"
        action={
          <Link href="/properties/new" className="btn-primary">
            <Plus className="w-4 h-4" /> Add property
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<Building2 className="w-4 h-4" />} label="Properties" value={propertyCount ?? 0} />
        <StatCard icon={<Users className="w-4 h-4" />} label="Units" value={unitCount ?? 0} />
        <StatCard icon={<FileSignature className="w-4 h-4" />} label="Active leases" value={activeLeases ?? 0} />
        <StatCard
          icon={<AlertTriangle className="w-4 h-4" />}
          label="Outstanding rent"
          value={formatCurrency(outstandingTotal)}
          tone={outstandingTotal > 0 ? "warn" : "default"}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Outstanding rent</h2>
            <Link href="/rent" className="text-sm text-brand-700">View all</Link>
          </div>
          {!upcomingRent || upcomingRent.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              No outstanding rent. Great work.
            </div>
          ) : (
            <table className="table-base">
              <thead>
                <tr>
                  <th>Tenant</th>
                  <th>Unit</th>
                  <th>Due</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {upcomingRent.map((r: any) => (
                  <tr key={r.id}>
                    <td>{r.leases?.tenants?.full_name ?? "—"}</td>
                    <td>
                      {r.leases?.units?.properties?.name}
                      {r.leases?.units?.unit_number ? ` · ${r.leases.units.unit_number}` : ""}
                    </td>
                    <td>{formatDate(r.due_date)}</td>
                    <td>{formatCurrency(Number(r.amount_due) - Number(r.amount_paid))}</td>
                    <td>
                      <StatusBadge variant={rentStatusVariant(r.status)}>
                        {r.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">
              <Wrench className="inline w-4 h-4 mr-1 -mt-0.5 text-gray-500" />
              Maintenance
            </h2>
            <Link href="/maintenance" className="text-sm text-brand-700">View all</Link>
          </div>
          <div className="px-5 py-3 text-sm text-gray-600 border-b border-gray-100">
            {openMaintenance ?? 0} open request{openMaintenance === 1 ? "" : "s"}
          </div>
          {!recentMaintenance || recentMaintenance.length === 0 ? (
            <div className="p-6 text-center text-sm text-gray-500">No maintenance yet.</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentMaintenance.map((m: any) => (
                <li key={m.id} className="px-5 py-3">
                  <div className="text-sm font-medium text-gray-900 truncate">{m.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {m.units?.properties?.name} · {formatDate(m.reported_at)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone = "default",
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  tone?: "default" | "warn";
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-gray-500 text-xs font-medium uppercase tracking-wide">
        {icon}
        {label}
      </div>
      <div
        className={`mt-2 text-2xl font-bold ${
          tone === "warn" ? "text-red-700" : "text-gray-900"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
