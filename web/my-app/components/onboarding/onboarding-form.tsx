"use client";

import { FormEvent, useMemo, useState } from "react";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { ProjectManager } from "@/components/projects/project-manager";
import {
  ProfileEntryCollection,
  type ProfileEntry,
  type ProfileEntryField,
} from "@/components/onboarding/profile-entry-collection";
import { createClient } from "@/lib/supabase/client";
import { getSafeExternalUrl } from "@/lib/utils";
import type { Database, Project, StudentProfile } from "@/types/database";

type UserProfile = Database["public"]["Tables"]["profiles"]["Row"];
type Activity = Database["public"]["Tables"]["extracurricular_activities"]["Row"];
type Award = Database["public"]["Tables"]["awards"]["Row"];
type ResearchExperience =
  Database["public"]["Tables"]["research_experience"]["Row"];

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#122023] focus:ring-4 focus:ring-[#e1fcad]";

const activityFields: ProfileEntryField[] = [
  { name: "activity_name", label: "Activity name", required: true },
  { name: "organization", label: "Organization" },
  { name: "position", label: "Position or role" },
  { name: "hours_per_week", label: "Hours per week", type: "number", min: 0, max: 168, step: 0.5 },
  { name: "start_date", label: "Start date", type: "date" },
  { name: "end_date", label: "End date", type: "date" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "achievements", label: "Achievements", type: "textarea" },
];

const awardFields: ProfileEntryField[] = [
  { name: "award_name", label: "Award name", required: true },
  { name: "issuing_organization", label: "Issuing organization" },
  {
    name: "level",
    label: "Award level",
    options: [
      { value: "School", label: "School" },
      { value: "National", label: "National" },
      { value: "International", label: "International" },
    ],
  },
  { name: "year", label: "Year", type: "number", min: 1900, max: 2200, step: 1 },
  { name: "description", label: "Description", type: "textarea" },
];

const researchFields: ProfileEntryField[] = [
  { name: "title", label: "Research title", required: true },
  { name: "research_area", label: "Research area" },
  {
    name: "publication_status",
    label: "Publication status",
    options: [
      { value: "In progress", label: "In progress" },
      { value: "Submitted", label: "Submitted" },
      { value: "Under review", label: "Under review" },
      { value: "Published", label: "Published" },
      { value: "Not published", label: "Not published" },
    ],
  },
  { name: "publication_url", label: "Publication URL", type: "url" },
  { name: "description", label: "Description", type: "textarea" },
];

function activityEntry(activity: Activity): ProfileEntry {
  return {
    id: activity.id,
    title: activity.activity_name,
    subtitle: [activity.position, activity.organization].filter(Boolean).join(" · "),
    description: activity.description || activity.achievements || "",
    values: {
      activity_name: activity.activity_name,
      organization: activity.organization ?? "",
      position: activity.position ?? "",
      description: activity.description,
      start_date: activity.start_date ?? "",
      end_date: activity.end_date ?? "",
      hours_per_week:
        activity.hours_per_week === null ? "" : String(activity.hours_per_week),
      achievements: activity.achievements ?? "",
    },
  };
}

function awardEntry(award: Award): ProfileEntry {
  return {
    id: award.id,
    title: award.award_name,
    subtitle: [award.level, award.issuing_organization, award.year]
      .filter(Boolean)
      .join(" · "),
    description: award.description,
    values: {
      award_name: award.award_name,
      issuing_organization: award.issuing_organization ?? "",
      level: award.level ?? "",
      year: award.year === null ? "" : String(award.year),
      description: award.description,
    },
  };
}

