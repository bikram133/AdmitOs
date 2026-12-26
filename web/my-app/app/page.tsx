import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarDays,
  FileText,
  GraduationCap,
  Sparkles,
} from "lucide-react";

const features = [
  {
    number: "01",
    title: "Find Your Universities",
    description: "Search and compare top universities worldwide. Save your favorites and keep your shortlist organized.",
  },
  {
    number: "02",
    title: "Track Applications",
    description: "Stay on top of deadlines, requirements, and application statuses all in one place.",
  },
  {
    number: "03",
    title: "Write Better Essays",
    description: "Draft, revise, and perfect your personal statements with organized essay management.",
  },
];

const tools = [
  {
    icon: GraduationCap,
    title: "University Directory",
    description: "Browse 1000+ universities",
    href: "/universities",
  },
  {
    icon: BookOpenCheck,
    title: "Application Tracker",
    description: "Manage all your applications",
    href: "/applications",
  },
  {
    icon: FileText,
    title: "Essay Workspace",
    description: "Draft and organize essays",
    href: "/essays",
  },
  {
    icon: CalendarDays,
    title: "Deadline Calendar",
    description: "Never miss important dates",
    href: "/applications",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f5f5] text-[#1a1a1a]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#1a1a1a]/10 bg-[#f5f5f5]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6 sm:px-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-[#1a1a1a] text-white">
              <GraduationCap size={18} />
            </span>
            <span className="text-lg font-semibold tracking-tight">AdmitUS</span>
          </Link>
          
          <nav className="hidden items-center gap-8 md:flex">
            <Link href="/universities" className="text-sm font-medium text-[#1a1a1a]/70 transition hover:text-[#1a1a1a]">
              Universities
            </Link>
            <Link href="/applications" className="text-sm font-medium text-[#1a1a1a]/70 transition hover:text-[#1a1a1a]">
              Applications
            </Link>
            <Link href="/essays" className="text-sm font-medium text-[#1a1a1a]/70 transition hover:text-[#1a1a1a]">
              Essays
            </Link>
            <Link href="/scholarships" className="text-sm font-medium text-[#1a1a1a]/70 transition hover:text-[#1a1a1a]">
              Scholarships
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden text-sm font-medium text-[#1a1a1a]/70 transition hover:text-[#1a1a1a] sm:block"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#333]"
            >
              Get started <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-[1400px] px-6 py-20 sm:px-8 sm:py-28 lg:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
              Your Journey.
              <span className="block text-[#1a1a1a]/40">Our Guidance.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-[#1a1a1a]/60">
              Navigate college admissions with clarity. Organize applications, discover universities, and craft compelling essays.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#333]"
              >
                Start your journey <ArrowRight size={16} />
              </Link>
              <Link
                href="/universities"
                className="inline-flex items-center gap-2 rounded-full border border-[#1a1a1a]/20 px-6 py-3 text-sm font-medium transition hover:border-[#1a1a1a]/40"
              >
                Explore universities
              </Link>
            </div>
          </div>
          
          <div className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br from-[#e8e8e8] to-[#d4d4d4]">
              <div className="flex h-full items-center justify-center">
                <GraduationCap size={120} className="text-[#1a1a1a]/20" strokeWidth={1} />
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 rounded-2xl border border-[#1a1a1a]/10 bg-white p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-green-100 text-green-600">
                  <Sparkles size={20} />
                </span>
                <div>
                  <p className="text-sm font-semibold">Application Ready</p>
                  <p className="text-xs text-[#1a1a1a]/60">Stanford University</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-[1400px] px-6 pb-20 sm:px-8">
        <div className="space-y-24">
          {features.map((feature, index) => (
            <div
              key={feature.number}
              className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-16 ${
                index % 2 === 1 ? "lg:[direction:rtl]" : ""
              }`}
            >
              <div className="lg:[direction:ltr]">
                <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br from-[#e8e8e8] to-[#d4d4d4]">
                  <div className="flex h-full items-center justify-center">
                    <span className="text-8xl font-semibold text-[#1a1a1a]/10">{feature.number}</span>
                  </div>
                </div>
              </div>
              <div className="lg:[direction:ltr]">
                <span className="text-sm font-medium text-[#1a1a1a]/40">{feature.number}</span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                  {feature.title}
                </h2>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-[#1a1a1a]/60">
                  {feature.description}
                </p>
                <Link
                  href="/signup"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 transition hover:text-[#1a1a1a]/70"
                >
                  Learn more <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tools Grid */}
      <section className="border-t border-[#1a1a1a]/10 bg-white">
        <div className="mx-auto max-w-[1400px] px-6 py-20 sm:px-8">
          <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Everything you need.
              </h2>
              <p className="mt-2 text-lg text-[#1a1a1a]/60">
                Powerful tools to support your application journey.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
            >
              View all features <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((tool) => (
              <Link
                key={tool.title}
                href={tool.href}
                className="group rounded-2xl border border-[#1a1a1a]/10 p-6 transition hover:border-[#1a1a1a]/30 hover:shadow-lg"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-[#f5f5f5] text-[#1a1a1a] transition group-hover:bg-[#1a1a1a] group-hover:text-white">
                  <tool.icon size={24} strokeWidth={1.5} />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{tool.title}</h3>
                <p className="mt-1 text-sm text-[#1a1a1a]/60">{tool.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#1a1a1a]/40 transition group-hover:text-[#1a1a1a]">
                  Open <ArrowUpRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="mx-auto max-w-[1400px] px-6 py-20 sm:px-8">
        <div className="rounded-3xl bg-[#1a1a1a] px-8 py-16 text-center sm:px-16 sm:py-20">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Start your journey today.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-lg text-white/60">
            Join thousands of students who have organized their path to college success.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-[#1a1a1a] transition hover:bg-white/90"
            >
              Create free account <ArrowRight size={16} />
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium text-white/60 underline underline-offset-4 transition hover:text-white"
            >
              I have an account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1a1a1a]/10">
        <div className="mx-auto max-w-[1400px] px-6 py-12 sm:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-full bg-[#1a1a1a] text-white">
                <GraduationCap size={18} />
              </span>
              <span className="text-lg font-semibold">AdmitUS</span>
            </div>
            
            <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-[#1a1a1a]/60">
              <Link href="/about" className="transition hover:text-[#1a1a1a]">About</Link>
              <Link href="/contact" className="transition hover:text-[#1a1a1a]">Contact</Link>
              <Link href="/privacy" className="transition hover:text-[#1a1a1a]">Privacy</Link>
              <Link href="/terms" className="transition hover:text-[#1a1a1a]">Terms</Link>
            </nav>

            <p className="text-sm text-[#1a1a1a]/40">
              © 2026 AdmitUS. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}