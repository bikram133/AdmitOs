"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Calculator, LoaderCircle, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import {
  annualDeductionFields,
  annualExpenseFields,
  calculateUniversityCosts,
  costFieldLabels,
} from "@/lib/financial-planner";
import {
  deleteUniversityCostPlan,
  saveUniversityCostPlan,
  type UniversityCostPlanFields,
} from "@/lib/services/university-cost-plan-service";
import { createClient } from "@/lib/supabase/client";
import { getSafeExternalUrl } from "@/lib/utils";
import type { University, UniversityCostField, UniversityCostPlan } from "@/types/database";

function createPlanDraft(university: University): UniversityCostPlanFields {
  return {
    university_id: university.id,
    degree_years: 4,
    annual_tuition: university.tuition_min_usd,
    accommodation: null,
    food: null,
    transportation: null,
    insurance: null,
    books: null,
    other_expenses: null,
    annual_scholarships: null,
    annual_financial_aid: null,
    verified_fields: [],
    verification_source_url: null,
  };
}

function planToDraft(plan: UniversityCostPlan): UniversityCostPlanFields {
  return {
    university_id: plan.university_id,
    degree_years: plan.degree_years,
    annual_tuition: plan.annual_tuition,
    accommodation: plan.accommodation,
    food: plan.food,
    transportation: plan.transportation,
    insurance: plan.insurance,
    books: plan.books,
    other_expenses: plan.other_expenses,
    annual_scholarships: plan.annual_scholarships,
    annual_financial_aid: plan.annual_financial_aid,
    verified_fields: plan.verified_fields,
    verification_source_url: plan.verification_source_url,
  };
}

