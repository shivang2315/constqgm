"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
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
import { Edit3, Plus, Receipt, Trash2 } from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { ModalShell } from "@/components/motion/MotionPrimitives";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import type { Expense, ExpenseCategory } from "@/types/constiq";
import { formatCurrency, formatDate } from "@/lib/utils";

const EMPTY_EXPENSE = {
  title: "",
  category: "Materials" as ExpenseCategory,
  amount: 2500,
  transaction_date: new Date().toISOString().slice(0, 10),
  project_id: null as string | null,
  vendor: "",
  payment_method: "Wire Transfer",
  notes: "",
};

export default function ExpensesPage() {
  const searchParams = useSearchParams();
  const {
    expenses,
    projects,
    createExpense,
    updateExpense,
    deleteExpense,
  } = useWorkspace();

  const [projectFilter, setProjectFilter] = useState("All");
  const [catFilter, setCatFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [form, setForm] = useState(EMPTY_EXPENSE);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing(null);
      setForm(EMPTY_EXPENSE);
      setModalOpen(true);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (projectFilter !== "All" && e.project_id !== projectFilter) return false;
      if (catFilter !== "All" && e.category !== catFilter) return false;
      return true;
    });
  }, [expenses, projectFilter, catFilter]);

  const totalFiltered = useMemo(
    () => filtered.reduce((acc, e) => acc + Number(e.amount || 0), 0),
    [filtered]
  );

  const monthlyData = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((e) => {
      const m = e.transaction_date?.slice(0, 7) || "2026-12";
      map.set(m, (map.get(m) ?? 0) + Number(e.amount || 0));
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount: Math.round(amount) }));
  }, [filtered]);

  const budgetVsActual = useMemo(
    () =>
      projects.map((p) => ({
        name: p.name.length > 14 ? `${p.name.slice(0, 13)}…` : p.name,
        budget: Number(p.budget),
        actual: Number(p.spent),
      })),
    [projects]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editing) {
      await updateExpense(editing.id, form);
    } else {
      await createExpense(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Expense Management
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Track project-wise transactions, monthly cashflow, and budget vs.
            actual performance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm(EMPTY_EXPENSE);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-3 text-xs font-extrabold text-[#06152D] shadow-lg"
        >
          <Plus className="h-4 w-4" />
          Record Expense
        </button>
      </div>

      {/* FILTERS & TOTAL */}
      <div className="grid gap-4 rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-4 md:grid-cols-3">
        <div>
          <label className="text-[11px] font-semibold text-slate-400">
            Filter by Project
          </label>
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-xs text-white"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-400">
            Filter by Category
          </label>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-xs text-white"
          >
            <option value="All">All Categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col justify-center rounded-xl bg-[#06152D] px-4 py-2">
          <span className="text-[11px] text-slate-400">
            Filtered Total ({filtered.length} entries)
          </span>
          <span className="text-xl font-extrabold text-[#FFB52E]">
            {formatCurrency(totalFiltered)}
          </span>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6">
          <h3 className="text-base font-bold text-white">
            Monthly Spending Trend
          </h3>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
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
                  fill="#FF9D00"
                  fillOpacity={0.25}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6">
          <h3 className="text-base font-bold text-white">
            Budget vs. Actual Project Cost
          </h3>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetVsActual}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  formatter={(v) => formatCurrency(Number(v ?? 0))}
                  contentStyle={{
                    backgroundColor: "#06152D",
                    borderColor: "#263B55",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="budget" fill="#3B82F6" radius={[5, 5, 0, 0]} />
                <Bar dataKey="actual" fill="#FF9D00" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* EXPENSE LEDGER */}
      <div className="overflow-hidden rounded-2xl border border-[#263B55] bg-[#0B1E38]/95">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#06152D] text-[11px] font-bold text-slate-400 uppercase">
              <tr>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Project</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Vendor</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((exp) => {
                const proj = projects.find((p) => p.id === exp.project_id);
                return (
                  <tr key={exp.id} className="transition hover:bg-white/5">
                    <td className="px-5 py-3.5 font-bold text-white">
                      {exp.title}
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">
                      {proj?.name || "General Overhead"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-[#FF9D00]/15 px-2.5 py-0.5 font-semibold text-[#FFB52E]">
                        {exp.category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">
                      {exp.vendor || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-slate-400">
                      {formatDate(exp.transaction_date)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-extrabold text-white">
                      {formatCurrency(exp.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(exp);
                          setForm({
                            title: exp.title,
                            category: exp.category,
                            amount: Number(exp.amount),
                            transaction_date: exp.transaction_date,
                            project_id: exp.project_id,
                            vendor: exp.vendor || "",
                            payment_method: exp.payment_method || "Wire Transfer",
                            notes: exp.notes || "",
                          });
                          setModalOpen(true);
                        }}
                        className="mr-1 rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteExpense(exp.id)}
                        className="rounded-lg p-1.5 text-red-300 hover:bg-red-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                    <Receipt className="mx-auto mb-2 h-7 w-7 text-[#FF9D00]" />
                    No expense transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      <ModalShell
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Expense" : "Record Site Expense"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Expense Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Steel Reinforcement Batch #12"
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as ExpenseCategory,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Amount ($)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Transaction Date
              </label>
              <input
                type="date"
                value={form.transaction_date}
                onChange={(e) =>
                  setForm({ ...form, transaction_date: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Project
              </label>
              <select
                value={form.project_id || ""}
                onChange={(e) =>
                  setForm({ ...form, project_id: e.target.value || null })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              >
                <option value="">General Overhead</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Vendor / Payee
              </label>
              <input
                type="text"
                value={form.vendor}
                onChange={(e) => setForm({ ...form, vendor: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Payment Method
              </label>
              <input
                type="text"
                value={form.payment_method}
                onChange={(e) =>
                  setForm({ ...form, payment_method: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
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
              {editing ? "Save Expense" : "Record Expense"}
            </button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}
