-- CONSTIQ Production PostgreSQL Schema & Row Level Security
-- Run this migration in your Supabase SQL Editor or via Supabase CLI (`supabase db push`)

create extension if not exists "pgcrypto";

-- 1. COMPANIES
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  industry text default 'Commercial & Infrastructure Construction',
  location text default '',
  phone text default '',
  tax_id text default '',
  currency text default 'USD',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 2. USERS / PROFILES (linked 1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text default '',
  company_name text default '',
  account_type text not null check (account_type in ('Contractor', 'Builder', 'Engineer', 'Business Owner')) default 'Contractor',
  avatar_url text default '',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 3. PROJECTS
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  company_id uuid references public.companies(id) on delete set null,
  name text not null,
  location text not null,
  client_name text default '',
  client_contact text default '',
  category text default 'Commercial High-Rise',
  status text not null check (status in ('Planning', 'In Progress', 'On Hold', 'Completed')) default 'Planning',
  progress integer not null check (progress >= 0 and progress <= 100) default 0,
  budget numeric(14,2) not null default 0,
  spent numeric(14,2) not null default 0,
  start_date date,
  end_date date,
  image_url text default '/images/construction/skyscraper.jpg',
  description text default '',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 4. MATERIALS
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  company_id uuid references public.companies(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  name text not null,
  category text not null check (category in ('Cement', 'Sand', 'Steel', 'Bricks', 'Aggregates', 'Electrical', 'Plumbing', 'Other')) default 'Cement',
  unit text not null default 'Bags',
  quantity numeric(12,2) not null default 0,
  min_stock numeric(12,2) not null default 50,
  unit_price numeric(12,2) not null default 0,
  supplier text default '',
  supplier_contact text default '',
  last_purchased_at date default current_date,
  usage_notes text default '',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 5. MATERIAL TRANSACTIONS (Purchase & Usage History)
create table if not exists public.material_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  material_id uuid references public.materials(id) on delete cascade not null,
  project_id uuid references public.projects(id) on delete set null,
  type text not null check (type in ('purchase', 'usage')),
  quantity numeric(12,2) not null,
  unit_cost numeric(12,2) default 0,
  notes text default '',
  transaction_date date default current_date not null,
  created_at timestamptz default now() not null
);

-- 6. WORKFORCE
create table if not exists public.workforce (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  company_id uuid references public.companies(id) on delete set null,
  assigned_project_id uuid references public.projects(id) on delete set null,
  full_name text not null,
  role text not null,
  phone text default '',
  email text default '',
  daily_wage numeric(10,2) not null default 0,
  status text not null check (status in ('Active', 'On Leave', 'Inactive')) default 'Active',
  days_worked integer not null default 0,
  attendance_rate numeric(5,2) not null default 100,
  last_attendance_date date default current_date,
  notes text default '',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 7. ATTENDANCE LOGS
create table if not exists public.attendance_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  worker_id uuid references public.workforce(id) on delete cascade not null,
  project_id uuid references public.projects(id) on delete set null,
  log_date date not null default current_date,
  status text not null check (status in ('Present', 'Half Day', 'Absent')) default 'Present',
  hours_worked numeric(4,1) default 8.0,
  created_at timestamptz default now() not null
);

-- 8. EXPENSES
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  company_id uuid references public.companies(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  category text not null check (category in ('Materials', 'Labour', 'Equipment & Machinery', 'Permits & Legal', 'Subcontractor', 'Logistics', 'Utilities', 'Other')) default 'Materials',
  amount numeric(14,2) not null default 0,
  transaction_date date not null default current_date,
  vendor text default '',
  payment_method text default 'Bank Transfer',
  notes text default '',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 9. QUOTATIONS
create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  company_id uuid references public.companies(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  quote_number text not null,
  customer_name text not null,
  customer_email text default '',
  customer_phone text default '',
  project_title text not null,
  project_location text default '',
  items jsonb not null default '[]'::jsonb,
  labour_charges numeric(14,2) not null default 0,
  tax_rate numeric(5,2) not null default 10,
  discount_rate numeric(5,2) not null default 0,
  subtotal numeric(14,2) not null default 0,
  total_amount numeric(14,2) not null default 0,
  valid_until date,
  status text not null check (status in ('Draft', 'Sent', 'Approved', 'Declined')) default 'Draft',
  notes text default '',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 10. ESTIMATES
create table if not exists public.estimates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  company_id uuid references public.companies(id) on delete set null,
  project_name text not null,
  location text default '',
  plot_area numeric(12,2) not null,
  construction_area numeric(12,2) not null,
  floors integer not null default 1,
  construction_type text not null,
  material_quality text not null,
  cost_per_sqft numeric(10,2) not null,
  total_cost numeric(14,2) not null,
  cement_bags numeric(12,2) not null,
  sand_cft numeric(12,2) not null,
  steel_kg numeric(12,2) not null,
  bricks_count numeric(12,0) not null,
  labour_cost numeric(14,2) not null,
  material_cost numeric(14,2) not null,
  other_cost numeric(14,2) not null,
  assumptions jsonb not null default '{}'::jsonb,
  created_at timestamptz default now() not null
);

-- 11. PROJECT ACTIVITIES
create table if not exists public.project_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  project_id uuid references public.projects(id) on delete cascade not null,
  action text not null,
  detail text default '',
  created_at timestamptz default now() not null
);

-- ROW LEVEL SECURITY
alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.materials enable row level security;
alter table public.material_transactions enable row level security;
alter table public.workforce enable row level security;
alter table public.attendance_logs enable row level security;
alter table public.expenses enable row level security;
alter table public.quotations enable row level security;
alter table public.estimates enable row level security;
alter table public.project_activities enable row level security;

-- POLICIES: Companies
create policy "Users can view own companies" on public.companies for select using (auth.uid() = owner_id);
create policy "Users can insert own companies" on public.companies for insert with check (auth.uid() = owner_id);
create policy "Users can update own companies" on public.companies for update using (auth.uid() = owner_id);
create policy "Users can delete own companies" on public.companies for delete using (auth.uid() = owner_id);

-- POLICIES: Profiles
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- POLICIES: User-owned tables helper pattern
create policy "Projects user access" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Materials user access" on public.materials for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Material tx user access" on public.material_transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Workforce user access" on public.workforce for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Attendance user access" on public.attendance_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Expenses user access" on public.expenses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Quotations user access" on public.quotations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Estimates user access" on public.estimates for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Activities user access" on public.project_activities for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- TRIGGER: Auto-provision company and profile on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  new_company_id uuid;
  v_full_name text;
  v_company_name text;
  v_phone text;
  v_account_type text;
begin
  v_full_name := coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1));
  v_company_name := coalesce(nullif(new.raw_user_meta_data ->> 'company_name', ''), v_full_name || ' Construction');
  v_phone := coalesce(new.raw_user_meta_data ->> 'phone', '');
  v_account_type := coalesce(new.raw_user_meta_data ->> 'account_type', 'Contractor');

  if v_account_type not in ('Contractor', 'Builder', 'Engineer', 'Business Owner') then
    v_account_type := 'Contractor';
  end if;

  insert into public.companies (owner_id, name, phone)
  values (new.id, v_company_name, v_phone)
  returning id into new_company_id;

  insert into public.profiles (id, company_id, full_name, email, phone, company_name, account_type)
  values (new.id, new_company_id, v_full_name, new.email, v_phone, v_company_name, v_account_type);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
