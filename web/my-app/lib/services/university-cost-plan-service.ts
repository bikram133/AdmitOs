import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, UniversityCostPlan } from "@/types/database";

type Client = SupabaseClient<Database>;

export type UniversityCostPlanFields = Omit<
  UniversityCostPlan,
  "id" | "user_id" | "created_at" | "updated_at"
>;

export async function listUniversityCostPlans(client: Client, userId: string) {
  const { data, error } = await client
    .from("university_cost_plans")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load university cost plans: ${error.message}`);
  }
  return data ?? [];
}

export async function saveUniversityCostPlan(
  client: Client,
  userId: string,
  fields: UniversityCostPlanFields,
) {
  const { data, error } = await client
    .from("university_cost_plans")
    .upsert(
      { ...fields, user_id: userId },
      { onConflict: "user_id,university_id" },
    )
    .select("*")
    .single();

  if (error) {
    throw new Error(`Unable to save university cost plan: ${error.message}`);
  }
  return data;
}

export async function deleteUniversityCostPlan(
  client: Client,
  userId: string,
  planId: string,
) {
  const { error } = await client
    .from("university_cost_plans")
    .delete()
    .eq("id", planId)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) {
    throw new Error(`Unable to delete university cost plan: ${error.message}`);
  }
}
