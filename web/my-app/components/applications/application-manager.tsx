"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronDown,
  CircleAlert,
  ClipboardList,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  createApplication,
  deleteApplication,
  updateApplication,
} from "@/lib/services/application-service";
import {
  attachEssayToApplication,
  removeEssayFromApplication,
  updateApplicationChecklist,
} from "@/lib/services/application-material-service";
import { formatDate } from "@/lib/utils";
import {
  isApplicationStatus,
  type ApplicationChecklist,
  type ApplicationEssay,
  type Application,
  type ApplicationStatus,
  type EssayDraft,
  type University,
} from "@/types/database";
import { EmptyState } from "@/components/ui/empty-state";

const statuses: ApplicationStatus[] = [
  "Planning",
  "Researching",
  "Preparing",
  "Submitted",
  "Accepted",
  "Rejected",
];

const statusStyles: Record<ApplicationStatus, string> = {
  Planning: "bg-[#e9e9e9] text-[#122023]",
  Researching: "bg-[#e1fcad] text-[#122023]",
  Preparing: "bg-[#122023]/10 text-[#122023]",
  Submitted: "bg-[#122023] text-[#e9e9e9]",
  Accepted: "bg-[#e1fcad] text-[#122023]",
  Rejected: "bg-[#1e1e1f] text-[#e9e9e9]",
};

type Draft = {
  university_id: string;
  application_status: ApplicationStatus;
  deadline: string;
  notes: string;
};

const emptyDraft: Draft = {
  university_id: "",
  application_status: "Planning",
  deadline: "",
  notes: "",
};

type ChecklistFields = Pick<
  ApplicationChecklist,
  "essay_written" | "sat_added" | "lor_written"
>;

const checklistItems: {
  field: keyof ChecklistFields;
  label: string;
}[] = [
  { field: "essay_written", label: "Essay written" },
  { field: "sat_added", label: "SAT added" },
  { field: "lor_written", label: "Letters of recommendation written" },
];

