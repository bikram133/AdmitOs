import { EssayWorkspace } from "@/components/essays/essay-workspace";
import { PageHeading } from "@/components/ui/page-heading";
import { listEssayDrafts } from "@/lib/services/essay-service";
import { listUniversities } from "@/lib/services/university-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function EssaysPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [drafts, universities] = await Promise.all([
    listEssayDrafts(supabase, user.id),
    listUniversities(supabase),
  ]);

  return (
    <>
      <PageHeading
        eyebrow="Writing"
        title="Essay drafts"
        description="Write and organize application essays in a private workspace."
      />
      <EssayWorkspace
        userId={user.id}
        initialDrafts={drafts}
        universities={universities}
      />
    </>
  );
}
