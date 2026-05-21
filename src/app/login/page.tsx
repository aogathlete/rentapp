import Link from "next/link";
import { Home } from "lucide-react";
import { login } from "../auth/actions";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg mb-8 justify-center">
          <Home className="w-5 h-5 text-brand-600" />
          LedgeTen
        </Link>
        <div className="card p-8">
          <h1 className="text-xl font-bold text-gray-900 mb-1">Sign in</h1>
          <p className="text-sm text-gray-600 mb-6">Welcome back.</p>
          <ErrorBanner searchParams={searchParams} />
          <form action={login} className="space-y-4">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required className="input" />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required className="input" />
            </div>
            <button type="submit" className="btn-primary w-full">Sign in</button>
          </form>
          <p className="text-sm text-gray-600 mt-6 text-center">
            No account?{" "}
            <Link href="/signup" className="text-brand-700 font-medium">
              Start free trial
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

async function ErrorBanner({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
      {error}
    </div>
  );
}
