import { PageHeading } from "@/components/ui/page-heading";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ScholarshipApplicationsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: applications } = await supabase
    .from("scholarship_applications")
    .select("*, scholarships(name, country, typical_amount)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeading eyebrow="Track" title="Scholarship Applications" description="Manage your scholarship application progress." />
      <div className="mt-6 space-y-4">
        {(applications ?? []).map((app: any) => (
          <div key={app.id} className="rounded-lg border border-slate-200 p-4">
            <h3 className="font-semibold">{app.scholarships?.name}</h3>
            <p className="text-sm text-slate-500">{app.scholarships?.country} · {app.scholarships?.typical_amount}</p>
            <p className="mt-2 text-sm">Status: {app.status}</p>
            {app.notes && <p className="mt-1 text-sm text-slate-600">{app.notes}</p>}
          </div>
        ))}
        {(!applications || applications.length === 0) && (
          <p className="text-sm text-slate-500">No applications yet. Start one from a scholarship details page.</p>
        )}
      </div>
    </>
  );
}
