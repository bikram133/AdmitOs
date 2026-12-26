create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  country text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  intended_major text,
  academic_level text,
  gpa numeric(4, 2) check (gpa is null or (gpa >= 0 and gpa <= 4)),
  graduation_year integer check (graduation_year is null or graduation_year between 1900 and 2200),
  target_countries text[] not null default '{}',
  budget numeric(12, 2) check (budget is null or budget >= 0),
  preferred_degree text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.universities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null,
  city text not null default '',
  website text,
  description text,
  tuition_fee numeric(12, 2) check (tuition_fee is null or tuition_fee >= 0),
  application_deadline date,
  created_at timestamptz not null default now()
);

create table public.scholarships (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  university_id uuid references public.universities(id) on delete set null,
  country text not null,
  funding_type text not null default 'unspecified',
  award text,
  eligibility text,
  deadline date,
  official_url text,
  verified_at timestamptz,
  source_name text,
  source_url text,
  source_status text,
  source_updated_at date,
  source_fingerprint text,
  created_at timestamptz not null default now()
);

create table public.saved_universities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  university_id uuid not null references public.universities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, university_id)
);

create table public.saved_scholarships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  scholarship_id uuid not null references public.scholarships(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, scholarship_id)
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  university_id uuid not null references public.universities(id) on delete restrict,
  application_status text not null default 'Planning'
    check (application_status in ('Planning', 'Researching', 'Preparing', 'Submitted', 'Accepted', 'Rejected')),
  deadline date,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  technologies text[] not null default '{}',
  project_url text,
  status text not null default 'In progress'
    check (status in ('In progress', 'Completed', 'Archived')),
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  file_name text not null,
  file_type text not null,
  storage_path text not null unique,
  document_type text not null
    check (document_type in ('Resume', 'Essay', 'Transcript', 'Certificate', 'Recommendation', 'Other')),
  created_at timestamptz not null default now()
);

create table public.application_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  application_id uuid not null,
  title text not null,
  completed boolean not null default false,
  due_date date,
  created_at timestamptz not null default now(),
  foreign key (application_id, user_id)
    references public.applications(id, user_id) on delete cascade
);

create index student_profiles_user_id_idx on public.student_profiles(user_id);
create index universities_country_idx on public.universities(country);
create index scholarships_country_deadline_idx on public.scholarships(country, deadline);
create index scholarships_university_id_idx on public.scholarships(university_id);
create index saved_universities_user_id_idx on public.saved_universities(user_id);
create index saved_scholarships_user_id_idx on public.saved_scholarships(user_id);
create index applications_user_deadline_idx on public.applications(user_id, deadline);
create index projects_user_created_idx on public.projects(user_id, created_at desc);
create index documents_user_created_idx on public.documents(user_id, created_at desc);
create index application_tasks_user_due_idx on public.application_tasks(user_id, due_date);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger student_profiles_set_updated_at
before update on public.student_profiles
for each row execute function public.set_updated_at();

create trigger applications_set_updated_at
before update on public.applications
for each row execute function public.set_updated_at();

create function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do update
    set email = excluded.email,
        updated_at = now();
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.student_profiles enable row level security;
alter table public.universities enable row level security;
alter table public.scholarships enable row level security;
alter table public.saved_universities enable row level security;
alter table public.saved_scholarships enable row level security;
alter table public.applications enable row level security;
alter table public.projects enable row level security;
alter table public.documents enable row level security;
alter table public.application_tasks enable row level security;

create policy "Users can read their profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

create policy "Users can insert their profile"
on public.profiles for insert to authenticated
with check ((select auth.uid()) = id);

create policy "Users can update their profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Users manage their student profile"
on public.student_profiles for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Public can read universities"
on public.universities for select to anon, authenticated
using (true);

create policy "Admins manage universities"
on public.universities for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Public can read scholarships"
on public.scholarships for select to anon, authenticated
using (true);

create policy "Admins manage scholarships"
on public.scholarships for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Users manage their saved universities"
on public.saved_universities for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their saved scholarships"
on public.saved_scholarships for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their applications"
on public.applications for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their projects"
on public.projects for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their documents"
on public.documents for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their application tasks"
on public.application_tasks for all to authenticated
using (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.applications
    where applications.id = application_tasks.application_id
      and applications.user_id = (select auth.uid())
  )
)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.applications
    where applications.id = application_tasks.application_id
      and applications.user_id = (select auth.uid())
  )
);

grant select on public.universities, public.scholarships to anon, authenticated;
grant usage on schema public to anon, authenticated;
grant all on public.profiles, public.student_profiles, public.saved_universities,
  public.saved_scholarships, public.applications, public.projects, public.documents,
  public.application_tasks to authenticated;
grant all on public.universities, public.scholarships to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-documents',
  'student-documents',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'text/plain'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

grant usage on schema storage to authenticated;
grant select, insert, update, delete on storage.objects to authenticated;

create policy "Users access their own student documents"
on storage.objects for all to authenticated
using (
  bucket_id = 'student-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'student-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
