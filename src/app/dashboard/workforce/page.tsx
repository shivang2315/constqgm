"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  Edit3,
  HardHat,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { ModalShell } from "@/components/motion/MotionPrimitives";
import type { Worker } from "@/types/constiq";
import { cn, formatCurrency } from "@/lib/utils";

const EMPTY_WORKER = {
  full_name: "",
  role: "Site Engineer",
  phone: "",
  email: "",
  daily_wage: 220,
  status: "Active" as Worker["status"],
  assigned_project_id: null as string | null,
  days_worked: 0,
  attendance_rate: 100,
  last_attendance_date: new Date().toISOString().slice(0, 10),
  notes: "",
};

export default function WorkforcePage() {
  const {
    workforce,
    projects,
    createWorker,
    updateWorker,
    deleteWorker,
    markWorkerAttendance,
  } = useWorkspace();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Worker | null>(null);
  const [form, setForm] = useState(EMPTY_WORKER);

  const summary = useMemo(() => {
    const activeCount = workforce.filter((w) => w.status === "Active").length;
    const dailyPayroll = workforce
      .filter((w) => w.status === "Active")
      .reduce((acc, w) => acc + Number(w.daily_wage), 0);
    const totalLabourCost = workforce.reduce(
      (acc, w) => acc + Number(w.daily_wage) * Number(w.days_worked),
      0
    );
    const avgAttendance =
      workforce.length > 0
        ? Math.round(
            workforce.reduce((acc, w) => acc + Number(w.attendance_rate), 0) /
              workforce.length
          )
        : 0;
    return { activeCount, dailyPayroll, totalLabourCost, avgAttendance };
  }, [workforce]);

  const chartData = useMemo(
    () =>
      workforce.slice(0, 8).map((w) => ({
        name: w.full_name.split(" ")[0],
        attendance: Number(w.attendance_rate),
        earned: Math.round(Number(w.daily_wage) * Number(w.days_worked)),
      })),
    [workforce]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim()) return;
    if (editing) {
      await updateWorker(editing.id, form);
    } else {
      await createWorker(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Workforce Management
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Manage site engineers, machinery operators, trades, daily attendance,
            and cumulative labour expenses.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm(EMPTY_WORKER);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-3 text-xs font-extrabold text-[#06152D] shadow-lg"
        >
          <Plus className="h-4 w-4" />
          Add Crew Member
        </button>
      </div>

      {/* KPI ROW */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs text-slate-400">Active Workforce</p>
          <p className="mt-2 text-3xl font-extrabold text-white">
            {summary.activeCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs text-slate-400">Daily Wage Commitment</p>
          <p className="mt-2 text-3xl font-extrabold text-[#FFB52E]">
            {formatCurrency(summary.dailyPayroll)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs text-slate-400">Cumulative Labour Expense</p>
          <p className="mt-2 text-3xl font-extrabold text-white">
            {formatCurrency(summary.totalLabourCost)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs text-slate-400">Avg. Attendance Rate</p>
          <p className="mt-2 text-3xl font-extrabold text-[#FF9D00]">
            {summary.avgAttendance}%
          </p>
        </div>
      </div>

      {/* ATTENDANCE VISUALIZATION */}
      {chartData.length > 0 && (
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6">
          <h3 className="text-base font-bold text-white">
            Crew Attendance Telemetry (%)
          </h3>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#06152D",
                    borderColor: "#263B55",
                    borderRadius: "12px",
                  }}
                />
                <Bar
                  dataKey="attendance"
                  fill="#FF9D00"
                  radius={[6, 6, 0, 0]}
                  name="Attendance %"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* WORKFORCE CARDS */}
      {workforce.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#263B55] bg-[#0B1E38]/50 p-12 text-center">
          <HardHat className="mx-auto h-10 w-10 text-[#FF9D00]" />
          <p className="mt-3 text-base font-bold text-white">
            No Workforce Profiles Added
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {workforce.map((worker, idx) => {
            const proj = projects.find(
              (p) => p.id === worker.assigned_project_id
            );
            const totalPay =
              Number(worker.daily_wage) * Number(worker.days_worked);
            return (
              <motion.div
                key={worker.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/95 p-5 shadow-xl"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF9D00]/15 text-sm font-extrabold text-[#FFB52E]">
                      {worker.full_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {worker.full_name}
                      </h3>
                      <p className="text-xs font-semibold text-[#FFB52E]">
                        {worker.role}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(worker);
                        setForm({
                          full_name: worker.full_name,
                          role: worker.role,
                          phone: worker.phone || "",
                          email: worker.email || "",
                          daily_wage: Number(worker.daily_wage),
                          status: worker.status,
                          assigned_project_id: worker.assigned_project_id,
                          days_worked: worker.days_worked,
                          attendance_rate: Number(worker.attendance_rate),
                          last_attendance_date:
                            worker.last_attendance_date || "",
                          notes: worker.notes || "",
                        });
                        setModalOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWorker(worker.id)}
                      className="rounded-lg p-1.5 text-red-300 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-300">
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#FF9D00]" />
                    {worker.phone || "No phone"}
                  </p>
                  <p>
                    Assigned Site:{" "}
                    <span className="font-semibold text-white">
                      {proj?.name || "Unassigned"}
                    </span>
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#06152D] p-3 text-center text-xs">
                  <div>
                    <span className="block text-[10px] text-slate-400">
                      Daily Wage
                    </span>
                    <span className="font-bold text-white">
                      {formatCurrency(worker.daily_wage)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">
                      Days Logged
                    </span>
                    <span className="font-bold text-[#FFB52E]">
                      {worker.days_worked}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">
                      Labour Cost
                    </span>
                    <span className="font-bold text-white">
                      {formatCurrency(totalPay)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <span className="text-[11px] text-slate-400">
                    Log Shift:
                  </span>
                  <div className="flex gap-1.5">
                    {(["Present", "Half Day", "Absent"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => markWorkerAttendance(worker.id, st)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold transition",
                          st === "Present"
                            ? "bg-[#FF9D00] text-[#06152D] hover:brightness-105"
                            : "bg-[#06152D] text-slate-300 hover:bg-white/10"
                        )}
                      >
                        {st === "Present" && (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      <ModalShell
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Worker Profile" : "Add Workforce Member"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) =>
                  setForm({ ...form, full_name: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Job Role *
              </label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="Crane Operator / Foreman / Mason"
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Phone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Daily Wage ($)
              </label>
              <input
                type="number"
                min={0}
                value={form.daily_wage}
                onChange={(e) =>
                  setForm({ ...form, daily_wage: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Assigned Project
              </label>
              <select
                value={form.assigned_project_id || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    assigned_project_id: e.target.value || null,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              >
                <option value="">Unassigned</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-white/15 px-4 py-2 text-xs font-bold text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-2 text-xs font-extrabold text-[#06152D]"
            >
              {editing ? "Save Changes" : "Add Crew Member"}
            </button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}
