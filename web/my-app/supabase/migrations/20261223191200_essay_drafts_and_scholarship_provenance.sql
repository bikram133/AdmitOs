alter table public.scholarships
  add column if not exists award text,
  add column if not exists source_name text,
  add column if not exists source_url text,
  add column if not exists source_status text,
  add column if not exists source_updated_at date,
  add column if not exists source_fingerprint text;

create unique index if not exists scholarships_source_fingerprint_idx
  on public.scholarships(source_fingerprint);

create table public.essay_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Untitled essay',
  prompt text not null default '',
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index essay_drafts_user_updated_idx
  on public.essay_drafts(user_id, updated_at desc);

create trigger essay_drafts_set_updated_at
before update on public.essay_drafts
for each row execute function public.set_updated_at();

alter table public.essay_drafts enable row level security;

create policy "Users manage their essay drafts"
on public.essay_drafts for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

grant all on public.essay_drafts to authenticated;
