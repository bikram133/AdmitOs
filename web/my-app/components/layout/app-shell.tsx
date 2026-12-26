"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpenCheck,
  Calculator,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  PenLine,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Student profile", href: "/onboarding", icon: UserRound },
  { label: "Applications", href: "/applications", icon: BookOpenCheck },
  { label: "Universities", href: "/universities", icon: GraduationCap },
  { label: "Financial planner", href: "/financial-planner", icon: Calculator },
  { label: "Chance Me", href: "/chance-me", icon: Target },
  { label: "Scholarships", href: "/scholarships", icon: Sparkles },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Documents", href: "/documents", icon: FileText },
  { label: "Essays", href: "/essays", icon: PenLine },
  { label: "AI guide", href: "/assistant", icon: MessageSquareText },
];

export function AppShell({
  children,
  userName,
  userEmail,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSignOut() {
    setErrorMessage("");
    const { error } = await createClient().auth.signOut();
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#e9e9e9] text-[#122023]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#122023]">
        <div className="mx-auto flex h-[68px] max-w-[1540px] items-center justify-between gap-4 px-4 sm:px-7">
          <Link
            href="/dashboard"
            className="flex shrink-0 items-center gap-2.5 font-semibold text-[#e9e9e9]"
          >
            <span className="grid size-9 place-items-center rounded-lg bg-[#1e1e1f] text-[#e1fcad]">
              <GraduationCap size={19} />
            </span>
            <span className="text-[16px] tracking-tight">AdmitUS</span>
          </Link>

          <p className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[#e9e9e9]/70 lg:block">
            College application workspace
          </p>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/settings"
              className="rounded-lg px-2.5 py-2 text-xs font-medium text-[#e9e9e9] transition hover:bg-[#1e1e1f] hover:text-[#e1fcad]"
            >
              Settings
            </Link>
            <span className="grid size-8 place-items-center rounded-full bg-[#e1fcad] text-xs font-semibold text-[#122023]">
              {userName.slice(0, 1).toUpperCase()}
            </span>
            <div className="hidden min-w-0 max-w-40 sm:block">
              <p className="truncate text-xs font-semibold text-[#e9e9e9]">
                {userName}
              </p>
              <p className="truncate text-[10px] text-[#e9e9e9]/70">{userEmail}</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg p-2 text-[#e9e9e9] transition hover:bg-[#1e1e1f] hover:text-[#e1fcad]"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        <div className="border-t border-white/10 bg-[#1e1e1f]">
          <nav
            aria-label="Main navigation"
            className="mx-auto flex max-w-[1540px] gap-1 overflow-x-auto px-3 py-2 sm:px-6"
          >
            {navigation.map(({ label, href, icon: Icon }) => {
              const isActive =
                pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    isActive
                      ? "bg-[#e1fcad] text-[#122023]"
                      : "text-[#e9e9e9] hover:bg-white/10 hover:text-[#e1fcad]"
                  }`}
                >
                  <Icon size={15} strokeWidth={1.8} />
                  <span>{label}</span>
                  {href === "/assistant" && (
                    <span className="rounded bg-[#e1fcad] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#122023]">
                      Soon
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
        {errorMessage && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-red-300 bg-red-50 px-3 py-2.5 text-sm text-red-800"
          >
            {errorMessage}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
