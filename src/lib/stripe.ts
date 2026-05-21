import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-10-28.acacia" as Stripe.LatestApiVersion,
  typescript: true,
});

export const PLANS = {
  starter: {
    name: "Starter",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER || "",
    price: 19,
    unitLimit: 3,
    features: [
      "Up to 3 units",
      "Rent tracking + reminders",
      "Maintenance log",
      "Expense tracking",
      "Schedule E tax report",
    ],
  },
  pro: {
    name: "Pro",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO || "",
    price: 49,
    unitLimit: 25,
    features: [
      "Up to 25 units",
      "Everything in Starter",
      "Automated late-rent SMS",
      "Document storage",
      "Recurring maintenance reminders",
      "Tenant portal (read-only)",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
