import { ApplicationManager } from "@/components/applications/application-manager";
import { PageHeading } from "@/components/ui/page-heading";
import {
  listApplicationChecklists,
  listApplicationEssayLinks,
} from "@/lib/services/application-material-service";
import { listApplications } from "@/lib/services/application-service";
import { listEssayDrafts } from "@/lib/services/essay-service";
import { listUniversities } from "@/lib/services/university-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ApplicationsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [applications, universities, checklists, essayDrafts, essayLinks] =
    await Promise.all([
      listApplications(supabase, user.id),
      listUniversities(supabase),
      listApplicationChecklists(supabase, user.id),
      listEssayDrafts(supabase, user.id),
      listApplicationEssayLinks(supabase, user.id),
    ]);

  return (
    <>
      <PageHeading
        eyebrow="Your journey"
        title="Applications"
        description="Track each application from your first research step through a final decision."
      />
      <ApplicationManager
        userId={user.id}
        initialApplications={applications}
        universities={universities}
        initialChecklists={checklists}
        essayDrafts={essayDrafts}
        initialEssayLinks={essayLinks}
      />
    </>
  );
}
