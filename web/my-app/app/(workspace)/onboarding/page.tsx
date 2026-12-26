import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("student_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load your student profile: ${error.message}`);
  }

  return <OnboardingForm userId={user.id} initialProfile={data} />;
}
