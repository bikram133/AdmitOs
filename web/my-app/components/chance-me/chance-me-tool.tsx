"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Plus, Search, X } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { formatDate, getSafeExternalUrl } from "@/lib/utils";
import {
  calculateAdmissionChance,
  type ChanceResult,
  type SatPolicy,
} from "@/lib/services/chance-calculator";
import type { University } from "@/types/database";

type StudentSummary = {
  fullName: string;
  gpa: number | null;
  intendedMajor: string | null;
  academicLevel: string | null;
};

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]";

function readNumber(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function ChanceMeTool({
  universities,
  student,
}: {
  universities: University[];
  student: StudentSummary;
}) {
  const [universitySearch, setUniversitySearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [satPolicies, setSatPolicies] = useState<Record<string, SatPolicy>>({});
  const [gpa, setGpa] = useState(student.gpa === null ? "" : String(student.gpa));
  const [satScore, setSatScore] = useState("");
  const [extracurricularScore, setExtracurricularScore] = useState("");
  const [awardsScore, setAwardsScore] = useState("");
  const [firstGeneration, setFirstGeneration] = useState("");
  const [academicPreparationScore, setAcademicPreparationScore] = useState("");
  const [results, setResults] = useState<Record<string, ChanceResult>>({});

  const selectedUniversities = useMemo(
    () => selectedIds
      .map((id) => universities.find((university) => university.id === id))
      .filter((university): university is University => Boolean(university)),
    [selectedIds, universities],
  );
  const matchingUniversities = useMemo(() => {
    const query = universitySearch.trim().toLowerCase();
    if (!query) return [];
    return universities
      .filter(
        (university) =>
          !selectedIds.includes(university.id) &&
          `${university.name} ${university.country}`.toLowerCase().includes(query),
      )
      .slice(0, 8);
  }, [selectedIds, universitySearch, universities]);

  function updateInput(setter: (value: string) => void, value: string) {
    setter(value);
    setResults({});
  }

  function addUniversity(universityId: string) {
    setSelectedIds((ids) => [...ids, universityId]);
    setUniversitySearch("");
    setResults({});
  }

  function removeUniversity(universityId: string) {
    setSelectedIds((ids) => ids.filter((id) => id !== universityId));
    setResults({});
  }

  function calculate() {
    const parsedFirstGeneration =
      firstGeneration === "yes"
        ? true
        : firstGeneration === "no"
          ? false
          : null;

    setResults(
      Object.fromEntries(
        selectedUniversities.map((university) => [
          university.id,
          calculateAdmissionChance({
            gpa: readNumber(gpa),
            satScore: readNumber(satScore),
            satPolicy: satPolicies[university.id] ?? "unknown",
            extracurricularScore: readNumber(extracurricularScore),
            awardsScore: readNumber(awardsScore),
            firstGeneration: parsedFirstGeneration,
            academicPreparationScore: readNumber(academicPreparationScore),
            acceptanceRate:
              university.acceptance_rate !== null &&
              university.acceptance_rate > 0
                ? university.acceptance_rate
                : null,
          }),
        ]),
      ),
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="Planning tool"
        title="Chance Me"
        description="Compare an experimental admission estimate for universities in your directory."
      />

      <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Student profile summary</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs text-slate-500">Student</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {student.fullName || "Student"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Profile GPA</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {student.gpa === null ? "Not provided" : `${student.gpa} / 4.0`}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Academic level</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {student.academicLevel || "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Intended major</dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {student.intendedMajor || "Not provided"}
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Compare universities</h2>
            <label className="relative mt-4 block">
              <span className="sr-only">Search universities</span>
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={universitySearch}
                onChange={(event) => setUniversitySearch(event.target.value)}
                placeholder="Search by university or country"
                role="combobox"
                aria-expanded={matchingUniversities.length > 0}
                aria-controls="chance-university-options"
                aria-autocomplete="list"
                className={`${fieldClass} pl-9`}
              />
            </label>
            <ul
              id="chance-university-options"
              role="listbox"
              aria-label="University search results"
              className={
                matchingUniversities.length > 0
                  ? "mt-2 overflow-hidden rounded-lg border border-slate-200"
                  : "hidden"
              }
            >
              {matchingUniversities.map((university) => (
                  <li key={university.id} role="option" aria-selected="false">
                    <button
                      type="button"
                      onClick={() => addUniversity(university.id)}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-slate-50"
                    >
                      <span>
                        <span className="block font-medium text-slate-800">
                          {university.name}
                        </span>
                        <span className="text-xs text-slate-500">
                          {university.country}
                        </span>
                      </span>
                      <Plus size={16} className="shrink-0 text-[#122023]" />
                    </button>
                  </li>
              ))}
            </ul>
            {universities.length === 0 && (
              <p className="mt-3 text-sm text-slate-500">
                No universities are available in the directory.
              </p>
            )}
            {selectedUniversities.length > 0 && (
              <ul className="mt-4 space-y-3">
                {selectedUniversities.map((university) => (
                  <li
                    key={university.id}
                    className="rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {university.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {university.country}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeUniversity(university.id)}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        aria-label={`Remove ${university.name}`}
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <label className="mt-3 block text-xs font-medium text-slate-600">
                      SAT policy for this university
                      <select
                        value={satPolicies[university.id] ?? "unknown"}
                        onChange={(event) => {
                          setSatPolicies((policies) => ({
                            ...policies,
                            [university.id]: event.target.value as SatPolicy,
                          }));
                          setResults({});
                        }}
                        className={fieldClass}
                      >
                        <option value="unknown">Not specified</option>
                        <option value="required">Required</option>
                        <option value="optional">Optional</option>
                      </select>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Profile inputs</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              These inputs stay in this page and are not saved to your student profile.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-slate-600">
                GPA (0-4.0)
                <input
                  type="number"
                  min="0"
                  max="4"
                  step="0.01"
                  value={gpa}
                  onChange={(event) => updateInput(setGpa, event.target.value)}
                  className={fieldClass}
                  placeholder="Enter GPA"
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                SAT score (400-1600)
                <input
                  type="number"
                  min="400"
                  max="1600"
                  step="10"
                  value={satScore}
                  onChange={(event) => updateInput(setSatScore, event.target.value)}
                  className={fieldClass}
                  placeholder="Leave blank if unavailable"
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Extracurriculars score (0-100)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={extracurricularScore}
                  onChange={(event) =>
                    updateInput(setExtracurricularScore, event.target.value)
                  }
                  className={fieldClass}
                  placeholder="Self-assessed score"
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Awards score (0-100)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={awardsScore}
                  onChange={(event) => updateInput(setAwardsScore, event.target.value)}
                  className={fieldClass}
                  placeholder="Self-assessed score"
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                First-generation status
                <select
                  value={firstGeneration}
                  onChange={(event) =>
                    updateInput(setFirstGeneration, event.target.value)
                  }
                  className={fieldClass}
                >
                  <option value="">Select an answer</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
                <span className="mt-1 block font-normal text-slate-500">
                  Yes maps to 100 points and No to 0 for this experimental model.
                </span>
              </label>
              <label className="text-xs font-medium text-slate-600">
                Academic preparation score (0-100)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={academicPreparationScore}
                  onChange={(event) =>
                    updateInput(setAcademicPreparationScore, event.target.value)
                  }
                  className={fieldClass}
                  placeholder="Self-assessed score"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={calculate}
              disabled={selectedUniversities.length === 0}
              className="mt-5 w-full rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] transition hover:bg-[#1e1e1f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Calculate admission chances
            </button>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              This is an experimental heuristic, not a validated probability or an
              admissions decision. GPA (0-4) and SAT (400-1600) are scaled to 0-100;
              the other scored inputs are self-assessments. The estimate uses
              acceptance rate × (0.4 + 1.2 × profile score / 100), clamped to
              0.5-95%. Categories are Reach below 15%, Target through 40%, and
              Likely above 40%.
            </p>
          </section>
        </div>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">
            University comparison
          </h2>
          {selectedUniversities.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
              Search for and select one or more universities to compare.
            </p>
          ) : (
            selectedUniversities.map((university) => {
              const result = results[university.id];
              if (!result) {
                return (
                  <article
                    key={university.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <h3 className="font-semibold text-slate-900">{university.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">{university.country}</p>
                    <p className="mt-4 text-sm text-slate-500">
                      Calculate to see an estimate. Acceptance rate:{" "}
                      {university.acceptance_rate !== null &&
                      university.acceptance_rate > 0
                        ? university.acceptance_rate_display
                        : "Not available"}
                      .
                    </p>
                  </article>
                );
              }

              return (
                <article
                  key={university.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {university.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {university.country}
                        {university.qs_world_rank !== null
                          ? ` · QS #${university.qs_world_rank}`
                          : ""}
                      </p>
                    </div>
                    {result.estimatedChance !== null && result.category && (
                      <div className="rounded-lg bg-[#e1fcad] px-4 py-3 text-right">
                        <p className="text-2xl font-semibold text-[#122023]">
                          {result.estimatedChance.toFixed(1)}%
                        </p>
                        <p className="text-xs font-medium text-[#122023]">
                          {result.category}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] text-slate-500">Acceptance rate</p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {university.acceptance_rate !== null &&
                        university.acceptance_rate > 0
                          ? university.acceptance_rate_display
                          : "Not available"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Rate source</p>
                      {getSafeExternalUrl(university.acceptance_rate_source_url) ? (
                        <a
                          href={
                            getSafeExternalUrl(university.acceptance_rate_source_url) ??
                            undefined
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-[#122023]"
                        >
                          View source <ArrowUpRight size={13} />
                        </a>
                      ) : (
                        <p className="mt-1 text-sm text-slate-500">Not provided</p>
                      )}
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Verified</p>
                      <p className="mt-1 text-sm text-slate-700">
                        {university.acceptance_rate_verified_at
                          ? formatDate(university.acceptance_rate_verified_at)
                          : "Date not provided"}
                      </p>
                    </div>
                  </div>

                  {result.profileScore !== null && (
                    <p className="mt-4 text-sm text-slate-700">
                      Weighted profile score:{" "}
                      <strong>{result.profileScore.toFixed(1)} / 100</strong>
                    </p>
                  )}
                  {result.estimatedChance === null && (
                    <p className="mt-4 border-l-2 border-[#122023] pl-3 text-sm font-medium text-[#122023]">
                      A numerical estimate is unavailable until the missing inputs are
                      resolved.
                    </p>
                  )}

                  <div className="mt-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Score breakdown
                    </h4>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {result.breakdown.map((item) => (
                        <li
                          key={item.key}
                          className="flex justify-between gap-2 border-t border-[#122023]/15 px-1 py-2 text-xs"
                        >
                          <span className="text-slate-600">
                            {item.label} ({item.weight}%)
                          </span>
                          <span className="font-medium text-slate-800">
                            {item.score === null
                              ? item.key === "sat"
                                ? "Unavailable"
                                : "Missing"
                              : `${item.score.toFixed(0)} / 100`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {result.notes.length > 0 && (
                    <div className="mt-4 border-l-2 border-[#122023] bg-[#e9e9e9] p-3">
                      <h4 className="text-xs font-semibold text-[#122023]">Notes</h4>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[#1e1e1f]">
                        {result.notes.map((note) => <li key={note}>{note}</li>)}
                      </ul>
                    </div>
                  )}
                  {result.missingRequirements.length > 0 && (
                    <div className="mt-4 border-l-2 border-[#1e1e1f] bg-[#e9e9e9] p-3">
                      <h4 className="text-xs font-semibold text-[#122023]">
                        Missing requirements or data
                      </h4>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[#1e1e1f]">
                        {result.missingRequirements.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {(result.strengths.length > 0 || result.weaknesses.length > 0) && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div>
                        <h4 className="text-xs font-semibold text-[#122023]">
                          Strengths (scores 75+)
                        </h4>
                        <p className="mt-1 text-xs text-slate-600">
                          {result.strengths.join(", ") || "None identified yet"}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-[#1e1e1f]">
                          Areas to improve (scores under 50)
                        </h4>
                        <p className="mt-1 text-xs text-slate-600">
                          {result.weaknesses.join(", ") || "None identified yet"}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      </div>
    </>
  );
}
