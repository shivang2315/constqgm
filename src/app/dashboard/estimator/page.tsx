"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  AlertTriangle,
  BookmarkCheck,
  Calculator,
  Download,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import {
  calculateConstructionEstimate,
  DEFAULT_ASSUMPTIONS_BY_QUALITY,
  RECOMMENDED_COST_PER_SQFT,
  type EstimatorAssumptions,
  type EstimatorInputs,
} from "@/lib/estimator";
import { generateEstimatePDF } from "@/lib/pdf";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/components/motion/MotionPrimitives";

export default function CostEstimatorPage() {
  const { estimates, saveEstimate, deleteEstimate } = useWorkspace();
  const { toast } = useToast();

  const [projectName, setProjectName] = useState("Summit Commercial Plaza");
  const [location, setLocation] = useState("Chicago, IL");
  const [plotArea, setPlotArea] = useState(4500);
  const [constructionArea, setConstructionArea] = useState(3200);
  const [floors, setFloors] = useState(3);
  const [constructionType, setConstructionType] =
    useState<EstimatorInputs["constructionType"]>("Commercial");
  const [materialQuality, setMaterialQuality] =
    useState<EstimatorInputs["materialQuality"]>("Premium");
  const [costPerSqft, setCostPerSqft] = useState(260);
  const [assumptions, setAssumptions] = useState<EstimatorAssumptions>(
    DEFAULT_ASSUMPTIONS_BY_QUALITY.Premium
  );
  const [showAssumptions, setShowAssumptions] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleQualityChange = (q: EstimatorInputs["materialQuality"]) => {
    setMaterialQuality(q);
    setCostPerSqft(RECOMMENDED_COST_PER_SQFT[constructionType][q]);
    setAssumptions(DEFAULT_ASSUMPTIONS_BY_QUALITY[q]);
  };

  const handleTypeChange = (t: EstimatorInputs["constructionType"]) => {
    setConstructionType(t);
    setCostPerSqft(RECOMMENDED_COST_PER_SQFT[t][materialQuality]);
  };

  const inputs: EstimatorInputs = useMemo(
    () => ({
      projectName,
      location,
      plotArea,
      constructionArea,
      floors,
      constructionType,
      materialQuality,
      costPerSqft,
      assumptions,
    }),
    [
      projectName,
      location,
      plotArea,
      constructionArea,
      floors,
      constructionType,
      materialQuality,
      costPerSqft,
      assumptions,
    ]
  );

  const result = useMemo(
    () => calculateConstructionEstimate(inputs),
    [inputs]
  );

  const handleSaveEstimate = async () => {
    setSaving(true);
    try {
      await saveEstimate({
        project_name: projectName || "Untitled Estimate",
        location,
        plot_area: plotArea,
        construction_area: constructionArea,
        floors,
        construction_type: constructionType,
        material_quality: materialQuality,
        cost_per_sqft: costPerSqft,
        total_cost: result.totalEstimatedCost,
        cement_bags: result.cementBags,
        sand_cft: result.sandCft,
        steel_kg: result.steelKg,
        bricks_count: result.bricksCount,
        labour_cost: result.labourCost,
        material_cost: result.materialCost,
        other_cost: result.otherCost,
        assumptions: { ...assumptions },
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = async () => {
    await generateEstimatePDF(inputs, result);
    toast({
      title: "Estimate PDF Downloaded",
      description: "Branded CONSTIQ estimate report exported.",
      variant: "success",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Construction Cost Estimator
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Interactive area, material quantity, and labour cost modeling with
            editable engineering assumptions.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleSaveEstimate}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-[#FF9D00]/50 bg-[#0B1E38] px-4 py-2.5 text-xs font-bold text-[#FFB52E] transition hover:bg-[#FF9D00] hover:text-[#06152D]"
          >
            <BookmarkCheck className="h-4 w-4" />
            {saving ? "Saving..." : "Save Estimate"}
          </button>
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-2.5 text-xs font-extrabold text-[#06152D] shadow-lg transition hover:brightness-105"
          >
            <Download className="h-4 w-4" />
            Export PDF Report
          </button>
        </div>
      </div>

      {/* INDICATIVE ESTIMATE DISCLAIMER */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#FF9D00]/40 bg-[#FF9D00]/10 p-4 text-xs text-amber-100">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF9D00]" />
        <div>
          <p className="font-bold text-[#FFB52E]">
            Indicative Estimate Notice (Not Engineering-Certified)
          </p>
          <p className="mt-0.5 leading-relaxed">
            All cement, sand, steel, and brick quantities plus cost allocations
            generated below are indicative planning estimates based on regional
            benchmarks — not engineering-certified structural specifications.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT INPUTS */}
        <div className="space-y-5 rounded-3xl border border-[#263B55] bg-[#0B1E38]/90 p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Calculator className="h-4 w-4 text-[#FF9D00]" />
              Project Parameters
            </h2>
            <button
              type="button"
              onClick={() => setShowAssumptions((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#06152D] px-3 py-1.5 text-[11px] font-bold text-[#FFB52E]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {showAssumptions ? "Hide Rates" : "Edit Assumptions"}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Project Title
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Plot Area (sq.ft)
              </label>
              <input
                type="number"
                min={100}
                value={plotArea}
                onChange={(e) => setPlotArea(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Construction Area / Floor (sq.ft)
              </label>
              <input
                type="number"
                min={100}
                value={constructionArea}
                onChange={(e) => setConstructionArea(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Number of Floors
              </label>
              <input
                type="number"
                min={1}
                max={80}
                value={floors}
                onChange={(e) => setFloors(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Cost per sq.ft ($)
              </label>
              <input
                type="number"
                min={20}
                value={costPerSqft}
                onChange={(e) => setCostPerSqft(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Construction Type
              </label>
              <select
                value={constructionType}
                onChange={(e) =>
                  handleTypeChange(
                    e.target.value as EstimatorInputs["constructionType"]
                  )
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
                <option value="Mixed-Use">Mixed-Use</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Material Quality
              </label>
              <select
                value={materialQuality}
                onChange={(e) =>
                  handleQualityChange(
                    e.target.value as EstimatorInputs["materialQuality"]
                  )
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              >
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="Luxury">Luxury</option>
              </select>
            </div>
          </div>

          {showAssumptions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-3 rounded-2xl border border-[#FF9D00]/30 bg-[#06152D] p-4"
            >
              <p className="text-xs font-bold text-[#FFB52E]">
                Custom Material & Share Assumptions
              </p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-400">Cement (bags/sqft)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={assumptions.cementBagsPerSqft}
                    onChange={(e) =>
                      setAssumptions({
                        ...assumptions,
                        cementBagsPerSqft: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Sand (cu.ft/sqft)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={assumptions.sandCftPerSqft}
                    onChange={(e) =>
                      setAssumptions({
                        ...assumptions,
                        sandCftPerSqft: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Steel (kg/sqft)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={assumptions.steelKgPerSqft}
                    onChange={(e) =>
                      setAssumptions({
                        ...assumptions,
                        steelKgPerSqft: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Bricks (units/sqft)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={assumptions.bricksPerSqft}
                    onChange={(e) =>
                      setAssumptions({
                        ...assumptions,
                        bricksPerSqft: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Material Share %</label>
                  <input
                    type="number"
                    value={assumptions.materialSharePct}
                    onChange={(e) =>
                      setAssumptions({
                        ...assumptions,
                        materialSharePct: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Labour Share %</label>
                  <input
                    type="number"
                    value={assumptions.labourSharePct}
                    onChange={(e) =>
                      setAssumptions({
                        ...assumptions,
                        labourSharePct: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-white"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* RIGHT RESULTS & CHART */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-[#263B55] bg-[#0B1E38]/95 p-6 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                  Total Estimated Construction Cost
                </p>
                <p className="mt-1 text-3xl font-extrabold text-[#FF9D00] sm:text-4xl">
                  {formatCurrency(result.totalEstimatedCost)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#06152D] px-4 py-2.5 text-right">
                <p className="text-[11px] text-slate-400">Total Built-up Area</p>
                <p className="text-base font-bold text-white">
                  {result.totalBuiltUpArea.toLocaleString()} sq.ft
                </p>
              </div>
            </div>

            <div className="mt-6 grid items-center gap-6 md:grid-cols-2">
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={result.breakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={4}
                    >
                      {result.breakdown.map((b) => (
                        <Cell key={b.name} fill={b.color} />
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
              </div>

              <div className="space-y-3">
                {result.breakdown.map((b) => (
                  <div
                    key={b.name}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#06152D] p-3.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: b.color }}
                      />
                      <span className="font-semibold text-slate-200">
                        {b.name}
                      </span>
                    </div>
                    <span className="font-bold text-white">
                      {formatCurrency(b.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  label: "Cement (Indicative)",
                  val: `${result.cementBags.toLocaleString()} bags`,
                },
                {
                  label: "Sand (Indicative)",
                  val: `${result.sandCft.toLocaleString()} cu.ft`,
                },
                {
                  label: "Steel (Indicative)",
                  val: `${result.steelKg.toLocaleString()} kg`,
                },
                {
                  label: "Bricks (Indicative)",
                  val: `${result.bricksCount.toLocaleString()} units`,
                },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-[#263B55] bg-[#06152D] p-3.5"
                >
                  <p className="text-[11px] text-slate-400">{m.label}</p>
                  <p className="mt-1 text-base font-extrabold text-[#FFB52E]">
                    {m.val}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* SAVED ESTIMATES */}
          <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6">
            <h3 className="text-base font-bold text-white">
              Saved Estimates ({estimates.length})
            </h3>
            <div className="mt-4 space-y-2.5">
              {estimates.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Save an estimate above to keep a record in your workspace.
                </p>
              ) : (
                estimates.map((est) => (
                  <div
                    key={est.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#06152D] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{est.project_name}</p>
                      <p className="text-slate-400">
                        {est.construction_type} • {est.material_quality} •{" "}
                        {est.floors} Floors • {formatDate(est.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-[#FFB52E]">
                        {formatCurrency(est.total_cost)}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteEstimate(est.id)}
                        className="rounded-lg p-1.5 text-red-300 hover:bg-red-500/15"
                        aria-label="Delete estimate"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
