"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Edit3,
  Package,
  Plus,
  Trash2,
} from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { ModalShell } from "@/components/motion/MotionPrimitives";
import { CONSTRUCTION_IMAGES, MATERIAL_CATEGORIES } from "@/lib/constants";
import type { Material, MaterialCategory } from "@/types/constiq";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

const CATEGORY_PHOTOS: Record<MaterialCategory, string> = {
  Cement: CONSTRUCTION_IMAGES.cement,
  Sand: CONSTRUCTION_IMAGES.sand,
  Steel: CONSTRUCTION_IMAGES.steel,
  Bricks: CONSTRUCTION_IMAGES.bricks,
  Aggregates: CONSTRUCTION_IMAGES.concrete,
  Electrical: CONSTRUCTION_IMAGES.electrical,
  Plumbing: CONSTRUCTION_IMAGES.towerCrane,
  Other: CONSTRUCTION_IMAGES.architecture,
};

const EMPTY_MATERIAL = {
  name: "",
  category: "Cement" as MaterialCategory,
  unit: "Bags",
  quantity: 100,
  min_stock: 50,
  unit_price: 10,
  supplier: "",
  supplier_contact: "",
  project_id: null as string | null,
  last_purchased_at: new Date().toISOString().slice(0, 10),
  usage_notes: "",
};

