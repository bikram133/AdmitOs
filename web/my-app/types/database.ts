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
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

type StudentProfileRow = {
  id: string;
  user_id: string;
  intended_major: string | null;
  academic_level: string | null;
  gpa: number | null;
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
  city: string;
  website: string | null;
  description: string | null;
  tuition_fee: number | null;
  application_deadline: string | null;
  qs_world_rank: number | null;
  qs_rank_year: number | null;
  acceptance_rate: number | string | null;
  application_link: string | null;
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
  created_at: string;
};

type EssayDraftRow = {
  id: string;
  user_id: string;
  title: string;
  prompt: string;
  content: string;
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
  status: ProjectStatus;
  created_at: string;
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
          avatar_url?: string | null;
        }
      >;
      student_profiles: Table<
        StudentProfileRow,
        {
          user_id: string;
          intended_major?: string | null;
          academic_level?: string | null;
          gpa?: number | null;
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
          city?: string;
          website?: string | null;
          description?: string | null;
          tuition_fee?: number | null;
          application_deadline?: string | null;
          qs_world_rank?: number | null;
          qs_rank_year?: number | null;
          acceptance_rate?: number | string | null;
          application_link?: string | null;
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
        }
      >;
      essay_drafts: Table<
        EssayDraftRow,
        {
          user_id: string;
          title?: string;
          prompt?: string;
          content?: string;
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
          status?: ProjectStatus;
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
export type ApplicationChecklist =
  Database["public"]["Tables"]["application_checklists"]["Row"];
export type ApplicationEssay =
  Database["public"]["Tables"]["application_essays"]["Row"];
export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type StudentProfile =
  Database["public"]["Tables"]["student_profiles"]["Row"];
export type Document = Database["public"]["Tables"]["documents"]["Row"];
