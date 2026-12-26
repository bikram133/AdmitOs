"use client";

import { FormEvent, useState } from "react";
import {
  MessageSquareText,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";

const suggestedQuestions = [
  "How should I organize my college application timeline?",
  "What should I consider when comparing universities?",
  "How can I prepare for an admissions interview?",
];

export function AssistantPanel() {
  const [draft, setDraft] = useState("");

  function startNewConversation() {
    setDraft("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <section className="overflow-hidden border border-[#122023]/20 bg-white">
      <header className="flex items-center justify-between gap-4 border-b border-[#122023]/15 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-[#e1fcad] text-[#122023]">
            <Sparkles size={18} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Application assistant
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              AI integration not configured
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={startNewConversation}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">New conversation</span>
          <span className="sm:hidden">New</span>
        </button>
      </header>

      <p
        role="status"
        className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900 sm:px-6"
      >
        This assistant is not connected to an AI service. Your draft stays on
        this page and is not sent or answered.
      </p>

      <div
        className="flex min-h-[300px] flex-col items-center justify-center px-5 py-10 text-center sm:min-h-[360px]"
        aria-live="polite"
      >
        <span className="grid size-12 place-items-center rounded-full bg-slate-100 text-slate-500">
          <MessageSquareText size={21} />
        </span>
        <h3 className="mt-4 text-sm font-semibold text-slate-800">
          Your conversation will appear here
        </h3>
        <p className="mt-2 max-w-md text-xs leading-5 text-slate-500">
          No messages have been sent. Connect an AI provider before enabling
          responses or conversation history.
        </p>

        <div className="mt-7 w-full max-w-xl">
          <p className="mb-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Suggested questions
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {suggestedQuestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => setDraft(question)}
                className="rounded-full border border-slate-200 px-3 py-2 text-left text-xs text-slate-600 transition hover:border-[#122023]/40 hover:bg-slate-50"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-[#122023]/15 bg-slate-50 p-4 sm:px-6"
      >
        <label htmlFor="assistant-draft" className="sr-only">
          Draft a question for the assistant
        </label>
        <div className="flex items-end gap-2">
          <textarea
            id="assistant-draft"
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Draft a question…"
            className="max-h-36 min-h-12 flex-1 resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
          />
          <button
            type="submit"
            disabled
            aria-label="Send message (AI not configured)"
            title="AI integration is not configured"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[#122023] px-3.5 text-sm font-medium text-white opacity-50"
          >
            <Send size={15} />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
        <p className="mt-2 text-[11px] text-slate-400">
          Sending is disabled until an AI provider is configured.
        </p>
      </form>
    </section>
  );
}
