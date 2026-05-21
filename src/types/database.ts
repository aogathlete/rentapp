export type SubscriptionTier = "free" | "starter" | "pro";
export type LeaseStatus = "draft" | "active" | "ended" | "terminated";
export type RentStatus = "due" | "paid" | "partial" | "late";
export type MaintenanceStatus = "open" | "scheduled" | "in_progress" | "completed" | "cancelled";
export type MaintenancePriority = "low" | "medium" | "high" | "urgent";

export const EXPENSE_CATEGORIES = [
  "Advertising",
  "Auto and travel",
  "Cleaning and maintenance",
  "Commissions",
  "Insurance",
  "Legal and professional",
  "Management fees",
  "Mortgage interest",
  "Repairs",
  "Supplies",
  "Property taxes",
  "Utilities",
  "Depreciation",
  "HOA fees",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  subscription_tier: SubscriptionTier;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: string | null;
  subscription_current_period_end: string | null;
  created_at: string;
}

export interface Property {
  id: string;
  user_id: string;
  name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  property_type: string;
  purchase_date: string | null;
  purchase_price: number | null;
  notes: string | null;
  created_at: string;
}

export interface Unit {
  id: string;
  property_id: string;
  unit_number: string;
  bedrooms: number | null;
  bathrooms: number | null;
  square_feet: number | null;
  market_rent: number | null;
  notes: string | null;
  created_at: string;
}

export interface Tenant {
  id: string;
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  created_at: string;
}

export interface Lease {
  id: string;
  user_id: string;
  unit_id: string;
  tenant_id: string;
  start_date: string;
  end_date: string;
  monthly_rent: number;
  security_deposit: number | null;
  rent_due_day: number;
  status: LeaseStatus;
  notes: string | null;
  created_at: string;
}

export interface RentPayment {
  id: string;
  user_id: string;
  lease_id: string;
  due_date: string;
  amount_due: number;
  amount_paid: number;
  paid_date: string | null;
  status: RentStatus;
  notes: string | null;
  created_at: string;
}

export interface MaintenanceRequest {
  id: string;
  user_id: string;
  unit_id: string;
  title: string;
  description: string | null;
  status: MaintenanceStatus;
  priority: MaintenancePriority;
  vendor: string | null;
  cost: number | null;
  reported_at: string;
  completed_at: string | null;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  property_id: string;
  unit_id: string | null;
  expense_date: string;
  amount: number;
  category: ExpenseCategory;
  vendor: string | null;
  description: string | null;
  created_at: string;
}
