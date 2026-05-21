import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";
import { StatusBadge, rentStatusVariant } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { recordPayment, markLate } from "./actions";

export default async function RentPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();

  let q = supabase
    .from("rent_payments")
    .select(
      "id, due_date, amount_due, amount_paid, status, paid_date, leases(monthly_rent, tenants(full_name), units(unit_number, properties(name)))"
    )
    .order("due_date", { ascending: false })
    .limit(150);

  if (status === "open") q = q.in("status", ["due", "partial", "late"]);
  else if (status === "paid") q = q.eq("status", "paid");

  const { data: payments } = await q;

  const totals = (payments ?? []).reduce(
    (acc, p) => {
      const due = Number(p.amount_due);
      const paid = Number(p.amount_paid);
      acc.collected += paid;
      acc.outstanding += Math.max(0, due - paid);
      return acc;
    },
    { collected: 0, outstanding: 0 }
  );

  return (
    <div>
      <PageHeader
        title="Rent"
        description="Track every rent payment across all your units."
      />

      <div className="grid grid-cols-2 gap-4 mb-6 max-w-md">
        <div className="card p-4">
          <div className="text-xs uppercase text-gray-500 tracking-wide">Collected</div>
          <div className="mt-1 text-xl font-bold text-green-700">
            {formatCurrency(totals.collected)}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs uppercase text-gray-500 tracking-wide">Outstanding</div>
          <div
            className={`mt-1 text-xl font-bold ${
              totals.outstanding > 0 ? "text-red-700" : "text-gray-900"
            }`}
          >
            {formatCurrency(totals.outstanding)}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4 text-sm">
        <FilterLink href="/rent" current={!status}>All</FilterLink>
        <FilterLink href="/rent?status=open" current={status === "open"}>Outstanding</FilterLink>
        <FilterLink href="/rent?status=paid" current={status === "paid"}>Paid</FilterLink>
      </div>

      {!payments || payments.length === 0 ? (
        <EmptyState
          title="No rent payments yet"
          description="Create a lease and the rent schedule will be generated automatically."
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="table-base">
            <thead>
              <tr>
                <th>Due</th>
                <th>Tenant</th>
                <th>Unit</th>
                <th>Due</th>
                <th>Paid</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p: any) => {
                const due = Number(p.amount_due);
                const paid = Number(p.amount_paid);
                const remaining = Math.max(0, due - paid);
                return (
                  <tr key={p.id}>
                    <td>{formatDate(p.due_date)}</td>
                    <td>{p.leases?.tenants?.full_name ?? "—"}</td>
                    <td className="text-xs">
                      {p.leases?.units?.properties?.name} · {p.leases?.units?.unit_number}
                    </td>
                    <td>{formatCurrency(due)}</td>
                    <td>
                      {formatCurrency(paid)}
                      {remaining > 0 && (
                        <span className="text-xs text-gray-500 ml-1">
                          ({formatCurrency(remaining)} left)
                        </span>
                      )}
                    </td>
                    <td>
                      <StatusBadge variant={rentStatusVariant(p.status)}>
                        {p.status}
                      </StatusBadge>
                    </td>
                    <td>
                      {p.status !== "paid" ? (
                        <div className="flex items-center gap-1">
                          <form action={recordPayment} className="flex items-center gap-1">
                            <input type="hidden" name="id" value={p.id} />
                            <input
                              name="amount_paid"
                              type="number"
                              step="0.01"
                              defaultValue={remaining}
                              className="input !py-1 !px-2 w-24 text-sm"
                            />
                            <button type="submit" className="btn-primary !py-1 !px-2 text-xs">
                              Record
                            </button>
                          </form>
                          {p.status === "due" && (
                            <form action={markLate}>
                              <input type="hidden" name="id" value={p.id} />
                              <button
                                type="submit"
                                className="text-xs text-red-700 hover:underline ml-1"
                              >
                                Late
                              </button>
                            </form>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500">
                          Paid {formatDate(p.paid_date)}
                        </span>
                      )}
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

import Link from "next/link";

function FilterLink({
  href,
  current,
  children,
}: {
  href: string;
  current: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={
        current
          ? "px-3 py-1.5 rounded-md bg-brand-600 text-white text-xs font-medium"
          : "px-3 py-1.5 rounded-md bg-white border border-gray-200 text-gray-700 text-xs font-medium hover:bg-gray-50"
      }
    >
      {children}
    </Link>
  );
}
