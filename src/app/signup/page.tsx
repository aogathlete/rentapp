import Link from "next/link";
import { Home } from "lucide-react";
import { signup } from "../auth/actions";

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-6 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg mb-8 justify-center">
          <Home className="w-5 h-5 text-brand-600" />
          LedgeTen
        </Link>
        <div className="card p-8">
          <h1 className="text-xl font-bold text-gray-900 mb-1">Start free trial</h1>
          <p className="text-sm text-gray-600 mb-6">14 days. No credit card.</p>
          <Banner searchParams={searchParams} />
          <form action={signup} className="space-y-4">
            <div>
              <label className="label" htmlFor="full_name">Full name</label>
              <input id="full_name" name="full_name" required className="input" />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required className="input" />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required minLength={8} className="input" />
              <p className="text-xs text-gray-500 mt-1">Minimum 8 characters.</p>
            </div>
            <button type="submit" className="btn-primary w-full">Create account</button>
          </form>
          <p className="text-sm text-gray-600 mt-6 text-center">
            Already have an account?{" "}
            <Link href="/login" className="text-brand-700 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

async function Banner({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const { error, success } = await searchParams;
  if (error) {
    return (
      <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
        {error}
      </div>
    );
  }
  if (success) {
    return (
      <div className="mb-4 p-3 rounded-md bg-green-50 border border-green-200 text-sm text-green-800">
        {success}
      </div>
    );
  }
  return null;
}
