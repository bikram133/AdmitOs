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
      {scholarship.source_name && (
        <p
          role="note"
          className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900"
        >
          This is an imported source snapshot, not a live-verified opportunity. Confirm the
          details and deadline with the source before applying.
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
          <p className="mt-4 text-xs text-slate-500">Award listed</p>
          <p className="mt-1 font-semibold text-slate-900">{scholarship.award || "Not listed"}</p>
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
        <h2 className="text-base font-semibold text-slate-900">Eligibility</h2>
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
