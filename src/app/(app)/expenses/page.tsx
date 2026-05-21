import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/page-header";
import { formatCurrency, formatDate } from "@/lib/utils";
import { deleteExpense } from "./actions";

export default async function ExpensesPage() {
  const supabase = await createClient();
  const { data: expenses } = await supabase
    .from("expenses")
    .select("id, expense_date, amount, category, vendor, description, properties(name), units(unit_number)")
    .order("expense_date", { ascending: false })
    .limit(200);

  const total = (expenses ?? []).reduce((s, e: any) => s + Number(e.amount), 0);

  return (
    <div>
      <PageHeader
        title="Expenses"
        description="Categorized by IRS Schedule E line items."
        action={
          <Link href="/expenses/new" className="btn-primary">
            <Plus className="w-4 h-4" /> Log expense
          </Link>
        }
      />

      <div className="card p-4 mb-6 max-w-sm">
        <div className="text-xs uppercase text-gray-500 tracking-wide">Total (last 200)</div>
        <div className="mt-1 text-2xl font-bold">{formatCurrency(total)}</div>
      </div>

      {!expenses || expenses.length === 0 ? (
        <EmptyState
          title="No expenses logged"
          description="Track every receipt — your future self at tax time will thank you."
          action={
            <Link href="/expenses/new" className="btn-primary">
              <Plus className="w-4 h-4" /> Log expense
            </Link>
          }
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="table-base">
            <thead>
              <tr>
                <th>Date</th>
                <th>Property</th>
                <th>Category</th>
                <th>Vendor / Note</th>
                <th className="text-right">Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e: any) => (
                <tr key={e.id}>
                  <td>{formatDate(e.expense_date)}</td>
                  <td className="text-xs">
                    {e.properties?.name}
                    {e.units?.unit_number ? ` · ${e.units.unit_number}` : ""}
                  </td>
                  <td>
                    <span className="badge bg-gray-100 text-gray-700">{e.category}</span>
                  </td>
                  <td className="text-xs">
                    {e.vendor}
                    {e.description ? (
                      <div className="text-gray-500">{e.description}</div>
                    ) : null}
                  </td>
                  <td className="text-right font-medium">{formatCurrency(e.amount)}</td>
                  <td className="text-right">
                    <form action={deleteExpense}>
                      <input type="hidden" name="id" value={e.id} />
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
