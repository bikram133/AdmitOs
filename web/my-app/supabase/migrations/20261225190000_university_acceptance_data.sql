alter table public.universities
  add column if not exists qs_world_rank integer,
  add column if not exists qs_rank_year integer,
  add column if not exists acceptance_rate text,
  add column if not exists application_link text;
