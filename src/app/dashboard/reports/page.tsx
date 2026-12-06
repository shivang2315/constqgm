"use client";

import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Download } from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { formatCurrency } from "@/lib/utils";

const COLORS = ["#FF9D00", "#3B82F6", "#FFB52E", "#64748B", "#38BDF8", "#F97316"];

export default function ReportsPage() {
  const { projects, expenses, materials, workforce, quotations } =
    useWorkspace();

  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>();
    expenses.forEach((e) => {
      map.set(e.category, (map.get(e.category) ?? 0) + Number(e.amount || 0));
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const projectProgressData = useMemo(
    () =>
      projects.map((p) => ({
        name: p.name.length > 14 ? `${p.name.slice(0, 13)}…` : p.name,
        progress: p.progress,
      })),
    [projects]
  );

  const exportCsv = () => {
    const rows = [
      ["Project", "Location", "Status", "Progress%", "Budget", "Spent"],
      ...projects.map((p) => [
        `"${p.name}"`,
        `"${p.location}"`,
        p.status,
        String(p.progress),
        String(p.budget),
        String(p.spent),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "constiq-executive-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalBudget = projects.reduce((a, p) => a + Number(p.budget || 0), 0);
  const totalSpent = expenses.reduce((a, e) => a + Number(e.amount || 0), 0);
  const inventoryVal = materials.reduce(
    (a, m) => a + Number(m.quantity) * Number(m.unit_price),
    0
  );
  const approvedQuotes = quotations
    .filter((q) => q.status === "Approved")
    .reduce((a, q) => a + Number(q.total_amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Executive Reports & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Portfolio financial summary, category spend breakdown, and CSV
            reporting.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-2.5 text-xs font-extrabold text-[#06152D]"
        >
          <Download className="h-4 w-4" />
          Export Portfolio CSV
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs text-slate-400">Portfolio Budget</p>
          <p className="mt-2 text-2xl font-extrabold text-white">
            {formatCurrency(totalBudget)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs text-slate-400">Recorded Expenses</p>
          <p className="mt-2 text-2xl font-extrabold text-[#FFB52E]">
            {formatCurrency(totalSpent)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs text-slate-400">Material Asset Value</p>
          <p className="mt-2 text-2xl font-extrabold text-white">
            {formatCurrency(inventoryVal)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs text-slate-400">Approved Bids ({workforce.length} crew)</p>
          <p className="mt-2 text-2xl font-extrabold text-[#FF9D00]">
            {formatCurrency(approvedQuotes)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6">
          <h3 className="flex items-center gap-2 text-base font-bold text-white">
            <BarChart3 className="h-4 w-4 text-[#FF9D00]" />
            Expense Distribution by Category
          </h3>
          <div className="mt-4 h-64 w-full">
            {expenseByCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={4}
                  >
                    {expenseByCategory.map((e, i) => (
                      <Cell key={e.name} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatCurrency(Number(v ?? 0))}
                    contentStyle={{
                      backgroundColor: "#06152D",
                      borderColor: "#263B55",
                      borderRadius: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Record expenses to generate category analytics.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6">
          <h3 className="text-base font-bold text-white">
            Project Completion Matrix (%)
          </h3>
          <div className="mt-4 h-64 w-full">
            {projectProgressData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectProgressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#06152D",
                      borderColor: "#263B55",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar
                    dataKey="progress"
                    fill="#FF9D00"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Add projects to view progress comparisons.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
