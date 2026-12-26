import { ScholarshipDirectory } from "@/components/scholarships/scholarship-directory";
import { PageHeading } from "@/components/ui/page-heading";
import { listScholarships, listSavedScholarshipIds } from "@/lib/services/scholarship-service";
import { listUniversities } from "@/lib/services/university-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ScholarshipsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [
    scholarships,
    universities,
    savedIds,
    { data: studentProfile, error: studentProfileError },
    { data: profile, error: profileError },
  ] = await Promise.all([
    listScholarships(supabase),
    listUniversities(supabase),
    listSavedScholarshipIds(supabase, user.id),
    supabase
      .from("student_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("citizenship_country")
      .eq("id", user.id)
      .maybeSingle(),
  ]);
  if (studentProfileError) {
    throw new Error(`Unable to load your academic profile: ${studentProfileError.message}`);
  }
  if (profileError) {
    throw new Error(`Unable to load your citizenship: ${profileError.message}`);
  }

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
        studentProfile={studentProfile}
        citizenshipCountry={profile?.citizenship_country ?? null}
      />
    </>
  );
}
