export type SatPolicy = "required" | "optional" | "unknown";

export type ChanceInputs = {
  gpa: number | null;
  satScore: number | null;
  satPolicy: SatPolicy;
  extracurricularScore: number | null;
  awardsScore: number | null;
  firstGeneration: boolean | null;
  academicPreparationScore: number | null;
  acceptanceRate: number | string | null;
};

export type ScoreBreakdownItem = {
  key: string;
  label: string;
  score: number | null;
  weight: number;
};

export type ChanceResult = {
  acceptanceRate: number | null;
  profileScore: number | null;
  estimatedChance: number | null;
  category: "Reach" | "Target" | "Likely" | null;
  breakdown: ScoreBreakdownItem[];
  strengths: string[];
  weaknesses: string[];
  missingRequirements: string[];
  notes: string[];
};

const weights = [
  { key: "gpa", label: "GPA", weight: 30 },
  { key: "sat", label: "SAT", weight: 20 },
  { key: "extracurriculars", label: "Extracurriculars", weight: 15 },
  { key: "awards", label: "Awards", weight: 20 },
  { key: "firstGeneration", label: "First-generation status", weight: 5 },
  { key: "academicPreparation", label: "Academic preparation", weight: 10 },
] as const;

function boundedScore(value: number | null, min: number, max: number) {
  if (value === null || !Number.isFinite(value) || value < min || value > max) {
    return null;
  }
  return ((value - min) / (max - min)) * 100;
}

export function parseAcceptanceRate(value: number | string | null) {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 && value <= 100 ? value : null;
  }
  if (!value) return null;
  const match = value.trim().match(/^(\d+(?:\.\d+)?)\s*%?\s*\*?$/);
  if (!match) return null;
  const rate = Number(match[1]);
  return Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : null;
}

export function formatAcceptanceRate(value: number | string | null) {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 && value <= 100
      ? `${value}%`
      : "Not provided";
  }
  return value?.trim() || "Not provided";
}

export function calculateAdmissionChance(inputs: ChanceInputs): ChanceResult {
  const acceptanceRate = parseAcceptanceRate(inputs.acceptanceRate);
  const scores = {
    gpa: boundedScore(inputs.gpa, 0, 4),
    sat: boundedScore(inputs.satScore, 400, 1600),
    extracurriculars: boundedScore(inputs.extracurricularScore, 0, 100),
    awards: boundedScore(inputs.awardsScore, 0, 100),
    firstGeneration:
      inputs.firstGeneration === null ? null : inputs.firstGeneration ? 100 : 0,
    academicPreparation: boundedScore(inputs.academicPreparationScore, 0, 100),
  };
  const breakdown: ScoreBreakdownItem[] = weights.map((item) => ({
    key: item.key,
    label: item.label,
    score: scores[item.key],
    weight: item.weight,
  }));
  const missingRequirements: string[] = [];
  const notes: string[] = [];

  if (scores.gpa === null) missingRequirements.push("Enter a valid GPA from 0 to 4.0.");
  if (scores.extracurriculars === null) {
    missingRequirements.push("Enter an extracurriculars score from 0 to 100.");
  }
  if (scores.awards === null) {
    missingRequirements.push("Enter an awards score from 0 to 100.");
  }
  if (scores.firstGeneration === null) {
    missingRequirements.push("Select a first-generation status.");
  }
  if (scores.academicPreparation === null) {
    missingRequirements.push("Enter an academic-preparation score from 0 to 100.");
  }
  if (acceptanceRate === null) {
    missingRequirements.push("A valid university acceptance rate is unavailable.");
  }

  if (scores.sat === null) {
    if (inputs.satPolicy === "required") {
      missingRequirements.push("SAT is marked required, but no valid SAT score was entered.");
    } else if (inputs.satPolicy === "optional") {
      notes.push("SAT assessment unavailable; its weight was redistributed because SAT is marked optional.");
    } else {
      missingRequirements.push("Specify whether SAT is required or optional.");
      notes.push("SAT assessment unavailable.");
    }
  }

  const requiredMissing = missingRequirements.some(
    (item) => !item.startsWith("SAT assessment unavailable"),
  );
  const availableItems = breakdown.filter((item) => item.score !== null);
  const includedWeight = availableItems.reduce((sum, item) => sum + item.weight, 0);
  const profileScore =
    !requiredMissing && includedWeight > 0
      ? availableItems.reduce(
          (sum, item) => sum + (item.score ?? 0) * item.weight,
          0,
        ) / includedWeight
      : null;

  let estimatedChance: number | null = null;
  let category: ChanceResult["category"] = null;
  if (profileScore !== null && acceptanceRate !== null) {
    const multiplier = 0.4 + 1.2 * (profileScore / 100);
    estimatedChance = Math.min(95, Math.max(0.5, acceptanceRate * multiplier));
    category =
      estimatedChance < 15
        ? "Reach"
        : estimatedChance <= 40
          ? "Target"
          : "Likely";
  }

  return {
    acceptanceRate,
    profileScore,
    estimatedChance,
    category,
    breakdown,
    strengths: availableItems
      .filter((item) => (item.score ?? 0) >= 75)
      .map((item) => item.label),
    weaknesses: availableItems
      .filter((item) => (item.score ?? 100) < 50)
      .map((item) => item.label),
    missingRequirements,
    notes,
  };
}
