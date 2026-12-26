"use client";

import { FormEvent, useState } from "react";
import {
  ExternalLink,
  FolderKanban,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { createClient } from "@/lib/supabase/client";
import {
  deleteProject,
  saveProject,
  updateProjectStatus,
} from "@/lib/services/project-service";
import {
  getSafeExternalUrl,
} from "@/lib/utils";
import {
  isProjectStatus,
  type Project,
  type ProjectStatus,
} from "@/types/database";

const statuses: ProjectStatus[] = ["In progress", "Completed", "Archived"];

export function ProjectManager({
  userId,
  initialProjects,
}: {
  userId: string;
  initialProjects: Project[];
}) {
  const [projects, setProjects] = useState(initialProjects);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const supabase = createClient();

  function startCreate() {
    setEditingProject(null);
    setErrorMessage("");
    setIsFormOpen(true);
  }

  function startEdit(project: Project) {
    setEditingProject(project);
    setErrorMessage("");
    setIsFormOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    const rawUrl = String(formData.get("projectUrl") ?? "").trim();
    const projectUrl = getSafeExternalUrl(rawUrl);
    const rawGithubUrl = String(formData.get("githubUrl") ?? "").trim();
    const githubUrl = getSafeExternalUrl(rawGithubUrl);
    const rawStatus = String(formData.get("status") ?? "");
    if (rawUrl && !projectUrl) {
      setErrorMessage("Enter a valid http or https project URL.");
      return;
    }
    if (rawGithubUrl && !githubUrl) {
      setErrorMessage("Enter a valid http or https GitHub URL.");
      return;
    }
    if (!isProjectStatus(rawStatus)) {
      setErrorMessage("Choose a valid project status.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    try {
      const values = {
        title,
        description: String(formData.get("description") ?? "").trim(),
        technologies: String(formData.get("technologies") ?? "")
          .split(",")
          .map((technology) => technology.trim())
          .filter(Boolean),
        project_url: projectUrl,
        github_url: githubUrl,
        project_date: String(formData.get("projectDate") ?? "") || null,
        status: rawStatus,
      };
      const result = await saveProject(
        supabase,
        userId,
        values,
        editingProject?.id,
      );
      setProjects((current) =>
        editingProject
          ? current.map((project) => (project.id === result.id ? result : project))
          : [result, ...current],
      );
      setIsFormOpen(false);
      setEditingProject(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save project.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatus(project: Project, status: ProjectStatus) {
    setBusyId(project.id);
    setErrorMessage("");
    try {
      const updated = await updateProjectStatus(supabase, userId, project.id, status);
      setProjects((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update project.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return;
    setBusyId(project.id);
    setErrorMessage("");
    try {
      await deleteProject(supabase, userId, project.id);
      setProjects((current) => current.filter((item) => item.id !== project.id));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete project.",
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {projects.length} {projects.length === 1 ? "project" : "projects"}
        </p>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-3.5 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f]"
        >
          <Plus size={16} /> Add project
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-5 rounded-lg border border-[#122023]/20 bg-[#e9e9e9] p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              {editingProject ? "Edit project" : "New project"}
            </h2>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              aria-label="Close form"
            >
              <X size={17} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-600">
              Project title
              <input
                name="title"
                required
                defaultValue={editingProject?.title ?? ""}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="e.g. Community garden website"
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Project URL
              <input
                name="projectUrl"
                type="url"
                defaultValue={editingProject?.project_url ?? ""}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="https://"
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              GitHub URL
              <input
                name="githubUrl"
                type="url"
                defaultValue={editingProject?.github_url ?? ""}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="https://github.com/..."
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Project date
              <input
                name="projectDate"
                type="date"
                defaultValue={editingProject?.project_date ?? ""}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Technologies
              <input
                name="technologies"
                defaultValue={editingProject?.technologies.join(", ") ?? ""}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="Separate with commas"
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Status
              <select
                name="status"
                defaultValue={editingProject?.status ?? "In progress"}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
              >
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label className="text-xs font-medium text-slate-600 sm:col-span-2">
              Description
              <textarea
                name="description"
                rows={3}
                defaultValue={editingProject?.description ?? ""}
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="What did you build or contribute?"
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-4 py-2 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:opacity-60"
            >
              {isSaving && <LoaderCircle size={15} className="animate-spin" />}
              {editingProject ? "Save changes" : "Create project"}
            </button>
          </div>
        </form>
      )}

      {!projects.length ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Add class, personal, or community projects to keep your experience in one place."
          action={
            <button
              type="button"
              onClick={startCreate}
              className="rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f]"
            >
              Add your first project
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col border border-[#122023]/20 bg-[#e9e9e9] p-5"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e1fcad] text-[#122023]">
                  <FolderKanban size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-semibold text-slate-900">
                    {project.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Added {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(project.created_at))}
                  </p>
                </div>
                <div className="flex">
                  <button
                    type="button"
                    onClick={() => startEdit(project)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                    aria-label={`Edit ${project.title}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(project)}
                    disabled={busyId === project.id}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${project.title}`}
                  >
                    {busyId === project.id ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                  </button>
                </div>
              </div>
              <p className="mt-4 min-h-10 text-sm leading-5 text-slate-600">
                {project.description || "No description added."}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {project.technologies.map((technology) => (
                  <span key={technology} className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">
                    {technology}
                  </span>
                ))}
                {!project.technologies.length && (
                  <span className="text-xs text-slate-400">No technologies listed</span>
                )}
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-5">
                <select
                  aria-label={`Status for ${project.title}`}
                  value={project.status}
                  disabled={busyId === project.id}
                  onChange={(event) =>
                    isProjectStatus(event.target.value) &&
                    handleStatus(project, event.target.value)
                  }
                  className="max-w-[150px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 outline-none"
                >
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
                {getSafeExternalUrl(project.project_url) ? (
                  <a
                    href={getSafeExternalUrl(project.project_url) ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#122023] hover:text-[#1e1e1f]"
                  >
                    Open project <ExternalLink size={13} />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">No link</span>
                )}
                {getSafeExternalUrl(project.github_url) && (
                  <a
                    href={getSafeExternalUrl(project.github_url) ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#122023] hover:text-[#1e1e1f]"
                  >
                    GitHub <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
