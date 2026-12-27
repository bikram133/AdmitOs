-- Scholarship application tracking tables
create table if not exists public.scholarship_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  scholarship_id uuid not null references public.scholarships(id) on delete cascade,
  status text not null default 'interested',
  notes text,
  submission_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, scholarship_id)
);

create table if not exists public.scholarship_tasks (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.scholarship_applications(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.scholarship_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  scholarship_id uuid not null references public.scholarships(id) on delete cascade,
  note text not null,
  created_at timestamptz not null default now()
);

alter table public.scholarship_applications enable row level security;
alter table public.scholarship_tasks enable row level security;
alter table public.scholarship_notes enable row level security;

create policy "Users manage own applications" on public.scholarship_applications for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own tasks" on public.scholarship_tasks for all to authenticated using (exists (select 1 from public.scholarship_applications a where a.id = application_id and a.user_id = auth.uid())) with check (exists (select 1 from public.scholarship_applications a where a.id = application_id and a.user_id = auth.uid()));
create policy "Users manage own notes" on public.scholarship_notes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
