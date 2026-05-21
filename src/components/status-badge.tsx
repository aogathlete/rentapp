import { cn } from "@/lib/utils";

type Variant = "gray" | "green" | "red" | "amber" | "blue";

const styles: Record<Variant, string> = {
  gray: "bg-gray-100 text-gray-700",
  green: "bg-green-100 text-green-800",
  red: "bg-red-100 text-red-800",
  amber: "bg-amber-100 text-amber-800",
  blue: "bg-blue-100 text-blue-800",
};

export function StatusBadge({
  variant = "gray",
  children,
}: {
  variant?: Variant;
  children: React.ReactNode;
}) {
  return <span className={cn("badge", styles[variant])}>{children}</span>;
}

export function rentStatusVariant(status: string): Variant {
  switch (status) {
    case "paid": return "green";
    case "late": return "red";
    case "partial": return "amber";
    default: return "gray";
  }
}

export function leaseStatusVariant(status: string): Variant {
  switch (status) {
    case "active": return "green";
    case "draft": return "gray";
    case "ended": return "gray";
    case "terminated": return "red";
    default: return "gray";
  }
}

export function maintenanceStatusVariant(status: string): Variant {
  switch (status) {
    case "completed": return "green";
    case "open": return "amber";
    case "scheduled": return "blue";
    case "in_progress": return "blue";
    case "cancelled": return "gray";
    default: return "gray";
  }
}

export function priorityVariant(priority: string): Variant {
  switch (priority) {
    case "urgent": return "red";
    case "high": return "amber";
    case "medium": return "blue";
    default: return "gray";
  }
}
