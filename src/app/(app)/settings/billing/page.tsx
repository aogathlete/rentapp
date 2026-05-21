import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { PLANS } from "@/lib/stripe";
import { Check } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function BillingPage() {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier, subscription_status, subscription_current_period_end, stripe_customer_id")
    .single();

  const currentTier = (profile?.subscription_tier ?? "free") as "free" | "starter" | "pro";
  const isActive =
    profile?.subscription_status === "active" || profile?.subscription_status === "trialing";

  return (
    <div className="max-w-3xl">
      <PageHeader title="Billing" description="Manage your plan and payment method." />

      <div className="card p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs uppercase text-gray-500 tracking-wide">Current plan</div>
            <div className="mt-1 text-2xl font-bold capitalize">{currentTier}</div>
            {profile?.subscription_status && (
              <div className="mt-1 text-xs text-gray-600">
                Status: {profile.subscription_status}
                {profile.subscription_current_period_end && (
                  <> · renews {formatDate(profile.subscription_current_period_end)}</>
                )}
              </div>
            )}
          </div>
          {isActive && profile?.stripe_customer_id && (
            <form action="/api/stripe/portal" method="POST">
              <button type="submit" className="btn-secondary">Manage billing</button>
            </form>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <PlanBox planKey="starter" current={currentTier === "starter"} />
        <PlanBox planKey="pro" current={currentTier === "pro"} highlighted />
      </div>
    </div>
  );
}

function PlanBox({
  planKey,
  current,
  highlighted = false,
}: {
  planKey: "starter" | "pro";
  current: boolean;
  highlighted?: boolean;
}) {
  const p = PLANS[planKey];
  return (
    <div className={`card p-6 ${highlighted ? "ring-2 ring-brand-500" : ""}`}>
      <h3 className="text-lg font-bold">{p.name}</h3>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-3xl font-bold">${p.price}</span>
        <span className="text-gray-500 text-sm">/month</span>
      </div>
      <ul className="mt-4 space-y-2">
        {p.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
            <Check className="w-4 h-4 text-brand-600 mt-0.5 flex-shrink-0" />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        {current ? (
          <button disabled className="btn-secondary w-full justify-center">Current plan</button>
        ) : (
          <form action="/api/stripe/checkout" method="POST">
            <input type="hidden" name="plan" value={planKey} />
            <button
              type="submit"
              className={`w-full justify-center ${highlighted ? "btn-primary" : "btn-secondary"}`}
            >
              Start 14-day trial
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
