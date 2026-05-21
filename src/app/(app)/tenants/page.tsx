import Link from "next/link";
import { Plus, Trash2, Mail, Phone } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";
import { deleteTenant } from "./actions";

export default async function TenantsPage() {
  const supabase = await createClient();
  const { data: tenants } = await supabase
    .from("tenants")
    .select("*, leases(id, status, units(unit_number, properties(name)))")
    .order("full_name");

  return (
    <div>
      <PageHeader
        title="Tenants"
        description="Everyone who has rented from you, past or present."
        action={
          <Link href="/tenants/new" className="btn-primary">
            <Plus className="w-4 h-4" /> Add tenant
          </Link>
        }
      />

      {!tenants || tenants.length === 0 ? (
        <EmptyState
          title="No tenants yet"
          description="Add tenants before you create leases — you'll link them together."
          action={
            <Link href="/tenants/new" className="btn-primary">
              <Plus className="w-4 h-4" /> Add tenant
            </Link>
          }
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="table-base">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Current unit</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t: any) => {
                const active = (t.leases ?? []).find((l: any) => l.status === "active");
                return (
                  <tr key={t.id}>
                    <td className="font-medium">{t.full_name}</td>
                    <td>
                      <div className="flex flex-col gap-0.5 text-xs">
                        {t.email && (
                          <span className="flex items-center gap-1 text-gray-700">
                            <Mail className="w-3 h-3" /> {t.email}
                          </span>
                        )}
                        {t.phone && (
                          <span className="flex items-center gap-1 text-gray-700">
                            <Phone className="w-3 h-3" /> {t.phone}
                          </span>
                        )}
                        {!t.email && !t.phone && <span className="text-gray-400">—</span>}
                      </div>
                    </td>
                    <td>
                      {active ? (
                        <span>
                          {active.units?.properties?.name} · {active.units?.unit_number}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">No active lease</span>
                      )}
                    </td>
                    <td className="text-right">
                      <form action={deleteTenant}>
                        <input type="hidden" name="id" value={t.id} />
                        <button type="submit" className="text-gray-400 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
