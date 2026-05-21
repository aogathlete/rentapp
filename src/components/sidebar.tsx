"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  Building2,
  Users,
  FileSignature,
  Receipt,
  Wrench,
  Banknote,
  BarChart3,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/tenants", label: "Tenants", icon: Users },
  { href: "/leases", label: "Leases", icon: FileSignature },
  { href: "/rent", label: "Rent", icon: Receipt },
  { href: "/maintenance", label: "Maintenance", icon: Wrench },
  { href: "/expenses", label: "Expenses", icon: Banknote },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];

export function Sidebar({ userEmail }: { userEmail: string }) {
  const path = usePathname();
  return (
    <aside className="hidden md:flex flex-col w-60 border-r border-gray-200 bg-white">
      <div className="h-16 flex items-center px-6 border-b border-gray-100">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <Home className="w-5 h-5 text-brand-600" />
          LedgeTen
        </Link>
      </div>
      <nav className="flex-1 p-3 space-y-0.5">
        {items.map((it) => {
          const Icon = it.icon;
          const active = path === it.href || path.startsWith(it.href + "/");
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium",
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-700 hover:bg-gray-50"
              )}
            >
              <Icon className="w-4 h-4" />
              {it.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-gray-100 p-3">
        <Link
          href="/settings/billing"
          className={cn(
            "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium",
            path.startsWith("/settings")
              ? "bg-brand-50 text-brand-700"
              : "text-gray-700 hover:bg-gray-50"
          )}
        >
          <Settings className="w-4 h-4" />
          Settings
        </Link>
        <div className="mt-3 px-3 py-2 text-xs text-gray-500 truncate" title={userEmail}>
          {userEmail}
        </div>
      </div>
    </aside>
  );
}
