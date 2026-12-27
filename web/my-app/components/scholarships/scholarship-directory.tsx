"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  CalendarDays,
  Search,
} from "lucide-react";
import { SaveOpportunityButton } from "@/components/opportunities/save-opportunity-button";
import { EmptyState } from "@/components/ui/empty-state";
import { evaluateScholarshipEligibility } from "@/lib/services/scholarship-eligibility";
import { formatDate, getSafeExternalUrl } from "@/lib/utils";
import type { Scholarship, StudentProfile, University } from "@/types/database";

export function ScholarshipDirectory({
  scholarships,
  universities,
  savedIds,
  userId,
  studentProfile,
  citizenshipCountry,
}: {
  scholarships: Scholarship[];
  universities: University[];
  savedIds: string[];
  userId: string;
  studentProfile: StudentProfile | null;
  citizenshipCountry: string | null;
}) {
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("All countries");
  const [fundingType, setFundingType] = useState("All funding");
  const [degreeLevel, setDegreeLevel] = useState("All degree levels");
  const [subjectArea, setSubjectArea] = useState("All subjects");
  const [eligibleCountry, setEligibleCountry] = useState("Any citizenship");
  const [minimumGpa, setMinimumGpa] = useState("");
  const [deadlineStatus, setDeadlineStatus] = useState("Any deadline");
  const [eligibilityCheckId, setEligibilityCheckId] = useState<string | null>(null);
  const universityNames = useMemo(
    () => new Map(universities.map((university) => [university.id, university.name])),
    [universities],
  );
  const countries = [...new Set(scholarships.map((item) => item.country))].sort();
  const fundingTypes = [...new Set(scholarships.map((item) => item.funding_type))].sort();
  const degreeLevels = [
    ...new Set(scholarships.flatMap((item) => item.degree_levels ?? [])),
  ].sort();
  const subjectAreas = [
    ...new Set(scholarships.flatMap((item) => item.subject_areas ?? [])),
  ].sort();
  const eligibleCountries = [
    ...new Set(scholarships.flatMap((item) => item.eligible_countries ?? [])),
  ].sort();
  const importedScholarships = scholarships.filter((item) => item.source_name);
  const latestSourceDate = importedScholarships
    .map((item) => item.source_updated_at)
    .filter((date): date is string => date !== null)
    .sort()
    .at(-1);
  const today = new Date().toISOString().slice(0, 10);
  const filtered = scholarships.filter((scholarship) => {
    const matchesCountry = country === "All countries" || scholarship.country === country;
    const matchesFunding = fundingType === "All funding" || scholarship.funding_type === fundingType;
    const matchesDegree =
      degreeLevel === "All degree levels" ||
      scholarship.degree_levels?.includes(degreeLevel) === true;
    const matchesSubject =
      subjectArea === "All subjects" ||
      scholarship.subject_areas?.includes(subjectArea) === true;
    const matchesEligibilityCountry =
      eligibleCountry === "Any citizenship" ||
      scholarship.eligible_countries?.some(
        (item) => item.toLowerCase() === eligibleCountry.toLowerCase(),
      ) === true;
    const matchesGpa =
      minimumGpa === "" ||
      (scholarship.minimum_gpa !== null &&
        scholarship.minimum_gpa <= Number(minimumGpa));
    const matchesDeadline =
      deadlineStatus === "Any deadline" ||
      (deadlineStatus === "Upcoming" &&
        scholarship.deadline !== null &&
        scholarship.deadline >= today) ||
      (deadlineStatus === "Past" &&
        scholarship.deadline !== null &&
        scholarship.deadline < today);
    const universityName = scholarship.university_id
      ? universityNames.get(scholarship.university_id) ?? ""
      : "";
    const searchText = `${scholarship.name} ${scholarship.country} ${scholarship.region ?? ""} ${scholarship.degree_level ?? ""} ${scholarship.funding_type} ${scholarship.typical_amount ?? ""} ${scholarship.requirements ?? ""} ${scholarship.who_should_apply ?? ""} ${scholarship.data_note ?? ""}`.toLowerCase();
    return (
      matchesCountry &&
      matchesFunding &&
      matchesDegree &&
      matchesSubject &&
      matchesEligibilityCountry &&
      matchesGpa &&
      matchesDeadline &&
      searchText.includes(search.trim().toLowerCase())
    );
  });

  if (!scholarships.length) {
    return (
      <EmptyState
        icon={Award}
        title="No scholarships have been added"
        description="Scholarship information comes from Supabase. An authorized administrator can add records or import the supplied dataset."
      />
    );
  }

  return (
    <>
      {importedScholarships.length > 0 && (
        <p
          role="note"
          className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900"
        >
          {importedScholarships.length} imported records are source snapshots, not live-verified
          opportunities
          {latestSourceDate ? ` (latest dataset date: ${formatDate(latestSourceDate)})` : ""}.
          Confirm status and deadlines with the source before applying.
        </p>
      )}
      <p className="mb-4 text-xs leading-5 text-slate-500">
        Eligibility checks use structured criteria and your saved profile only. Imported free-text
        eligibility is shown as a source snapshot and is not used to determine a match.
      </p>
      <div className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="relative">
          <span className="sr-only">Search scholarships</span>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search scholarships"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
          />
        </label>
        <select
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          aria-label="Filter by country"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
        >
          <option>All countries</option>
          {countries.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select
          value={fundingType}
          onChange={(event) => setFundingType(event.target.value)}
          aria-label="Filter by funding type"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
        >
          <option>All funding</option>
          {fundingTypes.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select
          value={degreeLevel}
          onChange={(event) => setDegreeLevel(event.target.value)}
          aria-label="Filter by degree level"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
        >
          <option>All degree levels</option>
          {degreeLevels.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select
          value={subjectArea}
          onChange={(event) => setSubjectArea(event.target.value)}
          aria-label="Filter by subject area"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
        >
          <option>All subjects</option>
          {subjectAreas.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select
          value={eligibleCountry}
          onChange={(event) => setEligibleCountry(event.target.value)}
          aria-label="Filter by eligible citizenship"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
        >
          <option>Any citizenship</option>
          {eligibleCountries.map((item) => <option key={item}>{item}</option>)}
        </select>
        <label className="relative">
          <span className="sr-only">Maximum listed minimum GPA</span>
          <input
            type="number"
            min="0"
            max="4"
            step="0.01"
            value={minimumGpa}
            onChange={(event) => setMinimumGpa(event.target.value)}
            placeholder="Minimum GPA up to (4.0)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
          />
        </label>
        <select
          value={deadlineStatus}
          onChange={(event) => setDeadlineStatus(event.target.value)}
          aria-label="Filter by deadline"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
        >
          <option>Any deadline</option>
          <option>Upcoming</option>
          <option>Past</option>
        </select>
      </div>

      {filtered.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((scholarship) => (
            <article
              key={scholarship.id}
              className="border border-[#122023]/20 bg-[#e9e9e9] p-5"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center bg-[#e1fcad] text-[#122023]">
                  <Award size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/scholarships/${scholarship.id}`}
                    className="font-semibold text-[#122023] hover:text-[#1e1e1f]"
                  >
                    {scholarship.name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    {scholarship.university_id
                      ? universityNames.get(scholarship.university_id) ?? "University not listed"
                      : scholarship.country}
                  </p>
                </div>
                <SaveOpportunityButton
                  kind="scholarship"
                  itemId={scholarship.id}
                  userId={userId}
                  initialSaved={savedIds.includes(scholarship.id)}
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                  {scholarship.funding_type}
                </span>
                {scholarship.verified_at && (
                  <span className="inline-flex items-center gap-1 bg-[#e1fcad] px-2 py-1 text-[11px] font-medium text-[#122023]">
                    <BadgeCheck size={13} /> Verified {formatDate(scholarship.verified_at.slice(0, 10))}
                  </span>
                )}
                {scholarship.source_status && (
                  <span className="bg-[#1e1e1f] px-2.5 py-1 text-[11px] font-medium text-[#e9e9e9]">
                    Source status: {scholarship.source_status}
                  </span>
                )}
              </div>
              {scholarship.typical_amount && (
                <p className="mt-3 text-sm font-medium text-slate-800">
                  Typical amount: {scholarship.typical_amount}
                </p>
              )}
              <Link href="/application-lab/new" className="mt-3 inline-block rounded-md bg-[#122023] px-3 py-1.5 text-xs font-semibold text-white">
                Start Application
              </Link>
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                {scholarship.requirements || "Requirements not provided."}
              </p>
              {scholarship.who_should_apply && (
                <p className="mt-2 text-xs text-slate-500">
                  Who should apply: {scholarship.who_should_apply}
                </p>
              )}
              <dl className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
                {scholarship.region && (
                  <div>
                    <dt className="font-medium text-slate-600">Region</dt>
                    <dd>{scholarship.region}</dd>
                  </div>
                )}
                {scholarship.degree_level && (
                  <div>
                    <dt className="font-medium text-slate-600">Degree level</dt>
                    <dd>{scholarship.degree_level}</dd>
                  </div>
                )}
                {scholarship.language && (
                  <div>
                    <dt className="font-medium text-slate-600">Language</dt>
                    <dd>{scholarship.language}</dd>
                  </div>
                )}
                {scholarship.typical_application_window && (
                  <div>
                    <dt className="font-medium text-slate-600">Application window</dt>
                    <dd>{scholarship.typical_application_window}</dd>
                  </div>
                )}
                {scholarship.application_fee && (
                  <div>
                    <dt className="font-medium text-slate-600">Application fee</dt>
                    <dd>{scholarship.application_fee}</dd>
                  </div>
                )}

              </dl>
              <button
                type="button"
                onClick={() =>
                  setEligibilityCheckId((current) =>
                    current === scholarship.id ? null : scholarship.id,
                  )
                }
                aria-expanded={eligibilityCheckId === scholarship.id}
                className="mt-4 rounded-lg border border-[#122023]/20 px-3 py-2 text-xs font-semibold text-[#122023] hover:bg-white"
              >
                {eligibilityCheckId === scholarship.id
                  ? "Hide eligibility check"
                  : "Check my profile"}
              </button>
              {eligibilityCheckId === scholarship.id && (
                <div
                  role="status"
                  className="mt-3 rounded-lg border border-slate-200 bg-white p-3"
                >
                  {(() => {
                    const result = evaluateScholarshipEligibility(
                      scholarship,
                      studentProfile,
                      citizenshipCountry,
                    );
                    return (
                      <>
                        <p className="text-sm font-semibold text-slate-900">
                          {result.status}
                        </p>
                        <ul className="mt-2 list-inside list-disc space-y-1 text-xs leading-5 text-slate-600">
                          {result.reasons.map((reason) => (
                            <li key={reason}>{reason}</li>
                          ))}
                        </ul>
                      </>
                    );
                  })()}
                </div>
              )}
              {scholarship.source_name && (
                <p className="mt-3 text-[11px] text-slate-400">
                  Source: {scholarship.source_name}
                  {scholarship.source_updated_at
                    ? ` · Dataset date ${formatDate(scholarship.source_updated_at)}`
                    : ""}
                </p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-[#122023]/15 pt-4">
                <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarDays size={14} />
                  {scholarship.deadline
                    ? `Deadline ${formatDate(scholarship.deadline)}`
                    : "No deadline listed"}
                </p>
                {getSafeExternalUrl(scholarship.official_url) ? (
                  <a
                    href={getSafeExternalUrl(scholarship.official_url) ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#122023] hover:text-[#1e1e1f]"
                  >
                    Official source <ArrowUpRight size={13} />
                  </a>
                ) : getSafeExternalUrl(scholarship.source_url) ? (
                  <a
                    href={getSafeExternalUrl(scholarship.source_url) ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#122023] hover:text-[#1e1e1f]"
                  >
                    Open source listing <ArrowUpRight size={13} />
                  </a>
                ) : (
                  <Link
                    href={`/scholarships/${scholarship.id}`}
                    className="text-xs font-medium text-slate-500 hover:text-slate-900"
                  >
                    Details
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title="No scholarships match those filters"
          description="Try another search term or adjust your country and funding filters."
        />
      )}
    </>
  );
}
