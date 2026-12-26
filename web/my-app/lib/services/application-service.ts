import type { SupabaseClient } from "@supabase/supabase-js";
import type { Application, ApplicationStatus, Database } from "@/types/database";

type Client = SupabaseClient<Database>;

export async function listApplications(client: Client, userId: string) {
  const { data, error } = await client
    .from("applications")
    .select("*")
    .eq("user_id", userId)
    .order("deadline", { ascending: true, nullsFirst: false });

  if (error) throw new Error(`Unable to load applications: ${error.message}`);
  return data ?? [];
}

export async function createApplication(
  client: Client,
  userId: string,
  values: {
    university_id: string;
    application_status: ApplicationStatus;
    deadline: string | null;
    notes: string;
  },
) {
  const { data, error } = await client
    .from("applications")
    .insert({ ...values, user_id: userId })
    .select("*")
    .single();

  if (error) throw new Error(`Unable to create application: ${error.message}`);
  return data;
}

export async function updateApplication(
  client: Client,
  userId: string,
  applicationId: string,
  values: Partial<
    Pick<Application, "university_id" | "application_status" | "deadline" | "notes">
  >,
) {
  const { data, error } = await client
    .from("applications")
    .update(values)
    .eq("id", applicationId)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw new Error(`Unable to update application: ${error.message}`);
  return data;
}

export async function deleteApplication(
  client: Client,
  userId: string,
  applicationId: string,
) {
  const { error } = await client
    .from("applications")
    .delete()
    .eq("id", applicationId)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) throw new Error(`Unable to delete application: ${error.message}`);
}
