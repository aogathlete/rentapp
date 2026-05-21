import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { createProperty } from "../actions";

export default function NewPropertyPage() {
  return (
    <div className="max-w-2xl">
      <PageHeader title="Add property" description="Add a property to your portfolio." />
      <form action={createProperty} className="card p-6 space-y-5">
        <div>
          <label className="label">Property name</label>
          <input name="name" required placeholder="e.g. Maple Duplex" className="input" />
          <p className="text-xs text-gray-500 mt-1">A friendly name for your records.</p>
        </div>

        <div>
          <label className="label">Property type</label>
          <select name="property_type" className="input" defaultValue="single_family">
            <option value="single_family">Single family</option>
            <option value="duplex">Duplex</option>
            <option value="triplex">Triplex</option>
            <option value="fourplex">Fourplex</option>
            <option value="multifamily">Multifamily (5+)</option>
            <option value="condo">Condo</option>
            <option value="townhouse">Townhouse</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="label">Street address</label>
          <input name="address_line1" required className="input" />
        </div>
        <div>
          <label className="label">Address line 2</label>
          <input name="address_line2" className="input" placeholder="Apt, unit, suite (optional)" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="label">City</label>
            <input name="city" required className="input" />
          </div>
          <div>
            <label className="label">State</label>
            <input name="state" required maxLength={2} className="input uppercase" placeholder="TX" />
          </div>
        </div>
        <div>
          <label className="label">ZIP</label>
          <input name="postal_code" required className="input" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Purchase date</label>
            <input name="purchase_date" type="date" className="input" />
          </div>
          <div>
            <label className="label">Purchase price</label>
            <input name="purchase_price" type="number" step="0.01" className="input" placeholder="0.00" />
          </div>
        </div>

        <div>
          <label className="label">Notes</label>
          <textarea name="notes" rows={3} className="input" />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link href="/properties" className="btn-ghost">Cancel</Link>
          <button type="submit" className="btn-primary">Save property</button>
        </div>
      </form>
    </div>
  );
}
