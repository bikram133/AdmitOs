"use client";

import { useState } from "react";
import {
  AlertCircle,
  FilePlus2,
  FileText,
  LoaderCircle,
  Save,
  Trash2,
} from "lucide-react";
import {
  createEssayDraft,
  deleteEssayDraft,
  updateEssayDraft,
} from "@/lib/services/essay-service";
import { formatDate } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import type { EssayDraft } from "@/types/database";

export function EssayWorkspace({
  userId,
  initialDrafts,
}: {
  userId: string;
  initialDrafts: EssayDraft[];
}) {
  const [drafts, setDrafts] = useState(initialDrafts);
  const [selectedDraftId, setSelectedDraftId] = useState(initialDrafts[0]?.id ?? "");
  const [title, setTitle] = useState(initialDrafts[0]?.title ?? "");
  const [prompt, setPrompt] = useState(initialDrafts[0]?.prompt ?? "");
  const [content, setContent] = useState(initialDrafts[0]?.content ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const selectedDraft = drafts.find((draft) => draft.id === selectedDraftId) ?? null;
  const hasUnsavedChanges =
    selectedDraft !== null &&
    (title !== selectedDraft.title ||
      prompt !== selectedDraft.prompt ||
      content !== selectedDraft.content);
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const supabase = createClient();

  function showDraft(draft: EssayDraft) {
    if (
      draft.id !== selectedDraftId &&
      hasUnsavedChanges &&
      !window.confirm("Discard your unsaved changes and switch drafts?")
    ) {
      return;
    }

    setSelectedDraftId(draft.id);
    setTitle(draft.title);
    setPrompt(draft.prompt);
    setContent(draft.content);
    setErrorMessage("");
    setSavedMessage("");
  }

  async function handleCreate() {
    if (
      hasUnsavedChanges &&
      !window.confirm("Discard your unsaved changes and create a new draft?")
    ) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setSavedMessage("");
    try {
      const draft = await createEssayDraft(supabase, userId, {
        title: "Untitled essay",
        prompt: "",
        content: "",
      });
      setDrafts((current) => [draft, ...current]);
      setSelectedDraftId(draft.id);
      setTitle(draft.title);
      setPrompt(draft.prompt);
      setContent(draft.content);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create essay draft.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSave() {
    if (!selectedDraft) return;

    setIsSaving(true);
    setErrorMessage("");
    setSavedMessage("");
    try {
      const updatedDraft = await updateEssayDraft(supabase, userId, selectedDraft.id, {
        title: title.trim() || "Untitled essay",
        prompt,
        content,
      });
      setDrafts((current) =>
        current.map((draft) => (draft.id === updatedDraft.id ? updatedDraft : draft)),
      );
      setTitle(updatedDraft.title);
      setSavedMessage("Draft saved.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save essay draft.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedDraft) return;
    if (!window.confirm(`Delete "${selectedDraft.title}"? This cannot be undone.`)) {
      return;
    }

    setIsDeleting(true);
    setErrorMessage("");
    setSavedMessage("");
    try {
      await deleteEssayDraft(supabase, userId, selectedDraft.id);
      const remainingDrafts = drafts.filter((draft) => draft.id !== selectedDraft.id);
      setDrafts(remainingDrafts);
      const nextDraft = remainingDrafts[0] ?? null;
      setSelectedDraftId(nextDraft?.id ?? "");
      setTitle(nextDraft?.title ?? "");
      setPrompt(nextDraft?.prompt ?? "");
      setContent(nextDraft?.content ?? "");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete essay draft.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  function clearSavedMessage() {
    setSavedMessage("");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="border border-[#122023]/20 bg-[#e9e9e9] p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Your drafts</h2>
            <p className="mt-1 text-xs text-slate-500">{drafts.length} saved</p>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            disabled={isSaving || isDeleting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#122023] px-3 py-2 text-xs font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:opacity-50"
          >
            <FilePlus2 size={14} />
            New draft
          </button>
        </div>
        {drafts.length ? (
          <nav aria-label="Essay drafts" className="space-y-1">
            {drafts.map((draft) => (
              <button
                key={draft.id}
                type="button"
                onClick={() => showDraft(draft)}
                className={`block w-full rounded-xl px-3 py-3 text-left transition ${
                  selectedDraftId === draft.id
                    ? "bg-[#e1fcad] text-[#122023]"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <FileText size={15} className="shrink-0" />
                  <span className="truncate">{draft.title || "Untitled essay"}</span>
                </span>
                <span className="mt-1 block truncate pl-[23px] text-[11px] text-slate-500">
                  {draft.content.trim().slice(0, 60) || "No essay text yet"}
                </span>
                <span className="mt-1 block pl-[23px] text-[10px] text-slate-400">
                  Updated {formatDate(draft.updated_at.slice(0, 10))}
                </span>
              </button>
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
                <p className="mt-1 text-xs text-slate-500">
                  Changes are saved only when you choose Save draft.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting || isSaving}
                  aria-label="Delete selected draft"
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
                  onClick={handleSave}
                  disabled={!hasUnsavedChanges || isSaving || isDeleting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-3.5 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  {isSaving ? "Saving…" : "Save draft"}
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
            {savedMessage && (
              <p role="status" className="mb-4 text-xs font-medium text-emerald-700">
                {savedMessage}
              </p>
            )}

            <label className="block text-xs font-medium text-slate-600">
              Draft title
              <input
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  clearSavedMessage();
                }}
                maxLength={160}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="e.g. Personal statement"
              />
            </label>

            <label className="mt-4 block text-xs font-medium text-slate-600">
              Prompt or application question
              <textarea
                value={prompt}
                onChange={(event) => {
                  setPrompt(event.target.value);
                  clearSavedMessage();
                }}
                rows={3}
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm leading-6 text-slate-900 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="Paste the essay prompt here, if you have one."
              />
            </label>

            <label className="mt-4 block text-xs font-medium text-slate-600">
              Essay
              <textarea
                value={content}
                onChange={(event) => {
                  setContent(event.target.value);
                  clearSavedMessage();
                }}
                rows={18}
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3 py-3 text-sm leading-7 text-slate-800 outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                placeholder="Start writing your essay..."
              />
            </label>
            <p className="mt-2 text-right text-xs text-slate-400">
              {wordCount} {wordCount === 1 ? "word" : "words"}
            </p>
          </>
        ) : (
          <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
            <span className="grid size-12 place-items-center rounded-xl bg-[#e1fcad] text-[#122023]">
              <FileText size={21} />
            </span>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              Start an essay draft
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Keep personal statements and application responses together. Your drafts are
              private to your account.
            </p>
            <button
              type="button"
              onClick={handleCreate}
              disabled={isSaving}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:opacity-50"
            >
              <FilePlus2 size={15} />
              Create your first draft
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
