"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export function ProfileSettingsForm({
  userId,
  profile,
}: {
  userId: string;
  profile: Profile;
}) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("fullName") ?? "").trim();
    const country = String(formData.get("country") ?? "").trim();
    const citizenshipCountry = String(
      formData.get("citizenshipCountry") ?? "",
    ).trim();

    try {
      const { error } = await createClient()
        .from("profiles")
        .update({
          full_name: fullName,
          country: country || null,
          citizenship_country: citizenshipCountry || null,
        })
        .eq("id", userId)
        .select("id")
        .single();
      if (error) throw error;
      setSuccessMessage("Your profile has been updated.");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update your profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-sm font-semibold text-slate-900">Personal details</h2>
          <p className="mt-1 text-xs text-slate-500">
            Update the profile information associated with your account.
          </p>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-medium text-slate-600">
            Full name
            <input
              name="fullName"
              required
              minLength={2}
              defaultValue={profile.full_name}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Email address
            <input
              value={profile.email}
              readOnly
              className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500"
            />
          </label>
          <label className="text-xs font-medium text-slate-600 sm:col-span-2">
            Current country
            <input
              name="country"
              defaultValue={profile.country ?? ""}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
              placeholder="Country where you live"
            />
          </label>
          <label className="text-xs font-medium text-slate-600 sm:col-span-2">
            Country of citizenship
            <input
              name="citizenshipCountry"
              defaultValue={profile.citizenship_country ?? ""}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#122023] focus:ring-2 focus:ring-[#e1fcad]"
              placeholder="Country of citizenship"
            />
          </label>
        </div>
        {errorMessage && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p role="status" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#e1fcad] px-3 py-2.5 text-sm text-[#122023]">
            <CheckCircle2 size={15} /> {successMessage}
          </p>
        )}
        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f] disabled:opacity-60"
          >
            {isSaving && <LoaderCircle size={15} className="animate-spin" />}
            Save changes
          </button>
        </div>
      </form>

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Academic profile</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Update your intended major, academic level, GPA, countries, and budget.
          </p>
        </div>
        <Link
          href="/onboarding"
          className="shrink-0 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Edit academic details
        </Link>
      </section>
    </div>
  );
}
