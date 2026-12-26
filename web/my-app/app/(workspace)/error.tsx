"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";

export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
      <span className="mx-auto grid size-11 place-items-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle size={20} />
      </span>
      <h1 className="mt-4 text-lg font-semibold text-slate-950">
        We couldn’t load this page
      </h1>
      <p className="mt-2 break-words text-sm leading-6 text-slate-600">
        {error.message}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f]"
      >
        <RotateCw size={15} /> Try again
      </button>
    </div>
  );
}
