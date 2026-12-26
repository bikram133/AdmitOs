"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  FilePlus2,
  FileText,
  History,
  LoaderCircle,
  Save,
  Trash2,
} from "lucide-react";
import {
  createEssayDraft,
  deleteEssayDraft,
  listEssayDraftVersions,
  updateEssayDraft,
  type EssayDraftFields,
} from "@/lib/services/essay-service";
import { formatDate } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import {
  isEssayStatus,
  isEssayType,
  type EssayDraft,
  type EssayDraftVersion,
  type University,
} from "@/types/database";

const essayTypes = [
  "Common Application Personal Statement",
  "Supplemental Essays",
  "Scholarship Essays",
  "Personal Statements",
  "Statements of Purpose",
] as const;

const emptyFields: EssayDraftFields = {
  title: "Untitled essay",
  prompt: "",
  content: "",
  university_id: null,
  essay_type: "Personal Statements",
  status: "Draft",
};

function fieldsFromDraft(draft: EssayDraft): EssayDraftFields {
  return {
    title: draft.title,
    prompt: draft.prompt,
    content: draft.content,
    university_id: draft.university_id,
    essay_type: draft.essay_type,
    status: draft.status,
  };
}

function sameFields(left: EssayDraftFields, right: EssayDraftFields) {
  return (
    left.title === right.title &&
    left.prompt === right.prompt &&
    left.content === right.content &&
    left.university_id === right.university_id &&
    left.essay_type === right.essay_type &&
    left.status === right.status
  );
}

