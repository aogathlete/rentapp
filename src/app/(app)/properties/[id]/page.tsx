import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { formatCurrency, formatDate } from "@/lib/utils";
import { createUnit, deleteProperty, deleteUnit } from "../actions";

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: property } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .single();

  if (!property) notFound();

  const { data: units } = await supabase
    .from("units")
    .select("*, leases(id, status, monthly_rent, tenants(full_name))")
    .eq("property_id", id)
    .order("unit_number");

  return (
    <div>
      <PageHeader
        title={property.name}
        description={`${property.address_line1}, ${property.city}, ${property.state} ${property.postal_code}`}
        action={
          <form action={deleteProperty}>
            <input type="hidden" name="id" value={property.id} />
            <button
              type="submit"
              className="btn-secondary text-red-700"
              formNoValidate
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </form>
        }
      />

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <InfoCell label="Type" value={property.property_type.replace(/_/g, " ")} />
        <InfoCell label="Purchase date" value={formatDate(property.purchase_date)} />
        <InfoCell label="Purchase price" value={formatCurrency(property.purchase_price)} />
      </div>

      <div className="card p-0 mb-8 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Units</h2>
        </div>
        {!units || units.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">No units yet.</div>
        ) : (
          <table className="table-base">
            <thead>
              <tr>
                <th>Unit</th>
                <th>Beds / Baths</th>
                <th>Sq Ft</th>
                <th>Market Rent</th>
                <th>Tenant</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {units.map((u: any) => {
                const activeLease = (u.leases ?? []).find((l: any) => l.status === "active");
                return (
                  <tr key={u.id}>
                    <td className="font-medium">{u.unit_number}</td>
                    <td>
                      {u.bedrooms ?? "—"} / {u.bathrooms ?? "—"}
                    </td>
                    <td>{u.square_feet ?? "—"}</td>
                    <td>{formatCurrency(u.market_rent)}</td>
                    <td>
                      {activeLease?.tenants?.full_name ?? (
                        <span className="text-gray-400 italic">Vacant</span>
                      )}
                    </td>
                    <td className="text-right">
                      <form action={deleteUnit}>
                        <input type="hidden" name="id" value={u.id} />
                        <input type="hidden" name="property_id" value={property.id} />
                        <button
                          type="submit"
                          className="text-gray-400 hover:text-red-600"
                          title="Delete unit"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="card p-6 max-w-2xl">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add unit
        </h3>
        <form action={createUnit} className="space-y-4">
          <input type="hidden" name="property_id" value={property.id} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Unit number / name</label>
              <input name="unit_number" required className="input" placeholder="e.g. A, 101, Main" />
            </div>
            <div>
              <label className="label">Market rent</label>
              <input name="market_rent" type="number" step="0.01" className="input" placeholder="0.00" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Bedrooms</label>
              <input name="bedrooms" type="number" step="0.5" className="input" />
            </div>
            <div>
              <label className="label">Bathrooms</label>
              <input name="bathrooms" type="number" step="0.5" className="input" />
            </div>
            <div>
              <label className="label">Square feet</label>
              <input name="square_feet" type="number" className="input" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary">Add unit</button>
          </div>
        </form>
      </div>

      <div className="mt-8 text-sm">
        <Link href="/properties" className="text-brand-700">← All properties</Link>
      </div>
    </div>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs text-gray-500 uppercase tracking-wide">{label}</div>
      <div className="mt-1 font-medium text-gray-900 capitalize">{value}</div>
    </div>
  );
}
