ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS citizenship_country text;

ALTER TABLE public.student_profiles
  ADD COLUMN IF NOT EXISTS school_name text,
  ADD COLUMN IF NOT EXISTS admission_year integer
    CHECK (admission_year IS NULL OR admission_year BETWEEN 1900 AND 2200),
  ADD COLUMN IF NOT EXISTS gpa_scale numeric(5, 2) NOT NULL DEFAULT 4.0
    CHECK (gpa_scale IN (4, 5, 10, 100)),
  ADD COLUMN IF NOT EXISTS academic_percentage numeric(5, 2)
    CHECK (academic_percentage IS NULL OR academic_percentage BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS sat_score integer
    CHECK (sat_score IS NULL OR sat_score BETWEEN 400 AND 1600),
  ADD COLUMN IF NOT EXISTS act_score integer
    CHECK (act_score IS NULL OR act_score BETWEEN 1 AND 36),
  ADD COLUMN IF NOT EXISTS ielts_score numeric(2, 1)
    CHECK (ielts_score IS NULL OR ielts_score BETWEEN 0 AND 9),
  ADD COLUMN IF NOT EXISTS toefl_score integer
    CHECK (toefl_score IS NULL OR toefl_score BETWEEN 0 AND 120);

COMMENT ON COLUMN public.student_profiles.gpa IS
  'Stored on a normalized 4.0 scale; gpa_scale records the scale entered by the student.';

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS github_url text,
  ADD COLUMN IF NOT EXISTS project_date date,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE public.extracurricular_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  activity_name text NOT NULL,
  organization text,
  position text,
  description text NOT NULL DEFAULT '',
  start_date date,
  end_date date,
  hours_per_week numeric(5, 2)
    CHECK (hours_per_week IS NULL OR hours_per_week BETWEEN 0 AND 168),
  achievements text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (start_date IS NULL OR end_date IS NULL OR end_date >= start_date)
);

CREATE TABLE public.awards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  award_name text NOT NULL,
  issuing_organization text,
  level text CHECK (
    level IS NULL OR level IN ('School', 'National', 'International')
  ),
  year integer CHECK (year IS NULL OR year BETWEEN 1900 AND 2200),
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.research_experience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  research_area text,
  publication_status text,
  publication_url text,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX extracurricular_activities_user_id_idx
  ON public.extracurricular_activities(user_id);
CREATE INDEX awards_user_id_idx ON public.awards(user_id);
CREATE INDEX research_experience_user_id_idx
  ON public.research_experience(user_id);

CREATE TRIGGER projects_set_updated_at
BEFORE UPDATE ON public.projects
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER extracurricular_activities_set_updated_at
BEFORE UPDATE ON public.extracurricular_activities
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER awards_set_updated_at
BEFORE UPDATE ON public.awards
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER research_experience_set_updated_at
BEFORE UPDATE ON public.research_experience
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.extracurricular_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_experience ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their extracurricular activities"
ON public.extracurricular_activities FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users manage their awards"
ON public.awards FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users manage their research experience"
ON public.research_experience FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

GRANT ALL ON public.extracurricular_activities, public.awards,
  public.research_experience TO authenticated;
