import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  ApplicationChecklist,
  ApplicationEssay,
  Database,
} from "@/types/database";

type Client = SupabaseClient<Database>;
type ChecklistFields = Pick<
  ApplicationChecklist,
  "essay_written" | "sat_added" | "lor_written"
>;

export async function listApplicationChecklists(
  client: Client,
  userId: string,
) {
  const { data, error } = await client
    .from("application_checklists")
    .select("*")
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Unable to load application checklists: ${error.message}`);
  }
  return data ?? [];
}

export async function updateApplicationChecklist(
  client: Client,
  userId: string,
  applicationId: string,
  values: Partial<ChecklistFields>,
) {
  const { data, error } = await client
    .from("application_checklists")
    .update(values)
    .eq("user_id", userId)
    .eq("application_id", applicationId)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Unable to update application checklist: ${error.message}`);
  }
  return data;
}

export async function listApplicationEssayLinks(
  client: Client,
  userId: string,
) {
  const { data, error } = await client
    .from("application_essays")
    .select("*")
    .eq("user_id", userId)
    .order("created_at");

  if (error) {
    throw new Error(`Unable to load application essays: ${error.message}`);
  }
  return data ?? [];
}

export async function attachEssayToApplication(
  client: Client,
  userId: string,
  applicationId: string,
  essayDraftId: string,
) {
  const { data, error } = await client
    .from("application_essays")
    .insert({
      user_id: userId,
      application_id: applicationId,
      essay_draft_id: essayDraftId,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Unable to add essay draft to application: ${error.message}`);
  }
  return data;
}

export async function removeEssayFromApplication(
  client: Client,
  userId: string,
  applicationId: string,
  essayDraftId: string,
) {
  const { error } = await client
    .from("application_essays")
    .delete()
    .eq("user_id", userId)
    .eq("application_id", applicationId)
    .eq("essay_draft_id", essayDraftId);

  if (error) {
    throw new Error(`Unable to remove essay draft from application: ${error.message}`);
  }
}
