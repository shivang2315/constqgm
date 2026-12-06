"use client";

import React, { useMemo, useState } from "react";
import {
  Download,
  FileSpreadsheet,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { generateQuotationPDF } from "@/lib/pdf";
import type { Quotation, QuotationItem } from "@/types/constiq";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/components/motion/MotionPrimitives";

function createEmptyItem(): QuotationItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    description: "",
    category: "Material",
    unit: "Units",
    quantity: 1,
    rate: 100,
  };
}

export default function QuotationsPage() {
  const {
    quotations,
    projects,
    company,
    createQuotation,
    updateQuotation,
    deleteQuotation,
  } = useWorkspace();
  const { toast } = useToast();

  const [quoteNumber, setQuoteNumber] = useState(
    `QT-${new Date().getFullYear()}-${String(
      Math.floor(100 + Math.random() * 899)
    )}`
  );
  const [customerName, setCustomerName] = useState("Apex Commercial Holdings");
  const [customerEmail, setCustomerEmail] = useState("procurement@apex.io");
  const [customerPhone, setCustomerPhone] = useState("+1 312-555-0188");
  const [projectTitle, setProjectTitle] = useState(
    "Structural Steel & Concrete Package"
  );
  const [projectLocation, setProjectLocation] = useState("Chicago, IL");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [labourCharges, setLabourCharges] = useState(14500);
  const [taxRate, setTaxRate] = useState(10);
  const [discountRate, setDiscountRate] = useState(2.5);
  const [validUntil, setValidUntil] = useState("");
  const [notes, setNotes] = useState(
    "50% mobilization advance upon approval. Balance payable across structural milestone certificates."
  );
  const [items, setItems] = useState<QuotationItem[]>([
    {
      id: "1",
      description: "OPC 53 Grade Structural Cement",
      category: "Material",
      unit: "Bags",
      quantity: 1200,
      rate: 9.5,
    },
    {
      id: "2",
      description: "Fe-550D TMT Steel Reinforcement Bars",
      category: "Material",
      unit: "Tons",
      quantity: 28,
      rate: 840,
    },
  ]);
  const [saving, setSaving] = useState(false);

  const totals = useMemo(() => {
    const itemsSum = items.reduce(
      (acc, it) => acc + Number(it.quantity || 0) * Number(it.rate || 0),
      0
    );
    const subtotal = itemsSum + Number(labourCharges || 0);
    const discountAmt = (subtotal * Number(discountRate || 0)) / 100;
    const taxable = Math.max(0, subtotal - discountAmt);
    const taxAmt = (taxable * Number(taxRate || 0)) / 100;
    const finalTotal = taxable + taxAmt;
    return { itemsSum, subtotal, discountAmt, taxAmt, finalTotal };
  }, [items, labourCharges, taxRate, discountRate]);

  const updateItem = (id: string, patch: Partial<QuotationItem>) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    );
  };

  const buildQuotationPayload = (): Omit<
    Quotation,
    "id" | "user_id" | "company_id" | "created_at" | "updated_at"
  > => ({
    project_id: projectId,
    quote_number: quoteNumber,
    customer_name: customerName,
    customer_email: customerEmail,
    customer_phone: customerPhone,
    project_title: projectTitle,
    project_location: projectLocation,
    items,
    labour_charges: labourCharges,
    tax_rate: taxRate,
    discount_rate: discountRate,
    subtotal: totals.subtotal,
    total_amount: totals.finalTotal,
    valid_until: validUntil || null,
    status: "Draft",
    notes,
  });

  const handleSave = async () => {
    if (!customerName.trim() || !projectTitle.trim()) {
      toast({
        title: "Missing fields",
        description: "Customer name and project title are required.",
        variant: "error",
      });
      return;
    }
    setSaving(true);
    try {
      await createQuotation(buildQuotationPayload());
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = async (quote?: Quotation) => {
    const target: Quotation =
      quote ??
      ({
        ...buildQuotationPayload(),
        id: "preview",
        user_id: "",
        company_id: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as Quotation);
    await generateQuotationPDF(target, company?.name || "CONSTIQ Construction");
    toast({
      title: "CONSTIQ Quotation PDF Generated",
      description: `${target.quote_number}.pdf downloaded`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Quotation Generator
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Build itemized client bids with materials, labour charges, taxes,
            discounts, and branded CONSTIQ PDF exports.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-[#FF9D00]/50 bg-[#0B1E38] px-4 py-2.5 text-xs font-bold text-[#FFB52E] transition hover:bg-[#FF9D00] hover:text-[#06152D]"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Quotation"}
          </button>
          <button
            type="button"
            onClick={() => handleDownloadPDF()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-5 py-2.5 text-xs font-extrabold text-[#06152D] shadow-lg"
          >
            <Download className="h-4 w-4" />
            Download CONSTIQ PDF
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* BUILDER */}
        <div className="space-y-5 rounded-3xl border border-[#263B55] bg-[#0B1E38]/95 p-6 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Quote #
              </label>
              <input
                type="text"
                value={quoteNumber}
                onChange={(e) => setQuoteNumber(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Customer Name *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Customer Email
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Project Title *
              </label>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Site Location
              </label>
              <input
                type="text"
                value={projectLocation}
                onChange={(e) => setProjectLocation(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Link Existing Project
              </label>
              <select
                value={projectId || ""}
                onChange={(e) => setProjectId(e.target.value || null)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              >
                <option value="">Standalone Bid</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* LINE ITEMS */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                Materials & Line Items
              </h3>
              <button
                type="button"
                onClick={() => setItems((prev) => [...prev, createEmptyItem()])}
                className="inline-flex items-center gap-1 rounded-lg bg-[#FF9D00]/15 px-3 py-1.5 text-xs font-bold text-[#FFB52E] hover:bg-[#FF9D00] hover:text-[#06152D]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Row
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid items-center gap-2 rounded-xl border border-white/10 bg-[#06152D] p-3 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) =>
                      updateItem(item.id, { description: e.target.value })
                    }
                    placeholder="Item description"
                    className="rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-xs text-white sm:col-span-5"
                  />
                  <input
                    type="text"
                    value={item.unit}
                    onChange={(e) =>
                      updateItem(item.id, { unit: e.target.value })
                    }
                    placeholder="Unit"
                    className="rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-xs text-white sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={0}
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(item.id, { quantity: Number(e.target.value) })
                    }
                    className="rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-xs text-white sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.rate}
                    onChange={(e) =>
                      updateItem(item.id, { rate: Number(e.target.value) })
                    }
                    className="rounded-lg border border-[#263B55] bg-[#0B1E38] px-2.5 py-1.5 text-xs text-white sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => prev.filter((x) => x.id !== item.id))
                    }
                    className="flex justify-center rounded-lg p-1.5 text-red-300 hover:bg-red-500/15 sm:col-span-1"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Labour Charges ($)
              </label>
              <input
                type="number"
                min={0}
                value={labourCharges}
                onChange={(e) => setLabourCharges(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Tax Rate (%)
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Discount (%)
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={discountRate}
                onChange={(e) => setDiscountRate(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Valid Until
              </label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300">
              Customer Phone & Commercial Terms
            </label>
            <div className="mt-1.5 grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Client phone"
                className="rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Payment & warranty terms"
                className="rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2 text-xs text-white sm:col-span-2"
              />
            </div>
          </div>
        </div>

        {/* LIVE SUMMARY & SAVED QUOTATIONS */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-[#FF9D00]/40 bg-[#0B1E38] p-6 shadow-xl">
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <FileSpreadsheet className="h-4 w-4 text-[#FF9D00]" />
              Live Bid Summary
            </h3>
            <div className="mt-5 space-y-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Materials & Services</span>
                <span className="font-bold text-white">
                  {formatCurrency(totals.itemsSum)}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Labour Allocation</span>
                <span className="font-bold text-white">
                  {formatCurrency(labourCharges)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-slate-200">
                <span>Subtotal</span>
                <span className="font-bold">
                  {formatCurrency(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Discount ({discountRate}%)</span>
                <span className="font-bold text-sky-300">
                  -{formatCurrency(totals.discountAmt)}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Tax ({taxRate}%)</span>
                <span className="font-bold text-white">
                  +{formatCurrency(totals.taxAmt)}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-white/15 pt-4">
                <span className="text-sm font-bold text-white">
                  Final Quotation
                </span>
                <span className="text-2xl font-extrabold text-[#FF9D00]">
                  {formatCurrency(totals.finalTotal)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-5">
            <h3 className="text-sm font-bold text-white">
              Saved Quotations ({quotations.length})
            </h3>
            <div className="mt-3 space-y-2.5">
              {quotations.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Save a quotation to manage approval status and re-export PDFs.
                </p>
              ) : (
                quotations.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-white/10 bg-[#06152D] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#FFB52E]">
                        {q.quote_number}
                      </span>
                      <select
                        value={q.status}
                        onChange={(e) =>
                          updateQuotation(q.id, {
                            status: e.target.value as Quotation["status"],
                          })
                        }
                        className={cn(
                          "rounded-lg border border-[#263B55] bg-[#0B1E38] px-2 py-0.5 text-[10px] font-bold text-white"
                        )}
                      >
                        <option value="Draft">Draft</option>
                        <option value="Sent">Sent</option>
                        <option value="Approved">Approved</option>
                        <option value="Declined">Declined</option>
                      </select>
                    </div>
                    <p className="mt-1 font-semibold text-white">
                      {q.customer_name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {q.project_title} • {formatDate(q.created_at)}
                    </p>
                    <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
                      <span className="font-extrabold text-white">
                        {formatCurrency(q.total_amount)}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDownloadPDF(q)}
                          className="rounded-lg bg-[#FF9D00]/15 px-2 py-1 text-[10px] font-bold text-[#FFB52E] hover:bg-[#FF9D00] hover:text-[#06152D]"
                        >
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteQuotation(q.id)}
                          className="rounded-lg p-1 text-red-300 hover:bg-red-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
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
