alter table public.petition_signatures
  add column if not exists consent_at timestamptz,
  add column if not exists consent_version text;
