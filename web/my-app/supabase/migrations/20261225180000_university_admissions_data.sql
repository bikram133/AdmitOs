alter table public.universities
  add column if not exists qs_world_rank integer,
  add column if not exists entry_cycle text,
  add column if not exists deadline_type text,
  add column if not exists deadline_status text,
  add column if not exists application_route text,
  add column if not exists admissions_source_url text,
  add column if not exists verification_notes text,
  add column if not exists last_checked date;
