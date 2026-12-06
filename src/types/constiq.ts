export type AccountType = "Contractor" | "Builder" | "Engineer" | "Business Owner";

export type ProjectStatus = "Planning" | "In Progress" | "On Hold" | "Completed";

export type MaterialCategory =
  | "Cement"
  | "Sand"
  | "Steel"
  | "Bricks"
  | "Aggregates"
  | "Electrical"
  | "Plumbing"
  | "Other";

export type ExpenseCategory =
  | "Materials"
  | "Labour"
  | "Equipment & Machinery"
  | "Permits & Legal"
  | "Subcontractor"
  | "Logistics"
  | "Utilities"
  | "Other";

export interface UserProfile {
  id: string;
  company_id: string | null;
  full_name: string;
  email: string;
  phone: string;
  company_name: string;
  account_type: AccountType;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  owner_id: string;
  name: string;
  industry: string;
  location: string;
  phone: string;
  tax_id: string;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  company_id: string | null;
  name: string;
  location: string;
  client_name: string;
  client_contact: string;
  category: string;
  status: ProjectStatus;
  progress: number;
  budget: number;
  spent: number;
  start_date: string | null;
  end_date: string | null;
  image_url: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface Material {
  id: string;
  user_id: string;
  company_id: string | null;
  project_id: string | null;
  name: string;
  category: MaterialCategory;
  unit: string;
  quantity: number;
  min_stock: number;
  unit_price: number;
  supplier: string;
  supplier_contact: string;
  last_purchased_at: string | null;
  usage_notes: string;
  created_at: string;
  updated_at: string;
}

export interface MaterialTransaction {
  id: string;
  user_id: string;
  material_id: string;
  project_id: string | null;
  type: "purchase" | "usage";
  quantity: number;
  unit_cost: number;
  notes: string;
  transaction_date: string;
  created_at: string;
}

export interface Worker {
  id: string;
  user_id: string;
  company_id: string | null;
  assigned_project_id: string | null;
  full_name: string;
  role: string;
  phone: string;
  email: string;
  daily_wage: number;
  status: "Active" | "On Leave" | "Inactive";
  days_worked: number;
  attendance_rate: number;
  last_attendance_date: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface AttendanceLog {
  id: string;
  user_id: string;
  worker_id: string;
  project_id: string | null;
  log_date: string;
  status: "Present" | "Half Day" | "Absent";
  hours_worked: number;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  company_id: string | null;
  project_id: string | null;
  title: string;
  category: ExpenseCategory;
  amount: number;
  transaction_date: string;
  vendor: string;
  payment_method: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface QuotationItem {
  id: string;
  description: string;
  category: "Material" | "Labour" | "Equipment" | "Service";
  unit: string;
  quantity: number;
  rate: number;
}

export interface Quotation {
  id: string;
  user_id: string;
  company_id: string | null;
  project_id: string | null;
  quote_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  project_title: string;
  project_location: string;
  items: QuotationItem[];
  labour_charges: number;
  tax_rate: number;
  discount_rate: number;
  subtotal: number;
  total_amount: number;
  valid_until: string | null;
  status: "Draft" | "Sent" | "Approved" | "Declined";
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface CostEstimate {
  id: string;
  user_id: string;
  company_id: string | null;
  project_name: string;
  location: string;
  plot_area: number;
  construction_area: number;
  floors: number;
  construction_type: string;
  material_quality: string;
  cost_per_sqft: number;
  total_cost: number;
  cement_bags: number;
  sand_cft: number;
  steel_kg: number;
  bricks_count: number;
  labour_cost: number;
  material_cost: number;
  other_cost: number;
  assumptions: Record<string, number | string>;
  created_at: string;
}

export interface ProjectActivity {
  id: string;
  user_id: string;
  project_id: string;
  action: string;
  detail: string;
  created_at: string;
}
