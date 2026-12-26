"use client";

import { Bookmark, Check, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { setScholarshipSaved } from "@/lib/services/scholarship-service";
import { setUniversitySaved } from "@/lib/services/university-service";
import { createClient } from "@/lib/supabase/client";

export function SaveOpportunityButton({
  kind,
  itemId,
  userId,
  initialSaved,
}: {
  kind: "university" | "scholarship";
  itemId: string;
  userId: string;
  initialSaved: boolean;
}) {
  const [isSaved, setIsSaved] = useState(initialSaved);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function toggleSaved() {
    setIsSaving(true);
    setErrorMessage("");
    try {
      const client = createClient();
      const nextState = !isSaved;
      if (kind === "university") {
        await setUniversitySaved(client, userId, itemId, nextState);
      } else {
        await setScholarshipSaved(client, userId, itemId, nextState);
      }
      setIsSaved(nextState);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update saved item.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggleSaved}
        disabled={isSaving}
        aria-pressed={isSaved}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition disabled:opacity-60 ${
          isSaved
            ? "border-[#122023] bg-[#e1fcad] text-[#122023]"
            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        {isSaving ? (
          <LoaderCircle size={14} className="animate-spin" />
        ) : isSaved ? (
          <Check size={14} />
        ) : (
          <Bookmark size={14} />
        )}
        {isSaved ? "Saved" : "Save"}
      </button>
      {errorMessage && (
        <p role="alert" className="mt-1 max-w-48 text-xs text-red-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
