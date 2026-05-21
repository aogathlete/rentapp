import Link from "next/link";
import { Plus, Building2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";

export default async function PropertiesPage() {
  const supabase = await createClient();
  const { data: properties } = await supabase
    .from("properties")
    .select("id, name, address_line1, city, state, postal_code, property_type, units(count)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <PageHeader
        title="Properties"
        description="Every property you own or manage."
        action={
          <Link href="/properties/new" className="btn-primary">
            <Plus className="w-4 h-4" /> Add property
          </Link>
        }
      />

      {!properties || properties.length === 0 ? (
        <EmptyState
          title="No properties yet"
          description="Start by adding the first property you manage. You can add multiple units to each one."
          action={
            <Link href="/properties/new" className="btn-primary">
              <Plus className="w-4 h-4" /> Add your first property
            </Link>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {properties.map((p: any) => (
            <Link key={p.id} href={`/properties/${p.id}`} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-md bg-brand-50 text-brand-700 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900 truncate">{p.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5 truncate">
                    {p.address_line1}
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {p.city}, {p.state} {p.postal_code}
                  </div>
                  <div className="mt-3 text-xs text-gray-600">
                    {p.units?.[0]?.count ?? 0} unit{p.units?.[0]?.count === 1 ? "" : "s"} ·{" "}
                    {p.property_type.replace(/_/g, " ")}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
