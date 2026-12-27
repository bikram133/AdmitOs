create table if not exists public.demo_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'draft',
  personal_info jsonb,
  academic_info jsonb,
  activities jsonb,
  awards_projects jsonb,
  essay_prompt text,
  essay_text text,
  university_selection jsonb,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.demo_applications enable row level security;
create policy "Users manage own demo applications" on public.demo_applications for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
