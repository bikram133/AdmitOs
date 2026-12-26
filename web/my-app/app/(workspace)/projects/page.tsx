import { ProjectManager } from "@/components/projects/project-manager";
import { PageHeading } from "@/components/ui/page-heading";
import { listProjects } from "@/lib/services/project-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ProjectsPage() {
  const user = await requireUser();
  const projects = await listProjects(await createClient(), user.id);

  return (
    <>
      <PageHeading
        eyebrow="Your experience"
        title="Projects"
        description="Keep class, personal, and community work ready to reference in your applications."
      />
      <ProjectManager userId={user.id} initialProjects={projects} />
    </>
  );
}
