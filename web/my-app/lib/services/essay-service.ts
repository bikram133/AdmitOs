import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, EssayDraft } from "@/types/database";

type Client = SupabaseClient<Database>;
export type EssayDraftFields = Pick<EssayDraft, "title" | "prompt" | "content">;

export async function listEssayDrafts(client: Client, userId: string) {
  const { data, error } = await client
    .from("essay_drafts")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) throw new Error(`Unable to load essay drafts: ${error.message}`);
  return data ?? [];
}

export async function createEssayDraft(
  client: Client,
  userId: string,
  fields: EssayDraftFields,
) {
  const { data, error } = await client
    .from("essay_drafts")
    .insert({ user_id: userId, ...fields })
    .select("*")
    .single();

  if (error) throw new Error(`Unable to create essay draft: ${error.message}`);
  return data;
}

export async function updateEssayDraft(
  client: Client,
  userId: string,
  draftId: string,
  fields: EssayDraftFields,
) {
  const { data, error } = await client
    .from("essay_drafts")
    .update(fields)
    .eq("id", draftId)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw new Error(`Unable to save essay draft: ${error.message}`);
  return data;
}

export async function deleteEssayDraft(
  client: Client,
  userId: string,
  draftId: string,
) {
  const { error } = await client
    .from("essay_drafts")
    .delete()
    .eq("id", draftId)
    .eq("user_id", userId);

  if (error) throw new Error(`Unable to delete essay draft: ${error.message}`);
}
