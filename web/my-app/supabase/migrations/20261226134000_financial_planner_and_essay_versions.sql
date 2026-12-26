ALTER TABLE public.essay_drafts
  ADD COLUMN IF NOT EXISTS university_id uuid
    REFERENCES public.universities(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS essay_type text NOT NULL DEFAULT 'Personal Statements'
    CHECK (essay_type IN (
      'Common Application Personal Statement',
      'Supplemental Essays',
      'Scholarship Essays',
      'Personal Statements',
      'Statements of Purpose'
    )),
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'Draft'
    CHECK (status IN ('Draft', 'Completed')),
  ADD COLUMN IF NOT EXISTS revision_number integer NOT NULL DEFAULT 1
    CHECK (revision_number > 0);

CREATE INDEX IF NOT EXISTS essay_drafts_user_university_type_idx
  ON public.essay_drafts(user_id, university_id, essay_type);

CREATE TABLE public.essay_draft_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  essay_draft_id uuid NOT NULL
    REFERENCES public.essay_drafts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  revision_number integer NOT NULL CHECK (revision_number > 0),
  title text NOT NULL,
  prompt text NOT NULL,
  content text NOT NULL,
  university_id uuid REFERENCES public.universities(id) ON DELETE SET NULL,
  essay_type text NOT NULL CHECK (essay_type IN (
    'Common Application Personal Statement',
    'Supplemental Essays',
    'Scholarship Essays',
    'Personal Statements',
    'Statements of Purpose'
  )),
  status text NOT NULL CHECK (status IN ('Draft', 'Completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (essay_draft_id, revision_number)
);

CREATE INDEX essay_draft_versions_user_draft_idx
  ON public.essay_draft_versions(user_id, essay_draft_id, revision_number DESC);

ALTER TABLE public.essay_draft_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read their essay draft versions"
ON public.essay_draft_versions FOR SELECT TO authenticated
USING (
  (SELECT auth.uid()) = user_id
  AND EXISTS (
    SELECT 1
    FROM public.essay_drafts
    WHERE essay_drafts.id = essay_draft_versions.essay_draft_id
      AND essay_drafts.user_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Users create their essay draft versions"
ON public.essay_draft_versions FOR INSERT TO authenticated
WITH CHECK (
  (SELECT auth.uid()) = user_id
  AND EXISTS (
    SELECT 1
    FROM public.essay_drafts
    WHERE essay_drafts.id = essay_draft_versions.essay_draft_id
      AND essay_drafts.user_id = (SELECT auth.uid())
  )
);

GRANT SELECT, INSERT ON public.essay_draft_versions TO authenticated;

CREATE OR REPLACE FUNCTION public.capture_essay_draft_version()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  IF OLD.title IS DISTINCT FROM NEW.title
    OR OLD.prompt IS DISTINCT FROM NEW.prompt
    OR OLD.content IS DISTINCT FROM NEW.content
    OR OLD.university_id IS DISTINCT FROM NEW.university_id
    OR OLD.essay_type IS DISTINCT FROM NEW.essay_type
    OR OLD.status IS DISTINCT FROM NEW.status
  THEN
    INSERT INTO public.essay_draft_versions (
      essay_draft_id,
      user_id,
      revision_number,
      title,
      prompt,
      content,
      university_id,
      essay_type,
      status
    )
    VALUES (
      OLD.id,
      OLD.user_id,
      OLD.revision_number,
      OLD.title,
      OLD.prompt,
      OLD.content,
      OLD.university_id,
      OLD.essay_type,
      OLD.status
    );
    NEW.revision_number := OLD.revision_number + 1;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.capture_essay_draft_version() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.capture_essay_draft_version() TO authenticated;

CREATE TRIGGER essay_drafts_capture_version
BEFORE UPDATE ON public.essay_drafts
FOR EACH ROW EXECUTE FUNCTION public.capture_essay_draft_version();

CREATE TABLE public.university_cost_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  university_id uuid NOT NULL REFERENCES public.universities(id) ON DELETE CASCADE,
  degree_years smallint NOT NULL DEFAULT 4
    CHECK (degree_years BETWEEN 1 AND 12),
  annual_tuition numeric(12, 2) CHECK (annual_tuition IS NULL OR annual_tuition >= 0),
  accommodation numeric(12, 2) CHECK (accommodation IS NULL OR accommodation >= 0),
  food numeric(12, 2) CHECK (food IS NULL OR food >= 0),
  transportation numeric(12, 2) CHECK (transportation IS NULL OR transportation >= 0),
  insurance numeric(12, 2) CHECK (insurance IS NULL OR insurance >= 0),
  books numeric(12, 2) CHECK (books IS NULL OR books >= 0),
  other_expenses numeric(12, 2) CHECK (other_expenses IS NULL OR other_expenses >= 0),
  annual_scholarships numeric(12, 2)
    CHECK (annual_scholarships IS NULL OR annual_scholarships >= 0),
  annual_financial_aid numeric(12, 2)
    CHECK (annual_financial_aid IS NULL OR annual_financial_aid >= 0),
  verified_fields text[] NOT NULL DEFAULT '{}'
    CHECK (verified_fields <@ ARRAY[
      'annual_tuition',
      'accommodation',
      'food',
      'transportation',
      'insurance',
      'books',
      'other_expenses',
      'annual_scholarships',
      'annual_financial_aid'
    ]::text[]),
  verification_source_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, university_id)
);

CREATE INDEX university_cost_plans_user_updated_idx
  ON public.university_cost_plans(user_id, updated_at DESC);

CREATE TRIGGER university_cost_plans_set_updated_at
BEFORE UPDATE ON public.university_cost_plans
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.university_cost_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their university cost plans"
ON public.university_cost_plans FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

GRANT ALL ON public.university_cost_plans TO authenticated;