export function ApplicationManager({
  userId,
  initialApplications,
  universities,
  initialChecklists,
  essayDrafts,
  initialEssayLinks,
}: {
  userId: string;
  initialApplications: Application[];
  universities: University[];
  initialChecklists: ApplicationChecklist[];
  essayDrafts: EssayDraft[];
  initialEssayLinks: ApplicationEssay[];
}) {
  const [applications, setApplications] = useState(initialApplications);
  const [checklists, setChecklists] = useState<Record<string, ChecklistFields>>(
    () =>
      Object.fromEntries(
        initialChecklists.map(
          ({ application_id, essay_written, sat_added, lor_written }) => [
            application_id,
            { essay_written, sat_added, lor_written },
          ],
        ),
      ),
  );
  const [essayLinks, setEssayLinks] = useState(initialEssayLinks);
  const [draftSelections, setDraftSelections] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [busyMaterialId, setBusyMaterialId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const universityNames = useMemo(
    () => new Map(universities.map((university) => [university.id, university])),
    [universities],
  );
  const supabase = createClient();

  function startCreate() {
    setErrorMessage("");
    setDraft({ ...emptyDraft, university_id: universities[0]?.id ?? "" });
    setEditingId(null);
    setIsFormOpen(true);
  }

  function startEdit(application: Application) {
    setErrorMessage("");
    setDraft({
      university_id: application.university_id,
      application_status: application.application_status,
      deadline: application.deadline ?? "",
      notes: application.notes,
    });
    setEditingId(application.id);
    setIsFormOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.university_id) {
      setErrorMessage("Choose a university before saving.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    try {
      const values = {
        university_id: draft.university_id,
        application_status: draft.application_status,
        deadline: draft.deadline || null,
        notes: draft.notes.trim(),
      };
      if (editingId) {
        const updated = await updateApplication(
          supabase,
          userId,
          editingId,
          values,
        );
        setApplications((current) =>
          current.map((application) =>
            application.id === updated.id ? updated : application,
          ),
        );
      } else {
        const created = await createApplication(supabase, userId, values);
        setApplications((current) => [...current, created]);
        setChecklists((current) => ({
          ...current,
          [created.id]: {
            essay_written: false,
            sat_added: false,
            lor_written: false,
          },
        }));
      }
      setIsFormOpen(false);
      setDraft(emptyDraft);
      setEditingId(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save application.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatusChange(
    application: Application,
    applicationStatus: ApplicationStatus,
  ) {
    setBusyId(application.id);
    setErrorMessage("");
    try {
      const updated = await updateApplication(supabase, userId, application.id, {
        application_status: applicationStatus,
      });
      setApplications((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update status.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete(applicationId: string) {
    if (!window.confirm("Delete this application? This cannot be undone.")) {
      return;
    }
    setBusyId(applicationId);
    setErrorMessage("");
    try {
      await deleteApplication(supabase, userId, applicationId);
      setApplications((current) =>
        current.filter((application) => application.id !== applicationId),
      );
      setChecklists((current) => {
        const next = { ...current };
        delete next[applicationId];
        return next;
      });
      setEssayLinks((current) =>
        current.filter((link) => link.application_id !== applicationId),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete application.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function handleChecklistChange(
    applicationId: string,
    field: keyof ChecklistFields,
    checked: boolean,
  ) {
    setBusyMaterialId(applicationId);
    setErrorMessage("");
    try {
      const values: Partial<ChecklistFields> = { [field]: checked };
      const updated = await updateApplicationChecklist(
        supabase,
        userId,
        applicationId,
        values,
      );
      setChecklists((current) => ({
        ...current,
        [applicationId]: {
          essay_written: updated.essay_written,
          sat_added: updated.sat_added,
          lor_written: updated.lor_written,
        },
      }));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update checklist.",
      );
    } finally {
      setBusyMaterialId("");
    }
  }

  async function handleAddEssay(applicationId: string) {
    const essayDraftId = draftSelections[applicationId];
    if (!essayDraftId) {
      setErrorMessage("Choose a saved essay draft first.");
      return;
    }

    setBusyMaterialId(applicationId);
    setErrorMessage("");
    try {
      const link = await attachEssayToApplication(
        supabase,
        userId,
        applicationId,
        essayDraftId,
      );
      setEssayLinks((current) => [...current, link]);
      setDraftSelections((current) => ({ ...current, [applicationId]: "" }));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to add essay draft.",
      );
    } finally {
      setBusyMaterialId("");
    }
  }

  async function handleRemoveEssay(applicationId: string, essayDraftId: string) {
    setBusyMaterialId(applicationId);
    setErrorMessage("");
    try {
      await removeEssayFromApplication(
        supabase,
        userId,
        applicationId,
        essayDraftId,
      );
      setEssayLinks((current) =>
        current.filter(
          (link) =>
            link.application_id !== applicationId ||
            link.essay_draft_id !== essayDraftId,
        ),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to remove essay draft.",
      );
    } finally {
      setBusyMaterialId("");
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {applications.length} {applications.length === 1 ? "application" : "applications"}
        </p>
        <button
          type="button"
          onClick={startCreate}
          disabled={!universities.length}
          className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-3.5 py-2.5 text-sm font-medium text-[#e9e9e9] transition hover:bg-[#1e1e1f] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} /> Add application
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <CircleAlert size={16} className="mt-0.5 shrink-0" />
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
              {editingId ? "Edit application" : "New application"}
            </h2>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close form"
            >
              <X size={17} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-medium text-slate-600 lg:col-span-2">
              University
              <select
                value={draft.university_id}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    university_id: event.target.value,
                  }))
                }
                required
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
              >
                {universities.map((university) => (
                  <option value={university.id} key={university.id}>
                    {university.name} · {university.country}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-slate-600">
              Status
              <select
                value={draft.application_status}
                onChange={(event) => {
                  const status = event.target.value;
                  if (isApplicationStatus(status)) {
                    setDraft((current) => ({
                      ...current,
                      application_status: status,
                    }));
                  }
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
              >
                {statuses.map((status) => (
                  <option value={status} key={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-slate-600">
              Deadline
              <input
                type="date"
                value={draft.deadline}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, deadline: event.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
              />
            </label>
            <label className="text-xs font-medium text-slate-600 sm:col-span-2 lg:col-span-4">
              Notes
              <textarea
                rows={3}
                value={draft.notes}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, notes: event.target.value }))
                }
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="Add reminders or application details"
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
              {editingId ? "Save changes" : "Create application"}
            </button>
          </div>
        </form>
      )}

      {!applications.length ? (
        universities.length ? (
          <EmptyState
            icon={ClipboardList}
            title="Your application list is ready"
            description="Add a university to start tracking its status, deadline, and notes."
            action={
              <button
                type="button"
                onClick={startCreate}
                className="rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f]"
              >
                Add your first application
              </button>
            }
          />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="No universities to add yet"
            description="The university directory is empty. Add public university records through your Supabase admin workflow before creating applications."
          />
        )
      ) : (
        <div className="space-y-3">
          {applications.map((application) => {
            const university = universityNames.get(application.university_id);
            const checklist = checklists[application.id] ?? {
              essay_written: false,
              sat_added: false,
              lor_written: false,
            };
            const attachedEssayLinks = essayLinks.filter(
              (link) => link.application_id === application.id,
            );
            const attachedEssayIds = new Set(
              attachedEssayLinks.map((link) => link.essay_draft_id),
            );
            const availableDrafts = essayDrafts.filter(
              (essayDraft) => !attachedEssayIds.has(essayDraft.id),
            );
            return (
              <article
                key={application.id}
                className="border border-[#122023]/20 bg-[#e9e9e9] p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-sm font-semibold text-slate-900">
                        {university?.name ?? "University"}
                      </h2>
                      <span className="text-xs text-slate-400">
                        {university?.country ?? ""}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyles[application.application_status]}`}
                      >
                        {application.application_status}
                      </span>
                    </div>
                    {application.notes ? (
                      <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-600">
                        {application.notes}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm text-slate-400">No notes yet</p>
                    )}
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <CalendarDays size={14} />
                      {application.deadline
                        ? `Deadline ${formatDate(application.deadline)}`
                        : "No deadline set"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="relative">
                      <span className="sr-only">Application status</span>
                      <select
                        value={application.application_status}
                        onChange={(event) => {
                          const status = event.target.value;
                          if (isApplicationStatus(status)) {
                            handleStatusChange(application, status);
                          }
                        }}
                        disabled={busyId === application.id}
                        className="appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-8 text-xs font-medium text-slate-700 outline-none hover:bg-slate-50"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      {busyId === application.id ? (
                        <LoaderCircle size={13} className="absolute right-2 top-1/2 -translate-y-1/2 animate-spin text-slate-400" />
                      ) : (
                        <ChevronDown size={13} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
                      )}
                    </label>
                    <button
                      type="button"
                      onClick={() => startEdit(application)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
                      aria-label={`Edit ${university?.name ?? "application"}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(application.id)}
                      disabled={busyId === application.id}
                      className="rounded-lg border border-slate-200 p-2 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${university?.name ?? "application"}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Application checklist
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
                    {checklistItems.map(({ field, label }) => (
                      <label
                        key={field}
                        className="inline-flex items-center gap-2 text-sm text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={checklist[field]}
                          disabled={busyMaterialId === application.id}
                          onChange={(event) =>
                            handleChecklistChange(
                              application.id,
                              field,
                              event.target.checked,
                            )
                          }
                          className="size-4 rounded border-slate-300 accent-[#122023]"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Essay drafts
                  </h3>
                  {attachedEssayLinks.length > 0 && (
                    <div className="mt-3 space-y-3">
                      {attachedEssayLinks.map((link) => {
                        const essayDraft = essayDrafts.find(
                          (item) => item.id === link.essay_draft_id,
                        );
                        if (!essayDraft) return null;
                        return (
                          <details
                            key={link.id}
                            className="rounded-lg border border-slate-200 px-3 py-2"
                          >
                            <summary className="cursor-pointer text-sm font-medium text-slate-800">
                              {essayDraft.title}
                            </summary>
                            <div className="mt-3 space-y-3">
                              {essayDraft.prompt && (
                                <p className="text-sm text-slate-600">
                                  <span className="font-medium">Prompt: </span>
                                  {essayDraft.prompt}
                                </p>
                              )}
                              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                                {essayDraft.content}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveEssay(
                                    application.id,
                                    essayDraft.id,
                                  )
                                }
                                disabled={busyMaterialId === application.id}
                                className="text-xs font-medium text-rose-600 hover:text-rose-700 disabled:opacity-50"
                              >
                                Remove from application
                              </button>
                            </div>
                          </details>
                        );
                      })}
                    </div>
                  )}
                  {essayDrafts.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-500">
                      No saved essay drafts yet.{" "}
                      <Link
                        href="/essays"
                        className="font-medium text-[#122023] hover:underline"
                      >
                        Create a draft
                      </Link>
                      .
                    </p>
                  ) : availableDrafts.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <label className="sr-only" htmlFor={`essay-draft-${application.id}`}>
                        Choose a saved essay draft
                      </label>
                      <select
                        id={`essay-draft-${application.id}`}
                        value={draftSelections[application.id] ?? ""}
                        onChange={(event) =>
                          setDraftSelections((current) => ({
                            ...current,
                            [application.id]: event.target.value,
                          }))
                        }
                        disabled={busyMaterialId === application.id}
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                      >
                        <option value="">Choose a saved essay draft</option>
                        {availableDrafts.map((essayDraft) => (
                          <option key={essayDraft.id} value={essayDraft.id}>
                            {essayDraft.title}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAddEssay(application.id)}
                        disabled={
                          busyMaterialId === application.id ||
                          !draftSelections[application.id]
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Add draft
                      </button>
                    </div>
                  ) : attachedEssayLinks.length > 0 ? (
                    <p className="mt-2 text-sm text-slate-500">
                      All saved essay drafts are already attached.
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
