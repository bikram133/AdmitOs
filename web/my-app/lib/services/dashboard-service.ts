import type { SupabaseClient } from "@supabase/supabase-js";
import type { ApplicationStatus, Database } from "@/types/database";

type Client = SupabaseClient<Database>;

export async function getDashboardData(client: Client, userId: string) {
  const [applicationsResult, universitiesResult, scholarshipsResult] =
    await Promise.all([
      client
        .from("applications")
        .select("*")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
      client
        .from("saved_universities")
        .select("id")
        .eq("user_id", userId),
      client
        .from("saved_scholarships")
        .select("id")
        .eq("user_id", userId),
    ]);

  if (applicationsResult.error) {
    throw new Error(
      `Unable to load application summary: ${applicationsResult.error.message}`,
    );
  }
  if (universitiesResult.error) {
    throw new Error(
      `Unable to load saved university count: ${universitiesResult.error.message}`,
    );
  }
  if (scholarshipsResult.error) {
    throw new Error(
      `Unable to load saved scholarship count: ${scholarshipsResult.error.message}`,
    );
  }

  const applications = applicationsResult.data ?? [];
  const universityIds = [...new Set(applications.map((item) => item.university_id))];
  const { data: universities, error: universityError } = universityIds.length
    ? await client
        .from("universities")
        .select("id, name, country")
        .in("id", universityIds)
    : { data: [], error: null };

  if (universityError) {
    throw new Error(`Unable to load application universities: ${universityError.message}`);
  }

  const universityById = new Map(
    (universities ?? []).map((university) => [university.id, university]),
  );
  const today = new Date().toISOString().slice(0, 10);
  const upcomingApplications = applications
    .filter((application) => application.deadline && application.deadline >= today)
    .sort((left, right) =>
      (left.deadline ?? "").localeCompare(right.deadline ?? ""),
    );
  const upcomingDeadlines = upcomingApplications.slice(0, 5)
    .map((application) => ({
      ...application,
      universityName:
        universityById.get(application.university_id)?.name ?? "University",
    }));

  const completedStatuses: ApplicationStatus[] = ["Submitted", "Accepted", "Rejected"];
  const completedApplications = applications.filter((application) =>
    completedStatuses.includes(application.application_status),
  ).length;

  return {
    applicationCount: applications.length,
    savedUniversityCount: universitiesResult.data?.length ?? 0,
    savedScholarshipCount: scholarshipsResult.data?.length ?? 0,
    upcomingDeadlineCount: upcomingApplications.length,
    progressPercent: applications.length
      ? Math.round((completedApplications / applications.length) * 100)
      : 0,
    upcomingDeadlines,
    recentApplications: applications.slice(0, 4).map((application) => ({
      ...application,
      universityName:
        universityById.get(application.university_id)?.name ?? "University",
    })),
  };
}
