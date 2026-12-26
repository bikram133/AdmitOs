import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { listProjects } from "@/lib/services/project-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [
    { data: profile, error: profileError },
    { data: studentProfile, error: studentProfileError },
    { data: activities, error: activitiesError },
    { data: awards, error: awardsError },
    { data: research, error: researchError },
    projects,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("student_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("extracurricular_activities")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("awards")
      .select("*")
      .eq("user_id", user.id)
      .order("year", { ascending: false, nullsFirst: false }),
    supabase
      .from("research_experience")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    listProjects(supabase, user.id),
  ]);

  if (profileError) {
    throw new Error(`Unable to load your personal profile: ${profileError.message}`);
  }
  if (!profile) {
    throw new Error("Your profile record is missing. Please contact support.");
  }
  if (studentProfileError) {
    throw new Error(`Unable to load your academic profile: ${studentProfileError.message}`);
  }
  if (activitiesError) {
    throw new Error(`Unable to load your activities: ${activitiesError.message}`);
  }
  if (awardsError) {
    throw new Error(`Unable to load your awards: ${awardsError.message}`);
  }
  if (researchError) {
    throw new Error(`Unable to load your research experience: ${researchError.message}`);
  }

  return (
    <OnboardingForm
      userId={user.id}
      profile={profile}
      initialProfile={studentProfile}
      initialActivities={activities ?? []}
      initialAwards={awards ?? []}
      initialResearch={research ?? []}
      initialProjects={projects}
    />
  );
}
