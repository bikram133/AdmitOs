import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

const plannedFeatures = [
  {
    icon: FileText,
    title: "Essay feedback",
    description:
      "Get thoughtful suggestions to help refine your personal statements.",
  },
  {
    icon: MessageSquareText,
    title: "Application guidance",
    description:
      "Ask questions and get guidance shaped around your application journey.",
  },
  {
    icon: CalendarDays,
    title: "Personal action plans",
    description:
      "Turn important dates and goals into clear, manageable next steps.",
  },
];

export function AssistantPanel() {
  return (
    <section className="border border-[#122023]/20 bg-[#e9e9e9]">
      <div className="px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-11">
        <div className="inline-flex items-center gap-2 bg-[#e1fcad] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#122023]">
          <Sparkles size={13} />
          Coming soon
        </div>
        <h2 className="mt-5 max-w-2xl text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          More guidance, right when you need it.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
          We’re shaping a set of AI tools to help with essays, application
          questions, and planning. They aren’t active yet, so nothing you type
          here is sent to an AI service.
        </p>

        <div className="mt-8 grid gap-x-6 md:grid-cols-3">
          {plannedFeatures.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="border-t border-[#122023]/20 py-4"
            >
              <span className="grid size-9 place-items-center bg-[#e1fcad] text-[#122023]">
                <Icon size={18} />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                {description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-[#122023]/20 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center bg-[#e1fcad] text-[#122023]">
              <Sparkles size={15} />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800">
                The rest of your workspace is ready
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Keep tracking applications and working on saved essay drafts.
              </p>
            </div>
          </div>
          <Link
            href="/essays"
            className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#122023] px-4 py-2.5 text-xs font-medium text-[#e9e9e9] transition hover:bg-[#1e1e1f]"
          >
            Open essay drafts <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
