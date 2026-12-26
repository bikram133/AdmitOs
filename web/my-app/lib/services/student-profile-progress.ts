import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

type Client = SupabaseClient<Database>;

export async function getStudentProfileProgress(
  client: Client,
  userId: string,
) {
  const [
    { data: profile, error: profileError },
    { data: studentProfile, error: studentProfileError },
    activitiesResult,
    awardsResult,
    projectsResult,
    researchResult,
  ] = await Promise.all([
    client
      .from("profiles")
      .select("full_name, country, citizenship_country")
      .eq("id", userId)
      .maybeSingle(),
    client
      .from("student_profiles")
      .select("school_name, academic_level, intended_major, preferred_degree")
      .eq("user_id", userId)
      .maybeSingle(),
    client
      .from("extracurricular_activities")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    client
      .from("awards")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    client
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    client
      .from("research_experience")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
  ]);

  if (profileError) {
    throw new Error(`Unable to load profile progress: ${profileError.message}`);
  }
  if (studentProfileError) {
    throw new Error(
      `Unable to load academic profile progress: ${studentProfileError.message}`,
    );
  }
  if (activitiesResult.error) {
    throw new Error(
      `Unable to load activity count: ${activitiesResult.error.message}`,
    );
  }
  if (awardsResult.error) {
    throw new Error(`Unable to load award count: ${awardsResult.error.message}`);
  }
  if (projectsResult.error) {
    throw new Error(
      `Unable to load project count: ${projectsResult.error.message}`,
    );
  }
  if (researchResult.error) {
    throw new Error(
      `Unable to load research count: ${researchResult.error.message}`,
    );
  }

  const sections = [
    {
      label: "Personal information",
      complete: Boolean(
        profile?.full_name.trim() &&
          (profile.country?.trim() || profile.citizenship_country?.trim()),
      ),
    },
    {
      label: "Academic information",
      complete: Boolean(
        studentProfile?.school_name?.trim() &&
          studentProfile.academic_level &&
          (studentProfile.intended_major || studentProfile.preferred_degree),
      ),
    },
    { label: "Activities", complete: (activitiesResult.count ?? 0) > 0 },
    { label: "Awards", complete: (awardsResult.count ?? 0) > 0 },
    { label: "Projects", complete: (projectsResult.count ?? 0) > 0 },
    { label: "Research", complete: (researchResult.count ?? 0) > 0 },
  ];
  const completed = sections.filter((section) => section.complete).length;

  return {
    fullName: profile?.full_name ?? "",
    sections,
    completed,
    total: sections.length,
    percent: Math.round((completed / sections.length) * 100),
  };
}
