"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  FolderKanban,
  HardHat,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Receipt,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import { ConstiqLogo } from "@/components/brand/ConstiqLogo";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { createClient } from "@/lib/supabase/client";
import { cn, formatDate } from "@/lib/utils";
import { useToast } from "@/components/motion/MotionPrimitives";

const SIDEBAR_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/dashboard/projects", icon: FolderKanban },
  { label: "Cost Estimator", href: "/dashboard/estimator", icon: Calculator },
  { label: "Materials", href: "/dashboard/materials", icon: Package },
  { label: "Workforce", href: "/dashboard/workforce", icon: HardHat },
  { label: "Expenses", href: "/dashboard/expenses", icon: Receipt },
  { label: "Quotations", href: "/dashboard/quotations", icon: FileSpreadsheet },
  { label: "Reports", href: "/dashboard/reports", icon: BarChart3 },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const {
    profile,
    company,
    userEmail,
    projects,
    materials,
    workforce,
    quotations,
  } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [nowStr, setNowStr] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowStr(
        now.toLocaleString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const lowStockMaterials = useMemo(
    () => materials.filter((m) => Number(m.quantity) <= Number(m.min_stock)),
    [materials]
  );

  const upcomingDeadlines = useMemo(
    () =>
      projects
        .filter((p) => p.status !== "Completed" && p.end_date)
        .slice(0, 4),
    [projects]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ label: string; sub: string; href: string }> = [];
    projects.forEach((p) => {
      if (
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      ) {
        results.push({
          label: p.name,
          sub: `Project • ${p.location}`,
          href: `/dashboard/projects/${p.id}`,
        });
      }
    });
    materials.forEach((m) => {
      if (m.name.toLowerCase().includes(q)) {
        results.push({
          label: m.name,
          sub: `Material • ${m.quantity} ${m.unit}`,
          href: "/dashboard/materials",
        });
      }
    });
    workforce.forEach((w) => {
      if (w.full_name.toLowerCase().includes(q)) {
        results.push({
          label: w.full_name,
          sub: `Workforce • ${w.role}`,
          href: "/dashboard/workforce",
        });
      }
    });
    quotations.forEach((qt) => {
      if (
        qt.quote_number.toLowerCase().includes(q) ||
        qt.customer_name.toLowerCase().includes(q)
      ) {
        results.push({
          label: `${qt.quote_number} — ${qt.customer_name}`,
          sub: "Quotation",
          href: "/dashboard/quotations",
        });
      }
    });
    return results.slice(0, 7);
  }, [searchQuery, projects, materials, workforce, quotations]);

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    toast({ title: "Signed out of CONSTIQ", variant: "info" });
    router.push("/login");
    router.refresh();
  };

  const displayName = profile?.full_name || userEmail.split("@")[0] || "Operator";
  const displayCompany = company?.name || profile?.company_name || "CONSTIQ Workspace";

  return (
    <div className="flex min-h-screen bg-[#06152D] text-white">
      {/* DESKTOP SIDEBAR */}
      <motion.aside
        animate={{ width: collapsed ? 84 : 264 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-white/10 bg-[#071832] lg:flex"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <Link href="/dashboard" className="overflow-hidden">
            <ConstiqLogo size="sm" showText={!collapsed} />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((p) => !p)}
            className="rounded-lg border border-white/10 bg-[#0B1E38] p-1.5 text-slate-300 transition hover:border-[#FF9D00]/50 hover:text-[#FFB52E]"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
          {SIDEBAR_ITEMS.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "text-[#06152D]"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="constiq-sidebar-active"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] shadow-[0_8px_24px_rgba(255,157,0,0.3)]"
                  />
                )}
                <item.icon
                  className={cn(
                    "relative z-10 h-5 w-5 shrink-0 transition-transform group-hover:scale-110",
                    active ? "text-[#06152D]" : "text-[#FFB52E]"
                  )}
                />
                {!collapsed && (
                  <span className="relative z-10 truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-red-500/15 hover:text-red-300"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="relative z-10 flex h-full w-72 flex-col border-r border-white/10 bg-[#071832] p-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <ConstiqLogo size="sm" showTagline />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 flex-1 space-y-1.5 overflow-y-auto">
                {SIDEBAR_ITEMS.map((item) => {
                  const active =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold",
                        active
                          ? "bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] text-[#06152D]"
                          : "text-slate-300 hover:bg-white/5"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-500/15"
              >
                <LogOut className="h-5 w-5" />
                Sign Out
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* MAIN COLUMN */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOPBAR */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#06152D]/90 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="rounded-xl border border-white/15 bg-[#0B1E38] p-2 text-white lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Live Search */}
              <div className="relative w-56 sm:w-80">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects, materials, crew..."
                  className="w-full rounded-xl border border-[#263B55] bg-[#0B1E38] py-2 pr-3 pl-9 text-xs text-white placeholder-slate-400 transition focus:border-[#FF9D00] focus:outline-none sm:text-sm"
                />
                <AnimatePresence>
                  {searchResults.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-[#263B55] bg-[#0B1E38] shadow-2xl"
                    >
                      {searchResults.map((res) => (
                        <Link
                          key={`${res.href}-${res.label}`}
                          href={res.href}
                          onClick={() => setSearchQuery("")}
                          className="block border-b border-white/5 px-4 py-2.5 transition last:border-0 hover:bg-white/5"
                        >
                          <p className="text-xs font-bold text-white">
                            {res.label}
                          </p>
                          <p className="text-[11px] text-[#FFB52E]">
                            {res.sub}
                          </p>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Date & Time */}
              <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-[#0B1E38]/80 px-3 py-2 text-xs font-medium text-slate-300 xl:flex">
                <Clock className="h-3.5 w-3.5 text-[#FF9D00]" />
                <span>{nowStr || "Live Sync"}</span>
              </div>

              {/* Quick Actions */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen((p) => !p);
                    setNotifOpen(false);
                    setProfileOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-3.5 py-2 text-xs font-extrabold text-[#06152D] shadow-md transition hover:brightness-105"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Quick Action</span>
                </button>
                <AnimatePresence>
                  {quickOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      className="absolute right-0 top-full z-40 mt-2 w-56 rounded-2xl border border-[#263B55] bg-[#0B1E38] p-2 shadow-2xl"
                    >
                      {[
                        { label: "New Project", href: "/dashboard/projects?new=1" },
                        { label: "Calculate Cost Estimate", href: "/dashboard/estimator" },
                        { label: "Add Material Stock", href: "/dashboard/materials?new=1" },
                        { label: "Record Site Expense", href: "/dashboard/expenses?new=1" },
                        { label: "Create Quotation PDF", href: "/dashboard/quotations?new=1" },
                      ].map((act) => (
                        <Link
                          key={act.label}
                          href={act.href}
                          onClick={() => setQuickOpen(false)}
                          className="block rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-[#FF9D00] hover:text-[#06152D]"
                        >
                          {act.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((p) => !p);
                    setQuickOpen(false);
                    setProfileOpen(false);
                  }}
                  className="relative rounded-xl border border-[#263B55] bg-[#0B1E38] p-2 text-slate-200 transition hover:border-[#FF9D00]/60"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {(lowStockMaterials.length > 0 || upcomingDeadlines.length > 0) && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FF9D00] text-[10px] font-extrabold text-[#06152D]">
                      {lowStockMaterials.length + upcomingDeadlines.length}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      className="absolute right-0 top-full z-40 mt-2 w-80 rounded-2xl border border-[#263B55] bg-[#0B1E38] p-4 shadow-2xl"
                    >
                      <p className="text-xs font-bold tracking-wider text-[#FF9D00] uppercase">
                        Site Alerts & Deadlines
                      </p>
                      <div className="mt-3 max-h-64 space-y-2.5 overflow-y-auto">
                        {lowStockMaterials.map((m) => (
                          <Link
                            key={m.id}
                            href="/dashboard/materials"
                            onClick={() => setNotifOpen(false)}
                            className="flex items-start gap-2.5 rounded-xl border border-[#FF9D00]/30 bg-[#06152D] p-2.5 text-xs"
                          >
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9D00]" />
                            <div>
                              <p className="font-bold text-white">
                                Low Stock: {m.name}
                              </p>
                              <p className="text-slate-400">
                                {m.quantity} {m.unit} left (Min: {m.min_stock})
                              </p>
                            </div>
                          </Link>
                        ))}
                        {upcomingDeadlines.map((p) => (
                          <Link
                            key={p.id}
                            href={`/dashboard/projects/${p.id}`}
                            onClick={() => setNotifOpen(false)}
                            className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#06152D] p-2.5 text-xs"
                          >
                            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                            <div>
                              <p className="font-bold text-white">{p.name}</p>
                              <p className="text-slate-400">
                                Target Handover: {formatDate(p.end_date)}
                              </p>
                            </div>
                          </Link>
                        ))}
                        {lowStockMaterials.length === 0 &&
                          upcomingDeadlines.length === 0 && (
                            <p className="text-xs text-slate-400">
                              No urgent material alerts or deadlines.
                            </p>
                          )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((p) => !p);
                    setNotifOpen(false);
                    setQuickOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-xl border border-[#263B55] bg-[#0B1E38] px-3 py-1.5 text-left transition hover:border-[#FF9D00]/50"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF9D00] text-xs font-extrabold text-[#06152D]">
                    {displayName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="hidden md:block">
                    <p className="max-w-[120px] truncate text-xs font-bold text-white">
                      {displayName}
                    </p>
                    <p className="max-w-[120px] truncate text-[10px] text-[#FFB52E]">
                      {profile?.account_type || "Contractor"}
                    </p>
                  </div>
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      className="absolute right-0 top-full z-40 mt-2 w-60 rounded-2xl border border-[#263B55] bg-[#0B1E38] p-3 shadow-2xl"
                    >
                      <div className="border-b border-white/10 pb-2.5">
                        <p className="text-xs font-bold text-white">
                          {displayName}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {displayCompany}
                        </p>
                      </div>
                      <div className="mt-2 space-y-1">
                        <Link
                          href="/dashboard/settings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/5"
                        >
                          <User className="h-3.5 w-3.5 text-[#FF9D00]" />
                          Profile & Company Settings
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="relative flex-1 bg-blueprint-grid p-4 sm:p-6 lg:p-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mx-auto max-w-7xl"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
