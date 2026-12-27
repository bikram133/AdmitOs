import { ApplicationForm } from "@/components/application-lab/application-form";
import { PageHeading } from "@/components/ui/page-heading";
import { requireUser } from "@/lib/supabase/auth";

export default async function NewApplicationPage() {
  const user = await requireUser();
  return (
    <>
      <PageHeading eyebrow="Practice" title="Demo Application" description="Practice filling out a university application. This will not be sent to any university." />
      <ApplicationForm userId={user.id} />
    </>
  );
}
