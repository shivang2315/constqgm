"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowRight,
  Building2,
  Calculator,
  Calendar,
  CheckCircle2,
  DollarSign,
  FileSpreadsheet,
  FolderKanban,
  HardHat,
  MapPin,
  Package,
  Plus,
  Receipt,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { CONSTRUCTION_IMAGES } from "@/lib/constants";
import { formatCompactCurrency, formatCurrency, formatDate, cn } from "@/lib/utils";
import { AnimatedCounter } from "@/components/motion/MotionPrimitives";

export default function DashboardOverviewPage() {
  const {
    loading,
    profile,
    company,
    projects,
    materials,
    workforce,
    expenses,
    activities,
    seedStarterData,
  } = useWorkspace();

  const stats = useMemo(() => {
    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === "In Progress").length;
    const completedProjects = projects.filter((p) => p.status === "Completed").length;
    const totalBudget = projects.reduce((acc, p) => acc + Number(p.budget || 0), 0);
    const totalExpenses = expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0);
    const totalWorkforce = workforce.length;
    return {
      totalProjects,
      activeProjects,
      completedProjects,
      totalBudget,
      totalExpenses,
      totalWorkforce,
    };
  }, [projects, expenses, workforce]);

  const featuredProject = projects[0] ?? null;

  const projectChartData = useMemo(
    () =>
      projects.slice(0, 6).map((p) => ({
        name: p.name.length > 16 ? `${p.name.slice(0, 15)}…` : p.name,
        budget: Math.round(Number(p.budget) / 1000),
        spent: Math.round(Number(p.spent) / 1000),
        progress: p.progress,
      })),
    [projects]
  );

  const expenseChartData = useMemo(() => {
    const map = new Map<string, number>();
    expenses.forEach((e) => {
      const month = e.transaction_date?.slice(0, 7) || "2026-12";
      map.set(month, (map.get(month) ?? 0) + Number(e.amount || 0));
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount: Math.round(amount) }));
  }, [expenses]);

  const upcomingDeadlines = useMemo(
    () =>
      projects
        .filter((p) => p.status !== "Completed" && p.end_date)
        .sort((a, b) => (a.end_date || "").localeCompare(b.end_date || ""))
        .slice(0, 4),
    [projects]
  );

  if (loading && projects.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-3xl bg-[#0B1E38]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#0B1E38]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* HERO GREETING BANNER WITH CONSTRUCTION PHOTOGRAPHY */}
      <div className="relative overflow-hidden rounded-3xl border border-[#263B55] bg-[#0B1E38] p-6 shadow-2xl sm:p-8">
        <div className="absolute inset-0 opacity-20">
          <Image
            src={CONSTRUCTION_IMAGES.aerial}
            alt="Aerial construction infrastructure backdrop"
            fill
            className="object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#06152D] via-[#06152D]/90 to-[#0B1E38]/75" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF9D00]/40 bg-[#FF9D00]/10 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-[#FFB52E] uppercase">
              {company?.name || profile?.company_name || "CONSTIQ COMMAND"}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Welcome back, {profile?.full_name || "Director"}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Monitor live structural progress, material stock health, site
              workforce attendance, and budget variance across your portfolio.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {projects.length === 0 && (
              <button
                type="button"
                onClick={seedStarterData}
                className="inline-flex items-center gap-2 rounded-xl border border-[#FF9D00]/60 bg-[#FF9D00]/15 px-4 py-2.5 text-xs font-bold text-[#FFB52E] transition hover:bg-[#FF9D00] hover:text-[#06152D]"
              >
                <Sparkles className="h-4 w-4" />
                Load Starter Site Data
              </button>
            )}
            <Link
              href="/dashboard/projects?new=1"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-2.5 text-xs font-extrabold text-[#06152D] shadow-lg transition hover:brightness-105"
            >
              <Plus className="h-4 w-4" />
              New Project
            </Link>
            <Link
              href="/dashboard/estimator"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#06152D]/80 px-4 py-2.5 text-xs font-bold text-white transition hover:border-[#FF9D00]"
            >
              <Calculator className="h-4 w-4 text-[#FF9D00]" />
              Cost Estimator
            </Link>
          </div>
        </div>
      </div>

      {/* 6 ANIMATED KPI CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[
          {
            label: "Total Projects",
            val: stats.totalProjects,
            icon: FolderKanban,
            isMoney: false,
          },
          {
            label: "Active Projects",
            val: stats.activeProjects,
            icon: TrendingUp,
            isMoney: false,
          },
          {
            label: "Completed Projects",
            val: stats.completedProjects,
            icon: CheckCircle2,
            isMoney: false,
          },
          {
            label: "Total Budget",
            val: stats.totalBudget,
            icon: Building2,
            isMoney: true,
          },
          {
            label: "Total Expenses",
            val: stats.totalExpenses,
            icon: DollarSign,
            isMoney: true,
          },
          {
            label: "Workforce",
            val: stats.totalWorkforce,
            icon: HardHat,
            isMoney: false,
          },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -5 }}
            className="group relative overflow-hidden rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-5 shadow-lg transition hover:border-[#FF9D00]/60"
          >
            <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-[#FF9D00]/10 blur-xl transition group-hover:bg-[#FF9D00]/25" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">
                {card.label}
              </span>
              <card.icon className="h-4 w-4 text-[#FF9D00]" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-white">
              {card.isMoney ? (
                formatCompactCurrency(card.val)
              ) : (
                <AnimatedCounter value={card.val} />
              )}
            </p>
          </motion.div>
        ))}
      </div>

      {/* FEATURED PROJECT CARD + QUICK ACTIONS */}
      <div className="grid gap-6 lg:grid-cols-12">
        <motion.div
          whileHover={{ y: -4 }}
          className="relative overflow-hidden rounded-3xl border border-[#263B55] bg-[#0B1E38] lg:col-span-7"
        >
          {featuredProject ? (
            <div className="grid h-full md:grid-cols-12">
              <div className="relative min-h-[220px] md:col-span-5">
                <Image
                  src={featuredProject.image_url || CONSTRUCTION_IMAGES.skyscraper}
                  alt={featuredProject.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06152D] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0B1E38]" />
                <span className="absolute top-3 left-3 rounded-full bg-[#FF9D00] px-3 py-1 text-[11px] font-extrabold text-[#06152D]">
                  FEATURED SITE
                </span>
              </div>
              <div className="flex flex-col justify-between p-6 md:col-span-7">
                <div>
                  <span className="text-xs font-bold text-[#FFB52E] uppercase">
                    {featuredProject.status}
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold text-white">
                    {featuredProject.name}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-[#FF9D00]" />
                    {featuredProject.location}
                  </p>
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-300">
                    {featuredProject.description ||
                      "Active development tracked via CONSTIQ live telemetry."}
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Overall Progress</span>
                      <span className="font-bold text-[#FFB52E]">
                        {featuredProject.progress}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#06152D]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${featuredProject.progress}%` }}
                        transition={{ duration: 0.9 }}
                        className="h-full rounded-full bg-gradient-to-r from-[#FF9D00] to-[#FFB52E]"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                    <div>
                      <span className="text-slate-400">Budget: </span>
                      <span className="font-bold text-white">
                        {formatCurrency(featuredProject.budget)}
                      </span>
                    </div>
                    <Link
                      href={`/dashboard/projects/${featuredProject.id}`}
                      className="inline-flex items-center gap-1 font-bold text-[#FFB52E] hover:text-[#FF9D00]"
                    >
                      Inspect Site <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <Building2 className="h-10 w-10 text-[#FF9D00]" />
              <h3 className="mt-3 text-lg font-bold text-white">
                No Construction Projects Yet
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-400">
                Create your first project or load starter construction data to
                populate live telemetry.
              </p>
              <div className="mt-5 flex gap-3">
                <Link
                  href="/dashboard/projects?new=1"
                  className="rounded-xl bg-[#FF9D00] px-4 py-2 text-xs font-bold text-[#06152D]"
                >
                  Create Project
                </Link>
                <button
                  type="button"
                  onClick={seedStarterData}
                  className="rounded-xl border border-white/20 px-4 py-2 text-xs font-bold text-white"
                >
                  Seed Starter Data
                </button>
              </div>
            </div>
          )}
        </motion.div>

        {/* QUICK ACTION TILES */}
        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          {[
            {
              title: "New Project",
              sub: "Add site & budget",
              href: "/dashboard/projects?new=1",
              icon: FolderKanban,
            },
            {
              title: "Cost Estimator",
              sub: "Calculate sq.ft cost",
              href: "/dashboard/estimator",
              icon: Calculator,
            },
            {
              title: "Materials",
              sub: `${materials.length} items tracked`,
              href: "/dashboard/materials",
              icon: Package,
            },
            {
              title: "Workforce",
              sub: `${workforce.length} crew members`,
              href: "/dashboard/workforce",
              icon: HardHat,
            },
            {
              title: "Log Expense",
              sub: "Track vendor spend",
              href: "/dashboard/expenses?new=1",
              icon: Receipt,
            },
            {
              title: "New Quotation",
              sub: "Export branded PDF",
              href: "/dashboard/quotations?new=1",
              icon: FileSpreadsheet,
            },
          ].map((tile) => (
            <Link
              key={tile.title}
              href={tile.href}
              className="group flex flex-col justify-between rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-4 transition hover:-translate-y-1 hover:border-[#FF9D00]/60"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF9D00]/15 text-[#FF9D00] transition group-hover:bg-[#FF9D00] group-hover:text-[#06152D]">
                <tile.icon className="h-4 w-4" />
              </div>
              <div className="mt-3">
                <p className="text-sm font-bold text-white">{tile.title}</p>
                <p className="text-[11px] text-slate-400">{tile.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* CHARTS: PROJECT PERFORMANCE + EXPENSE ANALYTICS */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">
                Project Budget vs. Actual Spend ($K)
              </h3>
              <p className="text-xs text-slate-400">
                Real-time capital allocation across sites
              </p>
            </div>
            <Link
              href="/dashboard/projects"
              className="text-xs font-semibold text-[#FFB52E] hover:underline"
            >
              All Projects
            </Link>
          </div>
          <div className="h-64 w-full">
            {projectChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#06152D",
                      borderColor: "#263B55",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar
                    dataKey="budget"
                    fill="#3B82F6"
                    radius={[6, 6, 0, 0]}
                    name="Budget ($K)"
                  />
                  <Bar
                    dataKey="spent"
                    fill="#FF9D00"
                    radius={[6, 6, 0, 0]}
                    name="Spent ($K)"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Add projects to visualize budget performance.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">
                Expense Trend by Month
              </h3>
              <p className="text-xs text-slate-400">
                Cumulative recorded transactions
              </p>
            </div>
            <Link
              href="/dashboard/expenses"
              className="text-xs font-semibold text-[#FFB52E] hover:underline"
            >
              Ledger
            </Link>
          </div>
          <div className="h-64 w-full">
            {expenseChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={expenseChartData}>
                  <defs>
                    <linearGradient id="dashExp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF9D00" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#FF9D00" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip
                    formatter={(v) => formatCurrency(Number(v ?? 0))}
                    contentStyle={{
                      backgroundColor: "#06152D",
                      borderColor: "#263B55",
                      borderRadius: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#FF9D00"
                    strokeWidth={2.5}
                    fill="url(#dashExp)"
                    name="Spend"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Record expenses to visualize monthly cashflow.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RECENT ACTIVITIES, UPCOMING DEADLINES & RECENT PROJECTS */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recent Activities</h3>
            <Activity className="h-4 w-4 text-[#FF9D00]" />
          </div>
          <div className="mt-4 space-y-3">
            {activities.slice(0, 5).map((act) => (
              <div
                key={act.id}
                className="rounded-xl border border-white/10 bg-[#06152D]/80 p-3"
              >
                <p className="text-xs font-bold text-[#FFB52E]">{act.action}</p>
                <p className="mt-0.5 text-xs text-slate-300">{act.detail}</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {formatDate(act.created_at)}
                </p>
              </div>
            ))}
            {activities.length === 0 && (
              <p className="text-xs text-slate-400">
                Project activity logs will appear here automatically.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">
              Upcoming Deadlines
            </h3>
            <Calendar className="h-4 w-4 text-[#FF9D00]" />
          </div>
          <div className="mt-4 space-y-3">
            {upcomingDeadlines.map((p) => (
              <Link
                key={p.id}
                href={`/dashboard/projects/${p.id}`}
                className="block rounded-xl border border-white/10 bg-[#06152D]/80 p-3 transition hover:border-[#FF9D00]/50"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-white">{p.name}</p>
                  <span className="text-[11px] font-bold text-[#FFB52E]">
                    {p.progress}%
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Handover: {formatDate(p.end_date)}
                </p>
              </Link>
            ))}
            {upcomingDeadlines.length === 0 && (
              <p className="text-xs text-slate-400">
                No upcoming handover deadlines scheduled.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Recent Projects</h3>
            <Link
              href="/dashboard/projects"
              className="text-xs font-semibold text-[#FFB52E] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {projects.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                href={`/dashboard/projects/${p.id}`}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#06152D]/80 p-2.5 transition hover:border-[#FF9D00]/50"
              >
                <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src={p.image_url || CONSTRUCTION_IMAGES.skyscraper}
                    alt={p.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white">
                    {p.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {p.location}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold",
                    p.status === "Completed"
                      ? "bg-sky-500/20 text-sky-300"
                      : "bg-[#FF9D00]/20 text-[#FFB52E]"
                  )}
                >
                  {p.progress}%
                </span>
              </Link>
            ))}
            {projects.length === 0 && (
              <p className="text-xs text-slate-400">
                Create a project to see your active site summary.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
