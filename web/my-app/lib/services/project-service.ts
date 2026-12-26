import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, ProjectStatus } from "@/types/database";

type Client = SupabaseClient<Database>;

export async function listProjects(client: Client, userId: string) {
  const { data, error } = await client
    .from("projects")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Unable to load projects: ${error.message}`);
  return data ?? [];
}

export async function saveProject(
  client: Client,
  userId: string,
  values: {
    title: string;
    description: string;
    technologies: string[];
    project_url: string | null;
    github_url: string | null;
    project_date: string | null;
    status: ProjectStatus;
  },
  projectId?: string,
) {
  const query = projectId
    ? client
        .from("projects")
        .update(values)
        .eq("id", projectId)
        .eq("user_id", userId)
    : client.from("projects").insert({ ...values, user_id: userId });
  const { data, error } = await query.select("*").single();

  if (error) {
    throw new Error(
      `${projectId ? "Unable to update" : "Unable to create"} project: ${error.message}`,
    );
  }
  return data;
}

export async function updateProjectStatus(
  client: Client,
  userId: string,
  projectId: string,
  status: ProjectStatus,
) {
  const { data, error } = await client
    .from("projects")
    .update({ status })
    .eq("id", projectId)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) throw new Error(`Unable to update project status: ${error.message}`);
  return data;
}

export async function deleteProject(
  client: Client,
  userId: string,
  projectId: string,
) {
  const { error } = await client
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("user_id", userId)
    .select("id")
    .single();

  if (error) throw new Error(`Unable to delete project: ${error.message}`);
}
