import { ProfileSettingsForm } from "@/components/settings/profile-settings-form";
import { PageHeading } from "@/components/ui/page-heading";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load profile settings: ${error.message}`);
  }
  if (!profile) {
    throw new Error("Your profile record is missing. Please contact support.");
  }

  return (
    <>
      <PageHeading
        eyebrow="Account"
        title="Settings"
        description="Manage the personal and academic information in your workspace."
      />
      <ProfileSettingsForm userId={user.id} profile={profile} />
    </>
  );
}
