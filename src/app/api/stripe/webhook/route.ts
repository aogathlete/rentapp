import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { stripe, PLANS } from "@/lib/stripe";
import { createClient as createServiceClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

function tierFromPriceId(priceId: string | undefined | null): "starter" | "pro" | "free" {
  if (!priceId) return "free";
  if (priceId === PLANS.pro.priceId) return "pro";
  if (priceId === PLANS.starter.priceId) return "starter";
  return "free";
}

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  const body = await req.text();
  const secret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature!, secret);
  } catch (err: any) {
    return NextResponse.json({ error: `Bad signature: ${err.message}` }, { status: 400 });
  }

  // Service role client (webhooks have no user session)
  const admin = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  async function upsertSubscription(sub: Stripe.Subscription) {
    const userId = (sub.metadata?.supabase_user_id as string) || null;
    const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
    const priceId = sub.items.data[0]?.price.id;
    const tier = tierFromPriceId(priceId);

    let resolvedUserId = userId;
    if (!resolvedUserId) {
      const { data: profile } = await admin
        .from("profiles")
        .select("id")
        .eq("stripe_customer_id", customerId)
        .single();
      resolvedUserId = profile?.id ?? null;
    }
    if (!resolvedUserId) return;

    await admin
      .from("profiles")
      .update({
        stripe_customer_id: customerId,
        stripe_subscription_id: sub.id,
        subscription_status: sub.status,
        subscription_tier: sub.status === "active" || sub.status === "trialing" ? tier : "free",
        subscription_current_period_end: new Date(
          (sub.current_period_end ?? 0) * 1000
        ).toISOString(),
      })
      .eq("id", resolvedUserId);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.subscription) {
          const sub = await stripe.subscriptions.retrieve(session.subscription as string);
          await upsertSubscription(sub);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        await upsertSubscription(event.data.object as Stripe.Subscription);
        break;
      }
      default:
        break;
    }
  } catch (err: any) {
    console.error("Webhook handler error", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
