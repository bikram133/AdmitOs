import type { UniversityCostField, UniversityCostPlan } from "@/types/database";

export const annualExpenseFields = [
  "annual_tuition",
  "accommodation",
  "food",
  "transportation",
  "insurance",
  "books",
  "other_expenses",
] as const satisfies readonly UniversityCostField[];

export const annualDeductionFields = [
  "annual_scholarships",
  "annual_financial_aid",
] as const satisfies readonly UniversityCostField[];

export const costFieldLabels: Record<UniversityCostField, string> = {
  annual_tuition: "Annual tuition",
  accommodation: "Accommodation",
  food: "Food",
  transportation: "Transportation",
  insurance: "Insurance",
  books: "Books",
  other_expenses: "Other expenses",
  annual_scholarships: "Scholarships (annual)",
  annual_financial_aid: "Financial aid (annual)",
};

export type UniversityCostTotals = {
  annualGross: number;
  degreeGross: number;
  annualScholarshipDeduction: number;
  degreeScholarshipDeduction: number;
  annualFinancialAid: number;
  degreeFinancialAid: number;
  annualRemaining: number;
  degreeRemaining: number;
  missingExpenseCount: number;
  missingDeductionCount: number;
};

export function calculateUniversityCosts(
  plan: Pick<
    UniversityCostPlan,
    UniversityCostField | "degree_years"
  >,
): UniversityCostTotals {
  const annualGross = annualExpenseFields.reduce(
    (total, field) => total + (plan[field] ?? 0),
    0,
  );
  const annualScholarshipDeduction = plan.annual_scholarships ?? 0;
  const annualFinancialAid = plan.annual_financial_aid ?? 0;
  const annualCredits = annualScholarshipDeduction + annualFinancialAid;

  return {
    annualGross,
    degreeGross: annualGross * plan.degree_years,
    annualScholarshipDeduction,
    degreeScholarshipDeduction:
      annualScholarshipDeduction * plan.degree_years,
    annualFinancialAid,
    degreeFinancialAid: annualFinancialAid * plan.degree_years,
    annualRemaining: Math.max(0, annualGross - annualCredits),
    degreeRemaining: Math.max(0, annualGross - annualCredits) * plan.degree_years,
    missingExpenseCount: annualExpenseFields.filter(
      (field) => plan[field] === null,
    ).length,
    missingDeductionCount: annualDeductionFields.filter(
      (field) => plan[field] === null,
    ).length,
  };
}
