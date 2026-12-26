import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

type Client = SupabaseClient<Database>;

export async function listScholarships(client: Client) {
  const { data, error } = await client
    .from("scholarships")
    .select("*")
    .order("deadline", { ascending: true, nullsFirst: false });

  if (error) throw new Error(`Unable to load scholarships: ${error.message}`);
  return data ?? [];
}

export async function findScholarship(client: Client, scholarshipId: string) {
  const { data, error } = await client
    .from("scholarships")
    .select("*")
    .eq("id", scholarshipId)
    .maybeSingle();

  if (error) throw new Error(`Unable to load scholarship: ${error.message}`);
  return data;
}

export async function listSavedScholarshipIds(
  client: Client,
  userId: string,
) {
  const { data, error } = await client
    .from("saved_scholarships")
    .select("scholarship_id")
    .eq("user_id", userId);

  if (error) throw new Error(`Unable to load saved scholarships: ${error.message}`);
  return (data ?? []).map((item) => item.scholarship_id);
}

export async function setScholarshipSaved(
  client: Client,
  userId: string,
  scholarshipId: string,
  isSaved: boolean,
) {
  const query = client.from("saved_scholarships");
  const result = isSaved
    ? await query.insert({ user_id: userId, scholarship_id: scholarshipId })
    : await query
        .delete()
        .eq("user_id", userId)
        .eq("scholarship_id", scholarshipId);

  if (result.error) {
    throw new Error(`Unable to update saved scholarship: ${result.error.message}`);
  }
}
