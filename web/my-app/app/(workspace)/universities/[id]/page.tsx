import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SaveOpportunityButton } from "@/components/opportunities/save-opportunity-button";
import { PageHeading } from "@/components/ui/page-heading";
import { findUniversity, listSavedUniversityIds } from "@/lib/services/university-service";
import { getSafeExternalUrl } from "@/lib/utils";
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
        eyebrow={university.country}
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
        <dl className="grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">QS rank</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {university.qs_world_rank ?? "Not listed"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Acceptance rate</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {university.acceptance_rate || "Not listed"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-slate-500">Website</dt>
            <dd className="mt-1">
              {getSafeExternalUrl(university.website) ? (
                <a
                  href={getSafeExternalUrl(university.website) ?? undefined}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-[#122023] hover:text-[#1e1e1f]"
                >
                  Open website <ArrowUpRight size={15} />
                </a>
              ) : (
                <span className="text-sm text-slate-500">Not listed</span>
              )}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
