-- Public read-only signer list. Writes are performed by the submit-signature Edge Function.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.petition_signatures (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 3 and 120),
  phone_digest text not null unique check (phone_digest ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now()
);

alter table public.petition_signatures enable row level security;
revoke all on public.petition_signatures from anon, authenticated;
grant select (id, full_name, created_at) on public.petition_signatures to anon, authenticated;

create policy "Public can read signer names" on public.petition_signatures
  for select to anon, authenticated using (true);
