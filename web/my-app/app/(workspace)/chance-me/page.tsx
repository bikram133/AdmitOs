import { ChanceMeTool } from "@/components/chance-me/chance-me-tool";
import { listUniversities } from "@/lib/services/university-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ChanceMePage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [
    universities,
    { data: studentProfile, error: studentProfileError },
    { data: profile, error: profileError },
  ] = await Promise.all([
    listUniversities(supabase),
    supabase
      .from("student_profiles")
      .select("gpa, intended_major, academic_level")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  if (studentProfileError) {
    throw new Error(`Unable to load your student profile: ${studentProfileError.message}`);
  }
  if (profileError) {
    throw new Error(`Unable to load your profile: ${profileError.message}`);
  }

  return (
    <ChanceMeTool
      universities={universities}
      student={{
        fullName:
          profile?.full_name ||
          user.user_metadata.full_name?.toString() ||
          user.email ||
          "Student",
        gpa: studentProfile?.gpa ?? null,
        intendedMajor: studentProfile?.intended_major ?? null,
        academicLevel: studentProfile?.academic_level ?? null,
      }}
    />
  );
}
