import { ScholarshipDirectory } from "@/components/scholarships/scholarship-directory";
import { PageHeading } from "@/components/ui/page-heading";
import { listScholarships, listSavedScholarshipIds } from "@/lib/services/scholarship-service";
import { listUniversities } from "@/lib/services/university-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ScholarshipsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [scholarships, universities, savedIds] = await Promise.all([
    listScholarships(supabase),
    listUniversities(supabase),
    listSavedScholarshipIds(supabase, user.id),
  ]);

  return (
    <>
      <PageHeading
        eyebrow="Explore"
        title="Scholarships"
        description="Browse scholarship records and check each source before applying."
      />
      <ScholarshipDirectory
        scholarships={scholarships}
        universities={universities}
        savedIds={savedIds}
        userId={user.id}
      />
    </>
  );
}
