"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Globe2, Search } from "lucide-react";
import { UniversityComparisonPanel } from "@/components/universities/university-comparison-panel";
import { SaveOpportunityButton } from "@/components/opportunities/save-opportunity-button";
import { EmptyState } from "@/components/ui/empty-state";
import { getSafeExternalUrl } from "@/lib/utils";
import type { Database, University } from "@/types/database";

type CollegeSuggestion = {
  id: string;
  name: string;
};

type SavedComparison =
  Database["public"]["Tables"]["university_comparisons"]["Row"];

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]";

export function UniversityDirectory({
  universities,
  savedIds,
  savedComparisons,
  userId,
}: {
  universities: University[];
  savedIds: string[];
  savedComparisons: SavedComparison[];
  userId: string;
}) {
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("All countries");
  const [degree, setDegree] = useState("");
  const [subject, setSubject] = useState("");
  const [minimumTuition, setMinimumTuition] = useState("");
  const [maximumTuition, setMaximumTuition] = useState("");
  const [maximumAcceptance, setMaximumAcceptance] = useState("");
  const [maximumRank, setMaximumRank] = useState("");
  const [deadlineFilter, setDeadlineFilter] = useState("Any deadline");
  const [scholarshipFilter, setScholarshipFilter] = useState("Any");
  const [satFilter, setSatFilter] = useState("Any SAT requirement");
  const [englishFilter, setEnglishFilter] = useState("Any English requirement");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [collegeSuggestions, setCollegeSuggestions] = useState<CollegeSuggestion[]>([]);
  const [collegeSearchError, setCollegeSearchError] = useState<string | null>(null);
  const [isSearchingColleges, setIsSearchingColleges] = useState(false);
  const countries = useMemo(
    () => [...new Set(universities.map((university) => university.country))].sort(),
    [universities],
  );
  const degreeLevels = useMemo(
    () =>
      [
        ...new Set(
          universities.flatMap((university) => university.degree_levels ?? []),
        ),
      ].sort(),
    [universities],
  );
  const subjectAreas = useMemo(
    () =>
      [
        ...new Set(
          universities.flatMap((university) => university.subject_areas ?? []),
        ),
      ].sort(),
    [universities],
  );
  const universityById = useMemo(
    () => new Map(universities.map((university) => [university.id, university])),
    [universities],
  );
  const selectedUniversities = compareIds
    .map((id) => universityById.get(id))
    .filter((university): university is University => Boolean(university));
  const today = new Date().toISOString().slice(0, 10);
  const filteredUniversities = universities.filter((university) => {
    const matchesCountry =
      country === "All countries" || university.country === country;
    const searchText = [
      university.name,
      university.country,
      university.city ?? "",
      ...(university.degree_levels ?? []),
      ...(university.subject_areas ?? []),
    ]
      .join(" ")
      .toLowerCase();
    const matchesSearch = searchText.includes(search.trim().toLowerCase());
    const matchesDegree =
      !degree || Boolean(university.degree_levels?.includes(degree));
    const matchesSubject =
      !subject || Boolean(university.subject_areas?.includes(subject));
    const lowerTuition = minimumTuition.trim()
      ? Number(minimumTuition)
      : null;
    const upperTuition = maximumTuition.trim()
      ? Number(maximumTuition)
      : null;
    const matchesMinimumTuition =
      lowerTuition === null ||
      (Number.isFinite(lowerTuition) &&
        university.tuition_min_usd !== null &&
        university.tuition_min_usd >= lowerTuition);
    const matchesMaximumTuition =
      upperTuition === null ||
      (Number.isFinite(upperTuition) &&
        university.tuition_max_usd !== null &&
        university.tuition_max_usd <= upperTuition);
    const acceptanceLimit = maximumAcceptance.trim()
      ? Number(maximumAcceptance)
      : null;
    const matchesAcceptance =
      acceptanceLimit === null ||
      (Number.isFinite(acceptanceLimit) &&
        university.acceptance_rate !== null &&
        university.acceptance_rate > 0 &&
        university.acceptance_rate <= acceptanceLimit);
    const rankLimit = maximumRank.trim() ? Number(maximumRank) : null;
    const matchesRank =
      rankLimit === null ||
      (Number.isFinite(rankLimit) &&
        university.qs_world_rank !== null &&
        university.qs_world_rank <= rankLimit);
    const matchesDeadline =
      deadlineFilter === "Any deadline" ||
      (university.application_deadline !== null &&
        (deadlineFilter === "Upcoming"
          ? university.application_deadline >= today
          : university.application_deadline < today));
    const matchesScholarship =
      scholarshipFilter === "Any" ||
      (scholarshipFilter === "Available"
        ? university.scholarship_available === true
        : university.scholarship_available === false);
    const matchesSat =
      satFilter === "Any SAT requirement" ||
      university.sat_requirement === satFilter;
    const matchesEnglish =
      englishFilter === "Any English requirement" ||
      (englishFilter === "IELTS" && university.minimum_ielts_score !== null) ||
      (englishFilter === "TOEFL" && university.minimum_toefl_score !== null);

    return (
      matchesCountry &&
      matchesSearch &&
      matchesDegree &&
      matchesSubject &&
      matchesMinimumTuition &&
      matchesMaximumTuition &&
      matchesAcceptance &&
      matchesRank &&
      matchesDeadline &&
      matchesScholarship &&
      matchesSat &&
      matchesEnglish
    );
  });

  useEffect(() => {
    const query = search.trim();
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      if (query.length < 2) {
        setCollegeSuggestions([]);
        setCollegeSearchError(null);
        setIsSearchingColleges(false);
        return;
      }

      try {
        const response = await fetch(
          `/api/universities/autocomplete?query=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        const payload = (await response.json()) as {
          colleges?: CollegeSuggestion[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(payload.error || "University search failed.");
        }
        setCollegeSuggestions(payload.colleges ?? []);
        setCollegeSearchError(null);
      } catch (error) {
        if (controller.signal.aborted) return;
        setCollegeSuggestions([]);
        setCollegeSearchError(
          error instanceof Error ? error.message : "University search failed.",
        );
      } finally {
        if (!controller.signal.aborted) setIsSearchingColleges(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  function resetFilters() {
    setCountry("All countries");
    setDegree("");
    setSubject("");
    setMinimumTuition("");
    setMaximumTuition("");
    setMaximumAcceptance("");
    setMaximumRank("");
    setDeadlineFilter("Any deadline");
    setScholarshipFilter("Any");
    setSatFilter("Any SAT requirement");
    setEnglishFilter("Any English requirement");
  }

  function toggleCompare(universityId: string, checked: boolean) {
    setCompareIds((current) => {
      if (!checked) return current.filter((id) => id !== universityId);
      if (current.length >= 4 || current.includes(universityId)) return current;
      return [...current, universityId];
    });
  }

  return (
    <>
      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <label className="relative">
          <span className="sr-only">Search universities</span>
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCollegeSuggestions([]);
              setCollegeSearchError(null);
              setIsSearchingColleges(event.target.value.trim().length >= 2);
            }}
            placeholder="Search by university, country, or city"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
          />
        </label>
        <select
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          className={fieldClass}
          aria-label="Filter by country"
        >
          <option>All countries</option>
          {countries.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <details className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
        <summary className="cursor-pointer text-sm font-semibold text-slate-800">
          More filters
        </summary>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-medium text-slate-600">
            Degree level
            <select
              value={degree}
              onChange={(event) => setDegree(event.target.value)}
              className={`${fieldClass} mt-1.5`}
            >
              <option value="">All degree levels</option>
              {degreeLevels.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">
            Subject
            <select
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className={`${fieldClass} mt-1.5`}
            >
              <option value="">All subjects</option>
              {subjectAreas.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">
            Minimum tuition (USD/year)
            <input
              type="number"
              min="0"
              value={minimumTuition}
              onChange={(event) => setMinimumTuition(event.target.value)}
              className={`${fieldClass} mt-1.5`}
              placeholder="Any"
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Maximum tuition (USD/year)
            <input
              type="number"
              min="0"
              value={maximumTuition}
              onChange={(event) => setMaximumTuition(event.target.value)}
              className={`${fieldClass} mt-1.5`}
              placeholder="Any"
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Maximum acceptance rate
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={maximumAcceptance}
              onChange={(event) => setMaximumAcceptance(event.target.value)}
              className={`${fieldClass} mt-1.5`}
              placeholder="Any %"
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Maximum QS rank
            <input
              type="number"
              min="1"
              value={maximumRank}
              onChange={(event) => setMaximumRank(event.target.value)}
              className={`${fieldClass} mt-1.5`}
              placeholder="Any rank"
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Application deadline
            <select
              value={deadlineFilter}
              onChange={(event) => setDeadlineFilter(event.target.value)}
              className={`${fieldClass} mt-1.5`}
            >
              <option>Any deadline</option>
              <option>Upcoming</option>
              <option>Past</option>
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">
            Scholarship availability
            <select
              value={scholarshipFilter}
              onChange={(event) => setScholarshipFilter(event.target.value)}
              className={`${fieldClass} mt-1.5`}
            >
              <option>Any</option>
              <option>Available</option>
              <option>None listed</option>
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">
            SAT requirement
            <select
              value={satFilter}
              onChange={(event) => setSatFilter(event.target.value)}
              className={`${fieldClass} mt-1.5`}
            >
              <option>Any SAT requirement</option>
              <option>Required</option>
              <option>Optional</option>
              <option>Not required</option>
            </select>
          </label>
          <label className="text-xs font-medium text-slate-600">
            English test requirement
            <select
              value={englishFilter}
              onChange={(event) => setEnglishFilter(event.target.value)}
              className={`${fieldClass} mt-1.5`}
            >
              <option>Any English requirement</option>
              <option>IELTS</option>
              <option>TOEFL</option>
            </select>
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Clear filters
            </button>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-slate-400">
          Filters only match fields with recorded data. Unavailable requirements
          are not treated as satisfied.
        </p>
      </details>

      {search.trim().length >= 2 && (
        <section
          className="mb-6 rounded-2xl border border-slate-200 bg-white p-5"
          aria-live="polite"
          aria-busy={isSearchingColleges}
        >
          <h2 className="text-sm font-semibold text-slate-900">
            CollegeAI matches
          </h2>
          {isSearchingColleges && (
            <p className="mt-2 text-sm text-slate-500">Searching universities…</p>
          )}
          {collegeSearchError && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {collegeSearchError}
            </p>
          )}
          {!isSearchingColleges &&
            !collegeSearchError &&
            collegeSuggestions.length === 0 && (
              <p className="mt-2 text-sm text-slate-500">
                No CollegeAI matches found.
              </p>
            )}
          {collegeSuggestions.length > 0 && (
            <ul className="mt-3 divide-y divide-slate-100">
              {collegeSuggestions.map((college) => (
                <li key={college.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium text-slate-900">
                    {college.name}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <UniversityComparisonPanel
        userId={userId}
        selectedUniversities={selectedUniversities}
        savedComparisons={savedComparisons}
        onLoadComparison={(ids) =>
          setCompareIds(ids.filter((id) => universityById.has(id)).slice(0, 4))
        }
      />

      <p className="mb-3 text-xs text-slate-500">
        Showing {filteredUniversities.length} of {universities.length} universities
        {compareIds.length > 0 ? ` · ${compareIds.length}/4 selected to compare` : ""}
      </p>
      {filteredUniversities.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredUniversities.map((university) => {
            const isSelected = compareIds.includes(university.id);
            return (
              <article
                key={university.id}
                className="flex flex-col border border-[#122023]/20 bg-[#e9e9e9] p-5 transition hover:border-[#122023]/60"
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e1fcad] text-[#122023]">
                    <Globe2 size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    {university.qs_world_rank !== null && (
                      <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-[#122023]">
                        QS rank #{university.qs_world_rank}
                      </p>
                    )}
                    <Link
                      href={`/universities/${university.id}`}
                      className="font-semibold text-[#122023] hover:text-[#1e1e1f]"
                    >
                      {university.name}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">
                      {[university.city, university.country].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <SaveOpportunityButton
                    kind="university"
                    itemId={university.id}
                    userId={userId}
                    initialSaved={savedIds.includes(university.id)}
                  />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#122023]/15 pt-4 sm:grid-cols-3">
                  <Metric
                    label="Acceptance rate"
                    value={
                      university.acceptance_rate !== null &&
                      university.acceptance_rate > 0
                        ? university.acceptance_rate_display
                        : "Not available"
                    }
                  />
                  <Metric
                    label="Admitted GPA"
                    value={
                      university.avg_gpa_admitted > 0
                        ? university.avg_gpa_admitted
                        : "Not available"
                    }
                  />
                  <Metric
                    label="Admitted SAT"
                    value={
                      university.avg_sat_admitted > 0
                        ? university.avg_sat_admitted
                        : "Not available"
                    }
                  />
                  <Metric
                    label="Tuition per year"
                    value={
                      university.tuition_per_year_usd === "0"
                        ? "Not available"
                        : university.tuition_per_year_usd
                    }
                  />
                  <Metric
                    label="Employment rate"
                    value={
                      university.employment_rate > 0
                        ? `${university.employment_rate}%`
                        : "Not available"
                    }
                  />
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={!isSelected && compareIds.length >= 4}
                      onChange={(event) =>
                        toggleCompare(university.id, event.target.checked)
                      }
                      className="size-4 rounded border-slate-300 accent-[#122023]"
                    />
                    Compare
                  </label>
                  <div className="flex items-center gap-4">
                    {getSafeExternalUrl(university.application_link) && (
                      <a
                        href={
                          getSafeExternalUrl(university.application_link) ??
                          undefined
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#122023] hover:text-[#1e1e1f]"
                      >
                        Apply now <ArrowUpRight size={13} />
                      </a>
                    )}
                    <Link
                      href={`/universities/${university.id}`}
                      className="text-xs font-medium text-slate-500 hover:text-slate-900"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title={universities.length ? "No universities match those filters" : "The university directory is empty"}
          description={
            universities.length
              ? "Try a different search or relax filters that depend on unavailable data."
              : "University records are managed by an administrator. Search above to find universities with CollegeAI."
          }
        />
      )}
    </>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-[11px] text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}
