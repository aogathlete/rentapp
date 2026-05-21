import Link from "next/link";
import { Check, Home, Wrench, Receipt, Bell, FileText } from "lucide-react";
import { PLANS } from "@/lib/stripe";

export default function LandingPage() {
  return (
    <main className="bg-white">
      {/* Header */}
      <header className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
            <Home className="w-5 h-5 text-brand-600" />
            LedgeTen
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/login" className="btn-ghost">Sign in</Link>
            <Link href="/signup" className="btn-primary">Start free trial</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-xs font-medium px-3 py-1 rounded-full mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
          Built for landlords with 1–25 units
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-gray-900 leading-tight">
          Property management software
          <br />
          that doesn't cost like enterprise.
        </h1>
        <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
          You own a duplex, maybe three single-families. AppFolio costs $280/month minimum.
          Spreadsheets are a mess. LedgeTen tracks rent, logs maintenance, and organizes
          your Schedule E expenses — for $19/month.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/signup" className="btn-primary px-6 py-3 text-base">
            Start 14-day free trial
          </Link>
          <Link href="#pricing" className="btn-secondary px-6 py-3 text-base">
            See pricing
          </Link>
        </div>
        <p className="mt-4 text-xs text-gray-500">No credit card required to start.</p>
      </section>

      {/* Features */}
      <section className="bg-gray-50 border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Built for the way you actually manage properties
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Receipt className="w-5 h-5" />}
              title="Rent that doesn't slip"
              body="Auto-generates a monthly rent schedule from each lease. See every unit's status at a glance — paid, partial, late."
            />
            <FeatureCard
              icon={<Wrench className="w-5 h-5" />}
              title="Maintenance log"
              body="Track every work order from open to completed, with vendor, cost, and priority. Never forget who fixed what."
            />
            <FeatureCard
              icon={<FileText className="w-5 h-5" />}
              title="Schedule E ready"
              body="Categorize expenses by IRS Schedule E line items. Export a clean year-end summary your accountant will love."
            />
            <FeatureCard
              icon={<Bell className="w-5 h-5" />}
              title="Reminders that work"
              body="Lease expirations, HVAC inspections, smoke detector checks — get notified before they become a problem."
            />
            <FeatureCard
              icon={<Home className="w-5 h-5" />}
              title="Multi-unit support"
              body="Track properties with one unit or twenty. Each unit has its own lease, payments, maintenance, and tenant history."
            />
            <FeatureCard
              icon={<Check className="w-5 h-5" />}
              title="Tenant management"
              body="Store contact info, lease history, and notes for every tenant. Search across years of records in seconds."
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">
          Pricing that respects your margins
        </h2>
        <p className="text-center text-gray-600 mb-12">
          Cancel anytime. No setup fees, no per-unit surcharges.
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          <PlanCard plan="starter" />
          <PlanCard plan="pro" highlighted />
        </div>
      </section>

      <footer className="border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-10 flex items-center justify-between text-sm text-gray-500">
          <span>© {new Date().getFullYear()} LedgeTen</span>
          <div className="flex items-center gap-6">
            <Link href="/login">Sign in</Link>
            <Link href="/signup">Get started</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="card p-6">
      <div className="w-9 h-9 rounded-md bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-600 leading-relaxed">{body}</p>
    </div>
  );
}

function PlanCard({
  plan,
  highlighted = false,
}: {
  plan: "starter" | "pro";
  highlighted?: boolean;
}) {
  const p = PLANS[plan];
  return (
    <div
      className={`card p-8 relative ${
        highlighted ? "ring-2 ring-brand-500 shadow-md" : ""
      }`}
    >
      {highlighted && (
        <div className="absolute -top-3 left-6 bg-brand-600 text-white text-xs font-semibold px-2.5 py-0.5 rounded">
          Most popular
        </div>
      )}
      <h3 className="text-xl font-bold text-gray-900">{p.name}</h3>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-4xl font-bold text-gray-900">${p.price}</span>
        <span className="text-gray-500">/month</span>
      </div>
      <ul className="mt-6 space-y-2.5">
        {p.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
            <Check className="w-4 h-4 text-brand-600 mt-0.5 flex-shrink-0" />
            {f}
          </li>
        ))}
      </ul>
      <Link
        href="/signup"
        className={`mt-8 w-full ${highlighted ? "btn-primary" : "btn-secondary"} justify-center`}
      >
        Start free trial
      </Link>
    </div>
  );
}
