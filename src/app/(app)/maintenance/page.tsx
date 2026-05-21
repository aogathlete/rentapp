import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";
import {
  StatusBadge,
  maintenanceStatusVariant,
  priorityVariant,
} from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { updateMaintenanceStatus, deleteMaintenance } from "./actions";

export default async function MaintenancePage() {
  const supabase = await createClient();
  const { data: requests } = await supabase
    .from("maintenance_requests")
    .select(
      "id, title, description, status, priority, vendor, cost, reported_at, completed_at, units(unit_number, properties(name))"
    )
    .order("reported_at", { ascending: false });

  return (
    <div>
      <PageHeader
        title="Maintenance"
        description="Every work order, from open to completed."
        action={
          <Link href="/maintenance/new" className="btn-primary">
            <Plus className="w-4 h-4" /> New work order
          </Link>
        }
      />

      {!requests || requests.length === 0 ? (
        <EmptyState
          title="No maintenance requests"
          description="Log a work order to track repairs, vendors, and costs."
          action={
            <Link href="/maintenance/new" className="btn-primary">
              <Plus className="w-4 h-4" /> New work order
            </Link>
          }
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="table-base">
            <thead>
              <tr>
                <th>Title</th>
                <th>Unit</th>
                <th>Reported</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Vendor / Cost</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r: any) => (
                <tr key={r.id}>
                  <td>
                    <div className="font-medium text-gray-900">{r.title}</div>
                    {r.description && (
                      <div className="text-xs text-gray-500 mt-0.5 line-clamp-1 max-w-xs">
                        {r.description}
                      </div>
                    )}
                  </td>
                  <td className="text-xs">
                    {r.units?.properties?.name} · {r.units?.unit_number}
                  </td>
                  <td className="text-xs text-gray-600">{formatDate(r.reported_at)}</td>
                  <td>
                    <StatusBadge variant={priorityVariant(r.priority)}>
                      {r.priority}
                    </StatusBadge>
                  </td>
                  <td>
                    <form action={updateMaintenanceStatus} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={r.id} />
                      <select
                        name="status"
                        defaultValue={r.status}
                        className="input !py-1 !px-2 text-xs w-32"
                      >
                        <option value="open">open</option>
                        <option value="scheduled">scheduled</option>
                        <option value="in_progress">in progress</option>
                        <option value="completed">completed</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                      <button type="submit" className="btn-secondary !py-1 !px-2 text-xs">
                        Save
                      </button>
                    </form>
                    <div className="mt-1">
                      <StatusBadge variant={maintenanceStatusVariant(r.status)}>
                        {r.status.replace(/_/g, " ")}
                      </StatusBadge>
                    </div>
                  </td>
                  <td className="text-xs">
                    {r.vendor && <div>{r.vendor}</div>}
                    {r.cost != null && (
                      <div className="text-gray-600">{formatCurrency(r.cost)}</div>
                    )}
                    {!r.vendor && r.cost == null && <span className="text-gray-400">—</span>}
                  </td>
                  <td className="text-right">
                    <form action={deleteMaintenance}>
                      <input type="hidden" name="id" value={r.id} />
                      <button type="submit" className="text-gray-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </form>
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
