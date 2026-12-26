"use client";

import { ChangeEvent, useRef, useState } from "react";
import {
  AlertCircle,
  Download,
  FileText,
  LoaderCircle,
  Trash2,
  Upload,
} from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import {
  createDocumentLink,
  deleteDocument,
  uploadDocument,
} from "@/lib/services/document-service";
import { formatDate } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { isDocumentType, type Document, type DocumentType } from "@/types/database";

const categories: DocumentType[] = [
  "Resume",
  "Essay",
  "Transcript",
  "Certificate",
  "Recommendation",
  "Other",
];

export function DocumentManager({
  userId,
  initialDocuments,
}: {
  userId: string;
  initialDocuments: Document[];
}) {
  const [documents, setDocuments] = useState(initialDocuments);
  const [category, setCategory] = useState<DocumentType>("Other");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setErrorMessage("");
    setSelectedFile(event.target.files?.[0] ?? null);
  }

  async function handleUpload() {
    if (!selectedFile) {
      setErrorMessage("Choose a file before uploading.");
      return;
    }
    setIsUploading(true);
    setErrorMessage("");
    try {
      const document = await uploadDocument(
        supabase,
        userId,
        selectedFile,
        category,
      );
      setDocuments((current) => [document, ...current]);
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to upload document.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function handleOpen(document: Document) {
    setBusyId(document.id);
    setErrorMessage("");
    try {
      const signedUrl = await createDocumentLink(supabase, document.storage_path);
      window.location.assign(signedUrl);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to open document.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete(document: Document) {
    if (!window.confirm(`Delete “${document.file_name}”? This cannot be undone.`)) return;
    setBusyId(document.id);
    setErrorMessage("");
    try {
      await deleteDocument(supabase, userId, document);
      setDocuments((current) => current.filter((item) => item.id !== document.id));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete document.",
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <section className="mb-6 border border-[#122023]/20 bg-[#e9e9e9] p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-900">Upload a document</h2>
          <p className="mt-1 text-xs text-slate-500">
            Private to your account. PDF, DOC, DOCX, JPG, PNG, or TXT · 10 MB max.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-xs font-medium text-slate-600">
            File
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
              onChange={handleFileChange}
              className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700"
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Category
            <select
              value={category}
              onChange={(event) =>
                isDocumentType(event.target.value) && setCategory(event.target.value)
              }
              className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm sm:min-w-44"
            >
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <button
            type="button"
            onClick={handleUpload}
            disabled={isUploading || !selectedFile}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Upload size={15} />
            )}
            {isUploading ? "Uploading…" : "Upload"}
          </button>
        </div>
        {selectedFile && (
          <p className="mt-2 text-xs text-slate-500">
            Selected: {selectedFile.name} · {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
          </p>
        )}
      </section>

      {errorMessage && (
        <p role="alert" className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {errorMessage}
        </p>
      )}

      {!documents.length ? (
        <EmptyState
          icon={FileText}
          title="No documents stored"
          description="Upload resumes, essays, transcripts, certificates, and recommendation documents. Only you can access your files."
        />
      ) : (
        <div className="overflow-hidden border border-[#122023]/20 bg-[#e9e9e9]">
          <div className="hidden grid-cols-[minmax(0,1fr)_150px_130px_90px] gap-4 border-b border-slate-100 px-5 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400 sm:grid">
            <span>Document</span><span>Category</span><span>Added</span><span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-slate-100">
            {documents.map((document) => (
              <div
                key={document.id}
                className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_150px_130px_90px] sm:items-center sm:gap-4 sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#e1fcad] text-[#122023]">
                    <FileText size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{document.file_name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{document.file_type || "File"}</p>
                  </div>
                </div>
                <span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                  {document.document_type}
                </span>
                <span className="text-xs text-slate-500">{formatDate(document.created_at.slice(0, 10))}</span>
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpen(document)}
                    disabled={busyId === document.id}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    aria-label={`Open ${document.file_name}`}
                  >
                    {busyId === document.id ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Download size={15} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(document)}
                    disabled={busyId === document.id}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${document.file_name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
