"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  Calendar,
  DollarSign,
  HardHat,
  MapPin,
  Package,
  Receipt,
  User,
} from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { CONSTRUCTION_IMAGES } from "@/lib/constants";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

type DetailTab =
  | "overview"
  | "budget"
  | "materials"
  | "workforce"
  | "expenses"
  | "history";

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    projects,
    materials,
    workforce,
    expenses,
    activities,
    updateProject,
  } = useWorkspace();

  const [tab, setTab] = useState<DetailTab>("overview");

  const project = useMemo(
    () => projects.find((p) => p.id === params.id),
    [projects, params.id]
  );

  const projectMaterials = useMemo(
    () => materials.filter((m) => m.project_id === params.id),
    [materials, params.id]
  );

  const projectWorkers = useMemo(
    () => workforce.filter((w) => w.assigned_project_id === params.id),
    [workforce, params.id]
  );

  const projectExpenses = useMemo(
    () => expenses.filter((e) => e.project_id === params.id),
    [expenses, params.id]
  );

  const projectActivities = useMemo(
    () => activities.filter((a) => a.project_id === params.id),
    [activities, params.id]
  );

  if (!project) {
    return (
      <div className="rounded-3xl border border-[#263B55] bg-[#0B1E38] p-10 text-center">
        <p className="text-lg font-bold text-white">Project Not Found</p>
        <Link
          href="/dashboard/projects"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FF9D00] px-4 py-2 text-xs font-bold text-[#06152D]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
      </div>
    );
  }

  const budgetUsedPct =
    project.budget > 0
      ? Math.min(100, Math.round((project.spent / project.budget) * 100))
      : 0;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/projects"
        className="inline-flex items-center gap-2 text-xs font-bold text-[#FFB52E] hover:text-[#FF9D00]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Projects
      </Link>

      {/* LARGE CONSTRUCTION SITE BANNER */}
      <div className="relative overflow-hidden rounded-3xl border border-[#263B55] bg-[#0B1E38] shadow-2xl">
        <div className="relative h-64 w-full sm:h-80">
          <Image
            src={project.image_url || CONSTRUCTION_IMAGES.skyscraper}
            alt={project.name}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06152D] via-[#06152D]/60 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex rounded-full bg-[#FF9D00] px-3 py-1 text-[11px] font-extrabold text-[#06152D]">
                {project.status}
              </span>
              <h1 className="mt-2.5 text-2xl font-extrabold text-white sm:text-4xl">
                {project.name}
              </h1>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-200">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#FF9D00]" />
                  {project.location}
                </span>
                {project.client_name && (
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4 text-[#FF9D00]" />
                    {project.client_name}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#FF9D00]" />
                  Target: {formatDate(project.end_date)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-[#06152D]/85 p-4 backdrop-blur-md">
              <p className="text-[11px] text-slate-400">Overall Completion</p>
              <p className="text-2xl font-extrabold text-[#FFB52E]">
                {project.progress}%
              </p>
              <input
                type="range"
                min={0}
                max={100}
                value={project.progress}
                onChange={(e) =>
                  updateProject(project.id, {
                    progress: Number(e.target.value),
                    status:
                      Number(e.target.value) === 100
                        ? "Completed"
                        : project.status,
                  })
                }
                className="mt-1.5 w-36 accent-[#FF9D00]"
                aria-label="Update completion percentage"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ANIMATED TABS */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#263B55] bg-[#0B1E38]/80 p-2">
        {[
          { id: "overview", label: "Overview & Timeline" },
          { id: "budget", label: "Budget Tracking" },
          { id: "materials", label: `Materials (${projectMaterials.length})` },
          { id: "workforce", label: `Workforce (${projectWorkers.length})` },
          { id: "expenses", label: `Expenses (${projectExpenses.length})` },
          { id: "history", label: `Activity History (${projectActivities.length})` },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as DetailTab)}
              className={cn(
                "relative rounded-xl px-4 py-2 text-xs font-bold transition",
                active ? "text-[#06152D]" : "text-slate-300 hover:text-white"
              )}
            >
              {active && (
                <motion.span
                  layoutId="proj-detail-tab"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E]"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6"
        >
          {tab === "overview" && (
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="text-base font-bold text-white">
                  Project Overview
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {project.description ||
                    "Full structural, procurement, and site engineering execution managed through CONSTIQ."}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-white/10 bg-[#06152D] p-3.5">
                    <span className="text-slate-400">Category</span>
                    <p className="mt-1 font-bold text-white">
                      {project.category}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#06152D] p-3.5">
                    <span className="text-slate-400">Client Contact</span>
                    <p className="mt-1 font-bold text-white">
                      {project.client_contact || "—"}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">
                  Progress Timeline
                </h3>
                <div className="mt-4 space-y-3">
                  {[
                    {
                      phase: "Site Mobilization & Excavation",
                      done: project.progress >= 20,
                    },
                    {
                      phase: "Concrete Foundations & Rebar",
                      done: project.progress >= 45,
                    },
                    {
                      phase: "Superstructure & Steel Erection",
                      done: project.progress >= 70,
                    },
                    {
                      phase: "MEP, Facade & Final Handover",
                      done: project.progress >= 95,
                    },
                  ].map((m) => (
                    <div
                      key={m.phase}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#06152D] px-4 py-3 text-xs"
                    >
                      <span className="font-semibold text-white">
                        {m.phase}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 font-bold",
                          m.done
                            ? "bg-[#FF9D00] text-[#06152D]"
                            : "bg-[#263B55] text-slate-300"
                        )}
                      >
                        {m.done ? "Completed" : "Scheduled"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "budget" && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#06152D] p-4">
                  <DollarSign className="h-4 w-4 text-[#FF9D00]" />
                  <p className="mt-2 text-xs text-slate-400">Total Budget</p>
                  <p className="text-2xl font-extrabold text-white">
                    {formatCurrency(project.budget)}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#06152D] p-4">
                  <Receipt className="h-4 w-4 text-[#FF9D00]" />
                  <p className="mt-2 text-xs text-slate-400">Spent to Date</p>
                  <p className="text-2xl font-extrabold text-[#FFB52E]">
                    {formatCurrency(project.spent)}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#06152D] p-4">
                  <p className="mt-6 text-xs text-slate-400">Remaining Cap</p>
                  <p className="text-2xl font-extrabold text-white">
                    {formatCurrency(Math.max(0, project.budget - project.spent))}
                  </p>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Budget Utilization</span>
                  <span className="font-bold text-[#FFB52E]">
                    {budgetUsedPct}%
                  </span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#06152D]">
                  <div
                    style={{ width: `${budgetUsedPct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#FF9D00] to-[#FFB52E]"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "materials" && (
            <div className="space-y-3">
              {projectMaterials.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No materials assigned specifically to this site yet.
                </p>
              ) : (
                projectMaterials.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#06152D] p-3.5 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <Package className="h-4 w-4 text-[#FF9D00]" />
                      <div>
                        <p className="font-bold text-white">{m.name}</p>
                        <p className="text-slate-400">
                          {m.category} • Supplier: {m.supplier || "—"}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-[#FFB52E]">
                      {m.quantity} {m.unit}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "workforce" && (
            <div className="space-y-3">
              {projectWorkers.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No crew members assigned to this project yet.
                </p>
              ) : (
                projectWorkers.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#06152D] p-3.5 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <HardHat className="h-4 w-4 text-[#FF9D00]" />
                      <div>
                        <p className="font-bold text-white">{w.full_name}</p>
                        <p className="text-slate-400">{w.role}</p>
                      </div>
                    </div>
                    <span className="font-bold text-[#FFB52E]">
                      {formatCurrency(w.daily_wage)}/day
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "expenses" && (
            <div className="space-y-3">
              {projectExpenses.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No recorded expenses linked to this project.
                </p>
              ) : (
                projectExpenses.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#06152D] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{e.title}</p>
                      <p className="text-slate-400">
                        {e.category} • {formatDate(e.transaction_date)}
                      </p>
                    </div>
                    <span className="font-bold text-[#FFB52E]">
                      {formatCurrency(e.amount)}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "history" && (
            <div className="space-y-3">
              {projectActivities.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No logged activities for this project yet.
                </p>
              ) : (
                projectActivities.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#06152D] p-3.5 text-xs"
                  >
                    <Activity className="mt-0.5 h-4 w-4 text-[#FF9D00]" />
                    <div>
                      <p className="font-bold text-white">{a.action}</p>
                      <p className="text-slate-300">{a.detail}</p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {formatDate(a.created_at)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
