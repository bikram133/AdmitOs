import { DocumentManager } from "@/components/documents/document-manager";
import { PageHeading } from "@/components/ui/page-heading";
import { listDocuments } from "@/lib/services/document-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function DocumentsPage() {
  const user = await requireUser();
  const documents = await listDocuments(await createClient(), user.id);

  return (
    <>
      <PageHeading
        eyebrow="Your files"
        title="Documents"
        description="Keep your application files in one private, organized place."
      />
      <DocumentManager userId={user.id} initialDocuments={documents} />
    </>
  );
}
