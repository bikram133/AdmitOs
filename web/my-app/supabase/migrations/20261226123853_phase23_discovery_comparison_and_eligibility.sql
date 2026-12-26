ALTER TABLE public.universities
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS official_website text,
  ADD COLUMN IF NOT EXISTS living_expenses_usd numeric(12, 2)
    CHECK (living_expenses_usd IS NULL OR living_expenses_usd >= 0),
  ADD COLUMN IF NOT EXISTS tuition_min_usd numeric(12, 2)
    CHECK (tuition_min_usd IS NULL OR tuition_min_usd >= 0),
  ADD COLUMN IF NOT EXISTS tuition_max_usd numeric(12, 2)
    CHECK (tuition_max_usd IS NULL OR tuition_max_usd >= 0),
  ADD COLUMN IF NOT EXISTS degree_levels text[],
  ADD COLUMN IF NOT EXISTS subject_areas text[],
  ADD COLUMN IF NOT EXISTS scholarship_available boolean,
  ADD COLUMN IF NOT EXISTS financial_aid_available boolean,
  ADD COLUMN IF NOT EXISTS sat_requirement text
    CHECK (sat_requirement IS NULL OR sat_requirement IN ('Required', 'Optional', 'Not required')),
  ADD COLUMN IF NOT EXISTS minimum_sat_score integer
    CHECK (minimum_sat_score IS NULL OR minimum_sat_score BETWEEN 400 AND 1600),
  ADD COLUMN IF NOT EXISTS minimum_ielts_score numeric(2, 1)
    CHECK (minimum_ielts_score IS NULL OR minimum_ielts_score BETWEEN 0 AND 9),
  ADD COLUMN IF NOT EXISTS minimum_toefl_score integer
    CHECK (minimum_toefl_score IS NULL OR minimum_toefl_score BETWEEN 0 AND 120),
  ADD COLUMN IF NOT EXISTS application_deadline date,
  ADD COLUMN IF NOT EXISTS entry_cycle text,
  ADD COLUMN IF NOT EXISTS deadline_type text,
  ADD COLUMN IF NOT EXISTS deadline_status text,
  ADD COLUMN IF NOT EXISTS application_route text,
  ADD COLUMN IF NOT EXISTS admissions_source_url text,
  ADD COLUMN IF NOT EXISTS acceptance_rate_source_url text,
  ADD COLUMN IF NOT EXISTS acceptance_rate_verified_at date,
  ADD COLUMN IF NOT EXISTS verification_notes text,
  ADD COLUMN IF NOT EXISTS last_checked date;

UPDATE public.universities
SET tuition_min_usd = CASE
      WHEN lower(tuition_per_year_usd) = 'free' THEN 0
      WHEN tuition_per_year_usd = '0' THEN NULL
      ELSE NULLIF(
        replace((regexp_match(tuition_per_year_usd, '([0-9][0-9,]*)'))[1], ',', ''),
        ''
      )::numeric
    END,
    tuition_max_usd = CASE
      WHEN lower(tuition_per_year_usd) = 'free' THEN 0
      WHEN tuition_per_year_usd ~ '[–-][0-9]' THEN NULLIF(
        replace((regexp_match(tuition_per_year_usd, '[–-]([0-9][0-9,]*)'))[1], ',', ''),
        ''
      )::numeric
      ELSE NULL
    END;

CREATE INDEX universities_application_deadline_idx
  ON public.universities(application_deadline);
CREATE INDEX scholarships_deadline_funding_idx
  ON public.scholarships(deadline, funding_type);

ALTER TABLE public.scholarships
  ADD COLUMN IF NOT EXISTS provider text,
  ADD COLUMN IF NOT EXISTS degree_levels text[],
  ADD COLUMN IF NOT EXISTS eligible_countries text[],
  ADD COLUMN IF NOT EXISTS subject_areas text[],
  ADD COLUMN IF NOT EXISTS minimum_gpa numeric(4, 2)
    CHECK (minimum_gpa IS NULL OR minimum_gpa BETWEEN 0 AND 4),
  ADD COLUMN IF NOT EXISTS minimum_academic_level text,
  ADD COLUMN IF NOT EXISTS tuition_coverage text,
  ADD COLUMN IF NOT EXISTS accommodation_coverage text,
  ADD COLUMN IF NOT EXISTS monthly_stipend numeric(12, 2)
    CHECK (monthly_stipend IS NULL OR monthly_stipend >= 0),
  ADD COLUMN IF NOT EXISTS travel_allowance numeric(12, 2)
    CHECK (travel_allowance IS NULL OR travel_allowance >= 0),
  ADD COLUMN IF NOT EXISTS required_documents text[],
  ADD COLUMN IF NOT EXISTS application_url text,
  ADD COLUMN IF NOT EXISTS eligibility_verified boolean NOT NULL DEFAULT false;

CREATE TABLE public.university_comparisons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 80),
  university_ids uuid[] NOT NULL
    CHECK (cardinality(university_ids) BETWEEN 2 AND 4),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX university_comparisons_user_created_idx
  ON public.university_comparisons(user_id, created_at DESC);

CREATE TRIGGER university_comparisons_set_updated_at
BEFORE UPDATE ON public.university_comparisons
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.university_comparisons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their university comparisons"
ON public.university_comparisons FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

GRANT ALL ON public.university_comparisons TO authenticated;
