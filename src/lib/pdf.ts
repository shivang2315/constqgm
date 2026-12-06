import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { EstimatorInputs, EstimatorResult } from "./estimator";
import type { Quotation } from "@/types/constiq";
import { formatCurrency } from "./utils";

async function loadLogoBase64(): Promise<string | null> {
  try {
    const res = await fetch("/logo.jpg");
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function generateEstimatePDF(
  inputs: EstimatorInputs,
  result: EstimatorResult
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const logo = await loadLogoBase64();

  // Midnight Navy header bar
  doc.setFillColor(6, 21, 45);
  doc.rect(0, 0, 595, 92, "F");

  if (logo) {
    doc.addImage(logo, "JPEG", 36, 18, 56, 56);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("CONSTIQ", 106, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(255, 157, 0);
  doc.text("BUILD BEYOND LIMITS • CONSTRUCTION COST ESTIMATE", 106, 58);

  doc.setTextColor(220, 226, 235);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 430, 42);
  doc.text(`Location: ${inputs.location || "Not specified"}`, 430, 56);

  // Project Summary
  doc.setTextColor(6, 21, 45);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(inputs.projectName || "Construction Cost Estimate", 36, 126);

  autoTable(doc, {
    startY: 140,
    head: [["Parameter", "Specification", "Parameter", "Specification"]],
    body: [
      [
        "Plot Area",
        `${inputs.plotArea.toLocaleString()} sq.ft`,
        "Built-up Area (Total)",
        `${result.totalBuiltUpArea.toLocaleString()} sq.ft`,
      ],
      [
        "Floors",
        `${inputs.floors}`,
        "Construction Type",
        inputs.constructionType,
      ],
      [
        "Material Quality",
        inputs.materialQuality,
        "Rate per sq.ft",
        formatCurrency(inputs.costPerSqft),
      ],
    ],
    theme: "grid",
    headStyles: { fillColor: [11, 30, 56], textColor: [255, 255, 255] },
    styles: { fontSize: 9.5, cellPadding: 6 },
  });

  const yAfterSummary =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 240;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(6, 21, 45);
  doc.text("Cost Allocation Breakdown", 36, yAfterSummary + 26);

  autoTable(doc, {
    startY: yAfterSummary + 36,
    head: [["Cost Category", "Estimated Amount", "Share"]],
    body: [
      [
        "Materials & Structural Supplies",
        formatCurrency(result.materialCost),
        `${inputs.assumptions.materialSharePct}%`,
      ],
      [
        "Workforce & Site Labour",
        formatCurrency(result.labourCost),
        `${inputs.assumptions.labourSharePct}%`,
      ],
      [
        "Equipment, Permits & Contingencies",
        formatCurrency(result.otherCost),
        `${inputs.assumptions.otherSharePct}%`,
      ],
      [
        "TOTAL ESTIMATED CONSTRUCTION COST",
        formatCurrency(result.totalEstimatedCost),
        "100%",
      ],
    ],
    theme: "striped",
    headStyles: { fillColor: [255, 157, 0], textColor: [6, 21, 45] },
    styles: { fontSize: 9.5, cellPadding: 6 },
  });

  const yAfterCost =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 400;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Indicative Material Requirements", 36, yAfterCost + 26);

  autoTable(doc, {
    startY: yAfterCost + 36,
    head: [["Material", "Indicative Quantity", "Basis Rate / sq.ft"]],
    body: [
      [
        "Cement (50kg Bags)",
        `${result.cementBags.toLocaleString()} bags`,
        `${inputs.assumptions.cementBagsPerSqft} bags`,
      ],
      [
        "River / M-Sand",
        `${result.sandCft.toLocaleString()} cu.ft`,
        `${inputs.assumptions.sandCftPerSqft} cu.ft`,
      ],
      [
        "Structural Steel / Rebar",
        `${result.steelKg.toLocaleString()} kg`,
        `${inputs.assumptions.steelKgPerSqft} kg`,
      ],
      [
        "Clay / Fly-Ash Bricks",
        `${result.bricksCount.toLocaleString()} units`,
        `${inputs.assumptions.bricksPerSqft} units`,
      ],
    ],
    theme: "grid",
    headStyles: { fillColor: [38, 59, 85], textColor: [255, 255, 255] },
    styles: { fontSize: 9.5, cellPadding: 6 },
  });

  const yFinal =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 600;

  doc.setFillColor(245, 245, 242);
  doc.roundedRect(36, yFinal + 20, 523, 46, 4, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(180, 95, 0);
  doc.text("ENGINEERING DISCLAIMER (INDICATIVE ESTIMATE)", 46, yFinal + 36);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(55, 65, 81);
  doc.text(
    "All material quantities and cost breakdowns above are indicative planning estimates and NOT engineering-certified structural specifications. Consult a licensed structural engineer before procurement.",
    46,
    yFinal + 50,
    { maxWidth: 500 }
  );

  const safeName = (inputs.projectName || "constiq-estimate")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  doc.save(`${safeName}-estimate.pdf`);
}

export async function generateQuotationPDF(
  quotation: Quotation,
  companyName = "CONSTIQ Construction Group"
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const logo = await loadLogoBase64();

  doc.setFillColor(6, 21, 45);
  doc.rect(0, 0, 595, 96, "F");

  if (logo) {
    doc.addImage(logo, "JPEG", 36, 20, 56, 56);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.text(companyName.toUpperCase(), 106, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(255, 157, 0);
  doc.text("POWERED BY CONSTIQ • BUILD BEYOND LIMITS", 106, 58);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(`QUOTATION ${quotation.quote_number}`, 410, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(210, 220, 232);
  doc.text(`Status: ${quotation.status}`, 410, 58);
  if (quotation.valid_until) {
    doc.text(`Valid Until: ${quotation.valid_until}`, 410, 72);
  }

  // Client & Project metadata
  doc.setTextColor(6, 21, 45);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Prepared For:", 36, 128);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(quotation.customer_name || "Valued Client", 36, 144);
  if (quotation.customer_email) doc.text(quotation.customer_email, 36, 158);
  if (quotation.customer_phone) doc.text(quotation.customer_phone, 36, 172);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Project Scope:", 320, 128);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(quotation.project_title || "Construction Project", 320, 144);
  if (quotation.project_location) doc.text(quotation.project_location, 320, 158);

  const rows = quotation.items.map((item, idx) => [
    String(idx + 1),
    item.description,
    item.category,
    `${item.quantity} ${item.unit}`,
    formatCurrency(item.rate),
    formatCurrency(item.quantity * item.rate),
  ]);

  if (quotation.labour_charges > 0) {
    rows.push([
      String(rows.length + 1),
      "Site Workforce & Specialized Labour Allocation",
      "Labour",
      "1 Lump Sum",
      formatCurrency(quotation.labour_charges),
      formatCurrency(quotation.labour_charges),
    ]);
  }

  autoTable(doc, {
    startY: 196,
    head: [["#", "Description", "Category", "Qty", "Rate", "Amount"]],
    body: rows,
    theme: "striped",
    headStyles: { fillColor: [11, 30, 56], textColor: [255, 255, 255] },
    styles: { fontSize: 9.5, cellPadding: 6 },
  });

  const yEnd =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 360;

  const discountAmt = (quotation.subtotal * quotation.discount_rate) / 100;
  const taxable = Math.max(0, quotation.subtotal - discountAmt);
  const taxAmt = (taxable * quotation.tax_rate) / 100;

  autoTable(doc, {
    startY: yEnd + 16,
    margin: { left: 330 },
    body: [
      ["Subtotal", formatCurrency(quotation.subtotal)],
      [
        `Discount (${quotation.discount_rate}%)`,
        `-${formatCurrency(discountAmt)}`,
      ],
      [`Tax (${quotation.tax_rate}%)`, formatCurrency(taxAmt)],
      ["TOTAL QUOTATION", formatCurrency(quotation.total_amount)],
    ],
    theme: "plain",
    styles: { fontSize: 10, cellPadding: 4 },
    columnStyles: {
      0: { fontStyle: "bold", textColor: [38, 59, 85] },
      1: { halign: "right", fontStyle: "bold", textColor: [6, 21, 45] },
    },
  });

  if (quotation.notes) {
    const yNotes =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? yEnd + 110;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(6, 21, 45);
    doc.text("Terms & Notes", 36, yNotes + 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    doc.text(quotation.notes, 36, yNotes + 36, { maxWidth: 520 });
  }

  doc.save(`${quotation.quote_number || "CONSTIQ-QUOTE"}.pdf`);
}
