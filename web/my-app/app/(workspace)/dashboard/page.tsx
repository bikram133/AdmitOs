import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Circle,
  FileText,
  GraduationCap,
  Plus,
  UserRound,
} from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { getDashboardData } from "@/lib/services/dashboard-service";
import { getStudentProfileProgress } from "@/lib/services/student-profile-progress";
import { formatDate } from "@/lib/utils";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [profileProgress, dashboard] = await Promise.all([
    getStudentProfileProgress(supabase, user.id),
    getDashboardData(supabase, user.id),
  ]);

  const firstName =
    profileProgress.fullName.trim().split(/\s+/)[0] ||
    user.user_metadata.full_name?.toString().trim().split(/\s+/)[0] ||
    "there";

  const metrics = [
    {
      label: "Applications",
      value: dashboard.applicationCount,
      icon: BookOpenCheck,
      href: "/applications",
    },
    {
      label: "Saved universities",
      value: dashboard.savedUniversityCount,
      icon: GraduationCap,
      href: "/universities",
    },
    {
      label: "Saved scholarships",
      value: dashboard.savedScholarshipCount,
      icon: Award,
      href: "/scholarships",
    },
    {
      label: "Upcoming deadlines",
      value: dashboard.upcomingDeadlineCount,
      icon: CalendarDays,
      href: "/applications",
    },
  ];

  return (
    <>
      <PageHeading
        eyebrow="Your dashboard"
        title={`Good to see you, ${firstName}`}
        description="Here’s an overview of your college application journey."
        action={
          <Link
            href="/applications"
            className="inline-flex items-center gap-2 rounded-lg bg-[#122023] px-3.5 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f]"
          >
            <Plus size={16} /> New application
          </Link>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="rounded-lg border border-[#122023]/20 bg-[#e9e9e9] p-4 transition hover:border-[#122023]/50"
          >
            <div className="flex items-center justify-between">
              <span className="grid size-9 place-items-center rounded-lg bg-[#e1fcad] text-[#122023]">
                <Icon size={17} />
              </span>
              <ArrowRight size={15} className="text-[#122023]/40" />
            </div>
            <p className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">
              {value}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">{label}</p>
          </Link>
        ))}
      </section>

      <section className="mt-5 rounded-lg border border-[#122023]/20 bg-[#e9e9e9] p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#e1fcad] text-[#122023]">
              <UserRound size={18} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Student profile
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {profileProgress.completed} of {profileProgress.total} profile
                sections filled in
              </p>
            </div>
          </div>
          <div className="flex-1 lg:max-w-2xl">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">Profile progress</span>
              <span className="font-semibold text-slate-900">
                {profileProgress.percent}%
              </span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-white"
              role="progressbar"
              aria-valuenow={profileProgress.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Student profile completion"
            >
              <div
                className="h-full rounded-full bg-[#122023] transition-all"
                style={{ width: `${profileProgress.percent}%` }}
              />
            </div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {profileProgress.sections.map((section) => (
                <li
                  key={section.label}
                  className={`rounded-md px-2 py-1 text-[10px] font-medium ${
                    section.complete
                      ? "bg-[#e1fcad] text-[#122023]"
                      : "bg-white text-slate-500"
                  }`}
                >
                  {section.label}
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#122023] px-3.5 py-2.5 text-xs font-medium text-[#e9e9e9] hover:bg-[#1e1e1f]"
          >
            Edit profile <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
        <section className="rounded-lg border border-[#122023]/20 bg-[#e9e9e9] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Application progress
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Progress is based on applications submitted or decided.
              </p>
            </div>
            <Link
              href="/applications"
              className="text-xs font-medium text-[#122023] hover:text-[#1e1e1f]"
            >
              View all
            </Link>
          </div>
          <div className="mt-6 flex items-end justify-between">
            <p className="text-3xl font-semibold tracking-tight text-slate-950">
              {dashboard.progressPercent}%
            </p>
            <p className="text-xs text-slate-500">
              {dashboard.applicationCount}{" "}
              {dashboard.applicationCount === 1 ? "application" : "applications"}
            </p>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={dashboard.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Application progress"
          >
            <div
              className="h-full rounded-full bg-[#122023] transition-all"
              style={{ width: `${dashboard.progressPercent}%` }}
            />
          </div>
          {!dashboard.applicationCount && (
            <p className="mt-3 text-xs text-slate-500">
              Add your first application to see progress here.
            </p>
          )}

          <div className="mt-7 border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Upcoming deadlines
              </h3>
              <Link
                href="/applications"
                className="text-xs font-medium text-[#122023] hover:text-[#1e1e1f]"
              >
                Manage
              </Link>
            </div>
            {dashboard.upcomingDeadlines.length ? (
              <div className="space-y-3">
                {dashboard.upcomingDeadlines.map((application) => (
                  <div
                    key={application.id}
                    className="flex items-center justify-between gap-3 border-t border-[#122023]/15 px-1 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#e1fcad] text-[#122023]">
                        <CalendarDays size={15} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {application.universityName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {application.application_status}
                        </p>
                      </div>
                    </div>
                    <time className="shrink-0 text-xs font-medium text-slate-600">
                      {formatDate(application.deadline)}
                    </time>
                  </div>
                ))}
              </div>
            ) : (
              <p className="border-t border-[#122023]/15 px-1 py-5 text-sm text-slate-600">
                No upcoming deadlines. Add a deadline to an application to see it here.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-lg border border-[#122023]/20 bg-[#e9e9e9] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Recent activity
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your latest application updates.
              </p>
            </div>
            <FileText size={17} className="text-slate-400" />
          </div>
          {dashboard.recentApplications.length ? (
            <div className="mt-5 space-y-4">
              {dashboard.recentApplications.map((application) => (
                <div key={application.id} className="flex gap-3">
                  <span className="mt-0.5 text-[#122023]">
                    {application.application_status === "Submitted" ||
                    application.application_status === "Accepted" ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <Circle size={17} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm leading-5 text-slate-700">
                      <span className="font-medium">{application.universityName}</span>{" "}
                      <span className="text-slate-500">
                        is {application.application_status.toLowerCase()}
                      </span>
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Updated {formatDate(application.updated_at.slice(0, 10))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-5 border-t border-[#122023]/15 px-1 py-5 text-sm text-slate-500">
              Application updates will appear here as you use your workspace.
            </p>
          )}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Quick actions
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                { label: "Find universities", href: "/universities", icon: GraduationCap },
                { label: "Browse scholarships", href: "/scholarships", icon: Award },
                { label: "Plan university costs", href: "/financial-planner", icon: Calculator },
                { label: "Upload documents", href: "/documents", icon: FileText },
                { label: "Review projects", href: "/projects", icon: BookOpenCheck },
              ].map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-2 rounded-lg border border-[#122023]/20 px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:border-[#122023]/50 hover:bg-[#e1fcad] hover:text-[#122023]"
                >
                  <Icon size={15} className="text-[#122023]" />
                  <span className="truncate">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
