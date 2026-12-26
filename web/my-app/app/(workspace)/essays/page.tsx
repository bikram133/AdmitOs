import { EssayWorkspace } from "@/components/essays/essay-workspace";
import { PageHeading } from "@/components/ui/page-heading";
import { listEssayDrafts } from "@/lib/services/essay-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function EssaysPage() {
  const user = await requireUser();
  const drafts = await listEssayDrafts(await createClient(), user.id);

  return (
    <>
      <PageHeading
        eyebrow="Writing"
        title="Essay drafts"
        description="Write and organize application essays in a private workspace."
      />
      <EssayWorkspace userId={user.id} initialDrafts={drafts} />
    </>
  );
}
