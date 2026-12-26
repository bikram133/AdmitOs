import { UniversityDirectory } from "@/components/universities/university-directory";
import { PageHeading } from "@/components/ui/page-heading";
import {
  listSavedUniversityIds,
  listUniversities,
  listUniversityComparisons,
} from "@/lib/services/university-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function UniversitiesPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [universities, savedIds, savedComparisons] = await Promise.all([
    listUniversities(supabase),
    listSavedUniversityIds(supabase, user.id),
    listUniversityComparisons(supabase, user.id),
  ]);

  return (
    <>
      <PageHeading
        eyebrow="Explore"
        title="Universities"
        description="Browse the current directory and save schools you’re interested in."
      />
      <UniversityDirectory
        universities={universities}
        savedIds={savedIds}
        savedComparisons={savedComparisons}
        userId={user.id}
      />
    </>
  );
}
