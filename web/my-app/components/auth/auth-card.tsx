"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, GraduationCap, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export type AuthMode = "login" | "signup" | "forgot" | "reset";

const titles: Record<AuthMode, string> = {
  login: "Welcome back",
  signup: "Create your account",
  forgot: "Reset your password",
  reset: "Choose a new password",
};

const descriptions: Record<AuthMode, string> = {
  login: "Sign in to pick up where you left off.",
  signup: "Start organizing your college application journey.",
  forgot: "We’ll send a secure link to your email address.",
  reset: "Choose a strong password for your AdmitUS account.",
};

export function AuthCard({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const supabase = createClient();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setStatusMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      if (mode === "signup") {
        const fullName = String(formData.get("fullName") ?? "").trim();
        if (password.length < 8) {
          setErrorMessage("Use a password with at least 8 characters.");
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
          },
        });
        if (error) throw error;

        if (data.session) {
          router.replace("/onboarding");
          router.refresh();
        } else {
          setStatusMessage(
            "Check your email to verify your account, then continue onboarding.",
          );
        }
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.replace("/dashboard");
        router.refresh();
      } else if (mode === "forgot") {
        const redirectTo = new URL(
          "/auth/callback?next=/reset-password",
          window.location.origin,
        ).toString();
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo,
        });
        if (error) throw error;
        setStatusMessage("If an account exists for this email, a reset link is on its way.");
      } else {
        const confirmPassword = String(formData.get("confirmPassword") ?? "");
        if (password.length < 8) {
          setErrorMessage("Use a password with at least 8 characters.");
          return;
        }
        if (password !== confirmPassword) {
          setErrorMessage("The passwords don’t match.");
          return;
        }
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setStatusMessage("Password updated. You can now sign in.");
        window.setTimeout(() => router.replace("/login"), 1200);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <Link href="/" className="mb-10 inline-flex items-center gap-2 font-semibold text-slate-900">
        <span className="grid size-9 place-items-center rounded-lg bg-[#122023] text-[#e1fcad]">
          <GraduationCap size={20} />
        </span>
        AdmitUS
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_16px_50px_-36px_rgba(15,35,60,0.45)] sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          {titles[mode]}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {descriptions[mode]}
        </p>

        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
          {mode === "signup" && (
            <label className="block text-sm font-medium text-slate-700">
              Full name
              <input
                name="fullName"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-[#122023] focus:ring-4 focus:ring-[#e1fcad]"
                placeholder="Your name"
              />
            </label>
          )}
          {mode !== "reset" && (
            <label className="block text-sm font-medium text-slate-700">
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-[#122023] focus:ring-4 focus:ring-[#e1fcad]"
                placeholder="you@example.com"
              />
            </label>
          )}
          {mode !== "forgot" && (
            <label className="block text-sm font-medium text-slate-700">
              {mode === "reset" ? "New password" : "Password"}
              <input
                name="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                minLength={8}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-[#122023] focus:ring-4 focus:ring-[#e1fcad]"
                placeholder="At least 8 characters"
              />
            </label>
          )}
          {mode === "reset" && (
            <label className="block text-sm font-medium text-slate-700">
              Confirm new password
              <input
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-[#122023] focus:ring-4 focus:ring-[#e1fcad]"
                placeholder="Re-enter your password"
              />
            </label>
          )}
          {errorMessage && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {errorMessage}
            </p>
          )}
          {statusMessage && (
            <p role="status" className="rounded-lg bg-[#e1fcad] px-3 py-2.5 text-sm text-[#122023]">
              {statusMessage}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#122023] px-4 py-2.5 text-sm font-medium text-[#e9e9e9] transition hover:bg-[#1e1e1f] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Please wait…
              </>
            ) : (
              <>
                {mode === "login"
                  ? "Sign in"
                  : mode === "signup"
                    ? "Create account"
                    : mode === "forgot"
                      ? "Send reset link"
                      : "Update password"}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-sm">
          {mode === "login" && (
            <>
              <Link href="/forgot-password" className="text-center font-medium text-[#122023] hover:text-[#1e1e1f]">
                Forgot password?
              </Link>
              <p className="text-center text-slate-500">
                New to AdmitUS?{" "}
                <Link href="/signup" className="font-medium text-[#122023] hover:text-[#1e1e1f]">
                  Create an account
                </Link>
              </p>
            </>
          )}
          {mode === "signup" && (
            <p className="text-center text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-[#122023] hover:text-[#1e1e1f]">
                Sign in
              </Link>
            </p>
          )}
          {(mode === "forgot" || mode === "reset") && (
            <Link href="/login" className="inline-flex items-center justify-center gap-2 font-medium text-[#122023] hover:text-[#1e1e1f]">
              <ArrowLeft size={15} /> Back to sign in
            </Link>
          )}
        </div>
      </div>
      <p className="mt-5 text-center text-xs leading-5 text-slate-400">
        By continuing, you agree to use AdmitUS responsibly and keep your account secure.
      </p>
    </div>
  );
}
