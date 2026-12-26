import Link from "next/link";
import { AlertCircle, GraduationCap } from "lucide-react";

export default function AuthErrorPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#e9e9e9] px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-9">
        <Link href="/" className="mx-auto mb-8 inline-flex items-center gap-2 font-semibold text-slate-900">
          <span className="grid size-9 place-items-center rounded-lg bg-[#122023] text-[#e1fcad]">
            <GraduationCap size={20} />
          </span>
          AdmitUS
        </Link>
        <span className="mx-auto grid size-11 place-items-center rounded-full bg-amber-50 text-amber-700">
          <AlertCircle size={20} />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-slate-950">
          This link could not be verified
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          The link may have expired or already been used. Request a fresh link
          and try again.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/forgot-password"
            className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Request a new link
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-[#122023] px-3.5 py-2.5 text-sm font-medium text-[#e9e9e9] hover:bg-[#1e1e1f]"
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
