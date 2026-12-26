import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SaveOpportunityButton } from "@/components/opportunities/save-opportunity-button";
import { PageHeading } from "@/components/ui/page-heading";
import { findUniversity, listSavedUniversityIds } from "@/lib/services/university-service";
import { formatDate, getSafeExternalUrl } from "@/lib/utils";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function UniversityDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const supabase = await createClient();
  const [university, savedIds] = await Promise.all([
    findUniversity(supabase, id),
    listSavedUniversityIds(supabase, user.id),
  ]);

  if (!university) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/universities"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={15} /> Universities
      </Link>
      <PageHeading
        eyebrow={
          [university.city, university.country].filter(Boolean).join(", ") ||
          "Location not available"
        }
        title={university.name}
        action={
          <SaveOpportunityButton
            kind="university"
            itemId={university.id}
            userId={user.id}
            initialSaved={savedIds.includes(university.id)}
          />
        }
      />
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-base font-semibold text-slate-900">Overview</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
          {university.description || "Not available"}
        </p>
        <dl className="mt-6 grid gap-x-6 gap-y-5 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <Detail
            label="Location"
            value={[university.city, university.country]
              .filter(Boolean)
              .join(", ") || "Not available"}
          />
          <Detail
            label="QS World University Ranking"
            value={
              university.qs_world_rank === null
                ? "Not available"
                : `#${university.qs_world_rank}${
                    university.qs_rank_year
                      ? ` (${university.qs_rank_year})`
                      : ""
                  }`
            }
          />
          <Detail
            label="Acceptance rate"
            value={
              university.acceptance_rate !== null &&
              university.acceptance_rate > 0
                ? university.acceptance_rate_display
                : "Not available"
            }
          />
          <Detail
            label="Tuition per year (USD)"
            value={
              university.tuition_per_year_usd === "0"
                ? "Not available"
                : university.tuition_per_year_usd
            }
          />
          <Detail
            label="Living expenses (USD/year)"
            value={
              university.living_expenses_usd === null
                ? "Not available"
                : university.living_expenses_usd.toLocaleString()
            }
          />
          <Detail
            label="Average admitted GPA"
            value={
              university.avg_gpa_admitted > 0
                ? String(university.avg_gpa_admitted)
                : "Not available"
            }
          />
          <Detail
            label="Average admitted SAT"
            value={
              university.avg_sat_admitted > 0
                ? String(university.avg_sat_admitted)
                : "Not available"
            }
          />
          <Detail
            label="Employment rate"
            value={
              university.employment_rate > 0
                ? `${university.employment_rate}%`
                : "Not available"
            }
          />
          <Detail
            label="Available degree levels"
            value={university.degree_levels?.join(", ") || "Not available"}
          />
          <Detail
            label="Subjects"
            value={university.subject_areas?.join(", ") || "Not available"}
          />
          <Detail
            label="SAT requirement"
            value={
              university.sat_requirement
                ? `${university.sat_requirement}${
                    university.minimum_sat_score
                      ? ` · minimum score ${university.minimum_sat_score}`
                      : ""
                  }`
                : "Not available"
            }
          />
          <Detail
            label="IELTS requirement"
            value={
              university.minimum_ielts_score === null
                ? "Not available"
                : `Minimum ${university.minimum_ielts_score}`
            }
          />
          <Detail
            label="TOEFL requirement"
            value={
              university.minimum_toefl_score === null
                ? "Not available"
                : `Minimum ${university.minimum_toefl_score}`
            }
          />
          <Detail
            label="Application deadline"
            value={
              university.application_deadline
                ? formatDate(university.application_deadline)
                : "Not available"
            }
          />
          <Detail
            label="Scholarships"
            value={
              university.scholarship_available === null
                ? "Not available"
                : university.scholarship_available
                  ? "Available"
                  : "None listed"
            }
          />
          <Detail
            label="Financial aid"
            value={
              university.financial_aid_available === null
                ? "Not available"
                : university.financial_aid_available
                  ? "Available"
                  : "None listed"
            }
          />
          <LinkDetail
            label="Official website"
            url={university.official_website}
            text="Open official website"
          />
          <LinkDetail
            label="Application link"
            url={university.application_link}
            text="Apply now"
          />
          <LinkDetail
            label="Admissions data source"
            url={university.admissions_source_url}
            text="View official source"
          />
          <Detail
            label="Last checked"
            value={
              university.last_checked
                ? formatDate(university.last_checked)
                : "Not available"
            }
          />
        </dl>
        {university.verification_notes && (
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
            Verification notes: {university.verification_notes}
          </p>
        )}
      </section>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1 font-semibold text-slate-900">{value}</dd>
    </div>
  );
}

function LinkDetail({
  label,
  url,
  text,
}: {
  label: string;
  url: string | null;
  text: string;
}) {
  const safeUrl = getSafeExternalUrl(url);
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1">
        {safeUrl ? (
          <a
            href={safeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#122023] hover:text-[#1e1e1f]"
          >
            {text} <ArrowUpRight size={14} />
          </a>
        ) : (
          <span className="text-sm text-slate-500">Not available</span>
        )}
      </dd>
    </div>
  );
}
