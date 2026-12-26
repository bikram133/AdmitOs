"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Globe2, Search } from "lucide-react";
import { SaveOpportunityButton } from "@/components/opportunities/save-opportunity-button";
import { EmptyState } from "@/components/ui/empty-state";
import { getSafeExternalUrl } from "@/lib/utils";
import type { University } from "@/types/database";

type CollegeSuggestion = {
  id: string;
  name: string;
};

export function UniversityDirectory({
  universities,
  savedIds,
  userId,
}: {
  universities: University[];
  savedIds: string[];
  userId: string;
}) {
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("All countries");
  const [collegeSuggestions, setCollegeSuggestions] = useState<CollegeSuggestion[]>([]);
  const [collegeSearchError, setCollegeSearchError] = useState<string | null>(null);
  const [isSearchingColleges, setIsSearchingColleges] = useState(false);
  const countries = useMemo(
    () => [...new Set(universities.map((university) => university.country))].sort(),
    [universities],
  );
  const filteredUniversities = universities.filter((university) => {
    const matchesCountry = country === "All countries" || university.country === country;
    const searchText = `${university.name} ${university.country}`.toLowerCase();
    return matchesCountry && searchText.includes(search.trim().toLowerCase());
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

  return (
    <>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search universities</span>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCollegeSuggestions([]);
              setCollegeSearchError(null);
              setIsSearchingColleges(event.target.value.trim().length >= 2);
            }}
            placeholder="Search by university or country"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
          />
        </label>
        <select
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
          aria-label="Filter by country"
        >
          <option>All countries</option>
          {countries.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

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
                <li
                  key={college.id}
                  className="py-3 first:pt-0 last:pb-0"
                >
                  <p className="text-sm font-medium text-slate-900">
                    {college.name}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {filteredUniversities.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredUniversities.map((university) => (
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
                    {university.country}
                  </p>
                </div>
                <SaveOpportunityButton
                  kind="university"
                  itemId={university.id}
                  userId={userId}
                  initialSaved={savedIds.includes(university.id)}
                />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#122023]/15 pt-4">
                <div>
                  <p className="text-[11px] text-slate-400">Acceptance rate</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {university.acceptance_rate || "Not listed"}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                {getSafeExternalUrl(university.website) && (
                  <a
                    href={getSafeExternalUrl(university.website) ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-green-200 p-3 rounded-lg text-sm font-medium text-black transition hover:bg-red-300"
                  >
                    Apply Now <ArrowUpRight size={14} className="ml-1 inline-block" />
                  </a>
                )}
                <Link
                  href={`/universities/${university.id}`}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title={universities.length ? "No universities match those filters" : "The university directory is empty"}
          description={
            universities.length
              ? "Try a different search or country."
              : "University records are managed by an administrator. Search above to find universities with CollegeAI."
          }
        />
      )}
    </>
  );
}
