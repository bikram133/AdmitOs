"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";

export type ProfileEntry = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  values: Record<string, string>;
};

export type ProfileEntryField = {
  name: string;
  label: string;
  type?: "text" | "url" | "date" | "number" | "textarea";
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: string }[];
};

export function ProfileEntryCollection({
  title,
  description,
  fields,
  initialEntries,
  onSave,
  onDelete,
}: {
  title: string;
  description: string;
  fields: ProfileEntryField[];
  initialEntries: ProfileEntry[];
  onSave: (values: Record<string, string>, entryId?: string) => Promise<ProfileEntry>;
  onDelete: (entryId: string) => Promise<void>;
}) {
  const [entries, setEntries] = useState(initialEntries);
  const [editingEntry, setEditingEntry] = useState<ProfileEntry | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  function startCreate() {
    setEditingEntry(null);
    setErrorMessage("");
    setIsFormOpen(true);
  }

  function startEdit(entry: ProfileEntry) {
    setEditingEntry(entry);
    setErrorMessage("");
    setIsFormOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      fields.map((field) => [
        field.name,
        String(formData.get(field.name) ?? "").trim(),
      ]),
    );
    setIsSaving(true);
    setErrorMessage("");
    try {
      const savedEntry = await onSave(values, editingEntry?.id);
      setEntries((current) =>
        editingEntry
          ? current.map((entry) => (entry.id === savedEntry.id ? savedEntry : entry))
          : [savedEntry, ...current],
      );
      setEditingEntry(null);
      setIsFormOpen(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : `Unable to save ${title.toLowerCase()}.`,
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(entry: ProfileEntry) {
    if (!window.confirm(`Delete “${entry.title}”? This cannot be undone.`)) return;
    setBusyId(entry.id);
    setErrorMessage("");
    try {
      await onDelete(entry.id);
      setEntries((current) => current.filter((item) => item.id !== entry.id));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : `Unable to delete ${title.toLowerCase()}.`,
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#122023] px-3 py-2 text-xs font-medium text-[#e9e9e9] hover:bg-[#1e1e1f]"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">
              {editingEntry ? `Edit ${title.toLowerCase()}` : `Add ${title.toLowerCase()}`}
            </h3>
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                setEditingEntry(null);
              }}
              aria-label="Close form"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-800"
            >
              <X size={16} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <label
                key={field.name}
                className={`text-xs font-medium text-slate-600 ${
                  field.type === "textarea" ? "sm:col-span-2" : ""
                }`}
              >
                {field.label}
                {field.options ? (
                  <select
                    name={field.name}
                    required={field.required}
                    defaultValue={editingEntry?.values[field.name] ?? ""}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                  >
                    <option value="">Select</option>
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    name={field.name}
                    required={field.required}
                    rows={3}
                    defaultValue={editingEntry?.values[field.name] ?? ""}
                    className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                  />
                ) : (
                  <input
                    name={field.name}
                    type={field.type ?? "text"}
                    required={field.required}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    defaultValue={editingEntry?.values[field.name] ?? ""}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
                  />
                )}
              </label>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-3.5 py-2 text-xs font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:opacity-60"
            >
              {isSaving && <LoaderCircle size={14} className="animate-spin" />}
              Save entry
            </button>
          </div>
        </form>
      )}

      {entries.length ? (
        <ul className="mt-5 divide-y divide-slate-100">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900">{entry.title}</p>
                {entry.subtitle && (
                  <p className="mt-0.5 text-xs text-slate-500">{entry.subtitle}</p>
                )}
                {entry.description && (
                  <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                    {entry.description}
                  </p>
                )}
              </div>
              <div className="flex shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(entry)}
                  aria-label={`Edit ${entry.title}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(entry)}
                  disabled={busyId === entry.id}
                  aria-label={`Delete ${entry.title}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60"
                >
                  {busyId === entry.id ? (
                    <LoaderCircle size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        !isFormOpen && (
          <p className="mt-5 rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
            Nothing added yet.
          </p>
        )
      )}
    </section>
  );
}
