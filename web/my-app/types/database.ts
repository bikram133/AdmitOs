export type ApplicationStatus =
  | "Planning"
  | "Researching"
  | "Preparing"
  | "Submitted"
  | "Accepted"
  | "Rejected";

export type ProjectStatus = "In progress" | "Completed" | "Archived";
export type DocumentType =
  | "Resume"
  | "Essay"
  | "Transcript"
  | "Certificate"
  | "Recommendation"
  | "Other";

export type EssayType =
  | "Common Application Personal Statement"
  | "Supplemental Essays"
  | "Scholarship Essays"
  | "Personal Statements"
  | "Statements of Purpose";
export type EssayStatus = "Draft" | "Completed";

export type UniversityCostField =
  | "annual_tuition"
  | "accommodation"
  | "food"
  | "transportation"
  | "insurance"
  | "books"
  | "other_expenses"
  | "annual_scholarships"
  | "annual_financial_aid";

export function isApplicationStatus(value: string): value is ApplicationStatus {
  return [
    "Planning",
    "Researching",
    "Preparing",
    "Submitted",
    "Accepted",
    "Rejected",
  ].includes(value);
}

export function isProjectStatus(value: string): value is ProjectStatus {
  return ["In progress", "Completed", "Archived"].includes(value);
}

export function isDocumentType(value: string): value is DocumentType {
  return [
    "Resume",
    "Essay",
    "Transcript",
    "Certificate",
    "Recommendation",
    "Other",
  ].includes(value);
}

export function isEssayType(value: string): value is EssayType {
  return [
    "Common Application Personal Statement",
    "Supplemental Essays",
    "Scholarship Essays",
    "Personal Statements",
    "Statements of Purpose",
  ].includes(value);
}

export function isEssayStatus(value: string): value is EssayStatus {
  return ["Draft", "Completed"].includes(value);
}

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  country: string | null;
  citizenship_country: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

type StudentProfileRow = {
  id: string;
  user_id: string;
  intended_major: string | null;
  academic_level: string | null;
  school_name: string | null;
  admission_year: number | null;
  gpa: number | null;
  gpa_scale: number;
  academic_percentage: number | null;
  sat_score: number | null;
  act_score: number | null;
  ielts_score: number | null;
  toefl_score: number | null;
  graduation_year: number | null;
  target_countries: string[];
  budget: number | null;
  preferred_degree: string | null;
  created_at: string;
  updated_at: string;
};

type UniversityRow = {
  id: string;
  name: string;
  country: string;
  city: string | null;
  website: string | null;
  official_website: string | null;
  description: string | null;
  tuition_fee: number | null;
  living_expenses_usd: number | null;
  tuition_min_usd: number | null;
  tuition_max_usd: number | null;
  degree_levels: string[] | null;
  subject_areas: string[] | null;
  scholarship_available: boolean | null;
  financial_aid_available: boolean | null;
  sat_requirement: "Required" | "Optional" | "Not required" | null;
  minimum_sat_score: number | null;
  minimum_ielts_score: number | null;
  minimum_toefl_score: number | null;
  application_deadline: string | null;
  qs_world_rank: number | null;
  qs_rank_year: number | null;
  acceptance_rate: number | null;
  acceptance_rate_display: string;
  application_link: string | null;
  avg_gpa_admitted: number;
  avg_sat_admitted: number;
  tuition_per_year_usd: string;
  employment_rate: number;
  acceptance_rate_source_url: string | null;
  acceptance_rate_verified_at: string | null;
  entry_cycle: string | null;
  deadline_type: string | null;
  deadline_status: string | null;
  application_route: string | null;
  admissions_source_url: string | null;
  verification_notes: string | null;
  last_checked: string | null;
  created_at: string;
};

