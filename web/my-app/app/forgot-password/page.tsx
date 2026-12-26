import { AuthCard } from "@/components/auth/auth-card";

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#e9e9e9] px-5 py-12">
      <AuthCard mode="forgot" />
    </main>
  );
}