export default function MaterialsPage() {
  const searchParams = useSearchParams();
  const {
    materials,
    materialTxs,
    projects,
    createMaterial,
    updateMaterial,
    deleteMaterial,
    recordMaterialTransaction,
  } = useWorkspace();

  const [catFilter, setCatFilter] = useState<"All" | MaterialCategory>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [txModalMat, setTxModalMat] = useState<Material | null>(null);
  const [txType, setTxType] = useState<"purchase" | "usage">("purchase");
  const [txQty, setTxQty] = useState(50);
  const [txCost, setTxCost] = useState(0);
  const [txNotes, setTxNotes] = useState("");
  const [editing, setEditing] = useState<Material | null>(null);
  const [form, setForm] = useState(EMPTY_MATERIAL);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing(null);
      setForm(EMPTY_MATERIAL);
      setModalOpen(true);
    }
  }, [searchParams]);

  const filtered = useMemo(
    () =>
      materials.filter(
        (m) => catFilter === "All" || m.category === catFilter
      ),
    [materials, catFilter]
  );

  const lowStockCount = useMemo(
    () => materials.filter((m) => Number(m.quantity) <= Number(m.min_stock)).length,
    [materials]
  );

  const totalInventoryValue = useMemo(
    () =>
      materials.reduce(
        (acc, m) => acc + Number(m.quantity) * Number(m.unit_price),
        0
      ),
    [materials]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      await updateMaterial(editing.id, form);
    } else {
      await createMaterial(form);
    }
    setModalOpen(false);
  };

  const handleTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txModalMat || txQty <= 0) return;
    await recordMaterialTransaction({
      materialId: txModalMat.id,
      projectId: txModalMat.project_id,
      type: txType,
      quantity: txQty,
      unitCost: txCost || Number(txModalMat.unit_price),
      notes: txNotes,
    });
    setTxModalMat(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Material Management & Inventory
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Track cement, sand, steel, bricks, aggregates, and electrical stock
            with automated low-stock alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setForm(EMPTY_MATERIAL);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-3 text-xs font-extrabold text-[#06152D] shadow-lg"
        >
          <Plus className="h-4 w-4" />
          Add Material
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs font-semibold text-slate-400">
            Total Inventory Items
          </p>
          <p className="mt-2 text-3xl font-extrabold text-white">
            {materials.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38] p-5">
          <p className="text-xs font-semibold text-slate-400">
            Inventory Valuation
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#FFB52E]">
            {formatCurrency(totalInventoryValue)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FF9D00]/40 bg-[#0B1E38] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-300">
              Low Stock Alerts
            </p>
            <AlertTriangle className="h-4 w-4 text-[#FF9D00]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#FF9D00]">
            {lowStockCount}
          </p>
        </div>
      </div>

      {/* CATEGORY FILTER */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#263B55] bg-[#0B1E38]/85 p-3">
        {(["All", ...MATERIAL_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={cn(
              "rounded-xl px-3.5 py-2 text-xs font-bold transition",
              catFilter === cat
                ? "bg-[#FF9D00] text-[#06152D]"
                : "bg-[#06152D] text-slate-300 hover:text-white"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* INVENTORY CARDS */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#263B55] bg-[#0B1E38]/50 p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-[#FF9D00]" />
          <p className="mt-3 text-base font-bold text-white">
            No Materials in This Category
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((mat, i) => {
            const isLow = Number(mat.quantity) <= Number(mat.min_stock);
            const pct = Math.min(
              100,
              Math.round(
                (Number(mat.quantity) / Math.max(1, Number(mat.min_stock) * 2)) *
                  100
              )
            );
            return (
              <motion.div
                key={mat.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -5 }}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-[#0B1E38]/95 shadow-xl transition",
                  isLow ? "border-[#FF9D00]" : "border-[#263B55]"
                )}
              >
                <div className="relative h-36">
                  <Image
                    src={CATEGORY_PHOTOS[mat.category] || CONSTRUCTION_IMAGES.cement}
                    alt={mat.name}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E38] via-[#06152D]/45 to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-[#06152D]/85 px-3 py-1 text-[11px] font-bold text-[#FFB52E]">
                    {mat.category}
                  </span>
                  {isLow && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#FF9D00] px-2.5 py-1 text-[10px] font-extrabold text-[#06152D]">
                      <AlertTriangle className="h-3 w-3" />
                      LOW STOCK
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {mat.name}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Supplier: {mat.supplier || "Unassigned"}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(mat);
                          setForm({
                            name: mat.name,
                            category: mat.category,
                            unit: mat.unit,
                            quantity: Number(mat.quantity),
                            min_stock: Number(mat.min_stock),
                            unit_price: Number(mat.unit_price),
                            supplier: mat.supplier || "",
                            supplier_contact: mat.supplier_contact || "",
                            project_id: mat.project_id,
                            last_purchased_at: mat.last_purchased_at || "",
                            usage_notes: mat.usage_notes || "",
                          });
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-[#FFB52E]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMaterial(mat.id)}
                        className="rounded-lg p-1.5 text-red-300 hover:bg-red-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-slate-400">
                        In Stock:{" "}
                        <strong className="text-sm text-white">
                          {Number(mat.quantity).toLocaleString()} {mat.unit}
                        </strong>
                      </span>
                      <span className="text-slate-400">
                        Min: {mat.min_stock}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#06152D]">
                      <div
                        style={{ width: `${pct}%` }}
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          isLow
                            ? "bg-[#FF9D00]"
                            : "bg-gradient-to-r from-sky-400 to-[#FFB52E]"
                        )}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                    <span className="font-bold text-[#FFB52E]">
                      {formatCurrency(mat.unit_price)} / {mat.unit}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setTxModalMat(mat);
                          setTxType("purchase");
                          setTxQty(50);
                          setTxCost(Number(mat.unit_price));
                          setTxNotes("");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#06152D] px-2.5 py-1.5 text-[11px] font-bold text-[#FFB52E] hover:bg-[#FF9D00] hover:text-[#06152D]"
                      >
                        <ArrowUpRight className="h-3 w-3" />
                        Restock
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTxModalMat(mat);
                          setTxType("usage");
                          setTxQty(20);
                          setTxCost(Number(mat.unit_price));
                          setTxNotes("");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#06152D] px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-white/10"
                      >
                        <ArrowDownRight className="h-3 w-3" />
                        Use
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* PURCHASE & USAGE HISTORY */}
      <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6">
        <h3 className="text-base font-bold text-white">
          Recent Purchase & Site Usage History
        </h3>
        <div className="mt-4 space-y-2.5">
          {materialTxs.length === 0 ? (
            <p className="text-xs text-slate-400">
              Use Restock or Use on any material card to record purchase &
              consumption history.
            </p>
          ) : (
            materialTxs.slice(0, 8).map((tx) => {
              const mat = materials.find((m) => m.id === tx.material_id);
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-[#06152D] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">
                      {mat?.name || "Material"} —{" "}
                      <span className="text-[#FFB52E] uppercase">
                        {tx.type}
                      </span>
                    </p>
                    <p className="text-slate-400">
                      {tx.notes || "Logged from inventory"} •{" "}
                      {formatDate(tx.transaction_date)}
                    </p>
                  </div>
                  <span className="font-extrabold text-white">
                    {tx.type === "purchase" ? "+" : "-"}
                    {tx.quantity} {mat?.unit || ""}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ADD / EDIT MATERIAL MODAL */}
      <ModalShell
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Material" : "Add Material to Inventory"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Material Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="OPC 53 Structural Cement"
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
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
                    category: e.target.value as MaterialCategory,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
              >
                {MATERIAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="text-xs font-semibold text-slate-300">Unit</label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="Bags / Tons"
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Quantity
              </label>
              <input
                type="number"
                min={0}
                value={form.quantity}
                onChange={(e) =>
                  setForm({ ...form, quantity: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Min Alert Stock
              </label>
              <input
                type="number"
                min={0}
                value={form.min_stock}
                onChange={(e) =>
                  setForm({ ...form, min_stock: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Unit Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={form.unit_price}
                onChange={(e) =>
                  setForm({ ...form, unit_price: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Supplier
              </label>
              <input
                type="text"
                value={form.supplier}
                onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Supplier Contact
              </label>
              <input
                type="text"
                value={form.supplier_contact}
                onChange={(e) =>
                  setForm({ ...form, supplier_contact: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Assigned Project
              </label>
              <select
                value={form.project_id || ""}
                onChange={(e) =>
                  setForm({ ...form, project_id: e.target.value || null })
                }
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              >
                <option value="">General Yard</option>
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
              {editing ? "Save Material" : "Add Material"}
            </button>
          </div>
        </form>
      </ModalShell>

      {/* RESTOCK / USAGE MODAL */}
      <ModalShell
        open={Boolean(txModalMat)}
        onClose={() => setTxModalMat(null)}
        title={
          txType === "purchase"
            ? `Restock ${txModalMat?.name}`
            : `Record Usage: ${txModalMat?.name}`
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handleTx} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300">
              Quantity ({txModalMat?.unit})
            </label>
            <input
              type="number"
              min={1}
              required
              value={txQty}
              onChange={(e) => setTxQty(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
            />
          </div>
          {txType === "purchase" && (
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Purchase Unit Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={txCost}
                onChange={(e) => setTxCost(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
          )}
          <div>
            <label className="text-xs font-semibold text-slate-300">
              Notes / Site Zone
            </label>
            <input
              type="text"
              value={txNotes}
              onChange={(e) => setTxNotes(e.target.value)}
              placeholder="Slab pour Block B"
              className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setTxModalMat(null)}
              className="rounded-xl border border-white/15 px-4 py-2 text-xs font-bold text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#FF9D00] px-5 py-2 text-xs font-extrabold text-[#06152D]"
            >
              Confirm
            </button>
          </div>
        </form>
      </ModalShell>
    </div>
  );
}