function researchEntry(research: ResearchExperience): ProfileEntry {
  return {
    id: research.id,
    title: research.title,
    subtitle: [research.research_area, research.publication_status]
      .filter(Boolean)
      .join(" · "),
    description: research.description,
    values: {
      title: research.title,
      research_area: research.research_area ?? "",
      publication_status: research.publication_status ?? "",
      publication_url: research.publication_url ?? "",
      description: research.description,
    },
  };
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function parseAwardLevel(value: string): Award["level"] {
  if (!value) return null;
  if (value === "School" || value === "National" || value === "International") {
    return value;
  }
  throw new Error("Choose a valid award level.");
}

export function OnboardingForm({
  userId,
  profile,
  initialProfile,
  initialActivities,
  initialAwards,
  initialResearch,
  initialProjects,
}: {
  userId: string;
  profile: UserProfile;
  initialProfile: StudentProfile | null;
  initialActivities: Activity[];
  initialAwards: Award[];
  initialResearch: ResearchExperience[];
  initialProjects: Project[];
}) {
  const supabase = useMemo(() => createClient(), []);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [gpaScale, setGpaScale] = useState(initialProfile?.gpa_scale ?? 4);
  const activities = useMemo(() => initialActivities.map(activityEntry), [initialActivities]);
  const awards = useMemo(() => initialAwards.map(awardEntry), [initialAwards]);
  const research = useMemo(() => initialResearch.map(researchEntry), [initialResearch]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("fullName") ?? "").trim();
    const currentCountry = String(formData.get("currentCountry") ?? "").trim();
    const citizenshipCountry = String(
      formData.get("citizenshipCountry") ?? "",
    ).trim();
    const gpaValue = String(formData.get("gpa") ?? "").trim();
    const gpaScale = Number(formData.get("gpaScale") ?? 4);
    const gpa = parseOptionalNumber(gpaValue);
    const academicPercentage = parseOptionalNumber(
      String(formData.get("academicPercentage") ?? ""),
    );
    const admissionYear = parseOptionalNumber(
      String(formData.get("admissionYear") ?? ""),
    );
    const graduationYear = parseOptionalNumber(
      String(formData.get("graduationYear") ?? ""),
    );
    const budget = parseOptionalNumber(String(formData.get("budget") ?? ""));
    const satScore = parseOptionalNumber(String(formData.get("satScore") ?? ""));
    const actScore = parseOptionalNumber(String(formData.get("actScore") ?? ""));
    const ieltsScore = parseOptionalNumber(
      String(formData.get("ieltsScore") ?? ""),
    );
    const toeflScore = parseOptionalNumber(
      String(formData.get("toeflScore") ?? ""),
    );

    if (fullName.length < 2) {
      setErrorMessage("Enter your full name.");
      return;
    }
    if (![4, 5, 10, 100].includes(gpaScale)) {
      setErrorMessage("Choose a supported GPA scale.");
      return;
    }
    if (gpa !== null && (!Number.isFinite(gpa) || gpa < 0 || gpa > gpaScale)) {
      setErrorMessage(`GPA must be between 0 and ${gpaScale}.`);
      return;
    }
    if (
      academicPercentage !== null &&
      (!Number.isFinite(academicPercentage) ||
        academicPercentage < 0 ||
        academicPercentage > 100)
    ) {
      setErrorMessage("Academic percentage must be between 0 and 100.");
      return;
    }
    if (
      admissionYear !== null &&
      (!Number.isInteger(admissionYear) ||
        admissionYear < 1900 ||
        admissionYear > 2200)
    ) {
      setErrorMessage("Enter a valid intended admission year.");
      return;
    }
    if (
      graduationYear !== null &&
      (!Number.isInteger(graduationYear) ||
        graduationYear < 1900 ||
        graduationYear > 2200)
    ) {
      setErrorMessage("Enter a valid graduation year.");
      return;
    }
    if (budget !== null && (!Number.isFinite(budget) || budget < 0)) {
      setErrorMessage("Annual budget must be zero or more.");
      return;
    }
    if (
      satScore !== null &&
      (!Number.isInteger(satScore) || satScore < 400 || satScore > 1600)
    ) {
      setErrorMessage("SAT score must be between 400 and 1600.");
      return;
    }
    if (
      actScore !== null &&
      (!Number.isInteger(actScore) || actScore < 1 || actScore > 36)
    ) {
      setErrorMessage("ACT score must be between 1 and 36.");
      return;
    }
    if (
      ieltsScore !== null &&
      (!Number.isFinite(ieltsScore) || ieltsScore < 0 || ieltsScore > 9)
    ) {
      setErrorMessage("IELTS score must be between 0 and 9.");
      return;
    }
    if (
      toeflScore !== null &&
      (!Number.isInteger(toeflScore) || toeflScore < 0 || toeflScore > 120)
    ) {
      setErrorMessage("TOEFL score must be between 0 and 120.");
      return;
    }

    setIsSaving(true);
    try {
      const { error: personalError } = await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          country: currentCountry || null,
          citizenship_country: citizenshipCountry || null,
        })
        .eq("id", userId)
        .select("id")
        .single();
      if (personalError) throw personalError;

      const { error: academicError } = await supabase
        .from("student_profiles")
        .upsert(
          {
            user_id: userId,
            intended_major:
              String(formData.get("major") ?? "").trim() || null,
            academic_level:
              String(formData.get("academicLevel") ?? "") || null,
            school_name:
              String(formData.get("schoolName") ?? "").trim() || null,
            admission_year: admissionYear,
            gpa:
              gpa === null
                ? null
                : Number(((gpa / gpaScale) * 4).toFixed(2)),
            gpa_scale: gpaScale,
            academic_percentage: academicPercentage,
            sat_score: satScore,
            act_score: actScore,
            ielts_score: ieltsScore,
            toefl_score: toeflScore,
            graduation_year: graduationYear,
            target_countries: String(formData.get("countries") ?? "")
              .split(",")
              .map((country) => country.trim())
              .filter(Boolean),
            budget,
            preferred_degree:
              String(formData.get("degree") ?? "") || null,
          },
          { onConflict: "user_id" },
        );
      if (academicError) throw academicError;
      setSuccessMessage("Your student profile has been saved.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save your profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function saveActivity(values: Record<string, string>, entryId?: string) {
    const hours = parseOptionalNumber(values.hours_per_week ?? "");
    if (
      hours !== null &&
      (!Number.isFinite(hours) || hours < 0 || hours > 168)
    ) {
      throw new Error("Hours per week must be between 0 and 168.");
    }
    if (
      values.start_date &&
      values.end_date &&
      values.end_date < values.start_date
    ) {
      throw new Error("End date must be on or after the start date.");
    }
    const payload = {
      activity_name: values.activity_name.trim(),
      organization: values.organization.trim() || null,
      position: values.position.trim() || null,
      description: values.description.trim(),
      start_date: values.start_date || null,
      end_date: values.end_date || null,
      hours_per_week: hours,
      achievements: values.achievements.trim() || null,
    };
    const result = entryId
      ? await supabase
          .from("extracurricular_activities")
          .update(payload)
          .eq("id", entryId)
          .eq("user_id", userId)
          .select("*")
          .single()
      : await supabase
          .from("extracurricular_activities")
          .insert({ ...payload, user_id: userId })
          .select("*")
          .single();
    if (result.error) {
      throw new Error(`Unable to save activity: ${result.error.message}`);
    }
    return activityEntry(result.data);
  }

  async function deleteActivity(entryId: string) {
    const { error } = await supabase
      .from("extracurricular_activities")
      .delete()
      .eq("id", entryId)
      .eq("user_id", userId)
      .select("id")
      .single();
    if (error) throw new Error(`Unable to delete activity: ${error.message}`);
  }

  async function saveAward(values: Record<string, string>, entryId?: string) {
    const year = parseOptionalNumber(values.year ?? "");
    if (
      year !== null &&
      (!Number.isInteger(year) || year < 1900 || year > 2200)
    ) {
      throw new Error("Enter a valid award year.");
    }
    const payload = {
      award_name: values.award_name.trim(),
      issuing_organization: values.issuing_organization.trim() || null,
      level: parseAwardLevel(values.level),
      year,
      description: values.description.trim(),
    };
    const result = entryId
      ? await supabase
          .from("awards")
          .update(payload)
          .eq("id", entryId)
          .eq("user_id", userId)
          .select("*")
          .single()
      : await supabase
          .from("awards")
          .insert({ ...payload, user_id: userId })
          .select("*")
          .single();
    if (result.error) {
      throw new Error(`Unable to save award: ${result.error.message}`);
    }
    return awardEntry(result.data);
  }

  async function deleteAward(entryId: string) {
    const { error } = await supabase
      .from("awards")
      .delete()
      .eq("id", entryId)
      .eq("user_id", userId)
      .select("id")
      .single();
    if (error) throw new Error(`Unable to delete award: ${error.message}`);
  }

  async function saveResearch(
    values: Record<string, string>,
    entryId?: string,
  ) {
    const rawUrl = values.publication_url.trim();
    const publicationUrl = getSafeExternalUrl(rawUrl);
    if (rawUrl && !publicationUrl) {
      throw new Error("Enter a valid http or https publication URL.");
    }
    const payload = {
      title: values.title.trim(),
      research_area: values.research_area.trim() || null,
      publication_status: values.publication_status || null,
      publication_url: publicationUrl,
      description: values.description.trim(),
    };
    const result = entryId
      ? await supabase
          .from("research_experience")
          .update(payload)
          .eq("id", entryId)
          .eq("user_id", userId)
          .select("*")
          .single()
      : await supabase
          .from("research_experience")
          .insert({ ...payload, user_id: userId })
          .select("*")
          .single();
    if (result.error) {
      throw new Error(`Unable to save research: ${result.error.message}`);
    }
    return researchEntry(result.data);
  }

  async function deleteResearch(entryId: string) {
    const { error } = await supabase
      .from("research_experience")
      .delete()
      .eq("id", entryId)
      .eq("user_id", userId)
      .select("id")
      .single();
    if (error) throw new Error(`Unable to delete research: ${error.message}`);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#122023]">
          Your workspace
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Student profile
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Keep your academic background and experience in one place. You can
          update these details as your application plans change.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <section>
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Personal information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Basic information used across your workspace.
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
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Email address
              <input
                value={profile.email}
                readOnly
                className={`${fieldClass} cursor-not-allowed bg-slate-50 text-slate-500`}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Current country
              <input
                name="currentCountry"
                defaultValue={profile.country ?? ""}
                className={fieldClass}
                placeholder="Where you currently live"
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Country of citizenship
              <input
                name="citizenshipCountry"
                defaultValue={profile.citizenship_country ?? ""}
                className={fieldClass}
                placeholder="Your citizenship"
              />
            </label>
          </div>
        </section>

        <section className="mt-7">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Academic information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Scores are optional. GPA is saved in a normalized 4.0 format for
              compatibility with the Chance Me workspace.
            </p>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-600">
              Education level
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
            <label className="text-xs font-medium text-slate-600">
              School name
              <input
                name="schoolName"
                defaultValue={initialProfile?.school_name ?? ""}
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Intended major
              <input
                name="major"
                defaultValue={initialProfile?.intended_major ?? ""}
                className={fieldClass}
                placeholder="e.g. Computer science"
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Intended admission year
              <input
                name="admissionYear"
                type="number"
                min="1900"
                max="2200"
                step="1"
                defaultValue={initialProfile?.admission_year ?? ""}
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              GPA
              <input
                name="gpa"
                type="number"
                min="0"
                max={gpaScale}
                step="0.01"
                defaultValue={
                  initialProfile?.gpa === null || initialProfile?.gpa === undefined
                    ? ""
                    : Number(
                        (initialProfile.gpa / 4) *
                          (initialProfile.gpa_scale ?? 4),
                      ).toFixed(2)
                }
                className={fieldClass}
                placeholder="Optional"
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              GPA scale
              <select
                name="gpaScale"
                value={gpaScale}
                onChange={(event) => setGpaScale(Number(event.target.value))}
                className={fieldClass}
              >
                <option value="4">4.0</option>
                <option value="5">5.0</option>
                <option value="10">10.0</option>
                <option value="100">100</option>
              </select>
            </label>
            <label className="text-xs font-medium text-slate-600">
              Academic percentage
              <input
                name="academicPercentage"
                type="number"
                min="0"
                max="100"
                step="0.01"
                defaultValue={initialProfile?.academic_percentage ?? ""}
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Graduation year
              <input
                name="graduationYear"
                type="number"
                min="1900"
                max="2200"
                step="1"
                defaultValue={initialProfile?.graduation_year ?? ""}
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              SAT score
              <input
                name="satScore"
                type="number"
                min="400"
                max="1600"
                step="1"
                defaultValue={initialProfile?.sat_score ?? ""}
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              ACT score
              <input
                name="actScore"
                type="number"
                min="1"
                max="36"
                step="1"
                defaultValue={initialProfile?.act_score ?? ""}
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              IELTS score
              <input
                name="ieltsScore"
                type="number"
                min="0"
                max="9"
                step="0.5"
                defaultValue={initialProfile?.ielts_score ?? ""}
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              TOEFL score
              <input
                name="toeflScore"
                type="number"
                min="0"
                max="120"
                step="1"
                defaultValue={initialProfile?.toefl_score ?? ""}
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600 sm:col-span-2">
              Countries you’re considering
              <input
                name="countries"
                defaultValue={initialProfile?.target_countries.join(", ") ?? ""}
                className={fieldClass}
                placeholder="United States, Canada, United Kingdom"
              />
              <span className="mt-1 block font-normal text-slate-400">
                Separate countries with commas.
              </span>
            </label>
            <label className="text-xs font-medium text-slate-600">
              Annual budget
              <input
                name="budget"
                type="number"
                min="0"
                step="100"
                defaultValue={initialProfile?.budget ?? ""}
                className={fieldClass}
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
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
        </section>

        {errorMessage && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700"
          >
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p
            role="status"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#e1fcad] px-3 py-2.5 text-sm text-[#122023]"
          >
            <CheckCircle2 size={15} /> {successMessage}
          </p>
        )}
        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] transition hover:bg-[#1e1e1f] disabled:opacity-60"
          >
            {isSaving && <LoaderCircle size={15} className="animate-spin" />}
            Save profile
          </button>
        </div>
      </form>

      <ProfileEntryCollection
        title="Extracurricular activities"
        description="Record activities, roles, time commitment, and achievements."
        fields={activityFields}
        initialEntries={activities}
        onSave={saveActivity}
        onDelete={deleteActivity}
      />
      <ProfileEntryCollection
        title="Awards"
        description="Keep school, national, and international recognition together."
        fields={awardFields}
        initialEntries={awards}
        onSave={saveAward}
        onDelete={deleteAward}
      />
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-sm font-semibold text-slate-900">Projects</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Add projects and links to work you want to reference in applications.
          </p>
        </div>
        <ProjectManager userId={userId} initialProjects={initialProjects} />
      </section>
      <ProfileEntryCollection
        title="Research experience"
        description="Track research areas and publication details."
        fields={researchFields}
        initialEntries={research}
        onSave={saveResearch}
        onDelete={deleteResearch}
      />
    </div>
  );
}
