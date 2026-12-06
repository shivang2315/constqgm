export interface EstimatorAssumptions {
  cementBagsPerSqft: number;
  sandCftPerSqft: number;
  steelKgPerSqft: number;
  bricksPerSqft: number;
  materialSharePct: number;
  labourSharePct: number;
  otherSharePct: number;
}

export interface EstimatorInputs {
  projectName: string;
  location: string;
  plotArea: number;
  constructionArea: number;
  floors: number;
  constructionType: "Residential" | "Commercial" | "Industrial" | "Mixed-Use";
  materialQuality: "Standard" | "Premium" | "Luxury";
  costPerSqft: number;
  assumptions: EstimatorAssumptions;
}

export interface EstimatorResult {
  totalBuiltUpArea: number;
  totalEstimatedCost: number;
  materialCost: number;
  labourCost: number;
  otherCost: number;
  cementBags: number;
  sandCft: number;
  steelKg: number;
  bricksCount: number;
  breakdown: Array<{ name: string; value: number; color: string }>;
}

export const DEFAULT_ASSUMPTIONS_BY_QUALITY: Record<
  EstimatorInputs["materialQuality"],
  EstimatorAssumptions
> = {
  Standard: {
    cementBagsPerSqft: 0.4,
    sandCftPerSqft: 1.8,
    steelKgPerSqft: 3.5,
    bricksPerSqft: 8,
    materialSharePct: 58,
    labourSharePct: 28,
    otherSharePct: 14,
  },
  Premium: {
    cementBagsPerSqft: 0.44,
    sandCftPerSqft: 1.95,
    steelKgPerSqft: 4.1,
    bricksPerSqft: 8.5,
    materialSharePct: 60,
    labourSharePct: 26,
    otherSharePct: 14,
  },
  Luxury: {
    cementBagsPerSqft: 0.48,
    sandCftPerSqft: 2.1,
    steelKgPerSqft: 4.6,
    bricksPerSqft: 9,
    materialSharePct: 62,
    labourSharePct: 24,
    otherSharePct: 14,
  },
};

export const RECOMMENDED_COST_PER_SQFT: Record<
  EstimatorInputs["constructionType"],
  Record<EstimatorInputs["materialQuality"], number>
> = {
  Residential: { Standard: 145, Premium: 210, Luxury: 310 },
  Commercial: { Standard: 185, Premium: 260, Luxury: 380 },
  Industrial: { Standard: 130, Premium: 175, Luxury: 240 },
  "Mixed-Use": { Standard: 175, Premium: 245, Luxury: 350 },
};

export function calculateConstructionEstimate(
  inputs: EstimatorInputs
): EstimatorResult {
  const floors = Math.max(1, Math.round(inputs.floors || 1));
  const areaPerFloor = Math.max(100, inputs.constructionArea || 0);
  const totalBuiltUpArea = areaPerFloor * floors;
  const rate = Math.max(20, inputs.costPerSqft || 0);

  const totalEstimatedCost = Math.round(totalBuiltUpArea * rate);
  const {
    cementBagsPerSqft,
    sandCftPerSqft,
    steelKgPerSqft,
    bricksPerSqft,
    materialSharePct,
    labourSharePct,
    otherSharePct,
  } = inputs.assumptions;

  const pctSum = Math.max(1, materialSharePct + labourSharePct + otherSharePct);
  const materialCost = Math.round(
    (totalEstimatedCost * materialSharePct) / pctSum
  );
  const labourCost = Math.round((totalEstimatedCost * labourSharePct) / pctSum);
  const otherCost = Math.max(0, totalEstimatedCost - materialCost - labourCost);

  const cementBags = Math.round(totalBuiltUpArea * cementBagsPerSqft);
  const sandCft = Math.round(totalBuiltUpArea * sandCftPerSqft);
  const steelKg = Math.round(totalBuiltUpArea * steelKgPerSqft);
  const bricksCount = Math.round(totalBuiltUpArea * bricksPerSqft);

  return {
    totalBuiltUpArea,
    totalEstimatedCost,
    materialCost,
    labourCost,
    otherCost,
    cementBags,
    sandCft,
    steelKg,
    bricksCount,
    breakdown: [
      { name: "Materials", value: materialCost, color: "#FF9D00" },
      { name: "Workforce & Labour", value: labourCost, color: "#3B82F6" },
      {
        name: "Equipment, Permits & Contingencies",
        value: otherCost,
        color: "#64748B",
      },
    ],
  };
}