export function EssayWorkspace({
  userId,
  initialDrafts,
  universities,
}: {
  userId: string;
  initialDrafts: EssayDraft[];
  universities: University[];
}) {
  const [drafts, setDrafts] = useState(initialDrafts);
  const [selectedDraftId, setSelectedDraftId] = useState(
    initialDrafts[0]?.id ?? "",
  );
  const [fields, setFields] = useState<EssayDraftFields>(
    initialDrafts[0] ? fieldsFromDraft(initialDrafts[0]) : emptyFields,
  );
  const [versions, setVersions] = useState<EssayDraftVersion[]>([]);
  const [saveState, setSaveState] = useState<
    "idle" | "pending" | "saving" | "saved" | "error"
  >("idle");
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [versionError, setVersionError] = useState("");
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const activeDraftIdRef = useRef(selectedDraftId);
  const supabase = useMemo(() => createClient(), []);
  const universityNames = useMemo(
    () => new Map(universities.map((university) => [university.id, university.name])),
    [universities],
  );
  const selectedDraft =
    drafts.find((draft) => draft.id === selectedDraftId) ?? null;
  const hasUnsavedChanges =
    selectedDraft !== null && !sameFields(fields, fieldsFromDraft(selectedDraft));
  const wordCount = fields.content.trim()
    ? fields.content.trim().split(/\s+/).length
    : 0;

  const persistDraft = useCallback(
    async (draftId: string, draftFields: EssayDraftFields) => {
      const request = saveQueueRef.current.then(() =>
        updateEssayDraft(supabase, userId, draftId, draftFields),
      );
      saveQueueRef.current = request.then(
        () => undefined,
        () => undefined,
      );
      const updatedDraft = await request;
      setDrafts((current) =>
        current.map((draft) =>
          draft.id === updatedDraft.id ? updatedDraft : draft,
        ),
      );
      if (activeDraftIdRef.current === draftId) {
        try {
          setVersions(
            await listEssayDraftVersions(supabase, userId, draftId),
          );
          setVersionError("");
        } catch (error) {
          setVersionError(
            error instanceof Error
              ? error.message
              : "Unable to load version history.",
          );
        }
      }
      return updatedDraft;
    },
    [supabase, userId],
  );

  useEffect(() => {
    if (!selectedDraft || !hasUnsavedChanges) return;

    const timer = window.setTimeout(() => {
      setSaveState("saving");
      setErrorMessage("");
      void persistDraft(selectedDraft.id, fields)
        .then(() => {
          if (activeDraftIdRef.current === selectedDraft.id) {
            setSaveState("saved");
          }
        })
        .catch((error: unknown) => {
          if (activeDraftIdRef.current === selectedDraft.id) {
            setSaveState("error");
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Unable to save essay changes.",
            );
          }
        });
    }, 700);

    return () => window.clearTimeout(timer);
  }, [fields, hasUnsavedChanges, persistDraft, selectedDraft]);

  useEffect(() => {
    let isCurrent = true;
    if (!selectedDraftId) return;

    void listEssayDraftVersions(supabase, userId, selectedDraftId)
      .then((draftVersions) => {
        if (isCurrent) {
          setVersions(draftVersions);
          setVersionError("");
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setVersionError(
            error instanceof Error
              ? error.message
              : "Unable to load version history.",
          );
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [selectedDraftId, supabase, userId]);

  const groupedDrafts = useMemo(() => {
    const groups = new Map<string, EssayDraft[]>();
    for (const draft of drafts) {
      const universityName = draft.university_id
        ? universityNames.get(draft.university_id) ?? "University not listed"
        : "No university";
      const groupName = `${universityName} · ${draft.essay_type}`;
      groups.set(groupName, [...(groups.get(groupName) ?? []), draft]);
    }
    return [...groups.entries()];
  }, [drafts, universityNames]);

  function updateField<Key extends keyof EssayDraftFields>(
    field: Key,
    value: EssayDraftFields[Key],
  ) {
    setFields((current) => ({ ...current, [field]: value }));
    setSaveState("pending");
    setErrorMessage("");
  }

  async function showDraft(draft: EssayDraft) {
    if (draft.id === selectedDraftId) return;
    if (selectedDraft && hasUnsavedChanges) {
      try {
        setSaveState("saving");
        await persistDraft(selectedDraft.id, fields);
      } catch (error) {
        setSaveState("error");
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to save essay changes.",
        );
        return;
      }
    }

    activeDraftIdRef.current = draft.id;
    setSelectedDraftId(draft.id);
    setFields(fieldsFromDraft(draft));
    setSaveState("saved");
    setErrorMessage("");
  }

  async function handleCreate() {
    if (selectedDraft && hasUnsavedChanges) {
      try {
        setSaveState("saving");
        await persistDraft(selectedDraft.id, fields);
      } catch (error) {
        setSaveState("error");
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to save essay changes.",
        );
        return;
      }
    }

    setSaveState("saving");
    setErrorMessage("");
    try {
      const draft = await createEssayDraft(supabase, userId, emptyFields);
      setDrafts((current) => [draft, ...current]);
      activeDraftIdRef.current = draft.id;
      setSelectedDraftId(draft.id);
      setFields(fieldsFromDraft(draft));
      setSaveState("saved");
    } catch (error) {
      setSaveState("error");
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create essay draft.",
      );
    }
  }

  async function handleSaveNow() {
    if (!selectedDraft || !hasUnsavedChanges) return;
    setSaveState("saving");
    setErrorMessage("");
    try {
      await persistDraft(selectedDraft.id, fields);
      setSaveState("saved");
    } catch (error) {
      setSaveState("error");
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save essay changes.",
      );
    }
  }

  async function handleDelete() {
    if (!selectedDraft) return;
    if (!window.confirm(`Delete "${selectedDraft.title}"? This cannot be undone.`)) {
      return;
    }

    setIsDeleting(true);
    setErrorMessage("");
    try {
      if (hasUnsavedChanges) {
        await persistDraft(selectedDraft.id, fields);
      }
      await deleteEssayDraft(supabase, userId, selectedDraft.id);
      const remainingDrafts = drafts.filter(
        (draft) => draft.id !== selectedDraft.id,
      );
      const nextDraft = remainingDrafts[0] ?? null;
      setDrafts(remainingDrafts);
      activeDraftIdRef.current = nextDraft?.id ?? "";
      setSelectedDraftId(nextDraft?.id ?? "");
      setFields(nextDraft ? fieldsFromDraft(nextDraft) : emptyFields);
      setSaveState(nextDraft ? "saved" : "idle");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete essay draft.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  function restoreVersion(version: EssayDraftVersion) {
    updateField("title", version.title);
    updateField("prompt", version.prompt);
    updateField("content", version.content);
    updateField("university_id", version.university_id);
    updateField("essay_type", version.essay_type);
    updateField("status", version.status);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="border border-[#122023]/20 bg-[#e9e9e9] p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Your essays</h2>
            <p className="mt-1 text-xs text-slate-500">{drafts.length} saved</p>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            disabled={saveState === "saving" || isDeleting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#122023] px-3 py-2 text-xs font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:opacity-50"
          >
            <FilePlus2 size={14} />
            New essay
          </button>
        </div>
        {groupedDrafts.length ? (
          <nav aria-label="Essay drafts" className="space-y-4">
            {groupedDrafts.map(([groupName, groupDrafts]) => (
              <section key={groupName}>
                <h3 className="mb-1 truncate px-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {groupName}
                </h3>
                <ul className="space-y-1">
                  {groupDrafts.map((draft) => (
                    <li key={draft.id}>
                      <button
                        type="button"
                        onClick={() => void showDraft(draft)}
                        className={`block w-full rounded-xl px-3 py-3 text-left transition ${
                          selectedDraftId === draft.id
                            ? "bg-[#e1fcad] text-[#122023]"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex items-center gap-2 text-sm font-medium">
                          <FileText size={15} className="shrink-0" />
                          <span className="truncate">
                            {draft.title || "Untitled essay"}
                          </span>
                        </span>
                        <span className="mt-1 block pl-[23px] text-[10px] text-slate-500">
                          {draft.status} · Revision {draft.revision_number}
                        </span>
                        <span className="mt-1 block pl-[23px] text-[10px] text-slate-400">
                          Updated {formatDate(draft.updated_at.slice(0, 10))}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        ) : (
          <p className="rounded-xl bg-slate-50 px-3 py-4 text-xs leading-5 text-slate-500">
            Your private essay drafts will appear here.
          </p>
        )}
      </aside>

      <section className="min-w-0 border border-[#122023]/20 bg-[#e9e9e9] p-5 sm:p-7">
        {selectedDraft ? (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Private essay workspace
                </p>
                <p role="status" className="mt-1 text-xs text-slate-500">
                  {saveState === "saving"
                    ? "Saving changes…"
                    : saveState === "pending"
                      ? "Unsaved changes"
                      : saveState === "saved"
                        ? "All changes saved"
                        : saveState === "error"
                          ? "Autosave failed"
                          : "Autosave enabled"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting || saveState === "saving"}
                  aria-label="Delete selected essay"
                  className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                >
                  {isDeleting ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <Trash2 size={15} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleSaveNow}
                  disabled={!hasUnsavedChanges || saveState === "saving" || isDeleting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-3.5 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saveState === "saving" ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  Save now
                </button>
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {errorMessage}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-slate-600">
                Essay title
                <input
                  value={fields.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  maxLength={160}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                  placeholder="e.g. Personal statement"
                />
              </label>
              <label className="block text-xs font-medium text-slate-600">
                University
                <select
                  value={fields.university_id ?? ""}
                  onChange={(event) =>
                    updateField("university_id", event.target.value || null)
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                >
                  <option value="">Not linked to a university</option>
                  {universities.map((university) => (
                    <option key={university.id} value={university.id}>
                      {university.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-600">
                Essay type
                <select
                  value={fields.essay_type}
                  onChange={(event) => {
                    if (isEssayType(event.target.value)) {
                      updateField("essay_type", event.target.value);
                    }
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                >
                  {essayTypes.map((essayType) => (
                    <option key={essayType}>{essayType}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-slate-600">
                Status
                <select
                  value={fields.status}
                  onChange={(event) => {
                    if (isEssayStatus(event.target.value)) {
                      updateField("status", event.target.value);
                    }
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                >
                  <option>Draft</option>
                  <option>Completed</option>
                </select>
              </label>
            </div>

            <label className="mt-4 block text-xs font-medium text-slate-600">
              Prompt or application question
              <textarea
                value={fields.prompt}
                onChange={(event) => updateField("prompt", event.target.value)}
                rows={3}
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-6 text-slate-900 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="Paste the essay prompt here, if you have one."
              />
            </label>

            <label className="mt-4 block text-xs font-medium text-slate-600">
              Essay
              <textarea
                value={fields.content}
                onChange={(event) => updateField("content", event.target.value)}
                rows={18}
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3 py-3 text-sm leading-7 text-slate-800 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="Start writing your essay..."
              />
            </label>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
              <span>
                Revision {selectedDraft.revision_number} ·{" "}
                {isLoadingVersions ? "Loading history…" : `${versions.length} saved versions`}
              </span>
              <span>
                {wordCount} {wordCount === 1 ? "word" : "words"}
              </span>
            </div>

            <details className="mt-6 border-t border-[#122023]/15 pt-4">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-slate-800">
                <History size={15} />
                Version history
              </summary>
              {versionError && (
                <p role="alert" className="mt-3 text-xs text-red-700">
                  {versionError}
                </p>
              )}
              {versions.length ? (
                <ul className="mt-3 divide-y divide-[#122023]/10">
                  {versions.map((version) => (
                    <li
                      key={version.id}
                      className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800">
                          Revision {version.revision_number} ·{" "}
                          {formatDate(version.created_at.slice(0, 10))}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {version.title} · {version.essay_type} · {version.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => restoreVersion(version)}
                        className="shrink-0 self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-white sm:self-auto"
                      >
                        Restore revision
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-slate-500">
                  Earlier versions will be saved here after your first edit.
                </p>
              )}
            </details>
          </>
        ) : (
          <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
            <span className="grid size-12 place-items-center rounded-xl bg-[#e1fcad] text-[#122023]">
              <FileText size={21} />
            </span>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              Start an essay
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Organize your application writing by university and essay type.
              Changes autosave, and previous revisions stay private to your account.
            </p>
            <button
              type="button"
              onClick={handleCreate}
              disabled={saveState === "saving"}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:opacity-50"
            >
              <FilePlus2 size={15} />
              Create your first essay
            </button>
            {errorMessage && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {errorMessage}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
