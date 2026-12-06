"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Edit3,
  FolderKanban,
  MapPin,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { ModalShell } from "@/components/motion/MotionPrimitives";
import { CONSTRUCTION_IMAGES, PROJECT_PHOTO_OPTIONS } from "@/lib/constants";
import type { Project, ProjectStatus } from "@/types/constiq";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

const STATUS_TABS: Array<"All" | ProjectStatus> = [
  "All",
  "Planning",
  "In Progress",
  "On Hold",
  "Completed",
];

const EMPTY_FORM = {
  name: "",
  location: "",
  client_name: "",
  client_contact: "",
  category: "Commercial High-Rise",
  status: "Planning" as ProjectStatus,
  progress: 0,
  budget: 500000,
  spent: 0,
  start_date: new Date().toISOString().slice(0, 10),
  end_date: "",
  image_url: CONSTRUCTION_IMAGES.skyscraper as string,
  description: "",
};

export default function ProjectsPage() {
  const searchParams = useSearchParams();
  const { projects, createProject, updateProject, deleteProject } =
    useWorkspace();

  const [filterStatus, setFilterStatus] = useState<"All" | ProjectStatus>("All");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing(null);
      setForm(EMPTY_FORM);
      setModalOpen(true);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (filterStatus !== "All" && p.status !== filterStatus) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.client_name.toLowerCase().includes(q)
      );
    });
  }, [projects, filterStatus, query]);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (proj: Project) => {
    setEditing(proj);
    setForm({
      name: proj.name,
      location: proj.location,
      client_name: proj.client_name || "",
      client_contact: proj.client_contact || "",
      category: proj.category || "Commercial High-Rise",
      status: proj.status,
      progress: proj.progress,
      budget: Number(proj.budget),
      spent: Number(proj.spent),
      start_date: proj.start_date || "",
      end_date: proj.end_date || "",
      image_url: proj.image_url || CONSTRUCTION_IMAGES.skyscraper,
      description: proj.description || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.location.trim()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
      };
      if (editing) {
        await updateProject(editing.id, payload);
      } else {
        await createProject(payload);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Construction Projects
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Create, monitor, and manage every active site, budget, client, and
            timeline.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-3 text-xs font-extrabold text-[#06152D] shadow-lg transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#263B55] bg-[#0B1E38]/85 p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterStatus(tab)}
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs font-bold transition",
                filterStatus === tab
                  ? "bg-[#FF9D00] text-[#06152D]"
                  : "bg-[#06152D] text-slate-300 hover:text-white"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, city, client..."
            className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 focus:border-[#FF9D00] focus:outline-none"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#263B55] bg-[#0B1E38]/50 p-12 text-center">
          <FolderKanban className="mx-auto h-10 w-10 text-[#FF9D00]" />
          <h3 className="mt-3 text-lg font-bold text-white">
            No Matching Projects
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Create a new construction project to begin tracking timelines and
            budgets.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="mt-5 rounded-xl bg-[#FF9D00] px-5 py-2.5 text-xs font-bold text-[#06152D]"
          >
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((proj, idx) => (
            <motion.div
              key={proj.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -6 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#263B55] bg-[#0B1E38]/95 shadow-xl transition hover:border-[#FF9D00]/60"
            >
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={proj.image_url || CONSTRUCTION_IMAGES.skyscraper}
                  alt={proj.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E38] via-[#06152D]/35 to-transparent" />
                <span className="absolute top-3 left-3 rounded-full bg-[#06152D]/85 px-3 py-1 text-[11px] font-bold text-[#FFB52E] backdrop-blur-md">
                  {proj.status}
                </span>
                <div className="absolute top-3 right-3 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(proj)}
                    className="rounded-lg bg-[#06152D]/85 p-2 text-slate-200 backdrop-blur-md transition hover:bg-[#FF9D00] hover:text-[#06152D]"
                    aria-label={`Edit ${proj.name}`}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProject(proj.id)}
                    className="rounded-lg bg-[#06152D]/85 p-2 text-red-300 backdrop-blur-md transition hover:bg-red-500 hover:text-white"
                    aria-label={`Delete ${proj.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-lg font-bold text-white">{proj.name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-[#FF9D00]" />
                    {proj.location}
                  </p>
                  {proj.client_name && (
                    <p className="mt-1 text-xs text-slate-400">
                      Client: {proj.client_name}
                    </p>
                  )}
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Completion</span>
                      <span className="font-bold text-[#FFB52E]">
                        {proj.progress}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#06152D]">
                      <div
                        style={{ width: `${proj.progress}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] transition-all duration-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                    <div>
                      <span className="block text-slate-400">Budget</span>
                      <span className="font-bold text-white">
                        {formatCurrency(proj.budget)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-slate-400">Deadline</span>
                      <span className="inline-flex items-center gap-1 text-slate-200">
                        <Calendar className="h-3.5 w-3.5 text-[#FF9D00]" />
                        {formatDate(proj.end_date)}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/dashboard/projects/${proj.id}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#263B55] bg-[#06152D] py-2.5 text-xs font-bold text-[#FFB52E] transition hover:border-[#FF9D00] hover:bg-[#FF9D00] hover:text-[#06152D]"
                  >
                    Open Site Command
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <ModalShell
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Construction Project" : "New Construction Project"}
        subtitle="Configure site specifications, client details, budget, and construction photography."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Project Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Horizon Business Park"
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3.5 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Site Location *
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Chicago, IL"
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3.5 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Client Name
              </label>
              <input
                type="text"
                value={form.client_name}
                onChange={(e) =>
                  setForm({ ...form, client_name: e.target.value })
                }
                placeholder="Apex Real Estate Group"
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3.5 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Client Contact
              </label>
              <input
                type="text"
                value={form.client_contact}
                onChange={(e) =>
                  setForm({ ...form, client_contact: e.target.value })
                }
                placeholder="+1 312-555-0140"
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3.5 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Project Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ProjectStatus })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              >
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Budget (USD)
              </label>
              <input
                type="number"
                min={0}
                value={form.budget}
                onChange={(e) =>
                  setForm({ ...form, budget: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3.5 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Completion ({form.progress}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.progress}
                onChange={(e) =>
                  setForm({ ...form, progress: Number(e.target.value) })
                }
                className="mt-4 w-full accent-[#FF9D00]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Start Date
              </label>
              <input
                type="date"
                value={form.start_date}
                onChange={(e) =>
                  setForm({ ...form, start_date: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3.5 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Target Deadline
              </label>
              <input
                type="date"
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3.5 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300">
              Site Photography Preset or Custom Photo URL
            </label>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {PROJECT_PHOTO_OPTIONS.slice(0, 4).map((opt) => (
                <button
                  key={opt.url}
                  type="button"
                  onClick={() => setForm({ ...form, image_url: opt.url })}
                  className={cn(
                    "relative h-14 overflow-hidden rounded-lg border-2 transition",
                    form.image_url === opt.url
                      ? "border-[#FF9D00]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  <Image
                    src={opt.url}
                    alt={opt.label}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
            <input
              type="text"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="/images/construction/skyscraper.jpg"
              className="mt-2 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3.5 py-2 text-xs text-white focus:border-[#FF9D00] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300">
              Project Scope & Notes
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Structural steel framing, foundation piling, and MEP execution..."
              className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3.5 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-bold text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-2.5 text-xs font-extrabold text-[#06152D]"
            >
              {saving
                ? "Saving..."
                : editing
                ? "Save Changes"
                : "Create Project"}
            </button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}