type ScholarshipRow = {
  id: string;
  name: string;
  university_id: string | null;
  country: string;
  funding_type: string;
  award: string | null;
  eligibility: string | null;
  deadline: string | null;
  official_url: string | null;
  verified_at: string | null;
  source_name: string | null;
  source_url: string | null;
  source_status: string | null;
  source_updated_at: string | null;
  source_fingerprint: string | null;
  provider: string | null;
  degree_levels: string[] | null;
  eligible_countries: string[] | null;
  subject_areas: string[] | null;
  minimum_gpa: number | null;
  minimum_academic_level: string | null;
  tuition_coverage: string | null;
  accommodation_coverage: string | null;
  monthly_stipend: number | null;
  travel_allowance: number | null;
  required_documents: string[] | null;
  application_url: string | null;
  eligibility_verified: boolean;
  region: string | null;
  degree_level: string | null;
  typical_duration: string | null;
  typical_application_window: string | null;
  language: string | null;
  typical_competitive_gpa: string | null;
  sat_entrance_test: string | null;
  requirements: string | null;
  who_should_apply: string | null;
  typical_amount: string | null;
  application_fee: string | null;
  where_to_apply: string | null;
  data_note: string | null;
  created_at: string;
};

type UniversityComparisonRow = {
  id: string;
  user_id: string;
  title: string;
  university_ids: string[];
  created_at: string;
  updated_at: string;
};

type EssayDraftRow = {
  id: string;
  user_id: string;
  title: string;
  prompt: string;
  content: string;
  university_id: string | null;
  essay_type: EssayType;
  status: EssayStatus;
  revision_number: number;
  created_at: string;
  updated_at: string;
};

type EssayDraftVersionRow = {
  id: string;
  essay_draft_id: string;
  user_id: string;
  revision_number: number;
  title: string;
  prompt: string;
  content: string;
  university_id: string | null;
  essay_type: EssayType;
  status: EssayStatus;
  created_at: string;
};

type UniversityCostPlanRow = {
  id: string;
  user_id: string;
  university_id: string;
  degree_years: number;
  annual_tuition: number | null;
  accommodation: number | null;
  food: number | null;
  transportation: number | null;
  insurance: number | null;
  books: number | null;
  other_expenses: number | null;
  annual_scholarships: number | null;
  annual_financial_aid: number | null;
  verified_fields: UniversityCostField[];
  verification_source_url: string | null;
  created_at: string;
  updated_at: string;
};

type ApplicationChecklistRow = {
  id: string;
  user_id: string;
  application_id: string;
  essay_written: boolean;
  sat_added: boolean;
  lor_written: boolean;
  created_at: string;
};

type ApplicationEssayRow = {
  id: string;
  user_id: string;
  application_id: string;
  essay_draft_id: string;
  created_at: string;
};

type SavedUniversityRow = {
  id: string;
  user_id: string;
  university_id: string;
  created_at: string;
};

type SavedScholarshipRow = {
  id: string;
  user_id: string;
  scholarship_id: string;
  created_at: string;
};

type ApplicationRow = {
  id: string;
  user_id: string;
  university_id: string;
  application_status: ApplicationStatus;
  deadline: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

type ProjectRow = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  technologies: string[];
  project_url: string | null;
  github_url: string | null;
  project_date: string | null;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
};

type ExtracurricularActivityRow = {
  id: string;
  user_id: string;
  activity_name: string;
  organization: string | null;
  position: string | null;
  description: string;
  start_date: string | null;
  end_date: string | null;
  hours_per_week: number | null;
  achievements: string | null;
  created_at: string;
  updated_at: string;
};

type AwardRow = {
  id: string;
  user_id: string;
  award_name: string;
  issuing_organization: string | null;
  level: "School" | "National" | "International" | null;
  year: number | null;
  description: string;
  created_at: string;
  updated_at: string;
};

type ResearchExperienceRow = {
  id: string;
  user_id: string;
  title: string;
  research_area: string | null;
  publication_status: string | null;
  publication_url: string | null;
  description: string;
  created_at: string;
  updated_at: string;
};

type DocumentRow = {
  id: string;
  user_id: string;
  file_name: string;
  file_type: string;
  storage_path: string;
  document_type: DocumentType;
  created_at: string;
};

