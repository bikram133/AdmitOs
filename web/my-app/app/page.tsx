import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Bot,
  CalendarDays,
  FileText,
  GraduationCap,
} from "lucide-react";

const workflow = [
  {
    number: "01",
    icon: GraduationCap,
    title: "Find universities",
    description: "Search, compare, and keep your shortlist together.",
    comingSoon: false,
  },
  {
    number: "02",
    icon: BookOpenCheck,
    title: "Track applications",
    description: "See each status, checklist, and important deadline.",
    comingSoon: false,
  },
  {
    number: "03",
    icon: FileText,
    title: "Keep drafts close",
    description: "Save essay drafts alongside the applications they support.",
    comingSoon: false,
  },
  {
    number: "04",
    icon: CalendarDays,
    title: "Find Scholarships",
    description: "Grab opportunities to help fund your education.",
    comingSoon: false,
  },
  {
    number: "05",
    icon: Bot,
    title: "AI guidance",
    description: "Planned tools for essays and application questions.",
    comingSoon: true,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#e9e9e9] text-[#122023]">
      <header className="border-b border-[#122023]/20">
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-semibold">
            <span className="grid size-9 place-items-center bg-[#122023] text-[#e1fcad]">
              <GraduationCap size={19} />
            </span>
            <span className="text-[16px] tracking-tight">AdmitUS</span>
          </Link>
          <nav aria-label="Account" className="flex items-center gap-2">
            <Link
              href="/login"
              className="px-3 py-2 text-sm font-medium text-[#1e1e1f] transition hover:text-[#122023]"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] transition hover:bg-[#1e1e1f]"
            >
              Get started <ArrowRight size={15} />
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-28">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#122023]">
            Your college application workspace
          </p>
          <h1 className="mt-5 max-w-3xl text-[42px] font-semibold leading-[1.04] tracking-[-0.055em] text-[#122023] sm:text-6xl lg:text-[72px]">
            College applications,
            <span className="mt-1 block w-fit bg-[#e1fcad] px-2 pb-1">
              with a plan.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#1e1e1f]/75 sm:text-lg sm:leading-8">
            Keep your university search, application steps, deadlines, and essay
            drafts in one useful place.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 bg-[#122023] px-5 py-3 text-sm font-medium text-[#e9e9e9] transition hover:bg-[#1e1e1f]"
            >
              Create your workspace <ArrowRight size={16} />
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium text-[#1e1e1f] underline decoration-[#122023]/40 underline-offset-4 transition hover:text-[#122023]"
            >
              I already have an account
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-2 text-xs text-[#1e1e1f]/70">
            <span className="size-2 rounded-full bg-[#122023]" />
            Built for students, one step at a time
          </div>
        </div>

        <div className="border border-[#122023]/25 bg-[#e9e9e9] p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-[#122023]/20 pb-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#122023]">
                Inside your workspace
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#122023]">
                A clear place to start.
              </h2>
            </div>
            <CalendarDays size={20} className="mt-1 text-[#122023]" />
          </div>

          <div className="divide-y divide-[#122023]/20">
            {workflow.map(({ number, icon: Icon, title, description, comingSoon }) => (
              <div
                key={number}
                className="flex items-start gap-3 py-4 sm:gap-4"
              >
                <span className="w-7 shrink-0 pt-0.5 font-mono text-[11px] text-[#1e1e1f]/60">
                  {number}
                </span>
                <Icon size={17} className="mt-0.5 shrink-0 text-[#122023]" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#122023]">
                      {title}
                    </h3>
                    {comingSoon && (
                      <span className="bg-[#e1fcad] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#122023]">
                        Coming soon
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[#1e1e1f]/75">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#122023]/20 bg-[#e9e9e9]">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-12 sm:px-8 md:grid-cols-[0.8fr_2.2fr] md:py-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#122023]">
              Less scattered
            </p>
            <h2 className="mt-3 max-w-xs text-2xl font-semibold leading-tight tracking-tight text-[#122023]">
              Keep the moving parts together.
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3 sm:gap-8">
            <div className="border-t border-[#122023]/20 pt-3">
              <p className="text-sm font-semibold text-[#122023]">Research</p>
              <p className="mt-1.5 text-sm leading-6 text-[#1e1e1f]/75">
                Explore universities and save options worth a closer look.
              </p>
            </div>
            <div className="border-t border-[#122023]/20 pt-3">
              <p className="text-sm font-semibold text-[#122023]">Prepare</p>
              <p className="mt-1.5 text-sm leading-6 text-[#1e1e1f]/75">
                Track application tasks, essays, and important dates.
              </p>
            </div>
            <div className="border-t border-[#122023]/20 pt-3">
              <p className="text-sm font-semibold text-[#122023]">Move forward</p>
              <p className="mt-1.5 text-sm leading-6 text-[#1e1e1f]/75">
                See what needs attention without losing sight of the whole plan.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1320px] flex-col gap-2 px-5 py-6 text-xs text-[#1e1e1f]/70 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="font-semibold text-[#122023]">AdmitUS</span>
        <span>Make the next step a little clearer.</span>
      </footer>
    </main>
  );
}
