import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

type Client = SupabaseClient<Database>;

export async function listUniversities(client: Client) {
  const { data, error } = await client
    .from("universities")
    .select("*")
    .order("qs_world_rank", { ascending: true, nullsFirst: false })
    .order("name");

  if (error) throw new Error(`Unable to load universities: ${error.message}`);
  return data ?? [];
}

export async function findUniversity(client: Client, universityId: string) {
  const { data, error } = await client
    .from("universities")
    .select("*")
    .eq("id", universityId)
    .maybeSingle();

  if (error) throw new Error(`Unable to load university: ${error.message}`);
  return data;
}

export async function listSavedUniversityIds(
  client: Client,
  userId: string,
) {
  const { data, error } = await client
    .from("saved_universities")
    .select("university_id")
    .eq("user_id", userId);

  if (error) throw new Error(`Unable to load saved universities: ${error.message}`);
  return (data ?? []).map((item) => item.university_id);
}

export async function listUniversityComparisons(
  client: Client,
  userId: string,
) {
  const { data, error } = await client
    .from("university_comparisons")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load university comparisons: ${error.message}`);
  }
  return data ?? [];
}

export async function setUniversitySaved(
  client: Client,
  userId: string,
  universityId: string,
  isSaved: boolean,
) {
  const query = client.from("saved_universities");
  const result = isSaved
    ? await query.insert({ user_id: userId, university_id: universityId })
    : await query
        .delete()
        .eq("user_id", userId)
        .eq("university_id", universityId);

  if (result.error) {
    throw new Error(`Unable to update saved university: ${result.error.message}`);
  }
}