type ApplicationTaskRow = {
  id: string;
  user_id: string;
  application_id: string;
  title: string;
  completed: boolean;
  due_date: string | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        ProfileRow,
        {
          id: string;
          full_name?: string;
          email: string;
          country?: string | null;
          citizenship_country?: string | null;
          avatar_url?: string | null;
        }
      >;
      student_profiles: Table<
        StudentProfileRow,
        {
          user_id: string;
          intended_major?: string | null;
          academic_level?: string | null;
          school_name?: string | null;
          admission_year?: number | null;
          gpa?: number | null;
          gpa_scale?: number;
          academic_percentage?: number | null;
          sat_score?: number | null;
          act_score?: number | null;
          ielts_score?: number | null;
          toefl_score?: number | null;
          graduation_year?: number | null;
          target_countries?: string[];
          budget?: number | null;
          preferred_degree?: string | null;
        }
      >;
      universities: Table<
        UniversityRow,
        {
          name: string;
          country: string;
          city?: string | null;
          website?: string | null;
          official_website?: string | null;
          description?: string | null;
          tuition_fee?: number | null;
          living_expenses_usd?: number | null;
          tuition_min_usd?: number | null;
          tuition_max_usd?: number | null;
          degree_levels?: string[] | null;
          subject_areas?: string[] | null;
          scholarship_available?: boolean | null;
          financial_aid_available?: boolean | null;
          sat_requirement?: UniversityRow["sat_requirement"];
          minimum_sat_score?: number | null;
          minimum_ielts_score?: number | null;
          minimum_toefl_score?: number | null;
          application_deadline?: string | null;
          qs_world_rank?: number | null;
          qs_rank_year?: number | null;
          acceptance_rate?: number | null;
          acceptance_rate_display?: string;
          application_link?: string | null;
          avg_gpa_admitted?: number;
          avg_sat_admitted?: number;
          tuition_per_year_usd?: string;
          employment_rate?: number;
          acceptance_rate_source_url?: string | null;
          acceptance_rate_verified_at?: string | null;
          entry_cycle?: string | null;
          deadline_type?: string | null;
          deadline_status?: string | null;
          application_route?: string | null;
          admissions_source_url?: string | null;
          verification_notes?: string | null;
          last_checked?: string | null;
        }
      >;
      scholarships: Table<
        ScholarshipRow,
        {
          name: string;
          university_id?: string | null;
          country: string;
          funding_type?: string;
          award?: string | null;
          eligibility?: string | null;
          deadline?: string | null;
          official_url?: string | null;
          verified_at?: string | null;
          source_name?: string | null;
          source_url?: string | null;
          source_status?: string | null;
          source_updated_at?: string | null;
          source_fingerprint?: string | null;
          provider?: string | null;
          degree_levels?: string[] | null;
          eligible_countries?: string[] | null;
          subject_areas?: string[] | null;
          minimum_gpa?: number | null;
          minimum_academic_level?: string | null;
          tuition_coverage?: string | null;
          accommodation_coverage?: string | null;
          monthly_stipend?: number | null;
          travel_allowance?: number | null;
          required_documents?: string[] | null;
          application_url?: string | null;
          eligibility_verified?: boolean;
          region?: string | null;
          degree_level?: string | null;
          typical_duration?: string | null;
          typical_application_window?: string | null;
          language?: string | null;
          typical_competitive_gpa?: string | null;
          sat_entrance_test?: string | null;
          requirements?: string | null;
          who_should_apply?: string | null;
          typical_amount?: string | null;
          application_fee?: string | null;
          where_to_apply?: string | null;
          data_note?: string | null;
        }
      >;
      university_comparisons: Table<
        UniversityComparisonRow,
        {
          user_id: string;
          title: string;
          university_ids: string[];
        }
      >;
      university_cost_plans: Table<
        UniversityCostPlanRow,
        {
          user_id: string;
          university_id: string;
          degree_years?: number;
          annual_tuition?: number | null;
          accommodation?: number | null;
          food?: number | null;
          transportation?: number | null;
          insurance?: number | null;
          books?: number | null;
          other_expenses?: number | null;
          annual_scholarships?: number | null;
          annual_financial_aid?: number | null;
          verified_fields?: UniversityCostField[];
          verification_source_url?: string | null;
        }
      >;
      essay_drafts: Table<
        EssayDraftRow,
        {
          user_id: string;
          title?: string;
          prompt?: string;
          content?: string;
          university_id?: string | null;
          essay_type?: EssayType;
          status?: EssayStatus;
        }
      >;
      essay_draft_versions: Table<
        EssayDraftVersionRow,
        {
          essay_draft_id: string;
          user_id: string;
          revision_number: number;
          title: string;
          prompt: string;
          content: string;
          university_id?: string | null;
          essay_type: EssayType;
          status: EssayStatus;
        }
      >;
      application_checklists: Table<
        ApplicationChecklistRow,
        {
          user_id: string;
          application_id: string;
          essay_written?: boolean;
          sat_added?: boolean;
          lor_written?: boolean;
        }
      >;
      application_essays: Table<
        ApplicationEssayRow,
        {
          user_id: string;
          application_id: string;
          essay_draft_id: string;
        }
      >;
      saved_universities: Table<
        SavedUniversityRow,
        { user_id: string; university_id: string }
      >;
      saved_scholarships: Table<
        SavedScholarshipRow,
        { user_id: string; scholarship_id: string }
      >;
      applications: Table<
        ApplicationRow,
        {
          user_id: string;
          university_id: string;
          application_status?: ApplicationStatus;
          deadline?: string | null;
          notes?: string;
        }
      >;
      projects: Table<
        ProjectRow,
        {
          user_id: string;
          title: string;
          description?: string;
          technologies?: string[];
          project_url?: string | null;
          github_url?: string | null;
          project_date?: string | null;
          status?: ProjectStatus;
        }
      >;
      extracurricular_activities: Table<
        ExtracurricularActivityRow,
        {
          user_id: string;
          activity_name: string;
          organization?: string | null;
          position?: string | null;
          description?: string;
          start_date?: string | null;
          end_date?: string | null;
          hours_per_week?: number | null;
          achievements?: string | null;
        }
      >;
      awards: Table<
        AwardRow,
        {
          user_id: string;
          award_name: string;
          issuing_organization?: string | null;
          level?: AwardRow["level"];
          year?: number | null;
          description?: string;
        }
      >;
      research_experience: Table<
        ResearchExperienceRow,
        {
          user_id: string;
          title: string;
          research_area?: string | null;
          publication_status?: string | null;
          publication_url?: string | null;
          description?: string;
        }
      >;
      documents: Table<
        DocumentRow,
        {
          user_id: string;
          file_name: string;
          file_type: string;
          storage_path: string;
          document_type: DocumentType;
        }
      >;
      application_tasks: Table<
        ApplicationTaskRow,
        {
          user_id: string;
          application_id: string;
          title: string;
          completed?: boolean;
          due_date?: string | null;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Application = Database["public"]["Tables"]["applications"]["Row"];
export type University = Database["public"]["Tables"]["universities"]["Row"];
export type Scholarship = Database["public"]["Tables"]["scholarships"]["Row"];
export type EssayDraft = Database["public"]["Tables"]["essay_drafts"]["Row"];
export type EssayDraftVersion =
  Database["public"]["Tables"]["essay_draft_versions"]["Row"];
export type UniversityCostPlan =
  Database["public"]["Tables"]["university_cost_plans"]["Row"];
export type ApplicationChecklist =
  Database["public"]["Tables"]["application_checklists"]["Row"];
export type ApplicationEssay =
  Database["public"]["Tables"]["application_essays"]["Row"];
export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type StudentProfile =
  Database["public"]["Tables"]["student_profiles"]["Row"];
export type Document = Database["public"]["Tables"]["documents"]["Row"];
