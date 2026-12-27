import { PageHeading } from "@/components/ui/page-heading";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ApplicationLabPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: apps } = await supabase
    .from("demo_applications")
    .select("id, status, created_at, submitted_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeading eyebrow="Practice" title="Application Lab" description="Practice filling out a university application. This is a demo and will not be sent to any university." />
      <div className="mt-6 flex gap-3">
        <a href="/application-lab/new" className="rounded-lg bg-[#122023] px-4 py-2 text-sm font-semibold text-white">Start Demo Application</a>
      </div>
      <h2 className="mt-8 text-lg font-semibold">My Previous Submissions</h2>
      <div className="mt-4 space-y-3">
        {(apps ?? []).map((a: any) => (
          <div key={a.id} className="rounded-lg border border-slate-200 p-4">
            <p className="font-medium">Application {a.id.slice(0, 8)}</p>
            <p className="text-sm text-slate-500">Status: {a.status} · {a.submitted_at ? `Submitted ${new Date(a.submitted_at).toLocaleDateString()}` : "Draft"}</p>
          </div>
        ))}
        {(!apps || apps.length === 0) && <p className="text-sm text-slate-500">No submissions yet.</p>}
      </div>
    </>
  );
}
