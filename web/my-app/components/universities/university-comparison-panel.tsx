"use client";

import { useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDate, getSafeExternalUrl } from "@/lib/utils";
import type {
  University,
  Database,
} from "@/types/database";

type SavedComparison =
  Database["public"]["Tables"]["university_comparisons"]["Row"];

function show(value: string | number | null | undefined) {
  return value === null || value === undefined || value === ""
    ? "Not available"
    : String(value);
}

function renderValue(university: University, key: string) {
  switch (key) {
    case "Country":
      return show(university.country);
    case "City":
      return show(university.city);
    case "QS rank":
      return university.qs_world_rank === null
        ? "Not available"
        : `#${university.qs_world_rank}`;
    case "Tuition per year (USD)":
      return university.tuition_per_year_usd === "0"
        ? "Not available"
        : university.tuition_per_year_usd;
    case "Living expenses (USD)":
      return show(university.living_expenses_usd);
    case "Acceptance rate":
      return university.acceptance_rate !== null &&
        university.acceptance_rate > 0
        ? university.acceptance_rate_display
        : "Not available";
    case "Application deadline":
      return university.application_deadline
        ? formatDate(university.application_deadline)
        : "Not available";
    case "Degree levels":
      return university.degree_levels?.join(", ") || "Not available";
    case "Subjects":
      return university.subject_areas?.join(", ") || "Not available";
    case "SAT requirement":
      return university.sat_requirement
        ? `${university.sat_requirement}${
            university.minimum_sat_score
              ? ` · minimum ${university.minimum_sat_score}`
              : ""
          }`
        : "Not available";
    case "English requirements": {
      const requirements = [
        university.minimum_ielts_score !== null
          ? `IELTS ${university.minimum_ielts_score}`
          : null,
        university.minimum_toefl_score !== null
          ? `TOEFL ${university.minimum_toefl_score}`
          : null,
      ].filter(Boolean);
      return requirements.length ? requirements.join(" · ") : "Not available";
    }
    case "Scholarships":
      return university.scholarship_available === null
        ? "Not available"
        : university.scholarship_available
          ? "Available"
          : "None listed";
    case "Financial aid":
      return university.financial_aid_available === null
        ? "Not available"
        : university.financial_aid_available
          ? "Available"
          : "None listed";
    case "Official source": {
      const source = getSafeExternalUrl(university.admissions_source_url);
      return source ? (
        <a
          href={source}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#122023] underline"
        >
          View source
        </a>
      ) : (
        "Not available"
      );
    }
    default:
      return "Not available";
  }
}

const comparisonRows = [
  "Country",
  "City",
  "QS rank",
  "Tuition per year (USD)",
  "Living expenses (USD)",
  "Acceptance rate",
  "Application deadline",
  "Degree levels",
  "Subjects",
  "SAT requirement",
  "English requirements",
  "Scholarships",
  "Financial aid",
  "Official source",
];

export function UniversityComparisonPanel({
  userId,
  selectedUniversities,
  savedComparisons,
  onLoadComparison,
}: {
  userId: string;
  selectedUniversities: University[];
  savedComparisons: SavedComparison[];
  onLoadComparison: (universityIds: string[]) => void;
}) {
  const [comparisons, setComparisons] = useState(savedComparisons);
  const [title, setTitle] = useState("University comparison");
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const supabase = createClient();

  if (!selectedUniversities.length && !comparisons.length) return null;

  async function saveComparison() {
    const cleanTitle = title.trim();
    if (selectedUniversities.length < 2 || selectedUniversities.length > 4) {
      setErrorMessage("Select between two and four universities to compare.");
      return;
    }
    if (!cleanTitle || cleanTitle.length > 80) {
      setErrorMessage("Give this comparison a title of 1–80 characters.");
      return;
    }
    setIsSaving(true);
    setErrorMessage("");
    try {
      const { data, error } = await supabase
        .from("university_comparisons")
        .insert({
          user_id: userId,
          title: cleanTitle,
          university_ids: selectedUniversities.map((university) => university.id),
        })
        .select("*")
        .single();
      if (error) throw error;
      setComparisons((current) => [data, ...current]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save comparison.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteComparison(comparison: SavedComparison) {
    if (!window.confirm(`Delete “${comparison.title}”? This cannot be undone.`)) {
      return;
    }
    setBusyId(comparison.id);
    setErrorMessage("");
    try {
      const { error } = await supabase
        .from("university_comparisons")
        .delete()
        .eq("id", comparison.id)
        .eq("user_id", userId)
        .select("id")
        .single();
      if (error) throw error;
      setComparisons((current) =>
        current.filter((item) => item.id !== comparison.id),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete comparison.",
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">
          Compare universities
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Compare available and unavailable data side by side. Select up to four.
        </p>
      </div>

      {selectedUniversities.length === 1 && (
        <p className="mt-4 text-sm text-slate-600">
          Choose at least one more university to compare.
        </p>
      )}
      {selectedUniversities.length >= 2 && (
        <>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label className="flex-1">
              <span className="sr-only">Comparison name</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={80}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                aria-label="Comparison name"
              />
            </label>
            <button
              type="button"
              onClick={saveComparison}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#122023] px-3.5 py-2 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:opacity-60"
            >
              {isSaving && <LoaderCircle size={14} className="animate-spin" />}
              Save comparison
            </button>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="min-w-[700px] w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200">
                  <th scope="col" className="w-40 py-3 pr-4 text-slate-500">
                    Information
                  </th>
                  {selectedUniversities.map((university) => (
                    <th
                      key={university.id}
                      scope="col"
                      className="min-w-40 px-3 py-3 font-semibold text-slate-900"
                    >
                      {university.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row} className="border-b border-slate-100 last:border-0">
                    <th scope="row" className="py-3 pr-4 font-medium text-slate-600">
                      {row}
                    </th>
                    {selectedUniversities.map((university) => (
                      <td
                        key={university.id}
                        className="px-3 py-3 align-top text-slate-800"
                      >
                        {renderValue(university, row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {errorMessage && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {comparisons.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Saved comparisons
          </h3>
          <ul className="mt-2 divide-y divide-slate-100">
            {comparisons.map((comparison) => (
              <li
                key={comparison.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {comparison.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {comparison.university_ids.length} universities · saved{" "}
                    {formatDate(comparison.created_at.slice(0, 10))}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onLoadComparison(comparison.university_ids)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#122023] hover:bg-slate-100"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteComparison(comparison)}
                    disabled={busyId === comparison.id}
                    aria-label={`Delete ${comparison.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60"
                  >
                    {busyId === comparison.id ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                      <Trash2 size={14} />
                    )}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
