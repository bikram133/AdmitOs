"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import type { StudentProfile } from "@/types/database";
import { createClient } from "@/lib/supabase/client";

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#122023] focus:ring-4 focus:ring-[#e1fcad]";

export function OnboardingForm({
  userId,
  initialProfile,
}: {
  userId: string;
  initialProfile: StudentProfile | null;
}) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const gpaValue = String(formData.get("gpa") ?? "").trim();
    const budgetValue = String(formData.get("budget") ?? "").trim();
    const yearValue = String(formData.get("graduationYear") ?? "").trim();
    const payload = {
      user_id: userId,
      intended_major: String(formData.get("major") ?? "").trim() || null,
      academic_level: String(formData.get("academicLevel") ?? "") || null,
      gpa: gpaValue ? Number(gpaValue) : null,
      graduation_year: yearValue ? Number(yearValue) : null,
      target_countries: String(formData.get("countries") ?? "")
        .split(",")
        .map((country) => country.trim())
        .filter(Boolean),
      budget: budgetValue ? Number(budgetValue) : null,
      preferred_degree: String(formData.get("degree") ?? "") || null,
    };

    try {
      const { error } = await createClient()
        .from("student_profiles")
        .upsert(payload, { onConflict: "user_id" });
      if (error) throw error;
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save your profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#122023]">
          Your starting point
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Let’s personalize your workspace
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          A few details help you organize your search. You can update these any
          time in settings.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Intended major
            <input
              name="major"
              defaultValue={initialProfile?.intended_major ?? ""}
              className={fieldClass}
              placeholder="e.g. Computer science"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Current academic level
            <select
              name="academicLevel"
              defaultValue={initialProfile?.academic_level ?? ""}
              className={fieldClass}
            >
              <option value="">Select a level</option>
              <option>High school</option>
              <option>Undergraduate</option>
              <option>Graduate</option>
              <option>Other</option>
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            GPA (4.0 scale)
            <input
              name="gpa"
              type="number"
              min="0"
              max="4"
              step="0.01"
              defaultValue={initialProfile?.gpa ?? ""}
              className={fieldClass}
              placeholder="Optional"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Expected graduation year
            <input
              name="graduationYear"
              type="number"
              min="1900"
              max="2200"
              defaultValue={initialProfile?.graduation_year ?? ""}
              className={fieldClass}
              placeholder="e.g. 2027"
            />
          </label>
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Countries you’re considering
            <input
              name="countries"
              defaultValue={initialProfile?.target_countries.join(", ") ?? ""}
              className={fieldClass}
              placeholder="United States, Canada, United Kingdom"
            />
            <span className="mt-1 block text-xs font-normal text-slate-400">
              Separate countries with commas.
            </span>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Annual budget
            <input
              name="budget"
              type="number"
              min="0"
              step="100"
              defaultValue={initialProfile?.budget ?? ""}
              className={fieldClass}
              placeholder="Optional"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Preferred degree
            <select
              name="degree"
              defaultValue={initialProfile?.preferred_degree ?? ""}
              className={fieldClass}
            >
              <option value="">Select a degree</option>
              <option>Bachelor’s</option>
              <option>Master’s</option>
              <option>Doctorate</option>
              <option>Certificate</option>
              <option>Undecided</option>
            </select>
          </label>
        </div>

        {errorMessage && (
          <p role="alert" className="mt-5 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {errorMessage}
          </p>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <p className="text-xs text-slate-500">You can skip fields you’re not sure about.</p>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] transition hover:bg-[#1e1e1f] disabled:opacity-60"
          >
            {isSaving ? <LoaderCircle size={16} className="animate-spin" /> : null}
            Save and continue <ArrowRight size={15} />
          </button>
        </div>
      </form>
    </div>
  );
}
