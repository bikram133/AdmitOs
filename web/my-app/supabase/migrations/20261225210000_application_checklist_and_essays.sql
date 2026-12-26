create table public.application_checklists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  application_id uuid not null unique,
  essay_written boolean not null default false,
  sat_added boolean not null default false,
  lor_written boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (application_id, user_id)
    references public.applications(id, user_id) on delete cascade
);

insert into public.application_checklists (user_id, application_id)
select user_id, id
from public.applications
on conflict (application_id) do nothing;

create function public.create_application_checklist()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.application_checklists (user_id, application_id)
  values (new.user_id, new.id)
  on conflict (application_id) do nothing;
  return new;
end;
$$;

create trigger applications_create_checklist
after insert on public.applications
for each row execute function public.create_application_checklist();

create table public.application_essays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  application_id uuid not null,
  essay_draft_id uuid not null references public.essay_drafts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (application_id, essay_draft_id),
  foreign key (application_id, user_id)
    references public.applications(id, user_id) on delete cascade
);

create index application_essays_user_application_idx
  on public.application_essays(user_id, application_id);

alter table public.application_checklists enable row level security;
alter table public.application_essays enable row level security;

create policy "Users manage their application checklists"
on public.application_checklists for all to authenticated
using (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.applications
    where applications.id = application_checklists.application_id
      and applications.user_id = (select auth.uid())
  )
)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.applications
    where applications.id = application_checklists.application_id
      and applications.user_id = (select auth.uid())
  )
);

create policy "Users manage their application essays"
on public.application_essays for all to authenticated
using (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.applications
    where applications.id = application_essays.application_id
      and applications.user_id = (select auth.uid())
  )
  and exists (
    select 1 from public.essay_drafts
    where essay_drafts.id = application_essays.essay_draft_id
      and essay_drafts.user_id = (select auth.uid())
  )
)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.applications
    where applications.id = application_essays.application_id
      and applications.user_id = (select auth.uid())
  )
  and exists (
    select 1 from public.essay_drafts
    where essay_drafts.id = application_essays.essay_draft_id
      and essay_drafts.user_id = (select auth.uid())
  )
);

grant all on public.application_checklists, public.application_essays to authenticated;
