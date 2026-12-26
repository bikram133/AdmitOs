alter table public.universities
  add column if not exists acceptance_rate_source_url text,
  add column if not exists acceptance_rate_verified_at date;
