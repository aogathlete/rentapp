import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";
import { formatCurrency } from "@/lib/utils";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { year: yearParam } = await searchParams;
  const year = Number(yearParam) || new Date().getFullYear();
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;

  const supabase = await createClient();

  const [{ data: rent }, { data: expenses }, { data: properties }] = await Promise.all([
    supabase
      .from("rent_payments")
      .select("amount_paid, lease_id, leases(unit_id, units(property_id))")
      .gte("due_date", startDate)
      .lte("due_date", endDate),
    supabase
      .from("expenses")
      .select("amount, category, property_id")
      .gte("expense_date", startDate)
      .lte("expense_date", endDate),
    supabase.from("properties").select("id, name"),
  ]);

  const rentByProperty = new Map<string, number>();
  for (const r of rent ?? []) {
    const propId = (r as any).leases?.units?.property_id;
    if (!propId) continue;
    rentByProperty.set(propId, (rentByProperty.get(propId) ?? 0) + Number(r.amount_paid));
  }

  const expenseByProperty = new Map<string, number>();
  const expenseByCategory = new Map<string, number>();
  for (const e of expenses ?? []) {
    expenseByProperty.set(e.property_id, (expenseByProperty.get(e.property_id) ?? 0) + Number(e.amount));
    expenseByCategory.set(e.category, (expenseByCategory.get(e.category) ?? 0) + Number(e.amount));
  }

  const totalIncome = Array.from(rentByProperty.values()).reduce((a, b) => a + b, 0);
  const totalExpenses = Array.from(expenseByProperty.values()).reduce((a, b) => a + b, 0);
  const netIncome = totalIncome - totalExpenses;

  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2];

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Schedule E summary by property and category."
      />

      <div className="flex items-center gap-2 mb-6">
        <span className="text-sm text-gray-600 mr-1">Tax year:</span>
        {years.map((y) => (
          <a
            key={y}
            href={`/reports?year=${y}`}
            className={
              y === year
                ? "px-3 py-1.5 rounded-md bg-brand-600 text-white text-xs font-medium"
                : "px-3 py-1.5 rounded-md bg-white border border-gray-200 text-gray-700 text-xs font-medium hover:bg-gray-50"
            }
          >
            {y}
          </a>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <SummaryCard label="Rental income" value={formatCurrency(totalIncome)} tone="green" />
        <SummaryCard label="Total expenses" value={formatCurrency(totalExpenses)} tone="red" />
        <SummaryCard
          label="Net operating income"
          value={formatCurrency(netIncome)}
          tone={netIncome >= 0 ? "green" : "red"}
        />
      </div>

      {(!properties || properties.length === 0) && (!expenses || expenses.length === 0) ? (
        <EmptyState
          title={`No activity for ${year} yet`}
          description="Once you log rent payments and expenses, your Schedule E summary will populate here."
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">By property</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Income, expenses, and net per property for {year}.
              </p>
            </div>
            <table className="table-base">
              <thead>
                <tr>
                  <th>Property</th>
                  <th className="text-right">Income</th>
                  <th className="text-right">Expenses</th>
                  <th className="text-right">Net</th>
                </tr>
              </thead>
              <tbody>
                {(properties ?? []).map((p) => {
                  const inc = rentByProperty.get(p.id) ?? 0;
                  const exp = expenseByProperty.get(p.id) ?? 0;
                  const net = inc - exp;
                  return (
                    <tr key={p.id}>
                      <td className="font-medium">{p.name}</td>
                      <td className="text-right text-green-700">{formatCurrency(inc)}</td>
                      <td className="text-right text-red-700">{formatCurrency(exp)}</td>
                      <td
                        className={`text-right font-medium ${
                          net >= 0 ? "text-gray-900" : "text-red-700"
                        }`}
                      >
                        {formatCurrency(net)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Expenses by Schedule E line</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Ready for your accountant.
              </p>
            </div>
            <table className="table-base">
              <thead>
                <tr>
                  <th>Category</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(expenseByCategory.entries())
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, total]) => (
                    <tr key={cat}>
                      <td>{cat}</td>
                      <td className="text-right">{formatCurrency(total)}</td>
                    </tr>
                  ))}
                {expenseByCategory.size === 0 && (
                  <tr>
                    <td colSpan={2} className="text-center text-gray-500 text-sm py-6">
                      No expenses recorded for {year}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "green" | "red";
}) {
  return (
    <div className="card p-5">
      <div className="text-xs uppercase text-gray-500 tracking-wide">{label}</div>
      <div
        className={`mt-1 text-2xl font-bold ${
          tone === "green" ? "text-green-700" : "text-red-700"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
