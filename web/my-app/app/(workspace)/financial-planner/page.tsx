import { FinancialPlanner } from "@/components/financial-planner/financial-planner";
import { PageHeading } from "@/components/ui/page-heading";
import { listUniversityCostPlans } from "@/lib/services/university-cost-plan-service";
import { listUniversities } from "@/lib/services/university-service";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function FinancialPlannerPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [universities, plans] = await Promise.all([
    listUniversities(supabase),
    listUniversityCostPlans(supabase, user.id),
  ]);

  return (
    <>
      <PageHeading
        eyebrow="Plan"
        title="Financial planner"
        description="Estimate annual and degree costs, account for scholarships and aid, and compare university plans."
      />
      <FinancialPlanner
        userId={user.id}
        universities={universities}
        initialPlans={plans}
      />
    </>
  );
}
