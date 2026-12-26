"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpenCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  PenLine,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Profile", href: "/onboarding", icon: UserRound },
  { label: "Applications", href: "/applications", icon: BookOpenCheck },
  { label: "Universities", href: "/universities", icon: GraduationCap },
  { label: "Chance Me", href: "/chance-me", icon: Target },
  { label: "Scholarships", href: "/scholarships", icon: Sparkles },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Documents", href: "/documents", icon: FileText },
  { label: "Essays", href: "/essays", icon: PenLine },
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
    <div className="min-h-screen bg-[#f5f5f5] text-[#1a1a1a]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#1a1a1a]/10 bg-[#f5f5f5]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6 sm:px-8">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-[#1a1a1a] text-white">
              <GraduationCap size={18} />
            </span>
            <span className="text-lg font-semibold tracking-tight">AdmitUS</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/settings"
              className="hidden text-sm font-medium text-[#1a1a1a]/70 transition hover:text-[#1a1a1a] sm:block"
            >
              Settings
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-[#1a1a1a]/10 bg-white py-1.5 pl-1.5 pr-4">
              <span className="grid size-7 place-items-center rounded-full bg-[#1a1a1a] text-xs font-semibold text-white">
                {userName.slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden text-sm font-medium sm:block">{userName}</span>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-full p-2 text-[#1a1a1a]/60 transition hover:bg-[#1a1a1a]/5 hover:text-[#1a1a1a]"
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="border-t border-[#1a1a1a]/10">
          <div className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-6 sm:px-8">
            {navigation.map(({ label, href, icon: Icon }) => {
              const isActive = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "text-[#1a1a1a]"
                      : "text-[#1a1a1a]/50 hover:text-[#1a1a1a]"
                  }`}
                >
                  <Icon size={16} strokeWidth={1.8} />
                  <span>{label}</span>
                  {isActive && (
                    <span className="absolute inset-x-4 -bottom-px h-0.5 bg-[#1a1a1a]" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1400px] px-6 py-8 sm:px-8">
        {errorMessage && (
          <p className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}