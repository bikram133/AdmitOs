import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Award, BadgeCheck, CalendarDays, MapPin } from "lucide-react";
import { SaveOpportunityButton } from "@/components/opportunities/save-opportunity-button";
import { PageHeading } from "@/components/ui/page-heading";
import { findScholarship, listSavedScholarshipIds } from "@/lib/services/scholarship-service";
import { findUniversity } from "@/lib/services/university-service";
import { formatDate, getSafeExternalUrl } from "@/lib/utils";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ScholarshipDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const supabase = await createClient();
  const [scholarship, savedIds] = await Promise.all([
    findScholarship(supabase, id),
    listSavedScholarshipIds(supabase, user.id),
  ]);

  if (!scholarship) notFound();
  const university = scholarship.university_id
    ? await findUniversity(supabase, scholarship.university_id)
    : null;

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/scholarships"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={15} /> Scholarships
      </Link>
      <PageHeading
        eyebrow="Scholarship details"
        title={scholarship.name}
        description={university?.name ?? scholarship.country}
        action={
          <SaveOpportunityButton
            kind="scholarship"
            itemId={scholarship.id}
            userId={user.id}
            initialSaved={savedIds.includes(scholarship.id)}
          />
        }
      />
      {(scholarship.source_name || !scholarship.eligibility_verified) && (
        <p
          role="note"
          className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900"
        >
          {scholarship.source_name
            ? "This is an imported source snapshot, not a live-verified opportunity. Confirm the details and deadline with the source before applying."
            : "Structured eligibility criteria have not been verified. Confirm the requirements and deadline with the source before applying."}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <Award size={18} className="text-[#987642]" />
          <p className="mt-4 text-xs text-slate-500">Funding type</p>
          <p className="mt-1 font-semibold text-slate-900">{scholarship.funding_type}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <Award size={18} className="text-[#987642]" />
          <p className="mt-4 text-xs text-slate-500">Provider</p>
          <p className="mt-1 font-semibold text-slate-900">
            {scholarship.provider || "Not available"}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <CalendarDays size={18} className="text-[#122023]" />
          <p className="mt-4 text-xs text-slate-500">Deadline</p>
          <p className="mt-1 font-semibold text-slate-900">
            {formatDate(scholarship.deadline)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          {scholarship.verified_at ? <BadgeCheck size={18} className="text-[#122023]" /> : <MapPin size={18} className="text-[#122023]" />}
          <p className="mt-4 text-xs text-slate-500">
            {scholarship.verified_at ? "Verified on" : "Country or region"}
          </p>
          <p className="mt-1 font-semibold text-slate-900">
            {scholarship.verified_at
              ? formatDate(scholarship.verified_at.slice(0, 10))
              : scholarship.country}
          </p>
        </div>
      </div>
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-base font-semibold text-slate-900">Funding and application</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Award listed</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.award || "Not available"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Tuition coverage</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.tuition_coverage || "Not available"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Accommodation coverage</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.accommodation_coverage || "Not available"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Monthly stipend</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.monthly_stipend === null
                ? "Not available"
                : scholarship.monthly_stipend.toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Travel allowance</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.travel_allowance === null
                ? "Not available"
                : scholarship.travel_allowance.toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Eligibility verification</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.eligibility_verified
                ? "Structured criteria verified"
                : "Not verified"}
            </dd>
          </div>
        </dl>
        {getSafeExternalUrl(scholarship.application_url) && (
          <a
            href={getSafeExternalUrl(scholarship.application_url) ?? undefined}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#122023] px-3.5 py-2.5 text-sm font-medium text-white hover:bg-[#1e1e1f]"
          >
            Application page <ArrowUpRight size={15} />
          </a>
        )}
      </section>
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-base font-semibold text-slate-900">Structured eligibility criteria</h2>
        <p className="mt-2 text-xs leading-5 text-slate-500">
          Criteria marked “Not available” have not been entered as structured data. The source
          snapshot below is informational only and is not used by the profile-fit checker.
        </p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Degree levels</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.degree_levels?.join(", ") || "Not available"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Eligible countries</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.eligible_countries?.join(", ") || "Not available"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Subject areas</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.subject_areas?.join(", ") || "Not available"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Minimum GPA (4.0 scale)</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.minimum_gpa ?? "Not available"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Minimum academic level</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.minimum_academic_level || "Not available"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Required documents</dt>
            <dd className="mt-1 font-medium text-slate-900">
              {scholarship.required_documents?.join(", ") || "Not available"}
            </dd>
          </div>
        </dl>
      </section>
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-base font-semibold text-slate-900">Source eligibility snapshot</h2>
        {scholarship.source_name && (
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Imported from {scholarship.source_name}; this may be outdated and is not treated as
            verified criteria.
          </p>
        )}
        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
          {scholarship.eligibility || "Eligibility information has not been provided."}
        </p>
        {scholarship.source_name && (
          <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <p>
              Source: {scholarship.source_name}
              {scholarship.source_status ? ` · Source status: ${scholarship.source_status}` : ""}
            </p>
            <p className="mt-1">
              Dataset date:{" "}
              {scholarship.source_updated_at
                ? formatDate(scholarship.source_updated_at)
                : "Not provided"}
            </p>
          </div>
        )}
        {getSafeExternalUrl(scholarship.official_url) && (
          <a
            href={getSafeExternalUrl(scholarship.official_url) ?? undefined}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Open official source <ArrowUpRight size={15} />
          </a>
        )}
        {getSafeExternalUrl(scholarship.source_url) && (
          <a
            href={getSafeExternalUrl(scholarship.source_url) ?? undefined}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Open source listing <ArrowUpRight size={15} />
          </a>
        )}
      </section>
    </div>
  );
}
