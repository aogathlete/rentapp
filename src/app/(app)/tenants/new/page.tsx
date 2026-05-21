import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { createTenant } from "../actions";

export default function NewTenantPage() {
  return (
    <div className="max-w-xl">
      <PageHeader title="Add tenant" />
      <form action={createTenant} className="card p-6 space-y-5">
        <div>
          <label className="label">Full name</label>
          <input name="full_name" required className="input" />
        </div>
        <div>
          <label className="label">Email</label>
          <input name="email" type="email" className="input" />
        </div>
        <div>
          <label className="label">Phone</label>
          <input name="phone" type="tel" className="input" />
        </div>
        <div>
          <label className="label">Notes</label>
          <textarea name="notes" rows={3} className="input" />
        </div>
        <div className="flex justify-end gap-3">
          <Link href="/tenants" className="btn-ghost">Cancel</Link>
          <button type="submit" className="btn-primary">Save tenant</button>
        </div>
      </form>
    </div>
  );
}