function samePlanDraft(
  left: UniversityCostPlanFields,
  right: UniversityCostPlanFields,
) {
  return (
    left.university_id === right.university_id &&
    left.degree_years === right.degree_years &&
    annualExpenseFields.every((field) => left[field] === right[field]) &&
    annualDeductionFields.every((field) => left[field] === right[field]) &&
    left.verification_source_url === right.verification_source_url &&
    [...left.verified_fields].sort().join(",") ===
      [...right.verified_fields].sort().join(",")
  );
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function FinancialPlanner({
  userId,
  universities,
  initialPlans,
}: {
  userId: string;
  universities: University[];
  initialPlans: UniversityCostPlan[];
}) {
  const firstUniversityId =
    initialPlans[0]?.university_id ?? universities[0]?.id ?? "";
  const [plans, setPlans] = useState(initialPlans);
  const [selectedUniversityId, setSelectedUniversityId] =
    useState(firstUniversityId);
  const [values, setValues] = useState<UniversityCostPlanFields>(() => {
    const savedPlan = initialPlans.find(
      (plan) => plan.university_id === firstUniversityId,
    );
    const university = universities.find(
      (item) => item.id === firstUniversityId,
    );
    return savedPlan
      ? planToDraft(savedPlan)
      : university
        ? createPlanDraft(university)
        : {
            university_id: "",
            degree_years: 4,
            annual_tuition: null,
            accommodation: null,
            food: null,
            transportation: null,
            insurance: null,
            books: null,
            other_expenses: null,
            annual_scholarships: null,
            annual_financial_aid: null,
            verified_fields: [],
            verification_source_url: null,
          };
  });
  const [isSaving, setIsSaving] = useState(false);
  const [busyPlanId, setBusyPlanId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const supabase = useMemo(() => createClient(), []);
  const selectedUniversity = universities.find(
    (university) => university.id === selectedUniversityId,
  );
  const savedPlan = plans.find(
    (plan) => plan.university_id === selectedUniversityId,
  );
  const baseline = savedPlan
    ? planToDraft(savedPlan)
    : selectedUniversity
      ? createPlanDraft(selectedUniversity)
      : values;
  const hasUnsavedChanges = !samePlanDraft(values, baseline);
  const totals = calculateUniversityCosts(values);
  const safeSourceUrl = getSafeExternalUrl(values.verification_source_url);

  function chooseUniversity(universityId: string) {
    if (
      hasUnsavedChanges &&
      !window.confirm("Discard unsaved cost changes and switch universities?")
    ) {
      return;
    }
    const existing = plans.find((plan) => plan.university_id === universityId);
    const university = universities.find((item) => item.id === universityId);
    setSelectedUniversityId(universityId);
    setValues(
      existing ? planToDraft(existing) : university ? createPlanDraft(university) : values,
    );
    setErrorMessage("");
    setSavedMessage("");
  }

  function updateAmount(field: UniversityCostField, rawValue: string) {
    const parsedValue = rawValue === "" ? null : Number(rawValue);
    if (
      parsedValue !== null &&
      (!Number.isFinite(parsedValue) || parsedValue < 0)
    ) {
      setErrorMessage("Cost amounts must be zero or greater.");
      return;
    }
    setValues((current) => ({
      ...current,
      [field]: parsedValue,
      verified_fields:
        current[field] === parsedValue
          ? current.verified_fields
          : current.verified_fields.filter((item) => item !== field),
    }));
    setErrorMessage("");
    setSavedMessage("");
  }

  function toggleVerified(field: UniversityCostField, checked: boolean) {
    setValues((current) => ({
      ...current,
      verified_fields: checked
        ? [...new Set([...current.verified_fields, field])]
        : current.verified_fields.filter((item) => item !== field),
    }));
    setSavedMessage("");
  }

  async function handleSave() {
    if (!selectedUniversity) return;
    if (values.verified_fields.length && !safeSourceUrl) {
      setErrorMessage(
        "Add a valid official source URL before marking any cost as verified.",
      );
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSavedMessage("");
    try {
      const saved = await saveUniversityCostPlan(
        supabase,
        userId,
        values,
      );
      setPlans((current) => [
        saved,
        ...current.filter((plan) => plan.id !== saved.id),
      ]);
      setValues(planToDraft(saved));
      setSavedMessage("Cost plan saved.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save cost plan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!savedPlan) return;
    if (!window.confirm(`Delete the cost plan for ${selectedUniversity?.name}?`)) {
      return;
    }
    setBusyPlanId(savedPlan.id);
    setErrorMessage("");
    setSavedMessage("");
    try {
      await deleteUniversityCostPlan(supabase, userId, savedPlan.id);
      setPlans((current) => current.filter((plan) => plan.id !== savedPlan.id));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete cost plan.",
      );
    } finally {
      setBusyPlanId("");
    }
  }

  if (!universities.length) {
    return (
      <EmptyState
        icon={Calculator}
        title="No universities to plan for"
        description="Add university records before creating cost plans."
      />
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <label className="block flex-1 text-xs font-medium text-slate-600">
            University
            <select
              value={selectedUniversityId}
              onChange={(event) => chooseUniversity(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
            >
              {universities.map((university) => (
                <option key={university.id} value={university.id}>
                  {university.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            {savedPlan && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={busyPlanId === savedPlan.id || isSaving}
                aria-label="Delete saved cost plan"
                className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
              >
                {busyPlanId === savedPlan.id ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={!hasUnsavedChanges || isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1e1e1f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving && <LoaderCircle size={15} className="animate-spin" />}
              {isSaving ? "Saving…" : savedPlan ? "Save changes" : "Save cost plan"}
            </button>
          </div>
        </div>
        {selectedUniversity && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span>
              {selectedUniversity.city
                ? `${selectedUniversity.city}, ${selectedUniversity.country}`
                : selectedUniversity.country}
            </span>
            {selectedUniversity.tuition_min_usd !== null && (
              <span>
                Directory tuition starts at{" "}
                {formatMoney(selectedUniversity.tuition_min_usd)} / year;
                prefilled as an unverified estimate.
              </span>
            )}
            {getSafeExternalUrl(selectedUniversity.official_website) && (
              <a
                href={getSafeExternalUrl(selectedUniversity.official_website) ?? undefined}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#122023] underline"
              >
                Official website <ArrowUpRight size={13} />
              </a>
            )}
          </div>
        )}
        {errorMessage && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {errorMessage}
          </p>
        )}
        {savedMessage && (
          <p role="status" className="mt-4 text-xs font-medium text-emerald-700">
            {savedMessage}
          </p>
        )}
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Annual cost inputs
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Enter USD per year. Blank values are excluded from subtotals and
              shown as incomplete—not treated as free.
            </p>
          </div>
          <label className="mb-5 block max-w-xs text-xs font-medium text-slate-600">
            Degree length (years)
            <input
              type="number"
              min="1"
              max="12"
              step="1"
              value={values.degree_years}
              onChange={(event) => {
                const years = Number(event.target.value);
                if (Number.isInteger(years) && years >= 1 && years <= 12) {
                  setValues((current) => ({ ...current, degree_years: years }));
                  setSavedMessage("");
                }
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
            />
          </label>

          <div className="space-y-3">
            {[...annualExpenseFields, ...annualDeductionFields].map((field) => (
              <label
                key={field}
                className="grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-[minmax(0,1fr)_160px_130px] sm:items-center"
              >
                <span className="text-sm font-medium text-slate-700">
                  {costFieldLabels[field]}
                </span>
                <span className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    $
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={values[field] ?? ""}
                    onChange={(event) => updateAmount(field, event.target.value)}
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-7 pr-3 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                    aria-label={`${costFieldLabels[field]} per year in USD`}
                  />
                </span>
                <span className="flex items-center gap-2 text-[11px] text-slate-500">
                  <input
                    type="checkbox"
                    checked={values.verified_fields.includes(field)}
                    disabled={values[field] === null || !safeSourceUrl}
                    onChange={(event) =>
                      toggleVerified(field, event.target.checked)
                    }
                    className="size-4 accent-[#122023]"
                  />
                  Verified by you
                </span>
              </label>
            ))}
          </div>

          <label className="mt-5 block text-xs font-medium text-slate-600">
            Source URL for verified amounts
            <input
              type="url"
              value={values.verification_source_url ?? ""}
              onChange={(event) => {
                const nextUrl = event.target.value || null;
                setValues((current) => ({
                  ...current,
                  verification_source_url: nextUrl,
                  verified_fields:
                    nextUrl === current.verification_source_url
                      ? current.verified_fields
                      : [],
                }));
                setSavedMessage("");
              }}
              placeholder="https://official-university-site.example/costs"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
            />
            <span className="mt-1 block font-normal text-slate-400">
              Verified labels mean you confirmed the amount at this source; AdmitUS
              does not independently verify cost data.
            </span>
          </label>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">
            Estimated totals
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Totals are calculations from your inputs. They are estimates even
            when individual amounts are marked verified.
          </p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <SummaryMetric
              label="Estimated annual cost"
              amount={totals.annualGross}
              status={
                totals.missingExpenseCount
                  ? `Partial · ${annualExpenseFields.length - totals.missingExpenseCount}/${annualExpenseFields.length} expense categories entered`
                  : "All expense categories entered"
              }
            />
            <SummaryMetric
              label={`Estimated degree cost (${values.degree_years} years)`}
              amount={totals.degreeGross}
              status={
                totals.missingExpenseCount
                  ? "Partial estimate"
                  : "Calculated from annual expenses"
              }
            />
            <SummaryMetric
              label="Scholarship deduction"
              amount={totals.degreeScholarshipDeduction}
              status={`${formatMoney(totals.annualScholarshipDeduction)} per year`}
            />
            <SummaryMetric
              label="Financial aid deduction"
              amount={totals.degreeFinancialAid}
              status={`${formatMoney(totals.annualFinancialAid)} per year`}
            />
            <SummaryMetric
              label="Remaining annual cost"
              amount={totals.annualRemaining}
              status={
                totals.missingExpenseCount || totals.missingDeductionCount
                  ? "Partial; blank inputs excluded"
                  : "After annual scholarship and aid"
              }
              emphasis
            />
            <SummaryMetric
              label="Remaining estimated degree cost"
              amount={totals.degreeRemaining}
              status={
                totals.missingExpenseCount || totals.missingDeductionCount
                  ? "Partial; blank inputs excluded"
                  : `After ${values.degree_years} years of annual aid`
              }
              emphasis
            />
          </dl>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Compare university costs
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Save a cost plan for each university to compare annual and degree
            estimates.
          </p>
        </div>
        {plans.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-[850px] w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th scope="col" className="py-3 pr-4">University</th>
                  <th scope="col" className="px-3 py-3">Annual cost</th>
                  <th scope="col" className="px-3 py-3">Annual remaining</th>
                  <th scope="col" className="px-3 py-3">Degree cost</th>
                  <th scope="col" className="px-3 py-3">Degree remaining</th>
                  <th scope="col" className="px-3 py-3">Verified inputs</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => {
                  const university = universities.find(
                    (item) => item.id === plan.university_id,
                  );
                  const planTotals = calculateUniversityCosts(plan);
                  return (
                    <tr key={plan.id} className="border-b border-slate-100 last:border-0">
                      <th scope="row" className="py-3 pr-4 font-medium text-slate-800">
                        {university?.name ?? "University not listed"}
                        <span className="mt-1 block font-normal text-slate-400">
                          {plan.degree_years} years
                        </span>
                      </th>
                      <td className="px-3 py-3 align-top">
                        {formatMoney(planTotals.annualGross)}
                        {planTotals.missingExpenseCount > 0 && (
                          <span className="mt-1 block text-amber-700">Partial</span>
                        )}
                      </td>
                      <td className="px-3 py-3 align-top">
                        {formatMoney(planTotals.annualRemaining)}
                        {(planTotals.missingExpenseCount > 0 ||
                          planTotals.missingDeductionCount > 0) && (
                          <span className="mt-1 block text-amber-700">Partial</span>
                        )}
                      </td>
                      <td className="px-3 py-3 align-top">
                        {formatMoney(planTotals.degreeGross)}
                      </td>
                      <td className="px-3 py-3 align-top">
                        {formatMoney(planTotals.degreeRemaining)}
                      </td>
                      <td className="px-3 py-3 align-top">
                        {plan.verified_fields.length}/9
                        {getSafeExternalUrl(plan.verification_source_url) && (
                          <a
                            href={getSafeExternalUrl(plan.verification_source_url) ?? undefined}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 block text-[#122023] underline"
                          >
                            Source
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-lg bg-slate-50 px-4 py-5 text-sm text-slate-500">
            No saved cost plans yet. Enter costs above and save a university to
            begin comparing.
          </p>
        )}
      </section>
    </div>
  );
}

function SummaryMetric({
  label,
  amount,
  status,
  emphasis = false,
}: {
  label: string;
  amount: number;
  status: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        emphasis
          ? "border-[#122023]/20 bg-[#e1fcad]/40"
          : "border-slate-200 bg-slate-50"
      }`}
    >
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
        {formatMoney(amount)}
      </dd>
      <p className="mt-1 text-[10px] leading-4 text-slate-500">{status}</p>
    </div>
  );
}
